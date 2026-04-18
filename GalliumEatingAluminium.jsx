import { useState, useRef, useCallback } from "react";

/* ═══════════════════════════════════════
   LAYER 1 · MODEL — Data structures & seed
   ═══════════════════════════════════════ */
const BLOCKS = ["A", "B"];
const FLOORS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const CATS = [
  { id: "plumbing",    l: "Plumbing",     e: "🔧" },
  { id: "electrical",  l: "Electrical",   e: "⚡" },
  { id: "cleaning",    l: "Cleaning",     e: "🧹" },
  { id: "security",    l: "Security",     e: "🛡️" },
  { id: "internet",    l: "WiFi / Net",   e: "📶" },
  { id: "furniture",   l: "Furniture",    e: "🪑" },
  { id: "ac",          l: "AC / Heat",    e: "❄️" },
  { id: "pest",        l: "Pest Control", e: "🐛" },
  { id: "noise",       l: "Noise",        e: "🔊" },
  { id: "other",       l: "Other",        e: "📋" },
];
const PRIOS = ["Low", "Medium", "High", "Critical"];

const SC = {
  "Pending":     { c: "#FFB800", bg: "rgba(255,184,0,.18)",  i: "⏳" },
  "In Progress": { c: "#007AFF", bg: "rgba(0,122,255,.18)",  i: "🔄" },
  "Resolved":    { c: "#34C759", bg: "rgba(52,199,89,.18)",  i: "✅" },
  "Rejected":    { c: "#FF3B30", bg: "rgba(255,59,48,.18)",  i: "❌" },
};
const PC = {
  "Low":      { c: "#34C759", bg: "rgba(52,199,89,.18)" },
  "Medium":   { c: "#FFB800", bg: "rgba(255,184,0,.18)" },
  "High":     { c: "#FF9500", bg: "rgba(255,149,0,.18)" },
  "Critical": { c: "#FF3B30", bg: "rgba(255,59,48,.18)" },
};

let _nid = 5;
const gid  = () => `GEA-${String(_nid++).padStart(3, "0")}`;
const now  = () => new Date().toISOString();
const fdt  = d  => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const fdts = d  => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const SEED = [
  { id: "GEA-001", block: "A", floor: 3, room: "304", category: "electrical", priority: "High",
    status: "In Progress", title: "Power outlet not working",
    description: "The power outlet near the study table has stopped working completely. Cannot charge laptop or use any devices.",
    createdAt: "2026-04-15T10:30:00", photos: [], assignedTo: "Electrical Team",
    studentName: "Arjun Sharma", studentId: "STU2024001",
    tl: [
      { d: "2026-04-15T10:30:00", a: "Complaint submitted",                by: "Arjun Sharma" },
      { d: "2026-04-15T14:00:00", a: "Assigned to Electrical Team",         by: "Admin" },
      { d: "2026-04-16T09:00:00", a: "Technician scheduled for Apr 17 AM",  by: "Electrical Team" },
    ] },
  { id: "GEA-002", block: "B", floor: 7, room: "702", category: "plumbing", priority: "Critical",
    status: "Pending", title: "Bathroom pipe leaking badly",
    description: "Water dripping from bathroom pipe under sink for 2 days. Situation is worsening.",
    createdAt: "2026-04-16T08:15:00", photos: [], assignedTo: null,
    studentName: "Priya Patel", studentId: "STU2024045",
    tl: [{ d: "2026-04-16T08:15:00", a: "Complaint submitted", by: "Priya Patel" }] },
  { id: "GEA-003", block: "A", floor: 1, room: "105", category: "cleaning", priority: "Low",
    status: "Resolved", title: "Common area not cleaned",
    description: "Floor 1 common area hasn't been cleaned in 3 days. Trash is accumulating.",
    createdAt: "2026-04-13T16:00:00", photos: [], assignedTo: "Housekeeping",
    studentName: "Rahul Singh", studentId: "STU2024089",
    tl: [
      { d: "2026-04-13T16:00:00", a: "Complaint submitted",        by: "Rahul Singh" },
      { d: "2026-04-13T17:30:00", a: "Assigned to Housekeeping",   by: "Admin" },
      { d: "2026-04-14T09:00:00", a: "Area cleaned and sanitized", by: "Housekeeping" },
      { d: "2026-04-14T09:15:00", a: "Marked as Resolved",         by: "Admin" },
    ] },
  { id: "GEA-004", block: "B", floor: 5, room: "508", category: "internet", priority: "Medium",
    status: "In Progress", title: "WiFi very weak on floor 5",
    description: "Router on Block B floor 5 giving poor signal since yesterday evening.",
    createdAt: "2026-04-17T11:00:00", photos: [], assignedTo: "IT Support",
    studentName: "Sneha Reddy", studentId: "STU2024123",
    tl: [
      { d: "2026-04-17T11:00:00", a: "Complaint submitted",          by: "Sneha Reddy" },
      { d: "2026-04-17T13:00:00", a: "IT team investigating router",  by: "Admin" },
    ] },
];

/* ═══════════════════════════════════
   LAYER 2 · HELPERS — Style utilities
   ═══════════════════════════════════ */
const glass = (a = 0.08, b = 20) => ({
  background: `rgba(255,255,255,${a})`,
  backdropFilter: `blur(${b}px)`,
  WebkitBackdropFilter: `blur(${b}px)`,
  border: "1px solid rgba(255,255,255,0.14)",
});
const T = { w: "#fff", m: "rgba(255,255,255,.55)", d: "rgba(255,255,255,.32)" };
const BLUE = "#007AFF"; const PURPLE = "#5856D6";
const iBase = { outline: "none", fontFamily: "'Outfit',sans-serif", color: "#fff",
  background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.13)", borderRadius: 12 };

/* ═══════════════════════════════════
   LAYER 3 · VIEW — Micro components
   ═══════════════════════════════════ */
