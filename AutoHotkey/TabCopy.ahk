;@Ahk2Exe-SetProductName TabCopy PRO
;@Ahk2Exe-SetDescription TabCopy PRO Companion
;@Ahk2Exe-SetCompanyName TabCopy PRO
;@Ahk2Exe-SetVersion 1.2.0.0
;@Ahk2Exe-SetMainIcon TabCopy.ico
#Requires AutoHotkey v2.0
#SingleInstance Force
#MaxThreadsPerHotkey 1
#HotIfTimeout 100
#ClipboardTimeout 150
; HotIf can evaluate while the auto-execute section is still running.
; Both predicates fail open (native shortcuts) until initialization completes.
Ready := false
Enabled := false
Regions := Map()
ProvenTabBands := Map()
ConfigPath := A_ScriptDir "\TabCopy.ini"
CompanionLangPref := "auto"
CompanionLang := "en"
ArmedClick := 0
ResolvingClick := 0
PendingCommand := 0
IntentEpoch := 0
Resolving := false
ResolvingHwnd := 0
PressContext := 0
LastDetection := "Nenhum clique avaliado."
CopyLetter := "K"
PasteLetter := "U"
CutLetter := "X"
BridgeConfigValid := false
LastDispatch := "Nenhum envio nesta sessão."
RecentOperations := []
OperationLog := Map("c", "não acionado", "v", "não acionado", "x", "não acionado")
Busy := false
DispatchKey := ""
DispatchHwnd := 0
CancelDispatch := false
ArmedHwnd := 0
PressHwnd := 0
IntentHook := 0
; -1 = no recent contextual source; 0 = sequence unavailable (fail closed).
SourceClipboardSeq := -1

; No stdout/stderr dependence: GUI launches may have no console handles.
; Run ABI verification on every startup, including direct .ahk execution.
try {
    SelfTest()
} catch Error as e {
    MsgBox("Autoteste TabCopy falhou: " e.Message "`nLinha: " e.Line, "TabCopy 1.2.0", "Iconx")
    ExitApp(1)
}
if A_Args.Length = 1 && A_Args[1] = "--self-test"
    ExitApp(0)

try {
    InitConfig()
    CompanionInitLang()
    if OtherTabCopyRunning() {
        MsgBox(CT("otherInstance"), "TabCopy 1.2.0", "Icon!")
        ExitApp(2)
    }
    CopyLetter := ReadLetter("Copy", "K")
    PasteLetter := ReadLetter("Paste", "U")
    CutLetter := ReadLetter("Cut", "X")
    BridgeConfigValid := BridgeLettersAllowed(CopyLetter,PasteLetter,CutLetter)
    if !BridgeConfigValid {
        ; Do not silently inject different keys when saved settings are unsafe.
        ; Display defaults for repair, but remain disabled until explicit configuration.
        CopyLetter := "K", PasteLetter := "U", CutLetter := "X"
    }
    CoordMode("Mouse", "Screen")
    InstallKeybdHook()
    ProofInit()
    if !A_IsCompiled && FileExist(A_ScriptDir "\TabCopy.ico")
        try TraySetIcon(A_ScriptDir "\TabCopy.ico")
    Enabled := BridgeConfigValid
    RebuildTrayMenu()
    SyncStartupShortcut()
    UpdateIconTip()
    Ready := true
    if !BridgeConfigValid
        MsgBox(CT("badConfig"), "TabCopy 1.2.0", "Icon!")
} catch Error as e {
    Ready := false
    Enabled := false
    MsgBox("TabCopy startup failed: " e.Message "`nLine: " e.Line, "TabCopy 1.2.0", "Iconx")
    ExitApp(1)
}
; Notification is optional and must not prevent startup.
if Enabled
    try TrayTip(CT("startupReady"), "TabCopy 1.2.0")

