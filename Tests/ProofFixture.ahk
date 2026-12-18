#Requires AutoHotkey v2.0
#SingleInstance Off
#NoTrayIcon
#Include %A_ScriptDir%\..\AutoHotkey\TabStrip.ahk
#Include %A_ScriptDir%\..\AutoHotkey\ProofWire.ahk
Regions := Map()
; Synthetic data ONLY. Not part of the production entry point.
try {
    parent := Number(A_Args[1]), epoch := Number(A_Args[2])
    c := ProofReadClick(A_Args)
    if !c
        ExitApp(2)
    if c.mode = 90
        Sleep(10000) ; deliberately wedged worker
    if c.mode = 91
        epoch += 1 ; forged/stale generation
    rect := {left:c.px-10,top:c.py-10,right:c.px+10,bottom:c.py+10}
    SendProof(parent,ProofWireEncode(epoch,{status:"auto-confirmed",region:rect,roles:"50019",elapsedMs:1}))
} catch {
    ExitApp(2)
}
ExitApp(0)
TickNow() => DllCall("Kernel32\GetTickCount64","UInt64")