const Styles = () => (
  <style dangerouslySetInnerHTML={{ __html: `
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
    *{box-sizing:border-box;margin:0;padding:0}
    body,#root{width:100%;min-height:100vh;font-family:'Outfit',-apple-system,sans-serif}
    ::-webkit-scrollbar{width:5px}
    ::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px}
    input,select,textarea{outline:none;font-family:'Outfit',sans-serif}
    @keyframes float{0%,100%{transform:translateY(0) rotate(0deg)}40%{transform:translateY(-22px) rotate(4deg)}70%{transform:translateY(10px) rotate(-3deg)}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
    @keyframes slideL{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:translateX(0)}}
    @keyframes popIn{0%{opacity:0;transform:scale(.85)}70%{transform:scale(1.04)}100%{opacity:1;transform:scale(1)}}
    @keyframes slideDown{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
    @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
    @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(0,122,255,.3)}50%{box-shadow:0 0 42px rgba(0,122,255,.65)}}
    .ani-up{animation:fadeUp .4s ease forwards}
    .ani-l{animation:slideL .3s ease forwards}
    .ani-pop{animation:popIn .35s ease forwards}
    .ani-down{animation:slideDown .3s ease forwards}
    .hover-lift{transition:transform .18s ease,box-shadow .18s ease}
    .hover-lift:hover{transform:translateY(-3px);box-shadow:0 22px 55px rgba(0,0,0,.45)!important}
    .hover-bright{transition:filter .15s ease,transform .15s ease}
    .hover-bright:hover{filter:brightness(1.12);transform:scale(1.02)}
    .nav-item{transition:all .18s ease}
    .nav-item:hover{background:rgba(255,255,255,.1)!important;transform:translateX(4px)}
    .row-hover{transition:background .15s ease}
    .row-hover:hover{background:rgba(255,255,255,.08)!important;cursor:pointer}
    .upload-zone{transition:all .2s ease}
    .upload-zone:hover{background:rgba(0,122,255,.1)!important;border-color:rgba(0,122,255,.5)!important}
  `}} />
);

const Bg = () => (
  <div style={{ position: "fixed", inset: 0, zIndex: 0,
    background: "linear-gradient(140deg,#060B18 0%,#0C1A2E 45%,#071525 75%,#0A1420 100%)", overflow: "hidden" }}>
    {[
      { c: "rgba(0,122,255,.13)", s: 520, top: "-8%",  left: "-6%",  d: "0s",  dur: 9 },
      { c: "rgba(88,86,214,.10)", s: 380, top: "25%",  right: "-8%", d: "2s",  dur: 12 },
      { c: "rgba(52,199,89,.07)", s: 280, bottom: "8%", left: "28%", d: "5s",  dur: 10 },
      { c: "rgba(255,184,0,.06)", s: 240, top: "55%",  right: "18%", d: "3s",  dur: 14 },
    ].map((o, i) => (
      <div key={i} style={{
        position: "absolute", width: o.s, height: o.s, borderRadius: "50%",
        background: `radial-gradient(circle, ${o.c}, transparent 70%)`,
        top: o.top, left: o.left, right: o.right, bottom: o.bottom,
        filter: "blur(50px)", animation: `float ${o.dur}s ease-in-out infinite`, animationDelay: o.d,
      }} />
    ))}
    <div style={{
      position: "absolute", inset: 0,
      backgroundImage: "linear-gradient(rgba(255,255,255,.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.018) 1px,transparent 1px)",
      backgroundSize: "56px 56px",
    }} />
  </div>
);

const SBadge = ({ s }) => {
  const c = SC[s] || SC["Pending"];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px",
      borderRadius: 20, fontSize: 11, fontWeight: 700, color: c.c, background: c.bg,
      border: `1px solid ${c.c}40` }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: c.c, flexShrink: 0,
        animation: s === "Pending" || s === "In Progress" ? "pulse 1.4s infinite" : "none" }} />
      {s}
    </span>
  );
};
const PBadge = ({ p }) => {
  const c = PC[p] || PC["Medium"];
  return <span style={{ padding: "2px 9px", borderRadius: 20, fontSize: 11, fontWeight: 700, color: c.c, background: c.bg }}>{p}</span>;
};
const Toast = ({ t }) => !t ? null : (
  <div className="ani-down" style={{
    position: "fixed", top: 20, right: 20, zIndex: 9999,
    ...glass(.14, 28), padding: "12px 18px", borderRadius: 12, color: "#fff", fontSize: 13, fontWeight: 500,
    display: "flex", alignItems: "center", gap: 10, maxWidth: 310,
    borderLeft: `3px solid ${t.type === "success" ? "#34C759" : t.type === "error" ? "#FF3B30" : BLUE}`,
    boxShadow: "0 12px 40px rgba(0,0,0,.45)",
  }}>
    {t.type === "success" ? "✅" : t.type === "error" ? "❌" : "ℹ️"} {t.msg}
  </div>
);

/* ═══════════════════════
   LOGIN SCREEN
   ═══════════════════════ */
