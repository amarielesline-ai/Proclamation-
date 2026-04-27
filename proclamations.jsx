import { useState, useEffect } from "react";

const STORAGE_KEY = "proclamations-v10";

function buildSlots(saturdayDateStr) {
  const base = new Date(saturdayDateStr + "T10:00:00");
  const DAYS = ["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"];
  return Array.from({ length: 24 }, (_, i) => {
    const s = new Date(base.getTime() + i * 3600000);
    const e = new Date(base.getTime() + (i + 1) * 3600000);
    const h = d => `${String(d.getHours()).padStart(2,"0")}h`;
    const dayFull = s.getDay() === 6 ? "Samedi" : "Dimanche";
    const dayShort = DAYS[s.getDay()];
    const dateStr = `${String(s.getDate()).padStart(2,"0")}/${String(s.getMonth()+1).padStart(2,"0")}`;
    return {
      id: i,
      day: dayFull,
      dayLabel: `${dayFull} ${dateStr}`,
      timeLabel: `${h(s)}–${h(e)}`,
      fullLabel: `${dayFull} ${dateStr} · ${h(s)}–${h(e)}`,
    };
  });
}

function getNextSaturday() {
  const d = new Date(), diff = (6 - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

function getCurrentSlot(saturday, now) {
  const base = new Date(saturday + "T10:00:00").getTime();
  if (now < base || now >= base + 86400000) return null;
  return Math.floor((now - base) / 3600000);
}

function fmtMs(ms) {
  if (ms <= 0) return "00:00";
  const s = Math.floor(ms / 1000), m = Math.floor(s / 60) % 60, h = Math.floor(s / 3600);
  return h > 0
    ? `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`
    : `${String(m).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
}

const STAR_DATA = Array.from({ length: 120 }, (_, i) => ({
  id: i, x: Math.random()*100, y: Math.random()*100,
  sz: Math.random()*2+0.4, dur: Math.random()*4+2.5, del: Math.random()*8,
  gold: Math.random() > .87, pink: Math.random() > .91,
}));

// ── Theme ──────────────────────────────────────────────────────
const DARK = {
  page:      "linear-gradient(170deg,#09000f 0%,#0e0018 50%,#09000f 100%)",
  body:      "#09000f",
  card:      "rgba(255,255,255,.03)",
  cardBd:    "rgba(255,105,180,.18)",
  text:      "#fff0f8",
  muted:     "rgba(255,160,210,.6)",
  faint:     "rgba(255,150,200,.38)",
  secLbl:    "rgba(255,160,210,.4)",
  accent:    "#ff69b4",
  accentDp:  "#ff88c8",
  inputBg:   "rgba(5,0,15,.6)",
  inputBd:   "rgba(255,105,180,.3)",
  inputClr:  "#fff0f8",
  progTrack: "rgba(255,255,255,.06)",
  progFill:  "linear-gradient(90deg,#9d0557,#ff69b4,#ffb3d1)",
  statBg:    "linear-gradient(145deg,rgba(255,105,180,.08),rgba(150,60,220,.05))",
  statBd:    "rgba(255,105,180,.2)",
  statVal:   "#ff88c8",
  chipBg:    "rgba(255,105,180,.12)",
  chipBd:    "rgba(255,105,180,.28)",
  chipCl:    "#ffb3d1",
  liveBg:    "linear-gradient(145deg,rgba(255,105,180,.09),rgba(150,60,220,.06))",
  liveBd:    "rgba(255,105,180,.45)",
  consBg:    "linear-gradient(135deg,rgba(255,200,80,.07),rgba(255,105,180,.06))",
  consBd:    "rgba(255,200,80,.28)",
  consTitle: "#ffe48a",
  consText:  "rgba(255,240,220,.75)",
  btnPBg:    "linear-gradient(135deg,rgba(255,105,180,.3),rgba(180,90,255,.22))",
  btnPBd:    "rgba(255,105,180,.7)",
  btnPCl:    "#fff0f8",
  btnGBg:    "rgba(255,255,255,.04)",
  btnGBd:    "rgba(255,255,255,.13)",
  btnGCl:    "rgba(255,160,210,.65)",
  btnSBg:    "rgba(255,105,180,.14)",
  btnSBd:    "rgba(255,105,180,.4)",
  btnSCl:    "#ffb3d1",
  wkBg:      "rgba(255,255,255,.025)",
  wkBd:      "rgba(255,105,180,.16)",
  wkActBg:   "rgba(255,105,180,.1)",
  wkActBd:   "rgba(255,105,180,.6)",
  divider:   "linear-gradient(90deg,transparent,rgba(255,105,180,.32),transparent)",
  toastOk:   {bg:"rgba(12,3,24,.93)",bd:"rgba(255,105,180,.65)",cl:"#ffb3d1"},
  toastErr:  {bg:"rgba(28,3,3,.93)",bd:"rgba(220,40,40,.5)",cl:"#fca5a5"},
  slotAv:    {bg:"rgba(255,255,255,.025)",bd:"rgba(255,255,255,.07)"},
  slotTk:    {bg:"rgba(255,105,180,.07)",bd:"rgba(255,105,180,.32)"},
  slotCur:   {bg:"rgba(255,105,180,.15)",bd:"rgba(255,105,180,.7)"},
  shimmer:   "linear-gradient(100deg,#ffb3d1 0%,#ff69b4 20%,#ffd700 40%,#fff8f0 55%,#ffd700 70%,#ff69b4 85%,#ffb3d1 100%)",
  glow:      "0%,100%{text-shadow:0 0 20px rgba(255,105,180,.5),0 0 40px rgba(255,105,180,.2)}50%{text-shadow:0 0 32px rgba(255,105,180,1),0 0 64px rgba(255,105,180,.5)}",
  stars:     true,
  scheme:    "dark",
};
const LIGHT = {
  page:      "linear-gradient(160deg,#fff5fb 0%,#fce7f3 50%,#fff5fb 100%)",
  body:      "#fff5fb",
  card:      "rgba(255,255,255,.88)",
  cardBd:    "rgba(236,72,153,.22)",
  text:      "#3d0a25",
  muted:     "#9d3060",
  faint:     "#c47098",
  secLbl:    "rgba(180,30,90,.45)",
  accent:    "#ec4899",
  accentDp:  "#be185d",
  inputBg:   "rgba(255,255,255,.9)",
  inputBd:   "rgba(236,72,153,.3)",
  inputClr:  "#3d0a25",
  progTrack: "rgba(236,72,153,.15)",
  progFill:  "linear-gradient(90deg,#9d0038,#ec4899,#fbcfe8)",
  statBg:    "linear-gradient(145deg,rgba(236,72,153,.1),rgba(180,80,240,.06))",
  statBd:    "rgba(236,72,153,.22)",
  statVal:   "#be185d",
  chipBg:    "rgba(236,72,153,.12)",
  chipBd:    "rgba(236,72,153,.28)",
  chipCl:    "#9d1452",
  liveBg:    "linear-gradient(145deg,rgba(236,72,153,.1),rgba(180,80,240,.06))",
  liveBd:    "rgba(236,72,153,.45)",
  consBg:    "linear-gradient(135deg,rgba(255,200,80,.09),rgba(236,72,153,.07))",
  consBd:    "rgba(255,180,50,.32)",
  consTitle: "#7a4500",
  consText:  "#5a2030",
  btnPBg:    "linear-gradient(135deg,rgba(236,72,153,.3),rgba(180,80,240,.22))",
  btnPBd:    "rgba(236,72,153,.75)",
  btnPCl:    "#fff",
  btnGBg:    "rgba(255,255,255,.6)",
  btnGBd:    "rgba(236,72,153,.25)",
  btnGCl:    "#be185d",
  btnSBg:    "rgba(236,72,153,.15)",
  btnSBd:    "rgba(236,72,153,.4)",
  btnSCl:    "#9d1452",
  wkBg:      "rgba(255,255,255,.9)",
  wkBd:      "rgba(236,72,153,.18)",
  wkActBg:   "rgba(236,72,153,.1)",
  wkActBd:   "rgba(236,72,153,.6)",
  divider:   "linear-gradient(90deg,transparent,rgba(236,72,153,.3),transparent)",
  toastOk:   {bg:"rgba(255,240,250,.97)",bd:"rgba(236,72,153,.6)",cl:"#9d1452"},
  toastErr:  {bg:"rgba(255,240,240,.97)",bd:"rgba(220,38,38,.4)",cl:"#991b1b"},
  slotAv:    {bg:"rgba(255,255,255,.7)",bd:"rgba(236,72,153,.15)"},
  slotTk:    {bg:"rgba(236,72,153,.1)",bd:"rgba(236,72,153,.35)"},
  slotCur:   {bg:"rgba(236,72,153,.2)",bd:"rgba(236,72,153,.7)"},
  shimmer:   "linear-gradient(100deg,#be185d 0%,#ec4899 30%,#be185d 60%,#ec4899 85%,#be185d 100%)",
  glow:      "0%,100%{text-shadow:0 0 14px rgba(190,24,93,.4)}50%{text-shadow:0 0 24px rgba(190,24,93,.9),0 0 44px rgba(190,24,93,.3)}",
  stars:     false,
  scheme:    "light",
};

// ── Global CSS ──────────────────────────────────────────────────
const makeCSS = (T) => `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&family=Cinzel:wght@400;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{background:${T.body};overflow-x:hidden}
input,select{outline:none;color-scheme:${T.scheme};font-family:'Cormorant Garamond',serif}
input[type=number]::-webkit-inner-spin-button{opacity:.3}
@keyframes twinkle{0%,100%{opacity:.07;transform:scale(.5)}50%{opacity:1;transform:scale(1.6)}}
@keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideDown{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes ringOut{0%{box-shadow:0 0 0 0 rgba(255,105,180,.4)}70%{box-shadow:0 0 0 18px rgba(255,105,180,0)}100%{box-shadow:0 0 0 0 rgba(255,105,180,0)}}
@keyframes glowBeat{${T.glow}}
.float{animation:floatY 4.5s ease-in-out infinite}
.fade-up{animation:fadeUp .4s cubic-bezier(.22,1,.36,1) both}
.slide-down{animation:slideDown .32s ease both}
.shimmer-title{
  background:${T.shimmer};background-size:200% auto;
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;
  background-clip:text;animation:shimmer 5s linear infinite
}
`;

export default function App() {
  const [weekends,  setWeekends]  = useState([]);
  const [activeId,  setActiveId]  = useState(null);
  const [tab,       setTab]       = useState("live");
  const [now,       setNow]       = useState(Date.now());
  const [toast,     setToast]     = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [light,     setLight]     = useState(false);
  const [showNew,   setShowNew]   = useState(false);
  const [showInstr, setShowInstr] = useState(false);
  const [newName,   setNewName]   = useState("");
  const [newDate,   setNewDate]   = useState(getNextSaturday());
  const [regName,   setRegName]   = useState("");
  const [regSlots,  setRegSlots]  = useState([]);

  const T = light ? LIGHT : DARK;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { load(); }, []);

  async function load() {
    try {
      const r = await window.storage.get(STORAGE_KEY);
      if (r) {
        const d = JSON.parse(r.value);
        setWeekends(d.weekends || []);
        setActiveId(d.activeId || null);
      }
    } catch(e) {}
    setLoading(false);
  }

  async function persist(wks, aid) {
    try { await window.storage.set(STORAGE_KEY, JSON.stringify({ weekends: wks, activeId: aid })); }
    catch(e) {}
  }

  function notify(msg, type="ok") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }

  const active      = weekends.find(w => w.id === activeId) || null;
  const SLOTS       = active ? buildSlots(active.saturday) : [];
  const curIdx      = active ? getCurrentSlot(active.saturday, now) : null;
  const base24      = active ? new Date(active.saturday + "T10:00:00").getTime() : 0;
  const tLeft24     = Math.max(0, base24 + 86400000 - now);
  const tProg24     = active ? Math.min(100, Math.max(0, (now - base24) / 86400000 * 100)) : 0;
  const filledSlots = active ? Object.keys(active.regs).filter(k => (active.regs[k] || []).length > 0).length : 0;
  const allEntries  = active
    ? Object.entries(active.regs)
        .flatMap(([sid, es]) => es.map(e => ({ ...e, slotId: Number(sid), slotLabel: SLOTS[Number(sid)]?.fullLabel || "" })))
        .sort((a, b) => b.count - a.count)
    : [];

  let remainMs = null, slotProg = 0;
  if (active && curIdx !== null) {
    const ss = base24 + curIdx * 3600000;
    remainMs = Math.max(0, ss + 3600000 - now);
    slotProg = Math.min(100, (now - ss) / 3600000 * 100);
  }

  // ── Actions ──
  function createSiege() {
    if (!newDate) return notify("Choisis une date", "err");
    const d = new Date(newDate + "T12:00:00");
    if (d.getDay() !== 6) return notify("La date doit être un samedi !", "err");
    const id = Date.now().toString();
    const name = newName.trim() || `Siège du ${d.toLocaleDateString("fr-FR", { day:"numeric", month:"long", year:"numeric" })}`;
    const wk = { id, saturday: newDate, name, regs: {}, total: 0 };
    const upd = [...weekends, wk];
    setWeekends(upd); setActiveId(id); persist(upd, id);
    setShowNew(false); setNewName(""); setNewDate(getNextSaturday()); setTab("live");
    notify(`✨ "${name}" créé !`);
  }

  function handleRegister() {
    if (!active)             return;
    if (!regName.trim())     return notify("Entre ton prénom !", "err");
    if (regSlots.length === 0) return notify("Coche au moins un créneau !", "err");
    const name = regName.trim();
    let newRegs = { ...active.regs };
    let added = 0, skipped = 0;
    for (const slotId of regSlots) {
      const prev = newRegs[slotId] || [];
      if (prev.some(r => r.name.toLowerCase() === name.toLowerCase())) { skipped++; continue; }
      newRegs[slotId] = [...prev, { name, count: 0 }];
      added++;
    }
    const upd = weekends.map(w => w.id === activeId ? { ...w, regs: newRegs } : w);
    setWeekends(upd); persist(upd, activeId);
    setRegName(""); setRegSlots([]); setTab("slots");
    if (added > 0) notify(`🌸 ${name} inscrit(e) sur ${added} créneau${added > 1 ? "x" : ""} !`);
    if (skipped > 0) notify(`⚠ ${skipped} créneau${skipped > 1 ? "x" : ""} déjà pris par ${name}`, "err");
  }

  function addProc(slotId, name, extra) {
    if (!active) return;
    const prev = active.regs[slotId] || [];
    const idx = prev.findIndex(r => r.name === name);
    if (idx === -1) return;
    const up = [...prev]; up[idx] = { ...up[idx], count: up[idx].count + extra };
    const upd = weekends.map(w => w.id === activeId ? { ...w, regs: { ...w.regs, [slotId]: up }, total: w.total + extra } : w);
    setWeekends(upd); persist(upd, activeId);
    notify(`+${extra} proclamations 🔥`);
  }

  function deleteEntry(slotId, name) {
    if (!active) return;
    const prev = active.regs[slotId] || [];
    const entry = prev.find(r => r.name === name);
    if (!entry) return;
    const newList = prev.filter(r => r.name !== name);
    const newRegs = { ...active.regs, [slotId]: newList };
    const newTot = Math.max(0, active.total - entry.count);
    const upd = weekends.map(w => w.id === activeId ? { ...w, regs: newRegs, total: newTot } : w);
    setWeekends(upd); persist(upd, activeId);
    notify(`${name} retiré(e).`);
  }

  function delSiege(id) {
    const upd = weekends.filter(w => w.id !== id);
    const next = upd.length ? upd[upd.length - 1].id : null;
    setWeekends(upd); setActiveId(next); persist(upd, next); setTab("live");
    notify("Siège supprimé.");
  }

  function exportBilan() {
    if (!active) return;
    const lines = ["══════════════════════════════════", "  BILAN — SIÈGE DE 24H DE PROCLAMATION", "  « Jésus Christ est le Seigneur »", "══════════════════════════════════", "", `Siège : ${active.name}`, `Total : ${active.total.toLocaleString("fr-FR")} proclamations`, `Participants : ${allEntries.length}  |  Créneaux : ${filledSlots}/24`, "", "── PAR CRÉNEAU ──"];
    SLOTS.forEach(s => { const e = active.regs[s.id] || []; lines.push(`\n▸ ${s.fullLabel}`); if (e.length) e.forEach(x => lines.push(`  • ${x.name} — ${x.count}`)); else lines.push("  (non couvert)"); });
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "bilan-siege.txt"; a.click(); URL.revokeObjectURL(url);
  }

  const toggleSlot = (id) => setRegSlots(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const TABS = [
    { id:"live",   icon:"⏱", label:"En Direct" },
    { id:"slots",  icon:"📅", label:"Créneaux" },
    { id:"add",    icon:"✍️", label:"S'inscrire" },
    { id:"count",  icon:"🔥", label:"Proclamer" },
    { id:"report", icon:"📋", label:"Bilan" },
  ];

  // ── Shared styles ──
  const field = { width:"100%", padding:"11px 14px", marginBottom:14, background:T.inputBg, border:`1px solid ${T.inputBd}`, borderRadius:9, color:T.inputClr, fontSize:"1rem", fontFamily:"'Cormorant Garamond',serif" };
  const lbl   = { display:"block", fontSize:".63rem", color:T.faint, textTransform:"uppercase", letterSpacing:".13em", marginBottom:5, fontFamily:"'Cinzel',serif" };
  const card  = { background:T.card, border:`1px solid ${T.cardBd}`, borderRadius:14, padding:"20px 22px" };
  const secLbl= { fontFamily:"'Cinzel',serif", fontSize:".6rem", letterSpacing:".24em", textTransform:"uppercase", color:T.secLbl, marginBottom:12 };
  const divider = { height:1, background:T.divider, margin:"22px 0" };

  const BtnP = ({ onClick, children, style={} }) => (
    <button onClick={onClick} style={{ display:"block", width:"100%", padding:"13px", background:T.btnPBg, border:`1px solid ${T.btnPBd}`, borderRadius:10, color:T.btnPCl, fontFamily:"'Cinzel',serif", fontSize:".78rem", letterSpacing:".16em", textTransform:"uppercase", cursor:"pointer", WebkitTapHighlightColor:"transparent", ...style }}>{children}</button>
  );
  const BtnG = ({ onClick, children, style={} }) => (
    <button onClick={onClick} style={{ padding:"8px 16px", background:T.btnGBg, border:`1px solid ${T.btnGBd}`, borderRadius:8, color:T.btnGCl, fontFamily:"'Cinzel',serif", fontSize:".64rem", letterSpacing:".1em", textTransform:"uppercase", cursor:"pointer", WebkitTapHighlightColor:"transparent", ...style }}>{children}</button>
  );

  if (loading) return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100vh", background:T.body, gap:14 }}>
      <style>{makeCSS(T)}</style>
      <div style={{ width:34, height:34, border:`2px solid ${T.cardBd}`, borderTopColor:T.accent, borderRadius:"50%", animation:"spin 1s linear infinite" }}/>
      <span style={{ fontFamily:"'Cinzel',serif", color:T.faint, fontSize:".68rem", letterSpacing:".2em" }}>CHARGEMENT</span>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:T.page, fontFamily:"'Cormorant Garamond',serif", color:T.text, position:"relative", overflowX:"hidden" }}>
      <style>{makeCSS(T)}</style>

      {/* Stars */}
      {T.stars && (
        <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0, overflow:"hidden" }}>
          {STAR_DATA.map(s => (
            <div key={s.id} style={{ position:"absolute", left:`${s.x}%`, top:`${s.y}%`, width:s.sz, height:s.sz, borderRadius:"50%",
              background: s.gold ? "#ffe066" : s.pink ? "#ff88c8" : "#fff",
              opacity: s.gold ? .7 : s.pink ? .5 : .2,
              animation:`twinkle ${s.dur}s ${s.del}s ease-in-out infinite`,
              boxShadow: s.gold ? `0 0 ${s.sz*5}px rgba(255,220,80,.6)` : s.pink ? `0 0 ${s.sz*4}px rgba(255,105,180,.5)` : "none" }}/>
          ))}
          <div style={{ position:"absolute", width:700, height:700, borderRadius:"50%", background:"radial-gradient(circle,rgba(160,70,255,.07) 0%,transparent 70%)", top:"-8%", left:"-12%" }}/>
          <div style={{ position:"absolute", width:600, height:600, borderRadius:"50%", background:"radial-gradient(circle,rgba(255,70,150,.06) 0%,transparent 70%)", bottom:"-5%", right:"-8%" }}/>
        </div>
      )}
      {!T.stars && (
        <div style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0 }}>
          <div style={{ position:"absolute", width:600, height:600, borderRadius:"50%", background:"radial-gradient(circle,rgba(255,182,193,.2) 0%,transparent 70%)", top:"-10%", left:"-10%" }}/>
          <div style={{ position:"absolute", width:500, height:500, borderRadius:"50%", background:"radial-gradient(circle,rgba(236,72,153,.12) 0%,transparent 70%)", bottom:"-5%", right:"-5%" }}/>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position:"fixed", top:20, left:"50%", transform:"translateX(-50%)", padding:"11px 24px", borderRadius:10, fontFamily:"'Cormorant Garamond',serif", fontSize:".95rem", zIndex:9999, whiteSpace:"nowrap", backdropFilter:"blur(20px)", animation:"fadeUp .3s ease",
          background: toast.type === "ok" ? T.toastOk.bg : T.toastErr.bg,
          border: `1px solid ${toast.type === "ok" ? T.toastOk.bd : T.toastErr.bd}`,
          color: toast.type === "ok" ? T.toastOk.cl : T.toastErr.cl }}>
          {toast.msg}
        </div>
      )}

      <div style={{ maxWidth:900, margin:"0 auto", padding:"24px 16px 50px", position:"relative", zIndex:1 }}>

        {/* ══ HEADER ══ */}
        <div className="float" style={{ textAlign:"center", marginBottom:28, position:"relative" }}>
          {/* Theme toggle */}
          <button onClick={() => setLight(f => !f)} style={{ position:"absolute", right:0, top:0, padding:"8px 13px", background:T.card, border:`1px solid ${T.cardBd}`, borderRadius:8, color:T.muted, cursor:"pointer", fontFamily:"'Cinzel',serif", fontSize:".6rem", letterSpacing:".08em", WebkitTapHighlightColor:"transparent" }}>
            {light ? "🌙 Sombre" : "☀️ Clair"}
          </button>

          <div style={{ marginBottom:14, display:"inline-block" }}>
            <svg width="44" height="44" viewBox="0 0 40 40" fill="none">
              <rect x="17" y="2"  width="6" height="36" rx="3" fill="url(#cg)"/>
              <rect x="4"  y="13" width="32" height="6"  rx="3" fill="url(#cg)"/>
              <defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%"   stopColor="#ffb3d1"/>
                <stop offset="50%"  stopColor="#ff69b4"/>
                <stop offset="100%" stopColor="#ffd700"/>
              </linearGradient></defs>
            </svg>
          </div>

          <h1 className="shimmer-title" style={{ fontFamily:"'Cinzel',serif", fontSize:"clamp(1.5rem,6vw,2.9rem)", fontWeight:700, letterSpacing:".1em", lineHeight:1.15, margin:"0 0 14px" }}>
            JÉSUS CHRIST<br/>EST LE SEIGNEUR
          </h1>
          <div style={{ width:100, height:1, background:`linear-gradient(90deg,transparent,${T.accent},rgba(255,200,80,.5),${T.accent},transparent)`, margin:"0 auto 12px" }}/>
          <p style={{ fontFamily:"'Cinzel',serif", fontSize:".63rem", letterSpacing:".28em", color:T.secLbl, margin:0, textTransform:"uppercase" }}>
            Siège de 24h de Proclamation
          </p>
        </div>

        {/* ══ MES SIÈGES ══ */}
        <div style={{ marginBottom:22 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
            <p style={{ ...secLbl, margin:0 }}>Mes Sièges</p>
            <BtnG onClick={() => setShowNew(f => !f)}>{showNew ? "✕ Annuler" : "+ Nouveau siège"}</BtnG>
          </div>

          {showNew && (
            <div className="slide-down" style={{ ...card, marginBottom:16, border:`1px solid ${T.accent}` }}>
              <p style={{ ...secLbl, color:T.accentDp, marginBottom:16 }}>✦ Créer un nouveau siège</p>
              <label style={lbl}>Nom (optionnel)</label>
              <input style={field} value={newName} onChange={e => setNewName(e.target.value)} placeholder="Ex : Siège de Mai 2025"/>
              <label style={lbl}>Date du Samedi</label>
              <input style={field} type="date" value={newDate} onChange={e => setNewDate(e.target.value)}/>
              <p style={{ fontSize:".72rem", color:T.faint, marginTop:-8, marginBottom:18, fontStyle:"italic", lineHeight:1.5 }}>
                Le siège commence ce samedi à 10h00 et se termine le dimanche à 10h00.
              </p>
              <BtnP onClick={createSiege}>✦ Lancer ce siège</BtnP>
            </div>
          )}

          {weekends.length === 0 && !showNew && (
            <div style={{ textAlign:"center", padding:"28px 0", color:T.faint, fontSize:".9rem", fontStyle:"italic" }}>
              Aucun siège créé — commence par en créer un ✨
            </div>
          )}

          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))", gap:10 }}>
            {weekends.map(wk => {
              const isAct = wk.id === activeId;
              const wkB   = new Date(wk.saturday + "T10:00:00").getTime();
              const isLive= now >= wkB && now < wkB + 86400000;
              const isPast= now >= wkB + 86400000;
              const filled= Object.keys(wk.regs).filter(k => (wk.regs[k] || []).length > 0).length;
              const prog  = isPast ? 100 : isLive ? Math.min(100, (now - wkB) / 86400000 * 100) : 0;
              return (
                <div key={wk.id} onClick={() => { setActiveId(wk.id); persist(weekends, wk.id); setTab("live"); }}
                  style={{ borderRadius:13, padding:"17px 19px", cursor:"pointer", transition:"all .25s", position:"relative",
                    border:`1px solid ${isAct ? T.wkActBd : T.wkBd}`,
                    background: isAct ? T.wkActBg : T.wkBg,
                    boxShadow: isAct ? `0 0 0 1px ${T.wkActBd},0 10px 32px rgba(255,105,180,.1)` : "none" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8, marginBottom:10 }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontFamily:"'Cinzel',serif", fontSize:".78rem", color:isAct ? T.accentDp : T.text, letterSpacing:".05em", margin:"0 0 3px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", opacity:isAct?1:.75 }}>{wk.name}</p>
                      <p style={{ fontSize:".7rem", color:T.faint, margin:"0 0 8px" }}>
                        Sam {new Date(wk.saturday + "T12:00:00").toLocaleDateString("fr-FR", { day:"numeric", month:"short" })} → Dim {new Date(wkB + 86400000).toLocaleDateString("fr-FR", { day:"numeric", month:"short" })}
                      </p>
                      <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                        {isLive && <span style={{ background:"rgba(34,197,94,.13)", border:"1px solid rgba(34,197,94,.32)", borderRadius:20, padding:"2px 9px", fontSize:".55rem", color:"#16a34a", fontFamily:"'Cinzel',serif" }}>● EN DIRECT</span>}
                        {isPast && <span style={{ background:"rgba(0,0,0,.05)", border:`1px solid ${T.cardBd}`, borderRadius:20, padding:"2px 9px", fontSize:".55rem", color:T.faint, fontFamily:"'Cinzel',serif" }}>TERMINÉ</span>}
                        <span style={{ background:T.chipBg, border:`1px solid ${T.chipBd}`, borderRadius:20, padding:"2px 9px", fontSize:".55rem", color:T.chipCl }}>{filled}/24 · {(wk.total||0).toLocaleString("fr-FR")} proc.</span>
                      </div>
                    </div>
                    <button
                      onTouchEnd={ev => { ev.preventDefault(); ev.stopPropagation(); if (window.confirm("Supprimer ce siège ?")) delSiege(wk.id); }}
                      onClick={ev => { ev.stopPropagation(); if (window.confirm("Supprimer ce siège ?")) delSiege(wk.id); }}
                      style={{ background:"none", border:"none", color:T.faint, cursor:"pointer", fontSize:"1.1rem", padding:"4px 6px", flexShrink:0, opacity:.4, minWidth:32, minHeight:32, WebkitTapHighlightColor:"transparent" }}
                      onMouseEnter={e => e.currentTarget.style.opacity="1"}
                      onMouseLeave={e => e.currentTarget.style.opacity=".4"}>✕</button>
                  </div>
                  <div style={{ height:3, background:T.progTrack, borderRadius:2, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${prog}%`, background:T.progFill, borderRadius:2, transition:"width 1s linear" }}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ══ SIÈGE ACTIF ══ */}
        {active && (
          <>
            <div style={divider}/>

            <div style={{ textAlign:"center", marginBottom:20 }}>
              <p style={{ ...secLbl, margin:"0 0 4px" }}>Siège actif</p>
              <p style={{ fontFamily:"'Cinzel',serif", fontSize:"1rem", color:T.accentDp, letterSpacing:".07em", margin:"0 0 3px" }}>{active.name}</p>
              <p style={{ fontSize:".74rem", color:T.faint, fontStyle:"italic", margin:0 }}>
                Samedi {new Date(active.saturday + "T12:00:00").toLocaleDateString("fr-FR", { day:"numeric", month:"long", year:"numeric" })} 10h → Dimanche 10h
              </p>
            </div>

            {/* Stats */}
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:20 }}>
              {[
                { icon:"🙌", label:"Proclamations", value:active.total.toLocaleString("fr-FR") },
                { icon:"📅", label:"Créneaux",      value:`${filledSlots}/24` },
                { icon:"👥", label:"Participants",  value:allEntries.length },
              ].map(s => (
                <div key={s.label} style={{ background:T.statBg, border:`1px solid ${T.statBd}`, borderRadius:12, padding:"13px 8px", textAlign:"center" }}>
                  <div style={{ fontSize:"1rem", marginBottom:4 }}>{s.icon}</div>
                  <div style={{ fontFamily:"'Cinzel',serif", fontSize:"clamp(1.1rem,3vw,1.8rem)", color:T.statVal, lineHeight:1, marginBottom:4 }}>{s.value}</div>
                  <div style={{ fontSize:".58rem", color:T.faint, textTransform:"uppercase", letterSpacing:".12em" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div style={{ display:"flex", gap:6, flexWrap:"wrap", justifyContent:"center", marginBottom:22 }}>
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  style={{ padding:"9px 14px", borderRadius:8, fontFamily:"'Cinzel',serif", fontSize:".63rem", letterSpacing:".12em", textTransform:"uppercase", cursor:"pointer", transition:"all .22s", WebkitTapHighlightColor:"transparent",
                    border:`1px solid ${tab === t.id ? T.accent : T.cardBd}`,
                    background: tab === t.id ? (light ? "rgba(236,72,153,.15)" : "rgba(255,105,180,.18)") : "transparent",
                    color: tab === t.id ? T.accentDp : T.faint }}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            {/* ═══ EN DIRECT ═══ */}
            {tab === "live" && (
              <div className="fade-up">
                <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:14 }}>
                  <BtnG onClick={() => setShowInstr(f => !f)}>{showInstr ? "✕ Fermer" : "📋 Consignes"}</BtnG>
                </div>

                {showInstr && (
                  <div className="slide-down" style={{ background:T.consBg, border:`1px solid ${T.consBd}`, borderRadius:13, padding:"20px 22px", marginBottom:20 }}>
                    <p style={{ fontFamily:"'Cinzel',serif", fontSize:".66rem", letterSpacing:".18em", color:T.consTitle, marginBottom:14, textTransform:"uppercase" }}>✦ Consignes — Siège de 24h</p>
                    {[
                      { icon:"⏰", text:<>Durant ton créneau d'<strong style={{color:T.consTitle}}>1 heure complète</strong>, proclame à voix haute :</> },
                      { icon:"✝️", text:<span style={{fontFamily:"'Cinzel',serif",fontSize:".95rem",color:T.accentDp}}>« Jésus Christ est le Seigneur ! »</span> },
                      { icon:"🚶", text:"Tu peux proclamer en marchant, assis(e), à genoux — comme l'Esprit te guide." },
                      { icon:"🔢", text:<>Note ton total et renseigne-le dans l'onglet <strong style={{color:T.consTitle}}>🔥 Proclamer</strong>.</> },
                      { icon:"🤝", text:"Ensemble, nous formons un siège spirituel de 24h — chaque heure compte !" },
                    ].map((c, i) => (
                      <div key={i} style={{ display:"flex", gap:12, alignItems:"flex-start", marginBottom:10 }}>
                        <span style={{ fontSize:"1rem", flexShrink:0 }}>{c.icon}</span>
                        <p style={{ fontSize:".88rem", color:T.consText, lineHeight:1.6, margin:0 }}>{c.text}</p>
                      </div>
                    ))}
                    <p style={{ fontSize:".76rem", color:T.faint, fontStyle:"italic", textAlign:"center", marginTop:12, paddingTop:12, borderTop:`1px solid ${T.consBd}` }}>
                      « Que toute langue confesse que Jésus Christ est Seigneur » — Philippiens 2:11
                    </p>
                  </div>
                )}

                {/* 24h progress */}
                <div style={{ marginBottom:20 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:".62rem", color:T.faint, marginBottom:6, fontFamily:"'Cinzel',serif", letterSpacing:".1em" }}>
                    <span>PROGRESSION 24H</span>
                    <span>{tLeft24 > 0 ? fmtMs(tLeft24) + " restant" : "✓ Terminé"}</span>
                  </div>
                  <div style={{ height:6, background:T.progTrack, borderRadius:3, overflow:"hidden" }}>
                    <div style={{ height:"100%", width:`${tProg24}%`, background:T.progFill, borderRadius:3, transition:"width 1s linear" }}/>
                  </div>
                </div>

                {curIdx === null ? (
                  <div style={{ textAlign:"center", padding:"40px 16px", color:T.faint, fontSize:"1rem", fontStyle:"italic", lineHeight:2.2 }}>
                    {now < base24
                      ? <><span>Le siège commence le</span><br/><strong style={{ color:T.accentDp, fontFamily:"'Cinzel',serif" }}>Samedi {new Date(base24).toLocaleDateString("fr-FR", { day:"numeric", month:"long" })} à 10h00</strong></>
                      : "✦ Le siège est terminé. Gloire à Dieu !"
                    }
                  </div>
                ) : (
                  <>
                    {/* Live card */}
                    <div style={{ background:T.liveBg, border:`1px solid ${T.liveBd}`, borderRadius:16, padding:"26px 20px", marginBottom:18, textAlign:"center", position:"relative", overflow:"hidden", animation:"ringOut 3s infinite" }}>
                      <div style={{ position:"absolute", top:0, left:0, right:0, height:"50%", background:"radial-gradient(ellipse at 50% -10%,rgba(255,105,180,.15),transparent)", pointerEvents:"none" }}/>
                      <p style={{ ...secLbl, margin:"0 0 8px", position:"relative", zIndex:1 }}>⚡ CRÉNEAU EN COURS</p>
                      <div style={{ fontFamily:"'Cinzel',serif", fontSize:"clamp(.95rem,3.2vw,1.35rem)", color:T.text, marginBottom:4, letterSpacing:".06em", position:"relative", zIndex:1 }}>{SLOTS[curIdx]?.dayLabel}</div>
                      <div style={{ fontSize:"1rem", color:T.muted, marginBottom:18, fontStyle:"italic", position:"relative", zIndex:1 }}>{SLOTS[curIdx]?.timeLabel}</div>
                      {(active.regs[curIdx] || []).length > 0
                        ? <div style={{ marginBottom:18, position:"relative", zIndex:1 }}>
                            {(active.regs[curIdx] || []).map((e, i) => (
                              <span key={i} style={{ display:"inline-flex", alignItems:"center", gap:6, background:T.chipBg, border:`1px solid ${T.chipBd}`, borderRadius:24, padding:"5px 13px", margin:3, fontFamily:"'Cormorant Garamond',serif", fontSize:".9rem", color:T.chipCl }}>
                                🌸 {e.name} · 🔥 {e.count}
                              </span>
                            ))}
                          </div>
                        : <div style={{ color:"rgba(220,80,80,.7)", fontSize:".85rem", marginBottom:18, fontStyle:"italic", position:"relative", zIndex:1 }}>⚠ Personne inscrit sur ce créneau</div>
                      }
                      <div style={{ height:5, background:T.progTrack, borderRadius:3, overflow:"hidden", marginBottom:12, position:"relative", zIndex:1 }}>
                        <div style={{ height:"100%", width:`${slotProg}%`, background:T.progFill, borderRadius:3, transition:"width 1s linear" }}/>
                      </div>
                      <div style={{ fontFamily:"'Cinzel',serif", fontSize:"clamp(2.6rem,10vw,4.2rem)", color:T.accentDp, letterSpacing:".08em", lineHeight:1, animation:"glowBeat 2.2s ease-in-out infinite", fontVariantNumeric:"tabular-nums", position:"relative", zIndex:1 }}>
                        {fmtMs(remainMs)}
                      </div>
                      <div style={{ fontSize:".6rem", color:T.faint, marginTop:8, letterSpacing:".16em", textTransform:"uppercase", fontFamily:"'Cinzel',serif", position:"relative", zIndex:1 }}>restant dans ce créneau</div>
                    </div>

                    {/* Next slot */}
                    {curIdx < 23 && (
                      <div style={{ background:T.card, border:`1px solid ${T.cardBd}`, borderRadius:11, padding:"13px 16px", display:"flex", alignItems:"center", gap:12, marginBottom:18 }}>
                        <span style={{ fontSize:"1.1rem", color:T.faint }}>⏭</span>
                        <div style={{ flex:1, minWidth:0 }}>
                          <p style={{ fontSize:".6rem", color:T.faint, textTransform:"uppercase", letterSpacing:".12em", fontFamily:"'Cinzel',serif", margin:"0 0 3px" }}>Prochain créneau</p>
                          <p style={{ fontSize:".9rem", color:T.text, margin:"0 0 2px", opacity:.8 }}>{SLOTS[curIdx+1]?.fullLabel}</p>
                          {(active.regs[curIdx+1] || []).length > 0
                            ? <p style={{ fontSize:".7rem", color:T.muted, margin:0 }}>🌸 {(active.regs[curIdx+1] || []).map(e => e.name).join(", ")}</p>
                            : <p style={{ fontSize:".7rem", color:"rgba(220,80,80,.55)", margin:0 }}>⚠ Non couvert</p>
                          }
                        </div>
                        <button
                          onTouchEnd={ev => { ev.preventDefault(); setRegSlots([curIdx+1]); setTab("add"); }}
                          onClick={() => { setRegSlots([curIdx+1]); setTab("add"); }}
                          style={{ padding:"8px 13px", background:T.btnSBg, border:`1px solid ${T.btnSBd}`, borderRadius:7, color:T.btnSCl, fontFamily:"'Cinzel',serif", fontSize:".62rem", letterSpacing:".08em", cursor:"pointer", whiteSpace:"nowrap", WebkitTapHighlightColor:"transparent" }}>
                          S'inscrire
                        </button>
                      </div>
                    )}

                    {/* Timeline */}
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(12,1fr)", gap:3 }}>
                      {SLOTS.map(s => {
                        const isCur = s.id === curIdx, isPast = s.id < curIdx, has = (active.regs[s.id] || []).length > 0;
                        return (
                          <div key={s.id} title={s.fullLabel}
                            onTouchEnd={ev => { ev.preventDefault(); setRegSlots([s.id]); setTab("add"); }}
                            onClick={() => { setRegSlots([s.id]); setTab("add"); }}
                            style={{ height:26, borderRadius:4, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:".44rem", fontFamily:"'Cinzel',serif", WebkitTapHighlightColor:"transparent",
                              background: isCur ? T.accent : isPast ? (has ? "rgba(255,105,180,.28)" : "rgba(200,50,70,.18)") : has ? "rgba(255,105,180,.15)" : T.progTrack,
                              border:`1px solid ${isCur ? T.accent : "rgba(255,255,255,.06)"}`,
                              color: isCur ? (light ? "#fff" : "#1a0010") : T.faint }}>
                            {s.timeLabel.slice(0,3)}
                          </div>
                        );
                      })}
                    </div>
                    <div style={{ display:"flex", gap:12, marginTop:8, fontSize:".58rem", color:T.faint, flexWrap:"wrap" }}>
                      <span>🌸 En cours</span><span>◈ Couvert</span><span>○ Non couvert</span>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ═══ CRÉNEAUX ═══ */}
            {tab === "slots" && (
              <div className="fade-up" style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(165px,1fr))", gap:8 }}>
                {SLOTS.map(slot => {
                  const entries = active.regs[slot.id] || [], taken = entries.length > 0, isCur = slot.id === curIdx;
                  const bg  = isCur ? T.slotCur.bg  : taken ? T.slotTk.bg  : T.slotAv.bg;
                  const bd  = isCur ? T.slotCur.bd  : taken ? T.slotTk.bd  : T.slotAv.bd;
                  return (
                    <div key={slot.id} style={{ borderRadius:10, padding:"13px 14px", background:bg, border:`1px solid ${bd}`, boxShadow:isCur?`0 0 14px rgba(255,105,180,.2)`:"none", transition:"all .2s" }}>
                      <p style={{ fontSize:".58rem", color:T.faint, textTransform:"uppercase", letterSpacing:".1em", fontFamily:"'Cinzel',serif", margin:"0 0 3px" }}>{slot.dayLabel}{isCur?" ⚡":""}</p>
                      <p style={{ fontFamily:"'Cinzel',serif", fontSize:".95rem", color:taken?T.accentDp:T.faint, fontWeight:600, margin:taken?"0 0 6px":"0 0 8px" }}>{slot.timeLabel}</p>
                      {taken ? entries.map((e, i) => (
                        <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:4, gap:6 }}>
                          <span style={{ fontSize:".7rem", color:T.text, opacity:.85, flex:1, minWidth:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>🌸 {e.name}</span>
                          <div style={{ display:"flex", alignItems:"center", gap:5, flexShrink:0 }}>
                            <span style={{ color:T.accentDp, fontFamily:"'Cinzel',serif", fontSize:".7rem" }}>{e.count}×</span>
                            <button
                              onTouchEnd={ev => { ev.preventDefault(); ev.stopPropagation(); if (window.confirm(`Supprimer ${e.name} ?`)) deleteEntry(slot.id, e.name); }}
                              onClick={ev => { ev.stopPropagation(); if (window.confirm(`Supprimer ${e.name} ?`)) deleteEntry(slot.id, e.name); }}
                              style={{ minWidth:34, minHeight:34, padding:"4px 8px", background:"rgba(239,68,68,.15)", border:"1px solid rgba(239,68,68,.4)", borderRadius:6, color:"#ef4444", cursor:"pointer", fontSize:".8rem", fontWeight:"bold", display:"flex", alignItems:"center", justifyContent:"center", WebkitTapHighlightColor:"transparent" }}>
                              ✕
                            </button>
                          </div>
                        </div>
                      )) : (
                        <button
                          onTouchEnd={ev => { ev.preventDefault(); setRegSlots([slot.id]); setTab("add"); }}
                          onClick={() => { setRegSlots([slot.id]); setTab("add"); }}
                          style={{ width:"100%", padding:"7px", background:T.btnSBg, border:`1px solid ${T.btnSBd}`, borderRadius:7, color:T.btnSCl, fontFamily:"'Cinzel',serif", fontSize:".6rem", letterSpacing:".08em", cursor:"pointer", textTransform:"uppercase", WebkitTapHighlightColor:"transparent" }}>
                          + S'inscrire
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* ═══ S'INSCRIRE ═══ */}
            {tab === "add" && (
              <div className="fade-up" style={{ maxWidth:500, margin:"0 auto" }}>
                <div style={{ background:T.consBg, border:`1px solid ${T.consBd}`, borderRadius:13, padding:"18px 20px", marginBottom:18 }}>
                  <p style={{ fontFamily:"'Cinzel',serif", fontSize:".63rem", color:T.consTitle, letterSpacing:".15em", textTransform:"uppercase", margin:"0 0 10px" }}>📋 Engagement</p>
                  <p style={{ fontSize:".9rem", color:T.consText, lineHeight:1.65, margin:0 }}>
                    Pendant <strong style={{color:T.consTitle}}>1 heure</strong> par créneau choisi, proclame :<br/>
                    <span style={{ display:"block", textAlign:"center", fontFamily:"'Cinzel',serif", color:T.accentDp, fontSize:".9rem", letterSpacing:".04em", margin:"8px 0" }}>« Jésus Christ est le Seigneur ! »</span>
                    Renseigne ensuite ton total dans <strong style={{color:T.consTitle}}>🔥 Proclamer</strong>.
                  </p>
                </div>

                <div style={card}>
                  <p style={{ ...secLbl, textAlign:"center", marginBottom:18, color:T.accentDp }}>✦ S'inscrire sur un ou plusieurs créneaux</p>

                  <label style={lbl}>Ton prénom</label>
                  <input style={field} value={regName} onChange={e => setRegName(e.target.value)} placeholder="Ex : Marie"/>

                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                    <label style={{ ...lbl, margin:0 }}>Créneaux — {regSlots.length} sélectionné{regSlots.length > 1 ? "s" : ""}</label>
                    <div style={{ display:"flex", gap:6 }}>
                      <button onClick={() => setRegSlots(SLOTS.map(s => s.id))}
                        style={{ padding:"5px 10px", background:T.btnSBg, border:`1px solid ${T.btnSBd}`, borderRadius:6, color:T.btnSCl, fontFamily:"'Cinzel',serif", fontSize:".56rem", letterSpacing:".08em", cursor:"pointer", textTransform:"uppercase", WebkitTapHighlightColor:"transparent" }}>
                        Tout
                      </button>
                      <button onClick={() => setRegSlots([])}
                        style={{ padding:"5px 10px", background:T.card, border:`1px solid ${T.cardBd}`, borderRadius:6, color:T.faint, fontFamily:"'Cinzel',serif", fontSize:".56rem", letterSpacing:".08em", cursor:"pointer", textTransform:"uppercase", WebkitTapHighlightColor:"transparent" }}>
                        Aucun
                      </button>
                    </div>
                  </div>

                  {/* Grouped by day */}
                  {["Samedi","Dimanche"].map(dayName => {
                    const daySlots = SLOTS.filter(s => s.day === dayName);
                    return (
                      <div key={dayName} style={{ marginBottom:16 }}>
                        <p style={{ fontFamily:"'Cinzel',serif", fontSize:".62rem", color:T.muted, textTransform:"uppercase", letterSpacing:".14em", margin:"0 0 8px", paddingBottom:5, borderBottom:`1px solid ${T.cardBd}` }}>{dayName}</p>
                        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:6 }}>
                          {daySlots.map(s => {
                            const checked    = regSlots.includes(s.id);
                            const alreadyIn  = regName.trim() ? (active.regs[s.id] || []).some(r => r.name.toLowerCase() === regName.trim().toLowerCase()) : false;
                            return (
                              <button key={s.id}
                                onTouchEnd={ev => { ev.preventDefault(); toggleSlot(s.id); }}
                                onClick={() => toggleSlot(s.id)}
                                style={{
                                  padding:"10px 6px", borderRadius:8, cursor:"pointer",
                                  fontFamily:"'Cinzel',serif", fontSize:".65rem", letterSpacing:".04em",
                                  textAlign:"center", lineHeight:1.35, WebkitTapHighlightColor:"transparent",
                                  transition:"all .18s",
                                  background: checked ? T.accent : alreadyIn ? "rgba(239,68,68,.12)" : T.card,
                                  border:`1px solid ${checked ? T.accent : alreadyIn ? "rgba(239,68,68,.4)" : T.cardBd}`,
                                  color: checked ? "#fff" : alreadyIn ? "#ef4444" : T.faint,
                                  fontWeight: checked ? "700" : "400",
                                }}>
                                {s.timeLabel}
                                {!checked && !alreadyIn && (active.regs[s.id] || []).length > 0 && (
                                  <span style={{ display:"block", fontSize:".48rem", opacity:.55, marginTop:2 }}>occupé</span>
                                )}
                                {alreadyIn && (
                                  <span style={{ display:"block", fontSize:".48rem", marginTop:2 }}>déjà inscrit</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  <BtnP onClick={handleRegister} style={{ marginTop:4 }}>✦ Confirmer l'inscription</BtnP>
                </div>
              </div>
            )}

            {/* ═══ PROCLAMER ═══ */}
            {tab === "count" && (
              <div className="fade-up" style={{ maxWidth:520, margin:"0 auto" }}>
                <div style={card}>
                  <p style={{ ...secLbl, textAlign:"center", marginBottom:6, color:T.accentDp }}>🔥 Ajouter des proclamations</p>
                  <p style={{ fontSize:".75rem", color:T.faint, textAlign:"center", marginBottom:18, fontStyle:"italic" }}>Le bouton ✕ supprime l'inscription en cas d'erreur.</p>
                  {allEntries.length === 0
                    ? <p style={{ textAlign:"center", color:T.faint, fontStyle:"italic", padding:"20px 0" }}>Aucune inscription pour l'instant.</p>
                    : allEntries.map((e, i) => (
                        <AddRow key={`${e.slotId}-${e.name}`} entry={e} T={T}
                          onAdd={n => addProc(e.slotId, e.name, n)}
                          onDelete={() => deleteEntry(e.slotId, e.name)}/>
                      ))
                  }
                </div>
              </div>
            )}

            {/* ═══ BILAN ═══ */}
            {tab === "report" && (
              <div className="fade-up" style={{ maxWidth:620, margin:"0 auto" }}>
                <div style={card}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
                    <p style={{ ...secLbl, margin:0, color:T.accentDp }}>✦ Bilan du siège</p>
                    <BtnG onClick={exportBilan}>↓ Exporter</BtnG>
                  </div>

                  <div style={{ textAlign:"center", padding:"22px 0", marginBottom:20, background:T.statBg, borderRadius:12, border:`1px solid ${T.statBd}` }}>
                    <div style={{ fontFamily:"'Cinzel',serif", fontSize:"clamp(2.2rem,8vw,3.6rem)", color:T.accentDp, lineHeight:1, animation:"glowBeat 3s infinite" }}>
                      {active.total.toLocaleString("fr-FR")}
                    </div>
                    <div style={{ fontSize:".6rem", color:T.faint, textTransform:"uppercase", letterSpacing:".16em", marginTop:8, fontFamily:"'Cinzel',serif" }}>
                      proclamations à la gloire de Dieu
                    </div>
                    <div style={{ display:"flex", justifyContent:"center", gap:28, marginTop:14 }}>
                      {[{ v:`${filledSlots}/24`, l:"créneaux" }, { v:allEntries.length, l:"participants" }].map(s => (
                        <div key={s.l} style={{ textAlign:"center" }}>
                          <div style={{ fontFamily:"'Cinzel',serif", color:T.muted, fontSize:"1.1rem" }}>{s.v}</div>
                          <div style={{ fontSize:".58rem", color:T.faint, textTransform:"uppercase", letterSpacing:".1em" }}>{s.l}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {allEntries.length > 0 && (
                    <>
                      <p style={{ ...secLbl, marginBottom:10 }}>🏆 Participants</p>
                      {[...allEntries].sort((a,b) => b.count - a.count).map((e, i) => (
                        <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", marginBottom:6, background:T.card, borderRadius:9, border:`1px solid ${T.cardBd}` }}>
                          <span style={{ fontFamily:"'Cinzel',serif", color:i===0?"#ca8a04":i===1?"#9ca3af":i===2?"#b45309":T.faint, fontSize:i<3?"1rem":".72rem", minWidth:22 }}>
                            {i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}
                          </span>
                          <div style={{ flex:1, minWidth:0 }}>
                            <p style={{ fontSize:".92rem", color:T.text, margin:"0 0 2px" }}>{e.name}</p>
                            <p style={{ fontSize:".65rem", color:T.faint, margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{e.slotLabel}</p>
                          </div>
                          <span style={{ fontFamily:"'Cinzel',serif", color:T.accentDp, fontSize:".9rem" }}>{e.count.toLocaleString("fr-FR")}</span>
                        </div>
                      ))}
                    </>
                  )}

                  {filledSlots < 24 && (
                    <>
                      <div style={divider}/>
                      <p style={{ ...secLbl, marginBottom:10 }}>⚠ Créneaux non couverts</p>
                      <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                        {SLOTS.filter(s => !(active.regs[s.id] || []).length).map(s => (
                          <span key={s.id} style={{ background:"rgba(200,50,70,.09)", border:"1px solid rgba(200,50,70,.2)", borderRadius:6, padding:"4px 11px", fontSize:".66rem", color:"rgba(200,80,100,.8)" }}>
                            {s.fullLabel}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Footer */}
        <div style={{ textAlign:"center", marginTop:44, padding:"16px 0", borderTop:`1px solid ${T.cardBd}` }}>
          <p style={{ fontFamily:"'Cinzel',serif", fontSize:".55rem", color:T.faint, letterSpacing:".22em", textTransform:"uppercase", margin:"0 0 6px", opacity:.6 }}>Philippiens 2 · 11</p>
          <p style={{ fontSize:".78rem", color:T.faint, fontStyle:"italic", margin:0, lineHeight:1.7, opacity:.6 }}>
            "et que toute langue confesse que Jésus Christ est Seigneur,<br/>à la gloire de Dieu le Père."
          </p>
        </div>
      </div>
    </div>
  );
}

function AddRow({ entry, onAdd, onDelete, T }) {
  const [extra, setExtra] = useState(10);
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10, background:T.chipBg, borderRadius:9, padding:"11px 14px", border:`1px solid ${T.chipBd}` }}>
      <div style={{ flex:1, minWidth:0 }}>
        <p style={{ fontFamily:"'Cinzel',serif", fontSize:".82rem", color:T.accentDp, margin:"0 0 2px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{entry.name}</p>
        <p style={{ fontSize:".64rem", color:T.faint, margin:"0 0 3px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{entry.slotLabel}</p>
        <p style={{ fontSize:".78rem", color:T.muted, margin:0 }}>{entry.count.toLocaleString("fr-FR")} proclamations</p>
      </div>
      <input type="number" value={extra} min={1} onChange={e => setExtra(Number(e.target.value))}
        style={{ width:54, padding:"6px 7px", background:T.inputBg, border:`1px solid ${T.inputBd}`, borderRadius:7, color:T.accentDp, textAlign:"center", fontSize:".88rem", outline:"none", fontFamily:"'Cinzel',serif" }}/>
      <button onClick={() => onAdd(extra)}
        onTouchEnd={ev => { ev.preventDefault(); onAdd(extra); }}
        style={{ minWidth:40, minHeight:40, padding:"7px 12px", background:T.btnSBg, border:`1px solid ${T.btnSBd}`, borderRadius:7, color:T.btnSCl, cursor:"pointer", fontSize:".9rem", fontWeight:"bold", WebkitTapHighlightColor:"transparent" }}>
        +
      </button>
      <button
        onTouchEnd={ev => { ev.preventDefault(); if (window.confirm(`Supprimer ${entry.name} ?`)) onDelete(); }}
        onClick={() => { if (window.confirm(`Supprimer ${entry.name} ?`)) onDelete(); }}
        style={{ minWidth:40, minHeight:40, padding:"7px 10px", background:"rgba(239,68,68,.12)", border:"1px solid rgba(239,68,68,.38)", borderRadius:7, color:"#ef4444", cursor:"pointer", fontSize:".88rem", fontWeight:"bold", display:"flex", alignItems:"center", justifyContent:"center", WebkitTapHighlightColor:"transparent" }}>
        ✕
      </button>
    </div>
  );
}