IsSupportedBrowserWindow(hwnd) {
    if !hwnd
        return false
    try {
        target := "ahk_id " hwnd
        cls := WinGetClass(target)
        proc := StrLower(WinGetProcessName(target))
        if cls = "Chrome_WidgetWin_1"
            return proc = "chrome.exe" || proc = "msedge.exe" || proc = "brave.exe" || proc = "opera.exe" || proc = "vivaldi.exe" || proc = "chromium.exe"
        if cls = "MozillaWindowClass"
            return proc = "firefox.exe" || proc = "librewolf.exe" || proc = "zen.exe" || proc = "waterfox.exe"
    }
    return false
}
BrowserHwnd() {
    global Ready
    if !IsSet(Ready) || !Ready
        return 0
    try {
        hwnd := WinActive("A")
        if hwnd && IsSupportedBrowserWindow(hwnd)
            return hwnd
    }
    return 0
}
Context(hovered := false) {
    try {
        ; One physical mouse sample at handler entry. Window hit, semantic
        ; point and DIP coordinates must refer to that exact same sample.
        pt := Buffer(8,0)
        if !DllCall("User32\GetPhysicalCursorPos", "Ptr",pt.Ptr,"Int")
            return false
        px := NumGet(pt,0,"Int"), py := NumGet(pt,4,"Int")
        under := DllCall("User32\WindowFromPhysicalPoint","Int64",NumGet(pt,0,"Int64"),"Ptr")
        if !under
            return false
        root := DllCall("User32\GetAncestor", "Ptr", under, "UInt", 2, "Ptr")
        hwnd := hovered ? root : BrowserHwnd()
        if !hwnd || root != hwnd
            return false
        target := "ahk_id " hwnd
        if !IsSupportedBrowserWindow(hwnd)
            return false
        ; Client coordinates avoid invisible resize borders. Normalize to DIP.
        WinGetClientPos(&wx, &wy, &ww, &wh, target)
        dpi := DllCall("User32\GetDpiForWindow", "Ptr", hwnd, "UInt")
        mode := WinGetMinMax(target)
        if !dpi || ww <= 0 || wh <= 0 || mode = -1
            return false
        scale := dpi / 96
        physical := PhysicalClientGeometry(hwnd)
        if !physical
            return false
        x := (px-physical.x)/scale, y := (py-physical.y)/scale
        w := physical.w/scale, h := physical.h/scale
        if x < 0 || x >= w || y < 0 || y >= h
            return false
        ; Allow resize on same monitor/mode/DPI. Reject borderless fullscreen
        ; geometry in restored mode (not a semantic layout detector).
        monitor := DllCall("User32\MonitorFromWindow", "Ptr", hwnd, "UInt", 2, "Ptr")
        if !monitor
            return false
        if mode = 0 {
            info := Buffer(40,0)
            NumPut("UInt",40,info,0)
            if !DllCall("User32\GetMonitorInfoW", "Ptr",monitor,"Ptr",info.Ptr,"Int")
                return false
            WinGetPos(&ox,&oy,&ow,&oh,target)
            if ox <= NumGet(info,4,"Int") && oy <= NumGet(info,8,"Int") && ox+ow >= NumGet(info,12,"Int") && oy+oh >= NumGet(info,16,"Int")
                return false
        }
        ; Stable display identifier for the optional persisted fallback.
        mi := Buffer(104, 0)
        NumPut("UInt",104,mi,0)
        if !DllCall("User32\GetMonitorInfoW", "Ptr",monitor,"Ptr",mi.Ptr,"Int")
            return false
        device := RegExReplace(StrGet(mi.Ptr+40,32,"UTF-16"), "[^A-Za-z0-9_-]", "_")
        key := Format("{}-{}-{}", device, dpi, mode)
        return {hwnd:hwnd, key:key, x:x, y:y, w:w, dpi:dpi, mode:mode,
            px:px, py:py, wx:wx, wy:wy, ww:ww, wh:wh}
    } catch {
        return false
    }
}
; Query client origin/extent in physical screen pixels. Keep the original
; AHK window geometry snapshot separately for the unchanged epoch guard.
; Temporary DPI context is always restored and never covers COM or waits.
PhysicalClientGeometry(hwnd) {
    previous := 0, wasCritical := A_IsCritical
    if !wasCritical
        Critical("On")
    try {
        previous := DllCall("User32\SetThreadDpiAwarenessContext","Ptr",-4,"Ptr")
        if !previous
            previous := DllCall("User32\SetThreadDpiAwarenessContext","Ptr",-3,"Ptr")
        if !previous
            return false
        rect := Buffer(16,0), origin := Buffer(8,0), end := Buffer(8,0)
        if !DllCall("User32\GetClientRect","Ptr",hwnd,"Ptr",rect.Ptr,"Int")
            return false
        NumPut("Int",NumGet(rect,8,"Int"),"Int",NumGet(rect,12,"Int"),end)
        if !DllCall("User32\ClientToScreen","Ptr",hwnd,"Ptr",origin.Ptr,"Int")
            || !DllCall("User32\ClientToScreen","Ptr",hwnd,"Ptr",end.Ptr,"Int")
            return false
        x := NumGet(origin,0,"Int"), y := NumGet(origin,4,"Int")
        w := NumGet(end,0,"Int")-x, h := NumGet(end,4,"Int")-y
        return w > 0 && h > 0 ? {x:x,y:y,w:w,h:h} : false
    } catch {
        return false
    } finally {
        if previous
            DllCall("User32\SetThreadDpiAwarenessContext","Ptr",previous,"Ptr")
        if !wasCritical
            Critical("Off")
    }
}
#Include %A_ScriptDir%\CompanionI18n.ahk
#Include %A_ScriptDir%\TabStrip.ahk
#Include %A_ScriptDir%\ProofWire.ahk
#Include %A_ScriptDir%\ProofSupervisor.ahk
UpdateIconTip() {
    global Enabled, BridgeConfigValid
    A_IconTip := !BridgeConfigValid ? "TabCopy 1.2.0 — " CT("tipInvalid") : Enabled ? "TabCopy 1.2.0 — " CT("tipActive") : "TabCopy 1.2.0 — " CT("tipDisabled")
}
RebuildTrayMenu() {
    global CompanionLangPref
    A_TrayMenu.Delete()
    A_TrayMenu.Add(CT("menuToggle"), Toggle)
    A_TrayMenu.Add(CT("menuStartup"), ToggleStartup)
    if StartupEnabled()
        A_TrayMenu.Check(CT("menuStartup"))
    langMenu := Menu()
    langMenu.Add(CT("menuLangAuto"), SelectLanguage.Bind("auto"))
    if CompanionLangPref = "auto"
        langMenu.Check(CT("menuLangAuto"))
    langMenu.Add()
    for item in CompanionSupportedLangs() {
        if item.featured {
            langMenu.Add(item.label, SelectLanguage.Bind(item.code))
            if CompanionLangPref = item.code
                langMenu.Check(item.label)
        }
    }
    langMenu.Add()
    for item in CompanionSupportedLangs() {
        if !item.featured {
            langMenu.Add(item.label, SelectLanguage.Bind(item.code))
            if CompanionLangPref = item.code
                langMenu.Check(item.label)
        }
    }
    A_TrayMenu.Add(CT("menuLang"), langMenu)
    A_TrayMenu.Add()
    A_TrayMenu.Add(CT("menuDiag"), ShowDiagnostic)
    A_TrayMenu.Add(CT("menuRecover"), RecoverHooks)
    A_TrayMenu.Add(CT("menuShortcuts"), ConfigureShortcuts)
    A_TrayMenu.Add(CT("menuReset"), ResetRegions)
    A_TrayMenu.Add(CT("menuHelp"), ShowHelp)
    A_TrayMenu.Add()
    A_TrayMenu.Add(CT("menuExit"), (*) => ExitApp(0))
}
SelectLanguage(code, *) {
    CompanionSetLang(code)
    RebuildTrayMenu()
    UpdateIconTip()
    try TrayTip(CT("langChanged"), "TabCopy PRO Companion")
}
; Cheap geometric prefilter only. Never call UI Automation inside #HotIf.
IsTabStripCandidate(c) {
    ; Supports horizontal top tab strip (Chrome/Edge/Brave/Opera/Vivaldi)
    ; and vertical sidebar tab bars (Edge/Brave/Vivaldi). UIA ProofWorker
    ; still strictly requires Tab/TabItem ancestry and rejects Document/Edit.
    return c && c.x >= 0 && c.x < c.w && c.y >= 0 && (c.y <= 70 || c.x <= 260 || c.x >= c.w-260)
}
Calibrate() {
    global Regions, Enabled, ConfigPath, LastDetection, BridgeConfigValid
    if !BridgeConfigValid {
        MsgBox(CT("fixConfigFirst"), "TabCopy PRO")
        return
    }
    c := Context()
    if !c || c.y < 7 || c.y > 55 || c.x < 40 || c.x > c.w-100 {
        MsgBox(CT("calibrateHint"), "TabCopy PRO")
        return
    }
    ClearIntent()
    Regions[c.key] := c.y
    try IniWrite(Round(c.y,2), ConfigPath, "Regions", c.key)
    catch {
        TrayTip(CT("calibrateSessionOnly"), "TabCopy PRO")
    }
    Enabled := true
    LastDetection := "manual-calibrated"
    UpdateIconTip()
    TrayTip(CT("calibrateSaved"), "TabCopy PRO")
}
; Only a completed left-click in a recognized or explicitly calibrated strip arms one operation.
; Hovering alone does not arm. Every other click clears the previous intent.
ClearIntent(*) {
    global ArmedHwnd, IntentHook, PressHwnd, Busy, CancelDispatch, IntentEpoch, Resolving, ResolvingHwnd, PressContext, ArmedClick, ResolvingClick, PendingCommand, LastDispatch
    ; A later click cannot interleave with invalidation of the previous epoch.
    wasCritical := A_IsCritical
    if !wasCritical
        Critical("On")
    try {
        if IsObject(PendingCommand)
            RecordOperation(PendingCommand.key, PendingCommand.operation " | cancelado: clique invalidado durante detecção")
        PendingCommand := 0
        ArmedClick := 0
        ResolvingClick := 0
        IntentEpoch += 1
        ProofCancel()
        Resolving := false
        ResolvingHwnd := 0
        PressContext := 0
        if IsSet(Busy) && Busy
            CancelDispatch := true
        ArmedHwnd := 0
        PressHwnd := 0
        if IsSet(IntentHook) && IsObject(IntentHook) && IntentHook.InProgress
            IntentHook.Stop()
    } finally {
        if !wasCritical
            Critical("Off")
    }
}
NewIntentHook() {
    ; New instance per click. No asynchronous callbacks may invalidate a
    ; later selection or race with Ctrl+C/V. Other keys end the guard.
    hook := InputHook("V L0 I1 T3")
    hook.KeyOpt("{All}", "E")
    hook.KeyOpt("{Ctrl}{LCtrl}{RCtrl}{Shift}{LShift}{RShift}{c}{v}{x}", "-E")
    ; Remove E from both VK and SC: options are cumulative in InputHook.
    hook.KeyOpt("{vk43}{vk56}{vk58}{vk11}{vkA2}{vkA3}{vk10}{vkA0}{vkA1}", "-E")
    for letter in ["c","v","x","LCtrl","RCtrl","LShift","RShift"] {
        sc := GetKeySC(letter)
        if sc
            hook.KeyOpt(Format("{{sc{:03X}}}",sc), "-E")
    }
    return hook
}
MouseDown() {
    global PressHwnd, Ready, Enabled, PressContext, LastDetection
    if !IsSet(Ready) || !Ready
        return
    ; Publish the down snapshot as one short Win32-only transition.
    ; Defer other AHK threads until PressContext and PressHwnd agree.
    ; No COM/UIA or KeyWait while critical.
    Critical("On")
    try {
        ClearIntent()
        if !Enabled
            return
        c := Context(true)
        if IsTabStripCandidate(c) {
            PressHwnd := c.hwnd
            PressContext := c
            LastDetection := "clique candidato"
        } else {
            LastDetection := "clique fora da faixa candidata"
        }
    } finally {
        Critical("Off")
    }
}
MouseUp() {
    global PressHwnd, ArmedHwnd, IntentHook, Ready, IntentEpoch, Resolving, LastDetection, Regions, PressContext, ResolvingHwnd, ArmedClick, ResolvingClick, PendingCommand
    if !IsSet(Ready) || !Ready || !IsSet(PressHwnd)
        return
    ; Eliminate the interval with neither a press nor a resolving guard.
    ; Defer AHK interruptions only through the cheap release validation and
    ; guard publication; the potentially slow semantic lookup is interruptible.
    Critical("On")
    epoch := IntentEpoch
    try {
        releasedAt := TickNow()
        pressedHwnd := PressHwnd
        down := PressContext
        PressHwnd := 0
        PressContext := 0
        c := Context(true)
        if !pressedHwnd || !IsTabStripCandidate(c) || c.hwnd != pressedHwnd {
            LastDetection := ClickFailureDetail("clique não concluído na mesma janela",down,c)
            return
        }
        ; All three shortcuts require an actual click, never a drag/hover.
        ; A manual fallback is valid only through its explicit region proof.
        if !SameClick(c,down) {
            LastDetection := ClickFailureDetail("arraste ou geometria mudou; clique não armado",down,c)
            return
        }
        c.releasedAt := releasedAt
        ResolvingHwnd := pressedHwnd
        ResolvingClick := c
        IntentHook := NewIntentHook()
        IntentHook.Start()
        hook := IntentHook
        Resolving := true
    } catch {
        if epoch = IntentEpoch {
            LastDetection := "falha ao iniciar guard"
            ClearIntent()
        }
        return
    } finally {
        Critical("Off")
    }
    ; Blank area retains the proven bounded native HTCAPTION path.
    ; All COM/UIA work for an actual tab runs in an isolated child process.
    if epoch != IntentEpoch
        return
    detection := DetectCaptionStrip(c,down)
    if detection.region {
        CompleteClickProof(epoch,detection)
        return
    }
    detection := DetectProvenBand(c,down)
    if detection.region {
        CompleteClickProof(epoch,detection)
        return
    }
    if !ProofStillCurrent(epoch) {
        CompleteClickProof(epoch,{status:"proof-context-lost",region:false})
        return
    }
    if ProofStart(c,epoch)
        return
    stillCurrent := ProofStillCurrent(epoch)
    if epoch = IntentEpoch && stillCurrent
        RecordProofFailure()
    CompleteClickProof(epoch,{status:stillCurrent ? "proof-start-failed" : "proof-context-lost",region:false})
}
ProofStillCurrent(epoch) {
    global IntentEpoch, Resolving, ResolvingClick, IntentHook
    if epoch != IntentEpoch || !Resolving || !IsObject(ResolvingClick)
        || !IsObject(IntentHook) || !IntentHook.InProgress
        return false
    return ClickStillCurrent(ResolvingClick, TickNow()-ResolvingClick.releasedAt <= 260)
}
DetectProvenBand(c,down) {
    global ProvenTabBands
    miss := {status:"no-proven-band",region:false}
    if !SameClick(c,down) || !ProvenTabBands.Has(c.hwnd)
        return miss
    band := ProvenTabBands[c.hwnd]
    if band.key != c.key || band.wx != c.wx || band.wy != c.wy || band.ww != c.ww || band.wh != c.wh
        return miss
    padLeft := Round(40 * c.dpi / 96)
    padRight := Round(140 * c.dpi / 96)
    r := {kind:"tab-band",hwnd:c.hwnd,key:c.key,wx:c.wx,wy:c.wy,ww:c.ww,wh:c.wh,left:c.wx+padLeft,right:c.wx+c.ww-padRight,top:band.top,bottom:band.bottom}
    if r.right <= r.left || !RegionContains(r,c) || !RegionContains(r,down)
        return miss
    return {status:"band-confirmed",region:r}
}
CompleteClickProof(epoch,detection,retries := 0) {
    global IntentEpoch, Resolving, ResolvingHwnd, ResolvingClick, IntentHook, Regions, ProvenTabBands, ArmedClick, ArmedHwnd, LastDetection, PendingCommand
    request := 0
    Critical("On")
    try {
        if epoch != IntentEpoch || !Resolving || !IsObject(ResolvingClick)
            return
        c := ResolvingClick, pressedHwnd := ResolvingHwnd, hook := IntentHook
        ; Optional legacy manual region only on explicit provider unavailability.
        if !detection.region && ManualFallbackAllowed(detection.status) && Regions.Has(c.key) {
            region := ManualRegion(c,Regions[c.key])
            if region {
                detection.region := region
                detection.status := "manual-saved (provider: " detection.status ")"
            }
        }
        region := detection.region
        LastDetection := DetectionDetail(detection,c)
        if hook.InProgress && region && BrowserHwnd() = pressedHwnd && RegionContains(region,c) && ClickStillCurrent(c) {
            ArmedClick := c
            ArmedHwnd := pressedHwnd
            Resolving := false
            ResolvingHwnd := 0
            ResolvingClick := 0
            if region.HasOwnProp("top") && region.HasOwnProp("bottom") && region.HasOwnProp("left") && region.HasOwnProp("right") && region.kind != "caption" && region.kind != "manual" && region.kind != "tab-band" {
                isTopHorizontal := region.top >= c.wy - 4 && region.bottom <= c.wy + Round(80 * c.dpi / 96) && (region.right - region.left) > (region.bottom - region.top)
                if isTopHorizontal {
                    if ProvenTabBands.Count >= 24 && !ProvenTabBands.Has(c.hwnd)
                        ProvenTabBands.Clear()
                    ProvenTabBands[c.hwnd] := {key:c.key,wx:c.wx,wy:c.wy,ww:c.ww,wh:c.wh,top:region.top,bottom:region.bottom}
                }
            }
            if IsObject(PendingCommand)
                request := PendingCommand
        } else if retries < 26 && hook.InProgress && region && RegionContains(region,c) && TickNow()-c.releasedAt <= 260 && ClickStillCurrent(c,true) {
            ; Inactive browser window click: crisp 10 ms polls (up to 260 ms) for OS foreground activation.
            SetTimer(CompleteClickProof.Bind(epoch,detection,retries+1),-10)
            return
        } else {
            if region
                LastDetection .= !hook.InProgress ? " | guard encerrado: " hook.EndReason : " | contexto mudou"
            ClearIntent()
        }
    } catch {
        if epoch = IntentEpoch {
            LastDetection := "proof-publication-error"
            ClearIntent()
        }
    } finally {
        Critical("Off")
    }
    ; A newer click invalidates the epoch before a pending command can run.
    if IsObject(request)
        Dispatch(request.operation,request.key,epoch)
}
ClickFailureDetail(reason,down,up) {
    if IsObject(down)
        reason .= " | Y inicial=" Round(down.y,1) " DIP | DPI=" down.dpi " | modo=" down.mode
    if IsObject(up) && IsObject(down)
        reason .= " | delta X/Y=" Round(up.x-down.x,1) "/" Round(up.y-down.y,1) " DIP"
    return reason
}
; Diagnostic metadata only; never read names, URL, titles or clipboard.
DetectionDetail(detection,c) {
    detail := detection.status " | Y=" Round(c.y,1) " DIP | DPI=" c.dpi " | modo=" c.mode
    if detection.HasOwnProp("firstStatus")
        detail .= " | 1ª consulta=" detection.firstStatus " (" detection.firstMs " ms)"
    if detection.HasOwnProp("roles")
        detail .= " | UIA=" (detection.roles = "" ? "-" : detection.roles) " | ms=" detection.elapsedMs
    return detail
}
; A proven click, its foreground window and generation remain the authority.
; The last valid completed click, never live pointer position, determines
; contextual eligibility for 3000 ms. No on-row extension or alternate route.
TickNow() {
    return DllCall("Kernel32\GetTickCount64","UInt64")
}
ClickWindowCurrent(click, allowActivating := false) {
    if !IsObject(click)
        return false
    try {
        if allowActivating {
            if !DllCall("User32\IsWindow", "Ptr", click.hwnd, "Int")
                return false
        } else if DllCall("User32\GetForegroundWindow", "Ptr") != click.hwnd {
            return false
        }
        WinGetClientPos(&wx,&wy,&ww,&wh,"ahk_id " click.hwnd)
        if wx != click.wx || wy != click.wy || ww != click.ww || wh != click.wh
            return false
        return DllCall("User32\GetDpiForWindow","Ptr",click.hwnd,"UInt") = click.dpi && WinGetMinMax("ahk_id " click.hwnd) = click.mode
    } catch {
        return false
    }
}
ClickStillCurrent(click, allowActivating := false) {
    return ClickWithinWindow(click,TickNow()) && ClickWindowCurrent(click,allowActivating)
}
TabIntent(key := "v") {
    global ArmedHwnd, IntentHook, ArmedClick, Ready, Enabled
    if !Ready || !Enabled || !IsSet(ArmedHwnd) || !ArmedHwnd || !IsSet(IntentHook) || !IsObject(IntentHook) || !IntentHook.InProgress
        return false
    return ClickStillCurrent(ArmedClick)
}
IntentActive() {
    global ArmedHwnd, IntentHook, Resolving
    return IsSet(ArmedHwnd) && IsSet(Resolving) && (ArmedHwnd || Resolving) && IsSet(IntentHook)
        && IsObject(IntentHook) && IntentHook.InProgress
}
ShortcutContext(key) {
    global Busy, DispatchKey, DispatchHwnd, Ready, Enabled, Resolving, PendingCommand
    if !Ready || !Enabled
        return false
    ; Suppress auto-repeat of the already captured shortcut while waiting.
    if IsSet(Busy) && Busy && DispatchKey = key && BrowserHwnd() = DispatchHwnd
        return true
    ; Same gate for C, X and V. A pending candidate reserves at most one
    ; command; it may only be delivered after the semantic region is proven.
    return Resolving ? PendingShortcutContext() : TabIntent(key)
}
PendingShortcutContext() {
    global Resolving, ResolvingClick, IntentHook
    if !Resolving || !IsObject(IntentHook) || !IntentHook.InProgress || !IsObject(ResolvingClick)
        return false
    ; The upper candidate is only provisional, not proof of a valid tab click.
    ; Allow OS foreground activation grace (<= 260 ms) when clicking an inactive browser window.
    return IsTabStripCandidate(ResolvingClick) && ClickStillCurrent(ResolvingClick, TickNow()-ResolvingClick.releasedAt <= 260)
}
RecordOperation(key,message) {
    global OperationLog, RecentOperations, LastDispatch, LastDetection
    LastDispatch := message
    OperationLog[key] := FormatTime(, "HH:mm:ss") " | " message " | detecção: " LastDetection
    entry := OperationLog[key]
    ; Fixed-size session-only record. No text, URLs, clipboard or window IDs.
    RecentOperations.Push(entry)
    if RecentOperations.Length > 12
        RecentOperations.RemoveAt(1)
}
NativeShortcut(key) {
    global ArmedHwnd, IntentHook, Resolving
    Critical("On")
    try {
        status := Resolving ? "reconhecimento pendente" : !ArmedHwnd ? "sem clique confirmado" : !IsObject(IntentHook) ? "sem guard" : !IntentHook.InProgress ? "guard encerrado: " IntentHook.EndReason : "janela inválida ou intenção de 3 s expirada"
        status .= NativeGeometry()
        RecordOperation(key, key " | nativo: " status)
        ClearIntent()
    } finally {
        Critical("Off")
    }
}
NativeGeometry() {
    global ArmedClick, ResolvingClick
    click := IsObject(ArmedClick) ? ArmedClick : ResolvingClick
    if !IsObject(click)
        return ""
    try {
        MouseGetPos(,&my)
        y := Round((my-click.wy)*96/click.dpi)
        age := click.HasOwnProp("releasedAt") ? TickNow()-click.releasedAt : -1
        return " | clique Y=" Round(click.y) " | cursor Y=" y " DIP | modo=" click.mode " | idade clique ms=" age
    } catch {
        return ""
    }
}
; Scroll and auxiliary clicks need to cancel only an outstanding intent.
; After the first cancellation, subsequent wheel ticks remain entirely native.
CancellationPending() {
    global Ready, Busy, CancelDispatch, PressHwnd, Resolving
    if !IsSet(Ready) || !Ready
        return false
    return IntentActive() || PressHwnd != 0 || Resolving || (Busy && !CancelDispatch)
}
; Only identify the hovered Chrome root in the hotkey predicate; expensive
; geometry is evaluated once in MouseDown, not on the keyboard hook path.
BrowserUnderPointer() {
    try {
        MouseGetPos(,,&under)
        if !under
            return false
        root := DllCall("User32\GetAncestor", "Ptr",under,"UInt",2,"Ptr")
        return root && IsSupportedBrowserWindow(root)
    } catch {
        return false
    }
}
MouseDownNeeded() {
    global Ready, Enabled
    return IsSet(Ready) && Ready && (CancellationPending() || (Enabled && BrowserUnderPointer()))
}
MouseUpNeeded() {
    global Ready, PressHwnd
    return IsSet(Ready) && Ready && PressHwnd != 0
}
Toggle(*) {
    global Enabled, Regions, BridgeConfigValid
    if !BridgeConfigValid {
        MsgBox(CT("fixConfigFirst"), "TabCopy PRO")
        return
    }
    ClearIntent()
    Enabled := !Enabled
    UpdateIconTip()
    TrayTip(Enabled ? CT("toggleOn") : CT("toggleOff"), "TabCopy PRO Companion")
}
StartupShortcutPath() {
    return A_Startup "\TabCopy PRO Companion.lnk"
}
LegacyStartupShortcutPath() {
    return A_Startup "\TabCopy PRO.lnk"
}
StartupEnabled() {
    global ConfigPath
    try return Trim(IniRead(ConfigPath, "General", "StartWithWindows", "1")) != "0"
    return true
}
ApplyStartupShortcut(on) {
    lnk := StartupShortcutPath()
    legacy := LegacyStartupShortcutPath()
    if FileExist(legacy)
        try FileDelete(legacy)
    if on {
        if A_IsCompiled {
            target := A_ScriptFullPath, args := "", icon := A_ScriptFullPath
        } else if FileExist(A_ScriptDir "\TabCopy.exe") {
            target := A_ScriptDir "\TabCopy.exe", args := "", icon := target
        } else {
            target := A_AhkPath, args := '"' A_ScriptFullPath '"'
            icon := FileExist(A_ScriptDir "\TabCopy.ico") ? A_ScriptDir "\TabCopy.ico" : ""
        }
        FileCreateShortcut(target, lnk, A_ScriptDir, args, "TabCopy PRO Companion", icon)
    } else if FileExist(lnk) {
        FileDelete(lnk)
    }
}
SyncStartupShortcut() {
    on := StartupEnabled()
    try ApplyStartupShortcut(on)
    try {
        if on
            A_TrayMenu.Check(CT("menuStartup"))
        else
            A_TrayMenu.Uncheck(CT("menuStartup"))
    }
}
ToggleStartup(*) {
    global ConfigPath
    next := !StartupEnabled()
    try {
        IniWrite(next ? "1" : "0", ConfigPath, "General", "StartWithWindows")
        ApplyStartupShortcut(next)
        SyncStartupShortcut()
        TrayTip(next ? CT("startupOn") : CT("startupOff"), "TabCopy PRO Companion")
    } catch Error as e {
        MsgBox(CT("startupErr") e.Message, "TabCopy PRO Companion", "Icon!")
    }
}
ResetRegions(*) {
    global Regions, ProvenTabBands, ConfigPath
    ClearIntent()
    Regions.Clear()
    ProvenTabBands.Clear()
    try {
        IniDelete(ConfigPath, "Regions")
        TrayTip(CT("resetDone"), "TabCopy PRO Companion")
    } catch {
        TrayTip(CT("resetSessionOnly"), "TabCopy PRO Companion")
    }
}
; Startup-only check across extracted folders; never closes an existing process.
; The stable AHK hotkey path is untouched. Manual closure is still required
; when an old instance hides behind another privilege level/title.
IsTabCopyWindowTitle(title) {
    return RegExMatch(title,"i)(?:^|[\\/])TabCopy\.(?:ahk|exe)(?:\s+-\s+AutoHotkey(?:\s+.*)?)?$") != 0
}
OtherTabCopyRunning() {
    previous := A_DetectHiddenWindows
    DetectHiddenWindows(true)
    try {
        for hwnd in WinGetList("ahk_class AutoHotkey") {
            if hwnd = A_ScriptHwnd
                continue
            try {
                if IsTabCopyWindowTitle(WinGetTitle("ahk_id " hwnd))
                    return true
            }
        }
    } finally {
        DetectHiddenWindows(previous)
    }
    return false
}
BridgeLettersAllowed(copy,paste,cut) {
    for letter in [copy,paste,cut] {
        ; Bitwarden standard Windows shortcuts: L autofill, Y activate, N lock.
        if !RegExMatch(letter,"^[A-Z]$") || letter = "L" || letter = "Y" || letter = "N"
            return false
    }
    return copy != paste && copy != cut && paste != cut
}
ReadLetter(name, fallback) {
    global ConfigPath
    try return StrUpper(Trim(IniRead(ConfigPath, "Shortcuts", name, fallback)))
    catch
        return fallback
}
ConfigureShortcuts(*) {
    global CopyLetter, PasteLetter, CutLetter, Enabled, ConfigPath, BridgeConfigValid
    a := InputBox(CT("inputCopy"), "TabCopy PRO", "w420", CopyLetter)
    if a.Result != "OK"
        return
    b := InputBox(CT("inputPaste"), "TabCopy PRO", "w420", PasteLetter)
    if b.Result != "OK"
        return
    cutInput := InputBox(CT("inputCut"), "TabCopy PRO", "w420", CutLetter)
    if cutInput.Result != "OK"
        return
    x := StrUpper(Trim(a.Value)), y := StrUpper(Trim(b.Value)), z := StrUpper(Trim(cutInput.Value))
    if !BridgeLettersAllowed(x,y,z) {
        MsgBox(CT("lettersInvalid"), "TabCopy PRO")
        return
    }
    ClearIntent()
    Enabled := false
    UpdateIconTip()
    CopyLetter := x, PasteLetter := y, CutLetter := z
    BridgeConfigValid := true
    try {
        IniWrite(x, ConfigPath, "Shortcuts", "Copy")
        IniWrite(y, ConfigPath, "Shortcuts", "Paste")
        IniWrite(z, ConfigPath, "Shortcuts", "Cut")
    } catch {
        MsgBox(CT("shortcutsSessionOnly"), "TabCopy PRO")
    }
    MsgBox(CT("shortcutsApplied"), "TabCopy PRO")
}
; Raw Win32 INPUT ABI: x64=40 bytes / union offset 8; x86=28 / offset 4.
; One batch, no automatic retry (could otherwise duplicate tabs).
BuildChord(letter, withShift := true, withCtrl := true) {
    vk := Ord(StrUpper(letter))
    keys := withCtrl
        ? (withShift ? [0xA2,0xA0,vk,vk,0xA0,0xA2] : [0xA2,vk,vk,0xA2])
        : (withShift ? [0xA0,vk,vk,0xA0] : [vk,vk])
    size := A_PtrSize = 8 ? 40 : 28
    offset := A_PtrSize = 8 ? 8 : 4
    buf := Buffer(size*keys.Length, 0)
    for i, code in keys {
        base := (i-1)*size
        scan := DllCall("User32\MapVirtualKeyW", "UInt", code, "UInt", 0, "UInt")
        NumPut("UInt", 1, buf, base)
        NumPut("UShort", code, buf, base+offset)
        NumPut("UShort", scan, buf, base+offset+2)
        NumPut("UInt", i > keys.Length/2 ? 2 : 0, buf, base+offset+4)
    }
    return {buf:buf, keys:keys, size:size, offset:offset}
}
SelfTest() {
    ; Configuration and title tests are pure; no browser discovery or injection.
    if !BridgeLettersAllowed("K","U","X") || !BridgeLettersAllowed("C","U","X") || BridgeLettersAllowed("L","U","X") || BridgeLettersAllowed("K","Y","X") || BridgeLettersAllowed("K","U","N") || BridgeLettersAllowed("K","U","K") || BridgeLettersAllowed("K","","X")
        throw Error("Configuração de registros internos inválida")
    if !IsTabCopyWindowTitle("C:\TabCopy\AutoHotkey\TabCopy.ahk - AutoHotkey v2.0.19") || IsTabCopyWindowTitle("C:\OutraFerramenta.ahk - AutoHotkey v2.0.19")
        throw Error("Identificação de instância anterior inválida")
    ; Pure role policy and calibration priority checks. No provider required.
    for role in [50018,50019,50020,50006,50025,50026,50033] {
        if !PassiveTabRole(role)
            throw Error("Papel passivo recusado")
    }
    for role in [50000,50004,50005,50021,50030,50032,50008] {
        if PassiveTabRole(role)
            throw Error("Papel interativo aceito")
    }
    if !ManualFallbackAllowed("uia-root-unavailable") || ManualFallbackAllowed("uia-interactive-boundary-50000") || ManualFallbackAllowed("uia-not-tab-role-50021") || ManualFallbackAllowed("uia-pid-mismatch")
        throw Error("Contingência manual inválida")
    for status in ["uia-point-unavailable","uia-not-tab-role-50032","uia-not-tab-role-50037","uia-native-root-unverified","uia-budget-exceeded"] {
        if !RootFallbackAllowed(status)
            throw Error("Contingência por raiz recusada")
    }
    for status in ["uia-interactive-boundary-50000","uia-interactive-boundary-50030","uia-pid-mismatch","uia-tab-rectangle-invalid","uia-not-tab-role-50021"] {
        if RootFallbackAllowed(status)
            throw Error("Contingência por raiz indevida")
    }
    if !RootContainerRole(50018) || !RootContainerRole(50037) || RootContainerRole(50030) || RootContainerRole(50000)
        throw Error("Hierarquia nativa inválida")
    ; Pure geometry regression checks, no UIA or keyboard events in startup test.
    sample := {hwnd:1,key:"DISPLAY-96-0",wx:100,wy:100,ww:800,wh:600,x:120,y:22,w:800,dpi:96,px:220,py:122}
    if !IsTabStripCandidate(sample) || IsTabStripCandidate(false)
        throw Error("Prefiltro de abas inválido")
    region := {kind:"auto",hwnd:1,key:sample.key,wx:100,wy:100,ww:800,wh:600,left:140,top:105,right:800,bottom:140}
    if !RootTabRect({l:140,t:105,r:800,b:140},sample) || RootTabRect({l:140,t:105,r:800,b:250},sample)
        || RootTabRect({l:230,t:105,r:800,b:140},sample)
        throw Error("Retângulo de aba por raiz inválido")
    proof := {status:"auto-confirmed",region:region,roles:"50019",elapsedMs:5}
    roundtrip := ProofWireDecode(ProofWireEncode(42,proof),42,sample)
    if !roundtrip || !RegionContains(roundtrip.region,sample) || ProofWireDecode(ProofWireEncode(42,proof),43,sample)
        throw Error("Protocolo de prova isolada inválido")
    reqSample := {hwnd:1,key:"DISPLAY-96-0",wx:100,wy:100,ww:800,wh:600,x:120,y:22,w:800,dpi:96,mode:0,px:220,py:122,releasedAt:10000}
    reqDecoded := ProofRequestDecode(ProofRequestEncode(42,reqSample))
    if !reqDecoded || reqDecoded.epoch != 42 || reqDecoded.c.hwnd != 1 || reqDecoded.c.px != 220
        throw Error("Protocolo de requisição do worker inválido")
    if !RegionContains(region,sample) || !ManualRegion(sample,22)
        throw Error("Região de abas inválida")
    shifted := {hwnd:1,key:"DISPLAY-96-0",wx:100,wy:100,ww:800,wh:600,x:129,y:30,w:800,dpi:96,px:229,py:130}
    if !CaptionCandidate(sample) || !SameClick(sample,sample) || !SameClick(sample,shifted) || CaptionLParam(-1,-2) != 0xFFFEFFFF
        throw Error("Prefiltro de espaço vazio inválido")
    captionRegion := {kind:"caption",hwnd:1,key:sample.key,wx:100,wy:100,ww:800,wh:600,center:22}
    if !RegionContains(captionRegion,sample)
        throw Error("Região de espaço vazio inválida")
    sample.x := 700
    if CaptionCandidate(sample) || RegionContains(captionRegion,sample)
        throw Error("Controles da janela não excluídos")
    sample.x := 120
    sample.py := 141
    if RegionContains(region,sample)
        throw Error("Limite de região inválido")
    sample.py := 122, sample.ww := 900
    if RegionContains(region,sample)
        throw Error("Geometria antiga aceita")
    recent := {releasedAt:10000}
    if !ClickWithinWindow(recent,10000) || !ClickWithinWindow(recent,12999) || !ClickWithinWindow(recent,13000) || ClickWithinWindow(recent,13001) || ClickWithinWindow(recent,9999)
        throw Error("Validade de 3 s da intenção inválida")
    if ClickWithinWindow(0,10000) || ClickWithinWindow({},10000)
        throw Error("Intenção sem clique aceito")
    if !SourceClipboardReady(-1,0) || SourceClipboardReady(42,42) || SourceClipboardReady(42,0) || SourceClipboardReady(0,42) || !SourceClipboardReady(42,43)
        throw Error("Proteção de clipboard inválida")
    for letter in ["K","U","X"] {
        chord := BuildChord(letter)
        if chord.buf.Size != chord.size*6
            throw Error("Tamanho INPUT inválido")
        for i,vk in [0xA2,0xA0,Ord(letter),Ord(letter),0xA0,0xA2] {
            base := (i-1)*chord.size
            if NumGet(chord.buf,base,"UInt") != 1 || NumGet(chord.buf,base+chord.offset,"UShort") != vk || NumGet(chord.buf,base+chord.offset+4,"UInt") != (i>3 ? 2 : 0)
                throw Error("Evento INPUT inválido")
        }
        fastChord := BuildChord(letter, true, false)
        if fastChord.buf.Size != fastChord.size*4
            throw Error("Tamanho INPUT rápido inválido")
        for i,vk in [0xA0,Ord(letter),Ord(letter),0xA0] {
            base := (i-1)*fastChord.size
            if NumGet(fastChord.buf,base,"UInt") != 1 || NumGet(fastChord.buf,base+fastChord.offset,"UShort") != vk || NumGet(fastChord.buf,base+fastChord.offset+4,"UInt") != (i>2 ? 2 : 0)
                throw Error("Evento INPUT rápido inválido")
        }
    }
}
SendChord(letter) {
    ; Always emit the complete 6-event atomic Ctrl+Shift+Letter chord with
    ; hardware scan codes so Chromium never drops fast Ctrl+C/X/V taps.
    chord := BuildChord(letter, true, true)
    keys := chord.keys, buf := chord.buf, size := chord.size
    n := DllCall("User32\SendInput", "UInt", keys.Length, "Ptr", buf.Ptr, "Int", size, "UInt")
    err := n = keys.Length ? 0 : A_LastError
    ; If a partial insertion occurs, release only keys we may have injected.
    if n > 0 && n < keys.Length {
        for i, vk in keys {
            if i > keys.Length/2 && !GetKeyState(Format("vk{:02X}",vk), "P")
                DllCall("User32\keybd_event", "UChar", vk, "UChar", 0, "UInt", 2, "UPtr", 0)
        }
    }
    return {sent:n, expected:keys.Length, error:err}
}
WaitRelease(key) {
    global CancelDispatch
    ; Wait only for interfering modifiers (Alt/Shift/Win). Normal Ctrl+C/X/V
    ; dispatches in 0 ms without forcing the user to release Ctrl first.
    deadline := TickNow()+1200
    for heldKey in ["LAlt","RAlt","LShift","RShift","LWin","RWin"] {
        if !GetKeyState(heldKey,"P")
            continue
        remaining := deadline-TickNow()
        if CancelDispatch || remaining <= 0 || !KeyWait(heldKey,"T" (remaining/1000))
            return false
    }
    for modifier in ["LAlt","RAlt","LShift","RShift","LWin","RWin"] {
        if GetKeyState(modifier,"P")
            return false
    }
    return !CancelDispatch
}
ClipboardSequence() {
    try {
        return DllCall("User32\GetClipboardSequenceNumber","UInt")
    } catch {
        return 0
    }
}
WaitClipboardFresh(previous, hwnd, maxMs := 700) {
    global CancelDispatch
    if SourceClipboardReady(previous, ClipboardSequence())
        return true
    if previous <= 0
        return false
    deadline := TickNow()+maxMs
    while TickNow() < deadline {
        if CancelDispatch || BrowserHwnd() != hwnd
            return false
        Sleep(5)
        if SourceClipboardReady(previous, ClipboardSequence())
            return true
    }
    return SourceClipboardReady(previous, ClipboardSequence())
}
Dispatch(operation, key, expectedEpoch := 0) {
    global CopyLetter, PasteLetter, CutLetter, LastDispatch, Busy, DispatchKey, DispatchHwnd, CancelDispatch, Resolving, PendingCommand, IntentEpoch, ArmedClick, IntentHook, SourceClipboardSeq
    ; Bind the command to the proven click, not a fresh foreground window
    ; which could differ after #HotIf. Publish Busy before yielding.
    Critical("On")
    try {
        if Busy {
            if DispatchKey != key
                RecordOperation(key, operation " | cancelado: outro envio em andamento")
            return
        }
        if expectedEpoch && expectedEpoch != IntentEpoch
            return
        ; Reserve the accepted command until the proven epoch consumes it.
        ; A second hotkey cannot take its place in the resume interval.
        if !Resolving && IsObject(PendingCommand) && !expectedEpoch
            return
        if Resolving {
            ; The hotkey can interrupt MouseUp while COM is resolving. Return
            ; immediately so that thread can resume. Keep only the first command.
            if !IsObject(PendingCommand) {
                if !PendingShortcutContext() {
                    RecordOperation(key, operation " | cancelado: contexto pendente mudou")
                    return
                }
                PendingCommand := {operation:operation,key:key}
                if operation != "paste"
                    SourceClipboardSeq := ClipboardSequence()
                RecordOperation(key, operation " | aguardando reconhecimento do clique")
            }
            return
        }
        if expectedEpoch {
            if !IsObject(PendingCommand)
                return
            PendingCommand := 0
        }
        ; Consume intent immediately, before sending or waiting.
        intended := TabIntent(key)
        ; Revalidate queued commands using the exact same deadline and proof.
        ; No accepted-route bypass after expiry or a newer click.
        target := IsObject(ArmedClick) ? ArmedClick.hwnd : 0
        savedClick := intended && IsObject(ArmedClick) ? ArmedClick : 0
        if operation != "paste"
            SourceClipboardSeq := ClipboardSequence()
        RecordOperation(key, operation " | interceptado | intenção: " (intended ? "clique" : "não"))
        ClearIntent()
        DispatchKey := key
        DispatchHwnd := target
        CancelDispatch := false
        Busy := true
    } finally {
        Critical("Off")
    }
    try {
        hwnd := DispatchHwnd
        if !hwnd {
            RecordOperation(key, operation " | cancelado: sem janela ativa")
            return
        }
        if !intended {
            RecordOperation(key, operation " | cancelado: intenção não confirmada")
            TrayTip("Clique na barra de abas e repita o atalho. Atalho não enviado à extensão.", "TabCopy")
            return
        }
        ; An intercepted shortcut must never be replayed as native copy/cut
        ; if its intent expired between #HotIf and dispatch. For paste, replay
        ; only positively identified ordinary clipboard content, never a packet.
        if !WaitRelease(key) {
            RecordOperation(key, operation " | cancelado: teclas permaneceram pressionadas")
            return
        }
        if CancelDispatch || BrowserHwnd() != hwnd {
            RecordOperation(key, operation " | cancelado: janela ativa mudou")
            return
        }
        native := false
        if operation = "paste" {
            if !WaitClipboardFresh(SourceClipboardSeq, hwnd, 700) {
                RecordOperation(key, "paste | cancelado: clipboard ainda não confirmado")
                TrayTip(CT("waitClipboard"), "TabCopy PRO")
                return
            }
            if CancelDispatch || BrowserHwnd() != hwnd {
                RecordOperation(key, "paste | cancelado: janela ativa mudou")
                return
            }
            before := ClipboardSequence()
            try native := SubStr(A_Clipboard,1,9) != "TABCOPY::"
            catch {
                RecordOperation(key, "paste | cancelado: clipboard indisponível")
                return
            }
            after := ClipboardSequence()
            ; A changed sequence is necessary but not sufficient to prove
            ; publication of the most recent source command. Never dispatch a
            ; known unchanged packet after a captured C/X; no retry or poll.
            if !before || !after || !SourceClipboardReady(SourceClipboardSeq,after) || before != after {
                RecordOperation(key, "paste | cancelado: clipboard ainda não confirmado ou alterado")
                TrayTip(CT("waitClipboard"), "TabCopy PRO")
                return
            }
        }
        ; Clipboard access can block: revalidate cancellation/focus AFTER
        ; reading it, immediately before any replay or internal command.
        if CancelDispatch || BrowserHwnd() != hwnd {
            RecordOperation(key, operation " | cancelado: contexto mudou durante preparação")
            return
        }
        if operation = "paste" {
            ; Revalidate the read immediately before dispatch. No saved text.
            if after && ClipboardSequence() != after {
                RecordOperation(key, "paste | cancelado: clipboard mudou antes do envio")
                return
            }
        }
        if native {
            SourceClipboardSeq := -1
            SendEvent("^v")
            RecordOperation(key, operation " | nativo: clipboard comum")
            return
        }
        letter := operation = "copy" ? CopyLetter : operation = "cut" ? CutLetter : PasteLetter
        if operation != "paste"
            SourceClipboardSeq := ClipboardSequence()
        if CancelDispatch || BrowserHwnd() != hwnd {
            RecordOperation(key, operation " | cancelado: janela mudou antes do envio")
            return
        }
        if operation = "paste" {
            if ClipboardSequence() != after {
                RecordOperation(key, "paste | cancelado: clipboard mudou antes do envio")
                return
            }
            SourceClipboardSeq := -1
        }
        result := SendChord(letter)
        RecordOperation(key, operation " | TabCopy | SendInput " result.sent "/" result.expected " | erro Win32 " result.error)
        if result.sent != result.expected
            TrayTip(CT("incompleteSend"), "TabCopy PRO")
        else if !CancelDispatch && IsObject(savedClick) && BrowserHwnd() = hwnd {
            ; Keep the 3-second tab-strip intent alive for rapid consecutive Ctrl+C/X/V
            ; presses until the user clicks elsewhere, scrolls, switches windows, or types.
            Critical("On")
            try {
                if !CancelDispatch && !Resolving && !ArmedHwnd && ClickStillCurrent(savedClick) && BrowserHwnd() = hwnd {
                    ArmedClick := savedClick
                    ArmedHwnd := hwnd
                    IntentHook := NewIntentHook()
                    IntentHook.Start()
                }
            } finally {
                Critical("Off")
            }
        }
    } catch Error as e {
        RecordOperation(key, operation " | falha local: " Type(e))
        TrayTip(CT("localError"), "TabCopy PRO")
    } finally {
        ; A fast subsequent shortcut must not observe Busy=false before the
        ; old target and key are cleared, or lose its newly published target.
        Critical("On")
        try {
            DispatchKey := ""
            DispatchHwnd := 0
            Busy := false
        } finally {
            Critical("Off")
        }
    }
}
YesNoText(v) {
    return v ? CT("yes") : CT("no")
}
ShowDiagnostic(*) {
    global Enabled, Regions, LastDispatch, CopyLetter, PasteLetter, CutLetter, ArmedHwnd, LastDetection, OperationLog, RecentOperations, BridgeConfigValid, ProofStarts, ProofWarmHits, ProofTimeouts, ProofFailures, CompanionLang
    recent := ""
    for entry in RecentOperations
        recent .= entry "`n"
    c := Context()
    contextText := c ? "Browser OK; X/Y DIP: " Round(c.x) "/" Round(c.y) " | DPI: " c.dpi " | calibrated: " YesNoText(Regions.Has(c.key)) " | intent: " YesNoText(TabIntent()) : "Cursor outside active browser window."
    MsgBox("AHK " A_AhkVersion " | TabCopy PRO 1.2.0 (" CompanionLang ")`nActive: " YesNoText(Enabled) " | Intent: " YesNoText(IntentActive()) " | Regions: " Regions.Count "`nProofs: " ProofStarts " (warm: " ProofWarmHits ") | timeouts: " ProofTimeouts " | failures: " ProofFailures "`nConfig: " (BridgeConfigValid ? CT("valid") : CT("invalidDisabled")) "`nShortcuts: Copy Ctrl+Shift+" CopyLetter " | Paste Ctrl+Shift+" PasteLetter " | Cut Ctrl+Shift+" CutLetter "`n" contextText "`nDetection: " LastDetection "`nC: " OperationLog["c"] "`nV: " OperationLog["v"] "`nX: " OperationLog["x"] "`n`nRecent:`n" recent, CT("diagTitle"))
}
ShowHelp(*) {
    MsgBox(CT("helpBody"), "TabCopy PRO Companion")
}
RecoverHooks(*) {
    global LastDetection
    ; Explicit maintenance only: Windows can silently drop low-level hooks.
    ; Never use periodic force-reinstall or manipulate hooks of other programs.
    ClearIntent()
    try {
        InstallKeybdHook(true,true)
        InstallMouseHook(true,true)
        LastDetection := "capture-reinstalled"
        TrayTip(CT("hooksOk"), "TabCopy PRO Companion")
    } catch {
        LastDetection := "capture-reinstall-failed"
        TrayTip(CT("hooksFail"), "TabCopy PRO Companion")
    }
}
#HotIf IntentActive()
~$c::ClearIntent()
~$v::ClearIntent()
~$x::ClearIntent()
~$+c::ClearIntent()
~$+v::ClearIntent()
~$+x::ClearIntent()
~$^+c::ClearIntent()
~$^+v::ClearIntent()
~$^+x::ClearIntent()
#HotIf BrowserHwnd()
$^!t::Calibrate()
#HotIf ShortcutContext("c")
$^c::Dispatch("copy", "c")
#HotIf ShortcutContext("v")
$^v::Dispatch("paste", "v")
#HotIf ShortcutContext("x")
$^x::Dispatch("cut", "x")
#HotIf Ready && Enabled && BrowserHwnd()
~$^c::NativeShortcut("c")
~$^v::NativeShortcut("v")
~$^x::NativeShortcut("x")
#HotIf MouseDownNeeded()
~*LButton::MouseDown()
#HotIf MouseUpNeeded()
~*LButton Up::MouseUp()
#HotIf CancellationPending()
~*RButton::ClearIntent()
~*MButton::ClearIntent()
~*XButton1::ClearIntent()
~*XButton2::ClearIntent()
~*WheelUp::ClearIntent()
~*WheelDown::ClearIntent()
#HotIf