const LoginScreen = ({ onLogin }) => {
  const [f, setF] = useState({ id: "", pw: "", role: "student" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const upd = k => e => setF(p => ({ ...p, [k]: e.target.value }));

  const submit = () => {
    if (!f.id || !f.pw) { setErr("Please fill in all fields"); return; }
    setErr(""); setLoading(true);
    setTimeout(() => { onLogin({ id: f.id, name: f.role === "admin" ? "Admin User" : f.id, role: f.role }); setLoading(false); }, 1100);
  };

  return (
    <div className="ani-up" style={{ minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", padding: 20, position: "relative", zIndex: 1 }}>
      <div className="ani-pop" style={{ width: "100%", maxWidth: 400, ...glass(.1, 28),
        borderRadius: 24, padding: "40px 36px", boxShadow: "0 32px 80px rgba(0,0,0,.55)" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 70, height: 70, borderRadius: 20, margin: "0 auto 14px",
            background: `linear-gradient(135deg,${BLUE},${PURPLE})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 32, boxShadow: "0 10px 30px rgba(0,122,255,.45)",
            animation: "glow 3s ease-in-out infinite" }}>🏢</div>
          <div style={{ color: "#fff", fontSize: 18, fontWeight: 800, letterSpacing: "-.4px" }}>Gallium Eating Aluminium</div>
          <div style={{ color: T.m, fontSize: 12, marginTop: 4 }}>Hostel Complaint Management · v1.0</div>
        </div>
        {/* Role toggle */}
        <div style={{ display: "flex", ...glass(.06), borderRadius: 12, padding: 4, marginBottom: 18, gap: 4 }}>
          {["student", "admin"].map(r => (
            <button key={r} onClick={() => setF(p => ({ ...p, role: r }))} style={{
              flex: 1, padding: "8px 0", borderRadius: 9, border: "none", cursor: "pointer",
              fontFamily: "'Outfit',sans-serif", fontSize: 13, fontWeight: 600,
              background: f.role === r ? `linear-gradient(135deg,${BLUE},${PURPLE})` : "transparent",
              color: f.role === r ? "#fff" : T.m, transition: "all .2s ease",
            }}>
              {r === "student" ? "👤 Student" : "⚙️ Admin"}
            </button>
          ))}
        </div>
        {/* Fields */}
        {[
          { k: "id",  label: f.role === "admin" ? "Admin ID" : "Student ID", ph: f.role === "admin" ? "admin@hostel" : "STU2024001", t: "text" },
          { k: "pw",  label: "Password", ph: "••••••••", t: "password" },
        ].map(fi => (
          <div key={fi.k} style={{ marginBottom: 14 }}>
            <label style={{ color: T.m, fontSize: 11, fontWeight: 700, display: "block", marginBottom: 5,
              textTransform: "uppercase", letterSpacing: ".5px" }}>{fi.label}</label>
            <input type={fi.t} placeholder={fi.ph} value={f[fi.k]} onChange={upd(fi.k)}
              onKeyDown={e => e.key === "Enter" && submit()}
              style={{ ...iBase, width: "100%", padding: "11px 14px", fontSize: 14 }} />
          </div>
        ))}
        {err && <p style={{ color: "#FF3B30", fontSize: 12, textAlign: "center", marginBottom: 10 }}>{err}</p>}
        <button onClick={submit} className="hover-bright" disabled={loading} style={{
          width: "100%", padding: "13px 0", borderRadius: 12, border: "none", cursor: "pointer",
          background: loading ? "rgba(0,122,255,.45)" : `linear-gradient(135deg,${BLUE},${PURPLE})`,
          color: "#fff", fontFamily: "'Outfit',sans-serif", fontSize: 15, fontWeight: 800,
          boxShadow: "0 5px 22px rgba(0,122,255,.4)",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          {loading ? <><span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⚙️</span> Signing in…</> : "Sign In →"}
        </button>
        <p style={{ color: T.d, fontSize: 11, textAlign: "center", marginTop: 14 }}>Demo: enter any credentials to proceed</p>
      </div>
    </div>
  );
};

/* ═══════════════════
   SIDEBAR
   ═══════════════════ */
const Sidebar = ({ scr, setSrc, user, isAdmin, onLogout, open, setOpen }) => {
  const nav = [
    { id: "dashboard",    l: "Dashboard",     e: "⊞" },
    { id: "newComplaint", l: "New Complaint",  e: "＋" },
    { id: "complaints",   l: "All Complaints", e: "📋" },
    ...(isAdmin ? [{ id: "admin", l: "Admin Panel", e: "⚙️" }] : []),
    { id: "analytics",   l: "Analytics",      e: "📊" },
  ];
  return (
    <div style={{ width: open ? 232 : 56, ...glass(.07, 18),
      borderRight: "1px solid rgba(255,255,255,.09)", display: "flex", flexDirection: "column",
      transition: "width .3s ease", overflow: "hidden", flexShrink: 0 }}>
      {/* Logo row */}
      <div style={{ padding: "18px 12px", borderBottom: "1px solid rgba(255,255,255,.08)", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0,
          background: `linear-gradient(135deg,${BLUE},${PURPLE})`,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>🏢</div>
        {open && <div className="ani-l"><div style={{ color: "#fff", fontSize: 12, fontWeight: 800 }}>GEA</div>
          <div style={{ color: T.d, fontSize: 9.5 }}>v1.0.0 Release</div></div>}
      </div>
      {/* User */}
      {open && <div className="ani-l" style={{ padding: "10px 14px", borderBottom: "1px solid rgba(255,255,255,.07)", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg,#34C759,#007AFF)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 12, fontWeight: 800, color: "#fff" }}>{(user?.name || "U")[0].toUpperCase()}</div>
        <div><div style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>{user?.name}</div>
          <div style={{ color: T.d, fontSize: 10 }}>{isAdmin ? "Administrator" : user?.id}</div></div>
      </div>}
      {/* Nav */}
      <nav style={{ padding: "10px 7px", flex: 1 }}>
        {nav.map(n => (
          <button key={n.id} onClick={() => setSrc(n.id)} className="nav-item" style={{
            width: "100%", padding: open ? "9px 11px" : "9px 0",
            borderRadius: 10, border: "none", cursor: "pointer", marginBottom: 3,
            display: "flex", alignItems: "center", gap: 9,
            justifyContent: open ? "flex-start" : "center",
            background: scr === n.id ? "rgba(0,122,255,.22)" : "transparent",
            border: scr === n.id ? "1px solid rgba(0,122,255,.3)" : "1px solid transparent",
            color: scr === n.id ? "#fff" : T.m,
            fontFamily: "'Outfit',sans-serif", fontSize: 13, fontWeight: scr === n.id ? 600 : 400,
          }}>
            <span style={{ fontSize: 15, flexShrink: 0 }}>{n.e}</span>
            {open && <span className="ani-l">{n.l}</span>}
          </button>
        ))}
      </nav>
      {/* Bottom */}
      <div style={{ padding: "8px 7px", borderTop: "1px solid rgba(255,255,255,.07)" }}>
        <button onClick={onLogout} className="nav-item" style={{
          width: "100%", padding: open ? "9px 11px" : "9px 0", borderRadius: 10,
          border: "none", cursor: "pointer", background: "transparent",
          display: "flex", alignItems: "center", gap: 9, justifyContent: open ? "flex-start" : "center",
          color: "#FF3B30", fontFamily: "'Outfit',sans-serif", fontSize: 13,
        }}>
          <span style={{ fontSize: 15 }}>🚪</span>
          {open && <span>Logout</span>}
        </button>
        <button onClick={() => setOpen(o => !o)} style={{
          width: "100%", padding: "7px 0", borderRadius: 10, border: "none",
          background: "transparent", color: T.d, cursor: "pointer", fontSize: 13, marginTop: 2,
        }}>{open ? "◀" : "▶"}</button>
      </div>
    </div>
  );
};

/* ═══════════════════
   DASHBOARD
   ═══════════════════ */
const Dashboard = ({ data, setSrc, setModal }) => {
  const stats = [
    { l: "Total",       v: data.length,                                           e: "📋", c: BLUE },
    { l: "Pending",     v: data.filter(c => c.status === "Pending").length,       e: "⏳", c: "#FFB800" },
    { l: "In Progress", v: data.filter(c => c.status === "In Progress").length,   e: "🔄", c: BLUE },
    { l: "Resolved",    v: data.filter(c => c.status === "Resolved").length,      e: "✅", c: "#34C759" },
  ];
  const recent  = [...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const crit    = data.filter(c => c.priority === "Critical" && c.status !== "Resolved");
  return (
    <div className="ani-up" style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, letterSpacing: "-.5px", marginBottom: 4 }}>Dashboard</h1>
      <p style={{ color: T.m, fontSize: 13, marginBottom: 22 }}>
        {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </p>
      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 24 }}>
        {stats.map((s, i) => (
          <div key={i} className="hover-lift" style={{ ...glass(.08), borderRadius: 16, padding: "18px 20px",
            boxShadow: "0 8px 28px rgba(0,0,0,.22)", animationDelay: `${i * .07}s` }}>
            <div style={{ fontSize: 26, marginBottom: 10 }}>{s.e}</div>
            <div style={{ color: s.c, fontSize: 30, fontWeight: 800, lineHeight: 1 }}>{s.v}</div>
            <div style={{ color: T.m, fontSize: 12, marginTop: 5 }}>{s.l}</div>
          </div>
        ))}
      </div>
      {/* Two-col */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 18 }}>
        {/* Recent */}
        <div style={{ ...glass(.08), borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}>Recent Complaints</span>
            <button onClick={() => setSrc("complaints")} style={{
              background: "rgba(0,122,255,.2)", border: "1px solid rgba(0,122,255,.4)",
              color: BLUE, borderRadius: 8, padding: "3px 11px", cursor: "pointer",
              fontSize: 11, fontWeight: 700, fontFamily: "'Outfit',sans-serif" }}>View all</button>
          </div>
          {recent.map((c, i) => (
            <div key={c.id} className="row-hover" onClick={() => setModal(c)} style={{
              padding: "11px 10px", borderRadius: 11, display: "flex", alignItems: "center",
              gap: 12, marginBottom: 6, animationDelay: `${i * .04}s` }}>
              <div style={{ width: 38, height: 38, borderRadius: 11, flexShrink: 0,
                background: PC[c.priority]?.bg || "rgba(255,255,255,.08)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                {CATS.find(x => x.id === c.category)?.e || "📋"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: "#fff", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap",
                  overflow: "hidden", textOverflow: "ellipsis" }}>{c.title}</div>
                <div style={{ color: T.d, fontSize: 11, marginTop: 2 }}>Block {c.block} · Floor {c.floor} · Room {c.room}</div>
              </div>
              <SBadge s={c.status} />
            </div>
          ))}
        </div>
        {/* Right col */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ ...glass(.08), borderRadius: 16, padding: 18 }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Quick Actions</div>
            <button onClick={() => setSrc("newComplaint")} className="hover-bright" style={{
              width: "100%", padding: "11px 0", borderRadius: 11, border: "none", cursor: "pointer",
              background: `linear-gradient(135deg,${BLUE},${PURPLE})`, color: "#fff",
              fontFamily: "'Outfit',sans-serif", fontSize: 13, fontWeight: 700,
              boxShadow: "0 4px 18px rgba(0,122,255,.35)" }}>＋ Submit Complaint</button>
          </div>
          {crit.length > 0 && (
            <div style={{ ...glass(.08), borderRadius: 16, padding: 18, border: "1px solid rgba(255,59,48,.28)" }}>
              <div style={{ color: "#FF3B30", fontSize: 13, fontWeight: 700, marginBottom: 11 }}>🚨 Critical ({crit.length})</div>
              {crit.slice(0, 3).map(c => (
                <div key={c.id} onClick={() => setModal(c)} className="row-hover" style={{
                  padding: "9px 10px", borderRadius: 9, background: "rgba(255,59,48,.09)",
                  marginBottom: 7, border: "1px solid rgba(255,59,48,.18)" }}>
                  <div style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>{c.title}</div>
                  <div style={{ color: T.d, fontSize: 11, marginTop: 2 }}>Block {c.block} · Floor {c.floor}</div>
                </div>
              ))}
            </div>
          )}
          {/* Block bars */}
          <div style={{ ...glass(.08), borderRadius: 16, padding: 18 }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>By Block</div>
            {BLOCKS.map(b => {
              const cnt = data.filter(c => c.block === b).length;
              const pct = data.length > 0 ? (cnt / data.length) * 100 : 0;
              return (
                <div key={b} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ color: "#fff", fontSize: 12, fontWeight: 700 }}>Block {b}</span>
                    <span style={{ color: T.m, fontSize: 11 }}>{cnt}</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,.08)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, borderRadius: 3,
                      background: b === "A" ? `linear-gradient(90deg,${BLUE},${PURPLE})` : "linear-gradient(90deg,#34C759,#007AFF)",
                      transition: "width 1s ease" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════
   NEW COMPLAINT FORM
   ═══════════════════════════ */
const NewComplaintForm = ({ onSubmit, showToast }) => {
  const [f, setF] = useState({ block: "A", floor: 0, room: "", category: "", priority: "Medium", title: "", description: "", photos: [] });
  const [previews, setPreviews] = useState([]);
  const [busy, setBusy] = useState(false);
  const fRef = useRef();
  const upd = (k, v) => setF(p => ({ ...p, [k]: v }));
  const inputS = { ...iBase, width: "100%", padding: "10px 13px", fontSize: 13 };
  const lblS = { color: T.m, fontSize: 10.5, fontWeight: 700, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" };

  const addPhotos = e => {
    Array.from(e.target.files).forEach(file => {
      const r = new FileReader();
      r.onload = ev => {
        setPreviews(p => [...p, { name: file.name, url: ev.target.result }]);
        setF(p => ({ ...p, photos: [...p.photos, ev.target.result] }));
      };
      r.readAsDataURL(file);
    });
  };
  const remPhoto = i => {
    setPreviews(p => p.filter((_, idx) => idx !== i));
    setF(p => ({ ...p, photos: p.photos.filter((_, idx) => idx !== i) }));
  };
  const submit = () => {
    if (!f.room || !f.category || !f.title || !f.description) { showToast("Please fill in all required fields", "error"); return; }
    setBusy(true);
    setTimeout(() => { onSubmit(f); setBusy(false); setF({ block: "A", floor: 0, room: "", category: "", priority: "Medium", title: "", description: "", photos: [] }); setPreviews([]); }, 900);
  };

  return (
    <div className="ani-up" style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, letterSpacing: "-.5px", marginBottom: 4 }}>New Complaint</h1>
      <p style={{ color: T.m, fontSize: 13, marginBottom: 22 }}>Report an issue in your room or common area</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 18 }}>
        {/* Form left */}
        <div style={{ ...glass(.08), borderRadius: 16, padding: 22 }}>
          {/* Block / Floor / Room */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 18 }}>
            <div>
              <label style={lblS}>Block *</label>
              <div style={{ display: "flex", gap: 7 }}>
                {BLOCKS.map(b => (
                  <button key={b} onClick={() => upd("block", b)} style={{
                    flex: 1, padding: "9px 0", borderRadius: 9, border: "none", cursor: "pointer",
                    fontFamily: "'Outfit',sans-serif", fontSize: 14, fontWeight: 700,
                    background: f.block === b ? `linear-gradient(135deg,${BLUE},${PURPLE})` : "rgba(255,255,255,.06)",
                    color: f.block === b ? "#fff" : T.m, border: f.block === b ? "none" : "1px solid rgba(255,255,255,.1)",
                    transition: "all .2s",
                  }}>{b}</button>
                ))}
              </div>
            </div>
            <div>
              <label style={lblS}>Floor *</label>
              <select value={f.floor} onChange={e => upd("floor", Number(e.target.value))} style={inputS}>
                {FLOORS.map(fl => <option key={fl} value={fl} style={{ background: "#0d1b2a" }}>Floor {fl}</option>)}
              </select>
            </div>
            <div>
              <label style={lblS}>Room No. *</label>
              <input placeholder={`${f.block}${f.floor}01`} value={f.room} onChange={e => upd("room", e.target.value)} style={inputS} />
            </div>
          </div>
          {/* Category */}
          <div style={{ marginBottom: 18 }}>
            <label style={lblS}>Category *</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 7 }}>
              {CATS.map(cat => (
                <button key={cat.id} onClick={() => upd("category", cat.id)} style={{
                  padding: "9px 5px", borderRadius: 10, border: "none", cursor: "pointer",
                  background: f.category === cat.id ? "rgba(0,122,255,.22)" : "rgba(255,255,255,.04)",
                  border: f.category === cat.id ? "1px solid rgba(0,122,255,.5)" : "1px solid rgba(255,255,255,.07)",
                  color: f.category === cat.id ? BLUE : T.m,
                  fontFamily: "'Outfit',sans-serif", fontSize: 10.5, fontWeight: 600,
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                  transition: "all .18s",
                }}>
                  <span style={{ fontSize: 17 }}>{cat.e}</span><span>{cat.l}</span>
                </button>
              ))}
            </div>
          </div>
          {/* Priority */}
          <div style={{ marginBottom: 18 }}>
            <label style={lblS}>Priority *</label>
            <div style={{ display: "flex", gap: 8 }}>
              {PRIOS.map(p => (
                <button key={p} onClick={() => upd("priority", p)} style={{
                  flex: 1, padding: "8px 0", borderRadius: 9, border: "none", cursor: "pointer",
                  fontFamily: "'Outfit',sans-serif", fontSize: 12, fontWeight: 700,
                  background: f.priority === p ? PC[p].bg : "rgba(255,255,255,.04)",
                  color: f.priority === p ? PC[p].c : T.m,
                  border: f.priority === p ? `1px solid ${PC[p].c}45` : "1px solid rgba(255,255,255,.07)",
                  transition: "all .18s",
                }}>{p}</button>
              ))}
            </div>
          </div>
          {/* Title */}
          <div style={{ marginBottom: 14 }}>
            <label style={lblS}>Title *</label>
            <input value={f.title} onChange={e => upd("title", e.target.value)} placeholder="Brief description of the issue…" style={inputS} />
          </div>
          {/* Description */}
          <div>
            <label style={lblS}>Description *</label>
            <textarea value={f.description} onChange={e => upd("description", e.target.value)}
              placeholder="Describe the problem in detail: when it started, how severe it is, and any other relevant info…"
              rows={4} style={{ ...inputS, resize: "vertical", minHeight: 90 }} />
          </div>
        </div>
        {/* Right panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Photo upload */}
          <div style={{ ...glass(.08), borderRadius: 16, padding: 18 }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>📸 Attach Photos</div>
            <div className="upload-zone" onClick={() => fRef.current.click()} style={{
              border: "2px dashed rgba(255,255,255,.15)", borderRadius: 11,
              padding: "20px 12px", textAlign: "center", cursor: "pointer",
              background: "rgba(255,255,255,.03)", marginBottom: previews.length ? 10 : 0 }}>
              <div style={{ fontSize: 26, marginBottom: 6 }}>📁</div>
              <div style={{ color: T.m, fontSize: 12 }}>Click to upload photos</div>
              <div style={{ color: T.d, fontSize: 10.5, marginTop: 3 }}>PNG, JPG up to 5 MB each</div>
              <input ref={fRef} type="file" multiple accept="image/*" onChange={addPhotos} style={{ display: "none" }} />
            </div>
            {previews.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
                {previews.map((p, i) => (
                  <div key={i} className="ani-pop" style={{ position: "relative", borderRadius: 9, overflow: "hidden" }}>
                    <img src={p.url} alt="" style={{ width: "100%", height: 72, objectFit: "cover", display: "block" }} />
                    <button onClick={e => { e.stopPropagation(); remPhoto(i); }} style={{
                      position: "absolute", top: 4, right: 4, width: 18, height: 18, borderRadius: "50%",
                      background: "rgba(255,59,48,.9)", border: "none", color: "#fff",
                      fontSize: 9, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* Summary */}
          <div style={{ ...glass(.08), borderRadius: 16, padding: 18 }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Summary</div>
            {[
              ["Block",    `Block ${f.block}`],
              ["Floor",    `Floor ${f.floor}`],
              ["Room",     f.room || "—"],
              ["Category", CATS.find(c => c.id === f.category)?.l || "—"],
              ["Priority", f.priority],
              ["Photos",   `${previews.length} attached`],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ color: T.m, fontSize: 12 }}>{k}</span>
                <span style={{ color: "#fff", fontSize: 12, fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
          {/* Submit */}
          <button onClick={submit} className="hover-bright" style={{
            width: "100%", padding: "13px 0", borderRadius: 12, border: "none", cursor: "pointer",
            background: busy ? "rgba(0,122,255,.5)" : `linear-gradient(135deg,${BLUE},${PURPLE})`,
            color: "#fff", fontFamily: "'Outfit',sans-serif", fontSize: 14, fontWeight: 800,
            boxShadow: "0 5px 22px rgba(0,122,255,.4)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}>
            {busy ? <><span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⚙️</span> Submitting…</> : "🚀 Submit Complaint"}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════
   COMPLAINTS LIST
   ═══════════════════════ */
const ComplaintsList = ({ data, setModal }) => {
  const [fb, setFb] = useState("All");
  const [fs, setFs] = useState("All");
  const [ff, setFf] = useState("All");
  const [q,  setQ]  = useState("");
  const [sort, setSort] = useState("newest");

  const list = data
    .filter(c => fb === "All" || c.block === fb)
    .filter(c => fs === "All" || c.status === fs)
    .filter(c => ff === "All" || c.floor === Number(ff))
    .filter(c => !q || c.title.toLowerCase().includes(q.toLowerCase()) || c.id.toLowerCase().includes(q.toLowerCase()) || c.studentName.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => {
      if (sort === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      if (sort === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      const po = { Critical: 0, High: 1, Medium: 2, Low: 3 };
      return po[a.priority] - po[b.priority];
    });

  const btnS = active => ({
    padding: "5px 12px", borderRadius: 8, border: "none", cursor: "pointer",
    fontFamily: "'Outfit',sans-serif", fontSize: 11.5, fontWeight: 600,
    background: active ? "rgba(0,122,255,.22)" : "rgba(255,255,255,.05)",
    color: active ? BLUE : T.m,
    border: active ? "1px solid rgba(0,122,255,.4)" : "1px solid rgba(255,255,255,.07)",
    transition: "all .16s",
  });

  return (
    <div className="ani-up" style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
        <div>
          <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, letterSpacing: "-.5px" }}>Complaints</h1>
          <p style={{ color: T.m, fontSize: 13, marginTop: 3 }}>{list.length} result{list.length !== 1 ? "s" : ""} found</p>
        </div>
      </div>
      {/* Filter bar */}
      <div style={{ ...glass(.07), borderRadius: 13, padding: "12px 16px", marginBottom: 18, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="🔍 Search…" style={{ ...iBase, padding: "7px 13px", fontSize: 13, width: 180 }} />
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          <span style={{ color: T.d, fontSize: 10.5, fontWeight: 700, textTransform: "uppercase" }}>Block:</span>
          {["All", "A", "B"].map(b => <button key={b} onClick={() => setFb(b)} style={btnS(fb === b)}>{b}</button>)}
        </div>
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          <span style={{ color: T.d, fontSize: 10.5, fontWeight: 700, textTransform: "uppercase" }}>Status:</span>
          {["All", ...Object.keys(SC)].map(s => <button key={s} onClick={() => setFs(s)} style={btnS(fs === s)}>{s}</button>)}
        </div>
        <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
          <span style={{ color: T.d, fontSize: 10.5, fontWeight: 700, textTransform: "uppercase" }}>Floor:</span>
          <select value={ff} onChange={e => setFf(e.target.value)} style={{ ...iBase, padding: "5px 10px", fontSize: 11.5 }}>
            <option value="All" style={{ background: "#0d1b2a" }}>All</option>
            {FLOORS.map(f => <option key={f} value={f} style={{ background: "#0d1b2a" }}>Floor {f}</option>)}
          </select>
        </div>
        <div style={{ marginLeft: "auto" }}>
          <select value={sort} onChange={e => setSort(e.target.value)} style={{ ...iBase, padding: "6px 12px", fontSize: 12 }}>
            <option value="newest" style={{ background: "#0d1b2a" }}>Newest first</option>
            <option value="oldest" style={{ background: "#0d1b2a" }}>Oldest first</option>
            <option value="priority" style={{ background: "#0d1b2a" }}>By priority</option>
          </select>
        </div>
      </div>
      {/* Table */}
      <div style={{ ...glass(.08), borderRadius: 16, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "86px 1fr 70px 70px 110px 120px",
          padding: "10px 18px", borderBottom: "1px solid rgba(255,255,255,.07)", background: "rgba(255,255,255,.04)" }}>
          {["ID", "Title / Student", "Block", "Floor", "Priority", "Status"].map(h => (
            <span key={h} style={{ color: T.d, fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px" }}>{h}</span>
          ))}
        </div>
        {list.length === 0 ? (
          <div style={{ padding: "40px 18px", textAlign: "center", color: T.m }}>
            <div style={{ fontSize: 36, marginBottom: 10 }}>🔍</div>
            <div style={{ fontSize: 14 }}>No complaints match your filters</div>
          </div>
        ) : list.map((c, i) => (
          <div key={c.id} className="row-hover" onClick={() => setModal(c)}
            style={{ display: "grid", gridTemplateColumns: "86px 1fr 70px 70px 110px 120px",
              padding: "13px 18px", borderBottom: "1px solid rgba(255,255,255,.05)",
              alignItems: "center", animationDelay: `${i * .03}s` }}>
            <span style={{ color: T.d, fontSize: 11, fontWeight: 700 }}>{c.id}</span>
            <div>
              <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>{c.title}</div>
              <div style={{ color: T.d, fontSize: 11, marginTop: 2 }}>{c.studentName} · Room {c.room}</div>
            </div>
            <span style={{ color: "#fff", fontSize: 12, fontWeight: 700 }}>Block {c.block}</span>
            <span style={{ color: "#fff", fontSize: 12 }}>Floor {c.floor}</span>
            <PBadge p={c.priority} />
            <SBadge s={c.status} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ═══════════════════════════
   COMPLAINT DETAIL MODAL
   ═══════════════════════════ */
const DetailModal = ({ c, onClose, onUpdateStatus, isAdmin }) => {
  if (!c) return null;
  const cat = CATS.find(x => x.id === c.category);
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(0,0,0,.72)", backdropFilter: "blur(10px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={e => e.stopPropagation()} className="ani-pop" style={{
        width: "100%", maxWidth: 680, maxHeight: "90vh",
        ...glass(.12, 28), borderRadius: 20, overflow: "hidden",
        boxShadow: "0 44px 100px rgba(0,0,0,.65)", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{ padding: "18px 22px", borderBottom: "1px solid rgba(255,255,255,.09)",
          display: "flex", alignItems: "center", gap: 14, background: "rgba(255,255,255,.04)" }}>
          <div style={{ width: 46, height: 46, borderRadius: 13, flexShrink: 0,
            background: PC[c.priority]?.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
            {cat?.e || "📋"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#fff", fontSize: 15, fontWeight: 700 }}>{c.title}</div>
            <div style={{ color: T.d, fontSize: 12, marginTop: 3 }}>{c.id} · Block {c.block} · Floor {c.floor} · Room {c.room}</div>
          </div>
          <SBadge s={c.status} /><PBadge p={c.priority} />
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: "50%",
            background: "rgba(255,255,255,.1)", border: "none", color: "#fff", cursor: "pointer", fontSize: 13 }}>✕</button>
        </div>
        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: 22, display: "grid", gridTemplateColumns: "1fr 188px", gap: 20 }}>
          <div>
            <div style={{ color: T.d, fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 7 }}>Description</div>
            <p style={{ color: "rgba(255,255,255,.82)", fontSize: 13.5, lineHeight: 1.65, marginBottom: 20 }}>{c.description}</p>
            {/* Photos */}
            {c.photos?.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div style={{ color: T.d, fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 8 }}>Photos ({c.photos.length})</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 7 }}>
                  {c.photos.map((ph, i) => (
                    <img key={i} src={ph} alt="" style={{ width: "100%", height: 90, objectFit: "cover", borderRadius: 9 }} />
                  ))}
                </div>
              </div>
            )}
            {/* Timeline */}
            <div style={{ color: T.d, fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 12 }}>Timeline</div>
            {(c.tl || []).map((t, i) => (
              <div key={i} style={{ display: "flex", gap: 11, marginBottom: 11 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: 9, height: 9, borderRadius: "50%", flexShrink: 0, marginTop: 3,
                    background: i === 0 ? BLUE : i === (c.tl.length - 1) ? "#34C759" : T.m }} />
                  {i < (c.tl.length - 1) && <div style={{ width: 1, flex: 1, background: "rgba(255,255,255,.1)", marginTop: 4 }} />}
                </div>
                <div style={{ paddingBottom: 6 }}>
                  <div style={{ color: "#fff", fontSize: 13, fontWeight: 500 }}>{t.a}</div>
                  <div style={{ color: T.d, fontSize: 11, marginTop: 2 }}>{t.by} · {fdt(t.d)}</div>
                </div>
              </div>
            ))}
          </div>
          {/* Sidebar */}
          <div>
            <div style={{ ...glass(.05), borderRadius: 13, padding: 15, marginBottom: 13 }}>
              <div style={{ color: T.d, fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 11 }}>Info</div>
              {[
                ["Student",     c.studentName],
                ["ID",          c.studentId],
                ["Assigned To", c.assignedTo || "Unassigned"],
                ["Category",    cat?.l || "—"],
                ["Submitted",   fdts(c.createdAt)],
              ].map(([k, v]) => (
                <div key={k} style={{ marginBottom: 10 }}>
                  <div style={{ color: T.d, fontSize: 10 }}>{k}</div>
                  <div style={{ color: "#fff", fontSize: 12, fontWeight: 500, marginTop: 1 }}>{v}</div>
                </div>
              ))}
            </div>
            {isAdmin && (
              <div style={{ ...glass(.05), borderRadius: 13, padding: 15 }}>
                <div style={{ color: T.d, fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px", marginBottom: 11 }}>Update Status</div>
                {Object.entries(SC).map(([s, cfg]) => (
                  <button key={s} onClick={() => onUpdateStatus(c.id, s)} className="hover-bright" style={{
                    width: "100%", padding: "8px 11px", borderRadius: 8, border: "none", cursor: "pointer",
                    marginBottom: 6, fontFamily: "'Outfit',sans-serif", fontSize: 12, fontWeight: 600,
                    background: c.status === s ? cfg.bg : "rgba(255,255,255,.04)",
                    color: c.status === s ? cfg.c : T.m,
                    border: c.status === s ? `1px solid ${cfg.c}40` : "1px solid rgba(255,255,255,.07)",
                    display: "flex", alignItems: "center", gap: 8, transition: "all .16s",
                  }}>{cfg.i} {s}</button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════
   ADMIN PANEL (Kanban)
   ═══════════════════ */
const AdminPanel = ({ data, setModal }) => (
  <div className="ani-up" style={{ padding: 24, overflowY: "auto", flex: 1 }}>
    <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, letterSpacing: "-.5px", marginBottom: 4 }}>Admin Panel</h1>
    <p style={{ color: T.m, fontSize: 13, marginBottom: 22 }}>Manage and respond to all complaints</p>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
      {Object.entries(SC).map(([status, cfg]) => {
        const items = data.filter(c => c.status === status);
        return (
          <div key={status} style={{ ...glass(.06), borderRadius: 15, overflow: "hidden" }}>
            <div style={{ padding: "12px 14px", background: cfg.bg,
              borderBottom: "1px solid rgba(255,255,255,.07)",
              display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ color: cfg.c, fontSize: 13, fontWeight: 700 }}>{cfg.i} {status}</span>
              <span style={{ background: cfg.bg, color: cfg.c, width: 20, height: 20, borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800,
                border: `1px solid ${cfg.c}40` }}>{items.length}</span>
            </div>
            <div style={{ padding: 10, minHeight: 180 }}>
              {items.length === 0
                ? <div style={{ color: T.d, fontSize: 12, textAlign: "center", padding: "18px 0" }}>No items</div>
                : items.map(c => (
                  <div key={c.id} onClick={() => setModal(c)} className="hover-lift" style={{
                    ...glass(.06), borderRadius: 11, padding: 11, marginBottom: 9, cursor: "pointer" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ color: T.d, fontSize: 10, fontWeight: 700 }}>{c.id}</span>
                      <PBadge p={c.priority} />
                    </div>
                    <div style={{ color: "#fff", fontSize: 12, fontWeight: 600, lineHeight: 1.4, marginBottom: 5 }}>{c.title}</div>
                    <div style={{ color: T.d, fontSize: 11 }}>Block {c.block} · Floor {c.floor} · {CATS.find(x => x.id === c.category)?.e}</div>
                  </div>
                ))}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

/* ═══════════════════
   ANALYTICS
   ═══════════════════ */
const Analytics = ({ data }) => {
  const resolved    = data.filter(c => c.status === "Resolved").length;
  const rate        = data.length > 0 ? Math.round((resolved / data.length) * 100) : 0;
  const critPending = data.filter(c => c.priority === "Critical" && c.status !== "Resolved").length;
  const byCat       = CATS.map(cat => ({ ...cat, n: data.filter(c => c.category === cat.id).length })).filter(c => c.n > 0).sort((a, b) => b.n - a.n);
  const maxCat      = Math.max(...byCat.map(c => c.n), 1);

  return (
    <div className="ani-up" style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, letterSpacing: "-.5px", marginBottom: 4 }}>Analytics</h1>
      <p style={{ color: T.m, fontSize: 13, marginBottom: 22 }}>Insights and trends across all complaints</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { l: "Total Complaints", v: data.length,   e: "📋", c: BLUE },
          { l: "Resolution Rate",  v: `${rate}%`,    e: "✅", c: "#34C759" },
          { l: "Critical Pending", v: critPending,   e: "🚨", c: "#FF3B30" },
        ].map((m, i) => (
          <div key={i} className="hover-lift" style={{ ...glass(.08), borderRadius: 16, padding: "20px 22px", textAlign: "center" }}>
            <div style={{ fontSize: 26, marginBottom: 8 }}>{m.e}</div>
            <div style={{ color: m.c, fontSize: 30, fontWeight: 800 }}>{m.v}</div>
            <div style={{ color: T.m, fontSize: 12, marginTop: 5 }}>{m.l}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        {/* By category */}
        <div style={{ ...glass(.08), borderRadius: 16, padding: 20 }}>
          <div style={{ color: "#fff", fontSize: 14, fontWeight: 700, marginBottom: 16 }}>By Category</div>
          {byCat.length === 0
            ? <div style={{ color: T.m, textAlign: "center", padding: "20px 0", fontSize: 13 }}>No data yet</div>
            : byCat.map((cat, i) => (
              <div key={cat.id} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: "#fff", fontSize: 12 }}>{cat.e} {cat.l}</span>
                  <span style={{ color: T.m, fontSize: 12 }}>{cat.n}</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,.07)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(cat.n / maxCat) * 100}%`,
                    borderRadius: 3, background: `hsl(${i * 37},75%,58%)`, transition: "width 1.1s ease" }} />
                </div>
              </div>
            ))}
        </div>
        {/* By status + block */}
        <div style={{ ...glass(.08), borderRadius: 16, padding: 20 }}>
          <div style={{ color: "#fff", fontSize: 14, fontWeight: 700, marginBottom: 16 }}>By Status</div>
          {Object.entries(SC).map(([s, cfg]) => {
            const cnt = data.filter(c => c.status === s).length;
            const pct = data.length > 0 ? Math.round((cnt / data.length) * 100) : 0;
            return (
              <div key={s} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ color: cfg.c, fontSize: 12, fontWeight: 600 }}>{cfg.i} {s}</span>
                  <span style={{ color: T.m, fontSize: 12 }}>{cnt} ({pct}%)</span>
                </div>
                <div style={{ height: 7, borderRadius: 3.5, background: "rgba(255,255,255,.07)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${pct}%`, borderRadius: 3.5, background: cfg.c, transition: "width 1.1s ease" }} />
                </div>
              </div>
            );
          })}
          <div style={{ borderTop: "1px solid rgba(255,255,255,.08)", paddingTop: 14, marginTop: 6 }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 700, marginBottom: 12 }}>By Block</div>
            {BLOCKS.map(b => {
              const cnt = data.filter(c => c.block === b).length;
              const pct = data.length > 0 ? Math.round((cnt / data.length) * 100) : 0;
              return (
                <div key={b} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 9 }}>
                  <span style={{ color: "#fff", fontSize: 12, fontWeight: 700, width: 52 }}>Block {b}</span>
                  <div style={{ flex: 1, height: 9, borderRadius: 4.5, background: "rgba(255,255,255,.07)", overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, borderRadius: 4.5,
                      background: b === "A" ? `linear-gradient(90deg,${BLUE},${PURPLE})` : "linear-gradient(90deg,#34C759,#007AFF)",
                      transition: "width 1.1s ease" }} />
                  </div>
                  <span style={{ color: T.m, fontSize: 11, width: 60 }}>{cnt} ({pct}%)</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════
   LAYER 3 · CONTROLLER — Main App
   ═══════════════════════════════════════ */
export default function App() {
  const [screen,  setSrc]     = useState("login");
  const [user,    setUser]    = useState(null);
  const [data,    setData]    = useState(SEED);
  const [modal,   setModal]   = useState(null);
  const [toast,   setToast]   = useState(null);
  const [sOpen,   setSOpen]   = useState(true);

  const isAdmin = user?.role === "admin";

  const showToast = useCallback((msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleLogin = u => { setUser(u); setSrc("dashboard"); showToast(`Welcome back, ${u.name}! 👋`, "success"); };
  const handleLogout = () => { setUser(null); setSrc("login"); };

  const handleSubmit = f => {
    const c = {
      id: gid(), ...f, status: "Pending", createdAt: now(), photos: f.photos || [],
      assignedTo: null, studentName: user?.name || "Student", studentId: user?.id || "STU0000",
      tl: [{ d: now(), a: "Complaint submitted", by: user?.name || "Student" }],
    };
    setData(p => [c, ...p]);
    showToast(`Complaint ${c.id} submitted successfully!`, "success");
    setSrc("complaints");
  };

  const handleUpdateStatus = (id, newStatus) => {
    const update = p => p.map(c => c.id !== id ? c : {
      ...c, status: newStatus,
      tl: [...(c.tl || []), { d: now(), a: `Status updated to "${newStatus}"`, by: user?.name || "Admin" }],
    });
    setData(update);
    if (modal?.id === id) setModal(p => ({ ...p, status: newStatus, tl: [...(p.tl || []), { d: now(), a: `Status updated to "${newStatus}"`, by: user?.name || "Admin" }] }));
    showToast(`Status set to "${newStatus}"`, "success");
  };

  const screens = {
    dashboard:    <Dashboard data={data} setSrc={setSrc} setModal={setModal} />,
    newComplaint: <NewComplaintForm onSubmit={handleSubmit} showToast={showToast} />,
    complaints:   <ComplaintsList data={data} setModal={setModal} />,
    admin:        isAdmin ? <AdminPanel data={data} setModal={setModal} /> : <Dashboard data={data} setSrc={setSrc} setModal={setModal} />,
    analytics:    <Analytics data={data} />,
  };

  return (
    <>
      <Styles />
      <Bg />
      <Toast t={toast} />
      {modal && <DetailModal c={modal} onClose={() => setModal(null)} onUpdateStatus={handleUpdateStatus} isAdmin={isAdmin} />}

      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh", display: "flex" }}>
        {screen === "login" ? (
          <LoginScreen onLogin={handleLogin} />
        ) : (
          <>
            <Sidebar scr={screen} setSrc={setSrc} user={user} isAdmin={isAdmin}
              onLogout={handleLogout} open={sOpen} setOpen={setSOpen} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
              {/* Top bar */}
              <div style={{ padding: "11px 22px", borderBottom: "1px solid rgba(255,255,255,.07)",
                display: "flex", alignItems: "center", justifyContent: "space-between", ...glass(.05, 10) }}>
                <span style={{ color: T.d, fontSize: 12 }}>
                  🏢 <span style={{ color: "#fff", fontWeight: 700 }}>Gallium Eating Aluminium</span>
                  <span style={{ color: T.d }}> · Hostel Complaint Management</span>
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  {isAdmin && <span style={{ background: "rgba(255,149,0,.15)", color: "#FF9500",
                    border: "1px solid rgba(255,149,0,.3)", padding: "2px 10px", borderRadius: 7, fontSize: 11, fontWeight: 700 }}>⚙️ Admin Mode</span>}
                  <span style={{ color: T.d, fontSize: 11 }}>Block A &amp; B · Floors 0–9</span>
                </div>
              </div>
              {/* Page */}
              <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                {screens[screen] || screens.dashboard}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
