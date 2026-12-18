#Requires AutoHotkey v2.0
; Isolated proof supervision bounded by the original click epoch.
; Uses one pre-warmed isolated standby worker (0% idle CPU, no polling, killed
; automatically on parent exit via Job Object) with automatic cold fallback.
ProofInit() {
    global ProofState := 0, StandbyWorker := 0, ProofStarts := 0, ProofWarmHits := 0, ProofTimeouts := 0, ProofFailures := 0
    OnMessage(0x4A,ProofResponse)
    OnMessage(0x0218,ProofOnPowerBroadcast)
    OnExit(ProofExit)
    SetTimer(ProofWarmup,-50)
}
ProofOnPowerBroadcast(wParam,*) {
    ; Auto-heal standby worker after Windows sleep/hibernation with 0% idle CPU.
    if wParam = 0x12 || wParam = 0x07
        SetTimer(ProofWarmup,-150)
}
RecordProofFailure() {
    global ProofFailures
    ProofFailures += 1
}
ProofExit(*) {
    ProofCancel(true,true)
    ProofStopStandby()
}
ProofStopStandby() {
    global StandbyWorker
    if !IsSet(StandbyWorker) || !IsObject(StandbyWorker)
        return
    w := StandbyWorker
    StandbyWorker := 0
    DllCall("Kernel32\TerminateProcess","Ptr",w.handle,"UInt",1,"Int")
    if w.job
        DllCall("Kernel32\CloseHandle","Ptr",w.job)
    DllCall("Kernel32\CloseHandle","Ptr",w.handle)
}
ProofWorkerLaunch(args,fixturePath := "") {
    if fixturePath = "" && A_IsCompiled {
        exe := A_ScriptDir "\ProofWorker.exe"
        if !FileExist(exe)
            return 0
        return {app:exe,cmd:'"' exe '" ' args}
    }
    path := fixturePath = "" ? A_ScriptDir "\ProofWorker.ahk" : fixturePath
    if !FileExist(path)
        return 0
    return {app:A_AhkPath,cmd:'"' A_AhkPath '" "' path '" ' args}
}
ProofWarmup() {
    global StandbyWorker
    if IsSet(StandbyWorker) && IsObject(StandbyWorker) {
        if DllCall("Kernel32\WaitForSingleObject","Ptr",StandbyWorker.handle,"UInt",0,"UInt") = 258
            return
        ProofStopStandby()
    }
    launch := ProofWorkerLaunch("--standby " A_ScriptHwnd)
    if !launch
        return
    cmd := launch.cmd
    command := Buffer(StrPut(cmd,"UTF-16"),0)
    StrPut(cmd,command,"UTF-16")
    si := Buffer(A_PtrSize=8 ? 104 : 68,0), pi := Buffer(A_PtrSize*2+8,0)
    NumPut("UInt",si.Size,si)
    if !DllCall("Kernel32\CreateProcessW","Str",launch.app,"Ptr",command.Ptr,
        "Ptr",0,"Ptr",0,"Int",0,"UInt",4,"Ptr",0,"Ptr",0,"Ptr",si.Ptr,"Ptr",pi.Ptr,"Int")
        return
    handle := NumGet(pi,0,"Ptr"), thread := NumGet(pi,A_PtrSize,"Ptr"), pid := NumGet(pi,2*A_PtrSize,"UInt")
    job := ProofJob(handle)
    adopted := false
    Critical("On")
    try {
        if !IsObject(StandbyWorker) {
            StandbyWorker := {handle:handle,pid:pid,hwnd:0,job:job,ready:false,busy:false}
            adopted := true
            if DllCall("Kernel32\ResumeThread","Ptr",thread,"UInt") = 0xFFFFFFFF
                ProofStopStandby()
        }
    } finally {
        if !adopted {
            DllCall("Kernel32\TerminateProcess","Ptr",handle,"UInt",1,"Int")
            if job
                DllCall("Kernel32\CloseHandle","Ptr",job)
            DllCall("Kernel32\CloseHandle","Ptr",handle)
        }
        DllCall("Kernel32\CloseHandle","Ptr",thread)
        Critical("Off")
    }
}
ProofCancel(terminate := true, forceKill := false) {
    global ProofState, StandbyWorker
    if !IsSet(ProofState) || !IsObject(ProofState)
        return
    p := ProofState
    ProofState := 0
    if p.timer
        SetTimer(p.timer,0)
    if p.warm {
        if terminate && (forceKill || !p.HasOwnProp("startedAt") || TickNow()-p.startedAt >= 250) {
            ; Timed out or wedged standby worker: terminate and re-warm quickly.
            ProofStopStandby()
            SetTimer(ProofWarmup,-50)
        } else if IsObject(StandbyWorker) && StandbyWorker.pid = p.pid {
            ; Rapid multi-click (e.g. Ctrl+Click multi-select): keep warm worker
            ; alive; WorkerSeq + epoch gating drop any superseded response.
            StandbyWorker.busy := false
        }
        return
    }
    ; Cold one-shot process cleanup: terminate only the exact owned handle.
    if terminate
        DllCall("Kernel32\TerminateProcess","Ptr",p.handle,"UInt",1,"Int")
    if p.job {
        if !terminate {
            clear := Buffer(A_PtrSize=8 ? 144 : 112,0)
            DllCall("Kernel32\SetInformationJobObject","Ptr",p.job,"Int",9,"Ptr",clear.Ptr,"UInt",clear.Size,"Int")
        }
        DllCall("Kernel32\CloseHandle","Ptr",p.job)
    }
    DllCall("Kernel32\CloseHandle","Ptr",p.handle)
}
ProofJob(handle) {
    ; KILL_ON_JOB_CLOSE: even abrupt parent exit cleans up an isolated proof.
    ; Windows policy may prohibit nested jobs; our owned handle remains the fallback.
    job := DllCall("Kernel32\CreateJobObjectW","Ptr",0,"Ptr",0,"Ptr")
    if !job
        return 0
    info := Buffer(A_PtrSize=8 ? 144 : 112,0)
    NumPut("UInt",0x2000,info,16)
    if DllCall("Kernel32\SetInformationJobObject","Ptr",job,"Int",9,"Ptr",info.Ptr,"UInt",info.Size,"Int")
        && DllCall("Kernel32\AssignProcessToJobObject","Ptr",job,"Ptr",handle,"Int")
        return job
    DllCall("Kernel32\CloseHandle","Ptr",job)
    return 0
}
ProofStart(c,epoch,fixturePath := "") {
    global ProofState, StandbyWorker, ProofStarts, ProofWarmHits
    if !ProofStillCurrent(epoch)
        return false
    ; Fast path (< 1 ms): dispatch to the pre-warmed isolated standby worker.
    if fixturePath = "" && IsSet(StandbyWorker) && IsObject(StandbyWorker)
        && StandbyWorker.ready && !StandbyWorker.busy && StandbyWorker.hwnd
        && DllCall("User32\IsWindow","Ptr",StandbyWorker.hwnd,"Int") {
        targetHwnd := 0
        Critical("On")
        try {
            remaining := c.releasedAt+2850-TickNow()
            if remaining <= 0 || !ProofStillCurrent(epoch)
                return false
            if IsObject(StandbyWorker) && StandbyWorker.ready && !StandbyWorker.busy && StandbyWorker.hwnd {
                ProofCancel(true)
                StandbyWorker.busy := true
                targetHwnd := StandbyWorker.hwnd
                ProofState := {warm:true,handle:StandbyWorker.handle,pid:StandbyWorker.pid,epoch:epoch,startedAt:TickNow(),timer:0,job:0}
                ProofState.timer := ProofDeadline.Bind(epoch)
                SetTimer(ProofState.timer,-remaining)
            }
        } finally {
            Critical("Off")
        }
        if targetHwnd {
            if SendCopyData(targetHwnd,0x54433352,ProofRequestEncode(epoch,c),150) {
                ProofStarts += 1
                ProofWarmHits += 1
                return true
            }
            ; Standby failed to accept IPC: clean up and fall back to cold launch.
            Critical("On")
            try {
                if IsObject(ProofState) && ProofState.epoch = epoch
                    ProofCancel(true,true)
                else
                    ProofStopStandby()
            } finally {
                Critical("Off")
            }
        }
    }
    ; Cold fallback (or test fixture): create suspended process OUTSIDE Critical.
    launch := ProofWorkerLaunch(A_ScriptHwnd " " epoch ProofArgumentString(c),fixturePath)
    if !launch
        return false
    cmd := launch.cmd
    command := Buffer(StrPut(cmd,"UTF-16"),0)
    StrPut(cmd,command,"UTF-16")
    si := Buffer(A_PtrSize=8 ? 104 : 68,0), pi := Buffer(A_PtrSize*2+8,0)
    NumPut("UInt",si.Size,si)
    if !DllCall("Kernel32\CreateProcessW","Str",launch.app,"Ptr",command.Ptr,
        "Ptr",0,"Ptr",0,"Int",0,"UInt",4,"Ptr",0,"Ptr",0,"Ptr",si.Ptr,"Ptr",pi.Ptr,"Int")
        return false
    handle := NumGet(pi,0,"Ptr"), thread := NumGet(pi,A_PtrSize,"Ptr"), pid := NumGet(pi,2*A_PtrSize,"UInt")
    adopted := false
    Critical("On")
    try {
        remaining := c.releasedAt+2850-TickNow()
        if remaining <= 0 || !ProofStillCurrent(epoch)
            return false
        ProofCancel(true)
        ProofState := {warm:false,handle:handle,pid:pid,epoch:epoch,timer:0,job:0}
        adopted := true
        ProofState.job := ProofJob(handle)
        ProofState.timer := ProofDeadline.Bind(epoch)
        SetTimer(ProofState.timer,-remaining)
        if DllCall("Kernel32\ResumeThread","Ptr",thread,"UInt") = 0xFFFFFFFF {
            ProofCancel(true)
            return false
        }
        ProofStarts += 1
        if fixturePath = "" && (!IsSet(StandbyWorker) || !IsObject(StandbyWorker))
            SetTimer(ProofWarmup,-50)
        return true
    } catch {
        if adopted
            ProofCancel(true,true)
        return false
    } finally {
        if !adopted {
            DllCall("Kernel32\TerminateProcess","Ptr",handle,"UInt",1,"Int")
            DllCall("Kernel32\CloseHandle","Ptr",handle)
        }
        DllCall("Kernel32\CloseHandle","Ptr",thread)
        Critical("Off")
    }
}
ProofDeadline(epoch) {
    global ProofState, ProofTimeouts
    stillCurrent := false
    Critical("On")
    try {
        if !IsObject(ProofState) || ProofState.epoch != epoch
            return
        stillCurrent := ProofStillCurrent(epoch)
        if stillCurrent
            ProofTimeouts += 1
        ProofCancel(true,true)
    } finally {
        Critical("Off")
    }
    CompleteClickProof(epoch,{status:stillCurrent ? "proof-timeout" : "proof-context-lost",region:false})
}
ProofResponse(wParam,lParam,*) {
    global ProofState, StandbyWorker, ResolvingClick
    ; WM_COPYDATA is copied by Windows, valid only during this callback.
    ; Reply promptly: never run key waits or commands in a sent-message handler.
    Critical("On")
    try {
        if !lParam || !wParam
            return 0
        tag := NumGet(lParam,0,"UPtr")
        size := NumGet(lParam,A_PtrSize,"UInt"), data := NumGet(lParam,2*A_PtrSize,"Ptr")
        if !data || size < 10 || size > 8192 || Mod(size,2) || NumGet(data,size-2,"UShort") != 0
            return 0
        pid := 0
        DllCall("User32\GetWindowThreadProcessId","Ptr",wParam,"UInt*",&pid,"UInt")
        ; Warm standby ready handshake (TC3W|<workerHwnd>).
        if tag = 0x54433357 {
            if !IsSet(StandbyWorker) || !IsObject(StandbyWorker) || pid != StandbyWorker.pid
                return 0
            wire := StrGet(data,size//2-1,"UTF-16")
            if RegExMatch(wire,"^TC3W\|(\d{1,16})$",&m) && Number(m[1]) = wParam {
                StandbyWorker.hwnd := wParam
                StandbyWorker.ready := true
                return 1
            }
            return 0
        }
        if tag != 0x54433333 || !IsObject(ProofState)
            return 0
        p := ProofState
        if pid != p.pid || !ProofStillCurrent(p.epoch)
            return 0
        if size < 16
            return 0
        wire := StrGet(data,size//2-1,"UTF-16")
        detection := ProofWireDecode(wire,p.epoch,ResolvingClick)
        if !detection
            return 0
        ProofCancel(false)
        SetTimer(CompleteClickProof.Bind(p.epoch,detection),-1)
        return 1
    } catch {
        return 0
    } finally {
        Critical("Off")
    }
}
