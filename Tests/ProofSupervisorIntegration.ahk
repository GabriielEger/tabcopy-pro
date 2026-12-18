#Requires AutoHotkey v2.0
#SingleInstance Off
#NoTrayIcon
#Include %A_ScriptDir%\..\AutoHotkey\TabStrip.ahk
#Include %A_ScriptDir%\..\AutoHotkey\ProofWire.ahk
#Include %A_ScriptDir%\..\AutoHotkey\ProofSupervisor.ahk
; Windows-only integration: actual CreateProcess/WM_COPYDATA/job/timer/cleanup.
; No Chrome, clipboard or hooks. Run from AHK v2; exit code 0 indicates pass.
global Regions := Map(), ResolvingClick := 0, TestEpoch := 0, Result := 0
ProofInit()
try {
    ; Successful cold launches repeated with one failure and recovery.
    Loop 10 {
        BeginTest(0)
        WaitResult("auto-confirmed",3500)
    }
    BeginTest(90)
    WaitResult("proof-timeout",4000)
    BeginTest(91)
    WaitResult("proof-timeout",4000)
    BeginTest(90)
    old := TestEpoch
    Sleep(100)
    ProofCancel()
    BeginTest(0)
    WaitResult("auto-confirmed",3500)
    if TestEpoch = old || IsObject(ProofState) || ProofTimeouts != 2
        throw Error("Estado de supervisão incorreto")
    ExitApp(0)
} catch Error as e {
    MsgBox("Teste IPC falhou: " e.Message " | linha " e.Line,"TabCopy")
    ExitApp(1)
}
BeginTest(mode) {
    global ResolvingClick, TestEpoch, Result
    TestEpoch += 1
    Result := 0
    ResolvingClick := {hwnd:1,key:"TEST-96-0",wx:100,wy:100,ww:800,wh:600,x:120,y:22,w:800,
        dpi:96,mode:mode,px:220,py:122,releasedAt:TickNow()}
    if !ProofStart(ResolvingClick,TestEpoch,A_ScriptDir "\ProofFixture.ahk")
        throw Error("Não iniciou processo")
}
WaitResult(expected,limit) {
    global Result
    deadline := TickNow()+limit
    while !IsObject(Result) && TickNow()<deadline
        Sleep(10)
    if !IsObject(Result) || Result.status != expected
        throw Error("Resultado esperado: " expected)
}
TickNow() => DllCall("Kernel32\GetTickCount64","UInt64")
ProofStillCurrent(epoch) {
    global TestEpoch, ResolvingClick
    return epoch=TestEpoch && ClickWithinWindow(ResolvingClick,TickNow())
}
CompleteClickProof(epoch,detection) {
    global Result, TestEpoch
    if epoch=TestEpoch
        Result := detection
}
