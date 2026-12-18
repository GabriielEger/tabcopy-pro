#Requires AutoHotkey v2.0
; UIA is consulted only after a deliberate click in the top candidate region.
; No page traversal, polling, forced accessibility flags, or UIA inside #HotIf.
; Interfaces: IUIAutomation2 (timeouts), IUIAutomationElement, IUIAutomationTreeWalker.
InitConfig() {
    global ConfigPath, Regions
    old := ConfigPath
    try {
        localDir := EnvGet("LOCALAPPDATA")
        if localDir != "" {
            DirCreate(localDir "\TabCopy")
            ConfigPath := localDir "\TabCopy\Keyboard.ini"
            if !FileExist(ConfigPath) && FileExist(old) {
                for name in ["Copy","Paste","Cut"] {
                    value := IniRead(old,"Shortcuts",name,"")
                    if RegExMatch(value,"i)^[A-Z]$")
                        IniWrite(StrUpper(value),ConfigPath,"Shortcuts",name)
                }
            }
        }
    } catch {
        ConfigPath := old
    }
    try {
        for line in StrSplit(IniRead(ConfigPath,"Regions"),"`n","`r") {
            pair := StrSplit(line,"=",,2)
            if pair.Length = 2 && RegExMatch(pair[1],"^[A-Za-z0-9_-]+$") && IsNumber(pair[2]) {
                center := Number(pair[2])
                if center >= 7 && center <= 55
                    Regions[pair[1]] := center
            }
        }
    }
}
RegionContains(r,c) {
    if !c || c.hwnd != r.hwnd || c.key != r.key || c.wx != r.wx || c.wy != r.wy || c.ww != r.ww || c.wh != r.wh
        return false
    if r.kind = "caption"
        return CaptionCandidate(c) && Abs(c.y-r.center) <= 10
    if r.kind = "manual"
        return c.x >= 40 && c.x <= c.w-100 && c.y >= 0 && c.y <= 55 && Abs(c.y-r.center) <= 16
    return c.px >= r.left && c.px < r.right && c.py >= r.top && c.py < r.bottom
}
; Pure click deadline; monotonic time from actual release, never proof or hover.
; Caller must separately establish a valid completed click and window proof.
ClickWithinWindow(click, now) {
    return IsObject(click) && click.HasOwnProp("releasedAt")
        && now >= click.releasedAt && now-click.releasedAt <= 3000
}
; -1: session did not capture a source command; 0: sequence unknown.
; Any changed nonzero sequence is only a lower-bound freshness check.
SourceClipboardReady(previous, current) {
    return previous = -1 || (previous > 0 && current > 0 && current != previous)
}
ManualRegion(c,center) {
    r := {kind:"manual",hwnd:c.hwnd,key:c.key,wx:c.wx,wy:c.wy,ww:c.ww,wh:c.wh,center:center}
    return RegionContains(r,c) ? r : false
}
; The blank horizontal tab-row is often exposed as HTCAPTION rather
; than a UIA Tab. Do not infer it from coordinates alone. Reject resize edges,
; the top border, window controls and drags. The caption band is heuristic;
; native hit-test is required at the actual click, never inside #HotIf.
CaptionCandidate(c) {
    if !c
        return false
    minY := c.HasOwnProp("mode") && c.mode = 1 ? 1 : 6
    return c.y >= minY && c.y <= 56 && c.x >= 48 && c.x <= c.w-140
}
SameClick(c,down) {
    return c && down && c.hwnd = down.hwnd && c.key = down.key
        && c.wx = down.wx && c.wy = down.wy && c.ww = down.ww && c.wh = down.wh
        && Abs(c.x-down.x) <= 10 && Abs(c.y-down.y) <= 10
}
CaptionLParam(px,py) {
    return (px & 0xFFFF) | ((py & 0xFFFF) << 16)
}
DetectCaptionStrip(c,down) {
    miss := {status:"not-caption",region:false}
    if !CaptionCandidate(c) || !SameClick(c,down)
        return miss
    ; WM_NCHITTEST (0x84) uses signed 16-bit screen coordinates.
    if c.px < -32768 || c.px > 32767 || c.py < -32768 || c.py > 32767
        return miss
    try {
        hit := 0
        ok := DllCall("User32\SendMessageTimeoutW", "Ptr",c.hwnd,"UInt",0x84,"UPtr",0,
            "Ptr",CaptionLParam(c.px,c.py),"UInt",3,"UInt",50,"UPtr*",&hit,"Ptr")
        if !ok || hit != 2 ; HTCAPTION only, never HTCLIENT/buttons/resize edges
            return miss
        region := {kind:"caption",hwnd:c.hwnd,key:c.key,wx:c.wx,wy:c.wy,ww:c.ww,wh:c.wh,center:c.y}
        return {status:"caption-confirmed",region:region}
    } catch {
        return miss
    }
}
; UIA_TabControlTypeId=50018, UIA_TabItemControlTypeId=50019.
; Accept a real TabItem (or Tab list) without requiring a particular
; intermediate hierarchy. Verify the exact root from ElementFromHandle;
; reject Document/Edit/interactive children before reaching it.
; UIA TabItem can contain Image, Text and Pane (Microsoft TabItem tree).
; Chrome may also expose neutral Group/Custom wrappers. A wrapper alone
; never proves a tab. Only a bounded, containing Tab/TabItem with the exact
; browser root proves the click; unknown/interactive roles before proof deny.
PassiveTabRole(role) {
    return role = 50018 || role = 50019 || role = 50020 || role = 50006
        || role = 50025 || role = 50026 || role = 50033
}
; Optional persisted calibration is a provider-unavailable contingency,
; not an override of a known non-tab, wrong root, PID, or interactive control.
ManualFallbackAllowed(status) {
    return status = "uia-point-unavailable" || status = "uia-root-unavailable"
        || status = "uia-error-create" || status = "uia-error-point" || status = "uia-error-root"
}
TabProof(status,region,roles,started) {
    trace := ""
    for role in roles
        trace .= (trace = "" ? "" : ">") role
    return {status:status,region:region,roles:trace,elapsedMs:A_TickCount-started}
}
DetectTabStrip(c, warmUia := 0) {
    element := 0, walker := 0, rootElement := 0
    stage := "create"
    started := A_TickCount, roles := []
    deadline := started + 750 ; soft total budget, no polling or delay
    try {
        if IsObject(warmUia) {
            uia := warmUia
        } else {
            uia := ComObject("{E22AD333-B25F-460C-83D0-0581107395C9}","{34723AFF-0C9D-49D0-9896-7AB52DF8CD8A}")
            ComCall(61,uia,"UInt",250)
            ComCall(63,uia,"UInt",250)
        }
        stage := "point"
        point := Buffer(8,0)
        NumPut("Int",c.px,"Int",c.py,point)
        ComCall(7,uia,"Int64",NumGet(point,0,"Int64"),"Ptr*",&element)
        if !element || A_TickCount > deadline
            return TabProof("uia-point-unavailable",false,roles,started)
        pidExpected := WinGetPID("ahk_id " c.hwnd)
        ComCall(20,element,"Int*",&pid := 0)
        if pid != pidExpected
            return TabProof("uia-pid-mismatch",false,roles,started)
        ; Prove the initial control is passive BEFORE requesting the root.
        ; Otherwise a root-provider failure could hide an explicit Button/Edit
        ; rejection and accidentally allow a saved calibration.
        stage := "role"
        ComCall(21,element,"Int*",&firstRole := 0)
        roles.Push(firstRole)
        if firstRole = 50030 || firstRole = 50004 || firstRole = 50000 || firstRole = 50005
            return TabProof("uia-interactive-boundary-" firstRole,false,roles,started)
        if !PassiveTabRole(firstRole)
            return TabProof("uia-not-tab-role-" firstRole,false,roles,started)
        stage := "root"
        ComCall(6,uia,"Ptr",c.hwnd,"Ptr*",&rootElement)
        ComCall(16,uia,"Ptr*",&walker) ; RawViewWalker preserves native ancestry.
        if !rootElement || !walker
            return TabProof("uia-root-unavailable",false,roles,started)
        stage := "ancestry"
        region := false
        verifiedWindow := false
        requiresItem := false
        ; Bound the walk; prefer the clicked TabItem rectangle over the
        ; TabList rectangle, which can be larger or absent in some layouts.
        Loop 16 {
            if A_TickCount > deadline
                return TabProof("uia-budget-exceeded",false,roles,started)
            if A_Index = 1 {
                role := firstRole
            } else {
                ComCall(21,element,"Int*",&role := 0)
                roles.Push(role)
            }
            ; Explicit boundaries always deny, even if a Tab was found.
            if role = 50030 || role = 50004 || role = 50000 || role = 50005
                return TabProof("uia-interactive-boundary-" role,false,roles,started)
            ; Evaluate the entire *passive* path before deciding. Never
            ; authorize a generic wrapper, close button, menu, or page alone.
            if !region && !PassiveTabRole(role)
                return TabProof("uia-not-tab-role-" role,false,roles,started)
            ; New neutral wrappers require an actual TabItem ancestor.
            ; Do not broaden the old TabList proof to a group header or
            ; arbitrary pane inside the strip.
            if !region && (role = 50025 || role = 50026 || role = 50033)
                requiresItem := true
            if !region && role = 50018 && requiresItem
                return TabProof("uia-wrapper-no-tab-item",false,roles,started)
            if !region && (role = 50018 || role = 50019) {
                ComCall(20,element,"Int*",&pid := 0)
                if pid != pidExpected
                    return TabProof("uia-tab-pid-mismatch",false,roles,started)
                rect := Buffer(16,0)
                ComCall(43,element,"Ptr",rect.Ptr)
                l := NumGet(rect,0,"Int"), t := NumGet(rect,4,"Int")
                r := NumGet(rect,8,"Int"), b := NumGet(rect,12,"Int")
                if !TabRectValid(l,t,r,b,c)
                    return TabProof("uia-tab-rectangle-invalid",false,roles,started)
                candidateRegion := {kind:"auto",hwnd:c.hwnd,key:c.key,wx:c.wx,wy:c.wy,ww:c.ww,wh:c.wh,left:l,top:t,right:r,bottom:b}
                if !RegionContains(candidateRegion,c)
                    return TabProof("uia-point-outside-tab",false,roles,started)
                region := candidateRegion
            }
            ; Compare identity with the actual native root, not merely the
            ; first ancestor with UIA_WindowControlTypeId (may be virtual).
            ComCall(3,uia,"Ptr",element,"Ptr",rootElement,"Int*",&same := 0)
            if same {
                verifiedWindow := true
                break
            }
            ; Preserve the prior valid native Window/HWND proof as well.
            if role = 50032 {
                ComCall(36,element,"Ptr*",&nativeHwnd := 0)
                if nativeHwnd = c.hwnd {
                    verifiedWindow := true
                    break
                }
                if nativeHwnd
                    return TabProof("uia-other-native-window",false,roles,started)
            }
            parent := 0
            ComCall(3,walker,"Ptr",element,"Ptr*",&parent)
            if !parent
                break
            ObjRelease(element)
            element := parent
        }
        if !region
            return TabProof("uia-no-tab-ancestor",false,roles,started)
        if !verifiedWindow || A_TickCount > deadline
            return TabProof("uia-native-root-unverified",false,roles,started)
        return TabProof("auto-confirmed",region,roles,started)
    } catch {
        return TabProof("uia-error-" stage,false,roles,started)
    } finally {
        if element
            ObjRelease(element)
        if walker
            ObjRelease(walker)
        if rootElement
            ObjRelease(rootElement)
    }
}

