;@Ahk2Exe-SetProductName TabCopy PRO
;@Ahk2Exe-SetDescription TabCopy PRO Companion Worker
;@Ahk2Exe-SetCompanyName TabCopy PRO
;@Ahk2Exe-SetVersion 1.1.2.0
;@Ahk2Exe-SetMainIcon TabCopy.ico
#Requires AutoHotkey v2.0
#SingleInstance Off
#NoTrayIcon
#Include %A_ScriptDir%\TabStrip.ahk
#Include %A_ScriptDir%\ProofWire.ahk
; Satisfy AHK v2 #Warn for unused InitConfig() in TabStrip.ahk.
Regions := Map()
; Isolated UIA proof process. No input hooks, no polling, no action permissions.
; Supports both pre-warmed standby mode (--standby <parentHwnd>) and cold CLI mode.
; AutoHotkey may have no console; never write to stdout/stderr.
ParentHwnd := 0
WorkerSeq := 0
WarmUia := 0

if A_Args.Length = 2 && A_Args[1] = "--standby" && RegExMatch(A_Args[2],"^\d{1,16}$") {
    ParentHwnd := Number(A_Args[2])
    if !DllCall("User32\IsWindow","Ptr",ParentHwnd,"Int")
        ExitApp(0)
    Persistent(true)
    ; Pre-load UIAutomationCore.dll and COM/UIA once at startup so tab clicks
    ; avoid 150-500 ms of cold process/COM initialization latency.
    try {
        WarmUia := ComObject("{E22AD333-B25F-460C-83D0-0581107395C9}","{34723AFF-0C9D-49D0-9896-7AB52DF8CD8A}")
        ComCall(61,WarmUia,"UInt",250)
        ComCall(63,WarmUia,"UInt",250)
    } catch {
        WarmUia := 0
    }
    OnMessage(0x4A,WorkerOnRequest)
    if !SendCopyData(ParentHwnd,0x54433357,"TC3W|" A_ScriptHwnd,400)
        ExitApp(1)
    return
}

try {
    if A_Args.Length < 2 || !RegExMatch(A_Args[1],"^\d{1,16}$") || !RegExMatch(A_Args[2],"^\d{1,16}$")
        ExitApp(2)
    parent := Number(A_Args[1]), epoch := Number(A_Args[2])
    c := ProofReadClick(A_Args)
    if !c || !WorkerCurrent(c,parent)
        ExitApp(2)
    RunProofJob(parent,epoch,c)
} catch {
    ; Parent has an independent hard deadline. No restart or re-emit here.
}
ExitApp(0)

WorkerOnRequest(wParam,lParam,*) {
    global ParentHwnd, WorkerSeq
    try {
        if !DllCall("User32\IsWindow","Ptr",ParentHwnd,"Int") {
            SetTimer(() => ExitApp(0),-1)
            return 0
        }
        if !lParam || wParam != ParentHwnd
            return 0
        if NumGet(lParam,0,"UPtr") != 0x54433352
            return 0
        size := NumGet(lParam,A_PtrSize,"UInt"), data := NumGet(lParam,2*A_PtrSize,"Ptr")
        if !data || size < 16 || size > 4096 || Mod(size,2) || NumGet(data,size-2,"UShort") != 0
            return 0
        wire := StrGet(data,size//2-1,"UTF-16")
        req := ProofRequestDecode(wire)
        if !req
            return 0
        WorkerSeq += 1
        seq := WorkerSeq
        ; Return immediately (< 0.2 ms) so parent SendMessageTimeoutW never blocks.
        SetTimer(RunWarmProof.Bind(seq,req),-1)
        return 1
    } catch {
        return 0
    }
}

RunWarmProof(seq,req) {
    global ParentHwnd, WorkerSeq
    if seq != WorkerSeq
        return
    if !DllCall("User32\IsWindow","Ptr",ParentHwnd,"Int") {
        ExitApp(0)
        return
    }
    try {
        if WorkerCurrent(req.c,ParentHwnd)
            RunProofJob(ParentHwnd,req.epoch,req.c)
    } catch {
        ; Parent enforces its own hard deadline.
    }
}

RunProofJob(parent,epoch,c) {
    global WarmUia
    uia := IsObject(WarmUia) ? WarmUia : 0
    detection := DetectTabStrip(c,uia)
    if !detection.region && RootFallbackAllowed(detection.status) && WorkerCurrent(c,parent)
        && TickNow()-c.releasedAt <= 1750 {
        first := detection
        detection := DetectNativeTabFromRoot(c,() => WorkerCurrent(c,parent),uia)
        detection.firstStatus := first.status
        detection.firstMs := first.elapsedMs
        if !detection.region && ManualFallbackAllowed(first.status)
            && detection.status = "root-provider-unavailable" {
            if WorkerCurrent(c,parent) && TickNow()-c.releasedAt <= 1000 {
                rootStatus := detection.status
                detection := DetectTabStrip(c)
                detection.firstStatus := first.status " / " rootStatus
                detection.firstMs := first.elapsedMs
            } else {
                detection.status := first.status
            }
        }
    }
    ; Parent still enforces strict BrowserHwnd() = pressedHwnd before arming.
    if WorkerCurrent(c,parent)
        SendProof(parent,ProofWireEncode(epoch,detection))
}

TickNow() {
    return DllCall("Kernel32\GetTickCount64","UInt64")
}
WorkerCurrent(c,parent) {
    return ClickWithinWindow(c,TickNow())
        && DllCall("User32\IsWindow","Ptr",parent,"Int")
        && DllCall("User32\IsWindow","Ptr",c.hwnd,"Int")
}
