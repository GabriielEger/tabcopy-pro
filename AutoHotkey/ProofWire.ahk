#Requires AutoHotkey v2.0
; Versioned, bounded numeric IPC. No keyboard, clipboard, browser mutation.
ProofFields() {
    return ["hwnd","key","wx","wy","ww","wh","x","y","w","dpi","mode","px","py","releasedAt"]
}
ProofArgumentString(c) {
    out := ""
    for name in ProofFields()
        out .= " " ((name = "x" || name = "y" || name = "w") ? Format("{:.8f}",c.%name%) : c.%name%)
    return out
}
ProofReadClick(args) {
    fields := ProofFields()
    if args.Length != fields.Length+2
        return false
    c := {}
    for i,name in fields {
        value := args[i+2]
        if name = "key" {
            if !RegExMatch(value,"^[A-Za-z0-9_-]{1,100}$")
                return false
            c.%name% := value
        } else {
            if !RegExMatch(value,"^-?\d{1,16}(?:\.\d{1,10})?$")
                return false
            c.%name% := Number(value)
        }
    }
    return c.hwnd > 0 && c.dpi > 0 && c.ww > 0 && c.wh > 0 && c.w > 0 ? c : false
}
ProofRequestEncode(epoch,c) {
    out := "TC3R|" epoch
    for name in ProofFields()
        out .= "|" ((name = "x" || name = "y" || name = "w") ? Format("{:.8f}",c.%name%) : c.%name%)
    return out
}
ProofRequestDecode(wire) {
    f := StrSplit(wire,"|")
    fields := ProofFields()
    if f.Length != fields.Length+2 || f[1] != "TC3R" || !RegExMatch(f[2],"^\d{1,16}$")
        return false
    c := ProofReadClick(f)
    return c ? {epoch:Number(f[2]),c:c} : false
}
ProofWireEncode(epoch,d) {
    r := d.region
    status := d.status
    roles := d.HasOwnProp("roles") ? d.roles : ""
    ms := d.HasOwnProp("elapsedMs") ? Max(0,Min(Integer(d.elapsedMs),999999999)) : 0
    first := d.HasOwnProp("firstStatus") ? d.firstStatus : ""
    firstMs := d.HasOwnProp("firstMs") ? Max(0,Min(Integer(d.firstMs),999999999)) : 0
    return "TC33|" epoch "|" status "|" (r ? 1 : 0) "|" (r ? r.left : 0) "|" (r ? r.top : 0)
        . "|" (r ? r.right : 0) "|" (r ? r.bottom : 0) "|" roles "|" ms "|" first "|" firstMs
}
ProofWireDecode(wire,epoch,c) {
    f := StrSplit(wire,"|")
    if f.Length != 12 || f[1] != "TC33" || !RegExMatch(f[2],"^\d{1,16}$") || Number(f[2]) != epoch
        return false
    if !RegExMatch(f[3],"^[a-z0-9-]{1,64}$") || !RegExMatch(f[4],"^[01]$")
        || !RegExMatch(f[9],"^[0-9>]{0,3072}$") || !RegExMatch(f[10],"^\d{1,10}$")
        || !RegExMatch(f[11],"^[a-z0-9 /-]{0,150}$") || !RegExMatch(f[12],"^\d{1,10}$")
        return false
    Loop 4 {
        if !RegExMatch(f[A_Index+4],"^-?\d{1,10}$")
            return false
    }
    region := false
    if f[4] = "1" {
        if f[3] != "auto-confirmed" && f[3] != "root-tab-confirmed"
            return false
        rect := {l:Number(f[5]),t:Number(f[6]),r:Number(f[7]),b:Number(f[8])}
        if !RootTabRect(rect,c)
            return false
        region := {kind:"auto",hwnd:c.hwnd,key:c.key,wx:c.wx,wy:c.wy,ww:c.ww,wh:c.wh,
            left:rect.l,top:rect.t,right:rect.r,bottom:rect.b}
    } else if f[3] = "auto-confirmed" || f[3] = "root-tab-confirmed" {
        return false
    }
    result := {status:f[3],region:region,roles:f[9],elapsedMs:Number(f[10])}
    if f[11] != "" {
        result.firstStatus := f[11]
        result.firstMs := Number(f[12])
    }
    return result
}

SendCopyData(target,tag,wire,timeoutMs := 400) {
    data := Buffer(StrPut(wire,"UTF-16"),0)
    StrPut(wire,data,"UTF-16")
    cds := Buffer(A_PtrSize*3,0)
    NumPut("UPtr",tag,cds,0)
    NumPut("UInt",data.Size,cds,A_PtrSize)
    NumPut("Ptr",data.Ptr,cds,2*A_PtrSize)
    return DllCall("User32\SendMessageTimeoutW","Ptr",target,"UInt",0x4A,"Ptr",A_ScriptHwnd,
        "Ptr",cds.Ptr,"UInt",3,"UInt",timeoutMs,"UPtr*",&result := 0,"Ptr")
}

SendProof(parent,wire) {
    return SendCopyData(parent,0x54433333,wire,400)
}