; Cycle 032: point-hit failure does not always mean absence of a native tab.
; Only incomplete/generic observations may proceed to the independent,
; root-scoped native TabList/TabItem proof. Never override a positive denial.
RootFallbackAllowed(status) {
    return ManualFallbackAllowed(status)
        || status = "uia-no-tab-ancestor" || status = "uia-native-root-unverified"
        || status = "uia-wrapper-no-tab-item" || status = "uia-budget-exceeded"
        || status = "uia-error-role" || status = "uia-error-ancestry"
        || status = "uia-not-tab-role-50032" || status = "uia-not-tab-role-50037"
}
RootContainerRole(role) {
    ; Group, Custom, Pane, Window, TitleBar, TabList only.
    return role = 50026 || role = 50025 || role = 50033
        || role = 50032 || role = 50037 || role = 50018
}
TabRectValid(l,t,r,b,c) {
    scale := c.dpi/96
    if r <= l || b <= t || b-t > 70*scale
        return false
    topDip := c.y+(t-c.py)/scale
    botDip := c.y+(b-c.py)/scale
    if topDip >= -12 && botDip <= 75
        return true
    ; Vertical/sidebar tab bars (Edge, Brave, Vivaldi, Firefox/Zen):
    ; strictly bounded to tab height (<= 70 DIP) and sidebar width (<= 320 DIP).
    return (c.x <= 260 || c.x >= c.w-260) && (r-l) <= 320*scale && topDip >= -12
}
RootRectContains(rect,c) {
    return rect.r > rect.l && rect.b > rect.t
        && c.px >= rect.l && c.px < rect.r && c.py >= rect.t && c.py < rect.b
}
RootTabRect(rect,c) {
    return RootRectContains(rect,c) && TabRectValid(rect.l,rect.t,rect.r,rect.b,c)
}
ReadUiaRect(node, cached := false) {
    buf := Buffer(16,0)
    ; IUIAutomationElement CurrentBoundingRectangle / CachedBoundingRectangle.
    ComCall(cached ? 75 : 43,node,"Ptr",buf.Ptr)
    return {l:NumGet(buf,0,"Int"),t:NumGet(buf,4,"Int"),
        r:NumGet(buf,8,"Int"),b:NumGet(buf,12,"Int")}
}
RootSearchAlive(st) {
    return TickNow() <= st.deadline && st.visited <= 512 && st.current.Call()
}
RootSearchChildren(node,c,st,cache,condition,depth,inList,inItem) {
    if depth > 12 || !RootSearchAlive(st) {
        st.status := "root-budget-or-context"
        return false
    }
    children := 0
    try {
        ; TreeScope_Children only. No document subtree, desktop search or FindAll
        ; descendants. Cached metadata keeps sibling scanning local and bounded.
        ComCall(8,node,"Int",2,"Ptr",condition,"Ptr",cache,"Ptr*",&children)
        if !children {
            st.status := "root-children-unavailable"
            return false
        }
        ComCall(3,children,"Int*",&length := 0)
        if length < 0 || length > 512-st.visited {
            st.status := "root-budget-or-context"
            return false
        }
        Loop length {
            if TickNow() > st.deadline {
                st.status := "root-budget-or-context"
                return false
            }
            st.visited += 1
            child := 0
            try {
                ComCall(4,children,"Int",A_Index-1,"Ptr*",&child)
                if !child {
                    st.status := "root-child-unavailable"
                    return false
                }
                rect := ReadUiaRect(child,true)
                if !RootRectContains(rect,c)
                    continue
                ComCall(70,child,"Int*",&offscreen := 0)
                if offscreen
                    continue
                ComCall(52,child,"Int*",&pid := 0)
                ComCall(53,child,"Int*",&role := 0)
                ComCall(68,child,"Ptr*",&native := 0)
                st.roles.Push(role)
                ; Every intersecting branch must be native to the same window.
                ; A sibling overlay/interactive child is a veto, not a fallback.
                if pid != st.pid || (native && native != c.hwnd) {
                    st.status := "root-foreign-branch"
                    return false
                }
                if role = 50019 {
                    if !inList || inItem || !RootTabRect(rect,c) || st.item {
                        st.status := "root-ambiguous-tab"
                        return false
                    }
                    ; Keep one ref until the complete sibling scan is finished.
                    ObjAddRef(child)
                    st.item := child
                    st.rect := rect
                    if !RootSearchChildren(child,c,st,cache,condition,depth+1,true,true)
                        return false
                } else if RootContainerRole(role) {
                    if !RootSearchChildren(child,c,st,cache,condition,depth+1,inList || role = 50018,inItem)
                        return false
                } else if inItem && (role = 50020 || role = 50006) {
                    ; Text/image leaves can represent a tab label or favicon.
                    ; Inspect their children too, so a nested button cannot hide.
                    if !RootSearchChildren(child,c,st,cache,condition,depth+1,true,true)
                        return false
                } else {
                    ; Never walk into Document, Edit, Toolbar, menu, button,
                    ; unknown role, group header text or another actionable area.
                    st.status := "root-blocked-role-" role
                    return false
                }
            } finally {
                if child
                    ObjRelease(child)
            }
        }
        if !RootSearchAlive(st) {
            st.status := "root-budget-or-context"
            return false
        }
        return true
    } finally {
        if children
            ObjRelease(children)
    }
}
DetectNativeTabFromRoot(c,current,warmUia := 0) {
    started := A_TickCount
    st := {status:"root-no-tab-proof",roles:[],visited:0,item:0,rect:0,
        pid:0,current:current,deadline:Min(c.releasedAt+2700,TickNow()+1200)}
    root := 0, cache := 0, condition := 0, scanStarted := false
    try {
        if !RootSearchAlive(st)
            return TabProof("root-budget-or-context",false,st.roles,started)
        if IsObject(warmUia) {
            uia := warmUia
        } else {
            uia := ComObject("{E22AD333-B25F-460C-83D0-0581107395C9}","{34723AFF-0C9D-49D0-9896-7AB52DF8CD8A}")
            ComCall(61,uia,"UInt",250)
            ComCall(63,uia,"UInt",250)
        }
        ComCall(6,uia,"Ptr",c.hwnd,"Ptr*",&root)
        if !root
            return TabProof("root-provider-unavailable",false,st.roles,started)
        st.pid := WinGetPID("ahk_id " c.hwnd)
        ComCall(20,root,"Int*",&pid := 0)
        ComCall(36,root,"Ptr*",&native := 0)
        if pid != st.pid || native != c.hwnd
            return TabProof("root-identity-mismatch",false,st.roles,started)
        ; Cache only role, PID, physical bounds, visibility and native HWND.
        ; Names, titles, values, text and URLs are never requested.
        ComCall(20,uia,"Ptr*",&cache)
        ComCall(21,uia,"Ptr*",&condition)
        if !cache || !condition
            return TabProof("root-provider-unavailable",false,st.roles,started)
        for property in [30002,30003,30001,30022,30020]
            ComCall(3,cache,"Int",property)
        scanStarted := true
        if !RootSearchChildren(root,c,st,cache,condition,0,false,false)
            return TabProof(st.status,false,st.roles,started)
        if !st.item
            return TabProof("root-no-tab-proof",false,st.roles,started)
        ; The scan itself may span layout changes. Re-read the chosen item
        ; after all containing siblings were inspected; never use stale bounds.
        ComCall(20,st.item,"Int*",&pid := 0)
        ComCall(21,st.item,"Int*",&role := 0)
        ComCall(38,st.item,"Int*",&offscreen := 0)
        rect := ReadUiaRect(st.item)
        old := st.rect
        if pid != st.pid || role != 50019 || offscreen || !RootTabRect(rect,c)
            || rect.l != old.l || rect.t != old.t || rect.r != old.r || rect.b != old.b
            return TabProof("root-tab-changed",false,st.roles,started)
        if !RootSearchAlive(st)
            return TabProof("root-budget-or-context",false,st.roles,started)
        region := {kind:"auto",hwnd:c.hwnd,key:c.key,wx:c.wx,wy:c.wy,ww:c.ww,wh:c.wh,
            left:rect.l,top:rect.t,right:rect.r,bottom:rect.b}
        return TabProof("root-tab-confirmed",region,st.roles,started)
    } catch {
        ; Initial provider failure is absence of evidence. Any failure after
        ; scanning starts is inconclusive and cannot authorize manual bypass.
        return TabProof(scanStarted ? "root-provider-error" : "root-provider-unavailable",false,st.roles,started)
    } finally {
        if st.item
            ObjRelease(st.item)
        if condition
            ObjRelease(condition)
        if cache
            ObjRelease(cache)
        if root
            ObjRelease(root)
    }
}
