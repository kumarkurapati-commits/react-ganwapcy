import React, { useState, useEffect, useCallback, useRef } from "react";

/* ─────────────────────────────────────────────────────────────
   SUPABASE CLIENT
───────────────────────────────────────────────────────────── */
const SUPA_URL = "https://hmqzaivyfdocwwgtpymj.supabase.co";
const SUPA_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhtcXphaXZ5ZmRvY3d3Z3RweW1qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgwOTQ4NjQsImV4cCI6MjA5MzY3MDg2NH0.8qtAGp8pE6eVjRiISiR0mbSUzqe5hcGAfWlSrVOyMTI";

const db = {
  async get(table, match = null) {
    let url = `${SUPA_URL}/rest/v1/${table}?select=*`;
    if (match) url += "&" + Object.entries(match).map(([k,v]) => `${k}=eq.${encodeURIComponent(v)}`).join("&");
    const r = await fetch(url, { headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}` } });
    return r.json();
  },
  async insert(table, data) {
    const r = await fetch(`${SUPA_URL}/rest/v1/${table}`, {
      method: "POST",
      headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(data)
    });
    return r.json();
  },
  async update(table, match, data) {
    let url = `${SUPA_URL}/rest/v1/${table}?` + Object.entries(match).map(([k,v]) => `${k}=eq.${encodeURIComponent(v)}`).join("&");
    const r = await fetch(url, {
      method: "PATCH",
      headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(data)
    });
    return r.json();
  },
  async delete(table, match) {
    let url = `${SUPA_URL}/rest/v1/${table}?` + Object.entries(match).map(([k,v]) => `${k}=eq.${encodeURIComponent(v)}`).join("&");
    await fetch(url, { method: "DELETE", headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}` } });
  },
  async upsert(table, data) {
    const r = await fetch(`${SUPA_URL}/rest/v1/${table}`, {
      method: "POST",
      headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(data)
    });
    return r.json();
  }
};

/* ─────────────────────────────────────────────────────────────
   SEED DATA  –  credentials & initial content
───────────────────────────────────────────────────────────── */
const ADMIN_CREDS = { email: "admin@repton.ae", password: "Admin@2024" };

const INITIAL_TEACHERS = [];

const INITIAL_CLASSES = [];

const INITIAL_STUDENTS = [];

const INITIAL_PLANS = [];

const INITIAL_LISTS = [];

/* ─────────────────────────────────────────────────────────────
   STYLES
───────────────────────────────────────────────────────────── */
const C = {
  navy:"#0D1B3E", gold:"#C9A84C", cream:"#FAF8F2", white:"#FFFFFF",
  accent:"#1A6B8A", green:"#2D7A4F", red:"#B03A2E", grey:"#7A8BA0",
  lgrey:"#E6EDF5", card:"#F2F7FC", dark:"#08122B",
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Outfit:wght@300;400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;font-family:'Outfit',sans-serif;background:${C.dark}}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-thumb{background:${C.gold}55;border-radius:4px}

/* Shell */
.shell{display:flex;min-height:100vh;background:${C.cream}}

/* Sidebar */
.sidebar{width:248px;min-width:248px;background:${C.navy};display:flex;flex-direction:column;position:sticky;top:0;height:100vh;overflow-y:auto;z-index:30;border-right:1px solid rgba(201,168,76,0.12)}
.sb-top{padding:26px 20px 18px;border-bottom:1px solid rgba(201,168,76,0.13)}
.sb-logorow{display:flex;align-items:center;gap:12px;margin-bottom:4px}
.sb-school{font-family:'Cormorant Garamond',serif;color:${C.white};font-size:15px;line-height:1.3;margin-top:8px}
.sb-sub{font-size:11px;color:${C.gold};letter-spacing:.5px;margin-top:2px}
.sb-nav{flex:1;padding:14px 10px}
.sb-item{display:flex;align-items:center;gap:11px;padding:10px 13px;border-radius:9px;color:${C.grey};font-size:13.5px;font-weight:500;cursor:pointer;border:none;background:none;width:100%;font-family:'Outfit',sans-serif;transition:all .18s;margin-bottom:3px;text-align:left}
.sb-item:hover{background:rgba(255,255,255,.07);color:${C.white}}
.sb-item.active{background:rgba(201,168,76,.15);color:${C.gold}}
.sb-icon{font-size:17px;flex-shrink:0}
.sb-foot{padding:14px 12px;border-top:1px solid rgba(201,168,76,.13)}
.uchip{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.05)}
.uav{width:31px;height:31px;border-radius:50%;background:${C.gold}22;border:1px solid ${C.gold}44;display:flex;align-items:center;justify-content:center;font-size:13px;color:${C.gold};font-weight:700;flex-shrink:0}
.uemail{font-size:11px;color:${C.grey};flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lo-btn{background:none;border:none;color:${C.grey};cursor:pointer;font-size:15px;padding:4px 6px;border-radius:6px;transition:color .2s}
.lo-btn:hover{color:${C.red}}

/* Mobile topbar */
.topbar{background:${C.navy};padding:12px 16px;display:none;align-items:center;gap:11px;box-shadow:0 3px 14px rgba(8,18,43,.3);position:sticky;top:0;z-index:20}
.tb-logo-wrap{width:36px;height:36px;flex-shrink:0}
.tb-info{flex:1}
.tb-info h1{font-family:'Cormorant Garamond',serif;font-size:15px;color:${C.white}}
.tb-info p{font-size:10px;color:${C.gold};margin-top:1px}
.tb-out{background:rgba(201,168,76,.12);border:none;border-radius:7px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:${C.gold};font-size:14px}

/* Main */
.main{flex:1;display:flex;flex-direction:column;min-width:0;min-height:100vh}
.page{flex:1;overflow-y:auto;padding:28px 32px}

/* Bottom nav */
.bnav{display:none;background:${C.navy};border-top:1px solid rgba(201,168,76,.15);padding:5px 0 2px;position:sticky;bottom:0;z-index:20}
.bn-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;cursor:pointer;border:none;background:none;color:${C.grey};font-size:10px;font-family:'Outfit',sans-serif;transition:color .18s}
.bn-item.active{color:${C.gold}}
.bn-dot{width:4px;height:4px;border-radius:50%;background:${C.gold};opacity:0;margin-top:1px;transition:opacity .18s}
.bn-item.active .bn-dot{opacity:1}

/* Responsive */
@media(min-width:768px){.topbar{display:none!important}.bnav{display:none!important}.sidebar{display:flex}}
@media(max-width:767px){.sidebar{display:none!important}.topbar{display:flex!important}.bnav{display:flex!important}.page{padding:14px 13px}.two-col{grid-template-columns:1fr!important}.three-col{grid-template-columns:1fr 1fr!important}}
@media(min-width:768px)and(max-width:1024px){.sidebar{width:200px;min-width:200px}.page{padding:20px 20px}}

/* Cards & Atoms */
.card{background:${C.white};border-radius:14px;padding:20px;box-shadow:0 2px 14px rgba(13,27,62,.07)}
.sec-title{font-family:'Cormorant Garamond',serif;font-size:22px;color:${C.navy}}
.sec-sub{font-size:13px;color:${C.grey};margin-top:3px}
.lbl{font-size:11px;font-weight:600;letter-spacing:.5px;color:${C.grey};text-transform:uppercase;margin-bottom:5px}
.input{width:100%;padding:10px 13px;border:1.5px solid ${C.lgrey};border-radius:9px;font-family:'Outfit',sans-serif;font-size:14px;color:${C.navy};background:${C.card};transition:border-color .2s;outline:none}
.input:focus{border-color:${C.accent};background:${C.white}}
.ig{margin-bottom:13px}
textarea.input{resize:vertical;min-height:72px}
.btn{border:none;border-radius:9px;padding:10px 18px;font-family:'Outfit',sans-serif;font-size:13.5px;font-weight:600;cursor:pointer;transition:all .18s;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.btn-p{background:${C.navy};color:${C.white}}.btn-p:hover{background:#162950;transform:translateY(-1px)}
.btn-g{background:${C.gold};color:${C.navy}}.btn-g:hover{background:#d9b55a;transform:translateY(-1px)}
.btn-o{background:transparent;border:1.5px solid ${C.navy};color:${C.navy}}.btn-o:hover{background:${C.navy}08}
.btn-d{background:${C.red};color:#fff}.btn-d:hover{background:#922e24}
.btn-acc{background:${C.accent};color:#fff}
.btn-sm{padding:6px 13px;font-size:12px;border-radius:7px}
.btn-full{width:100%}
.two-col{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.three-col{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.plans-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
@media(max-width:767px){.plans-grid{grid-template-columns:1fr}}

/* Plan card */
.pc{background:${C.card};border-radius:13px;padding:16px;border-left:4px solid ${C.accent};transition:box-shadow .2s}
.pc:hover{box-shadow:0 4px 18px rgba(13,27,62,.1)}
.pc.high{border-left-color:${C.red}}.pc.medium{border-left-color:${C.gold}}.pc.low{border-left-color:${C.green}}
.pt{font-weight:600;color:${C.navy};font-size:15px;margin-bottom:5px}
.pd{font-size:13px;color:#4A5568;line-height:1.55}
.pm{font-size:11px;color:${C.grey};display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;align-items:center}
.badge{padding:3px 9px;border-radius:20px;font-size:10px;font-weight:700;display:inline-block;text-transform:uppercase}
.bh{background:#FFE5E5;color:${C.red}}.bm{background:#FFF8E7;color:#9A6F00}.bl{background:#E5F5EC;color:${C.green}}
.tag{background:${C.lgrey};color:${C.accent};padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600}
.rem-badge{display:inline-flex;align-items:center;gap:4px;background:#FFF8E7;color:#9A6F00;padding:3px 8px;border-radius:20px;font-size:11px}
.vbar{height:5px;background:${C.lgrey};border-radius:3px;margin-top:8px;overflow:hidden}
.vfill{height:100%;background:linear-gradient(90deg,${C.accent},${C.gold});border-radius:3px;transition:width .5s ease}

/* Voting & feedback strip */
.vote-strip{display:flex;align-items:center;gap:10px;margin-top:10px;padding-top:10px;border-top:1px solid ${C.lgrey};flex-wrap:wrap}
.vote-btn{display:flex;align-items:center;gap:5px;padding:6px 14px;border-radius:20px;border:1.5px solid ${C.lgrey};background:${C.white};font-family:'Outfit',sans-serif;font-size:12px;font-weight:600;cursor:pointer;transition:all .2s;color:${C.grey}}
.vote-btn:hover{border-color:${C.accent};color:${C.accent}}
.vote-btn.voted{background:${C.accent}15;border-color:${C.accent};color:${C.accent}}
.vote-btn.voted-no{background:${C.red}10;border-color:${C.red};color:${C.red}}
.fb-count{font-size:11px;color:${C.grey};cursor:pointer;text-decoration:underline;text-underline-offset:2px}
.fb-count:hover{color:${C.navy}}

/* Inline feedback panel */
.fb-panel{background:${C.white};border:1px solid ${C.lgrey};border-radius:11px;padding:14px;margin-top:10px}
.fb-item{padding:9px 0;border-bottom:1px solid ${C.lgrey}96}
.fb-item:last-child{border-bottom:none}

/* List rows */
.list-row{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;background:${C.card};border-radius:10px;margin-bottom:7px;cursor:pointer;transition:background .18s;border:1.5px solid transparent}
.list-row:hover{background:${C.lgrey}}
.list-row.active{background:${C.navy}}
.list-row.active .ln{color:${C.white}}.list-row.active .lc{color:${C.gold}}
.ln{font-weight:600;font-size:14px;color:${C.navy}}.lc{font-size:11px;color:${C.grey}}

/* Chips */
.chip-row{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:16px}
.chip{padding:6px 15px;border-radius:20px;font-size:13px;font-weight:500;border:1.5px solid ${C.lgrey};background:${C.white};color:${C.grey};cursor:pointer;transition:all .18s;font-family:'Outfit',sans-serif}
.chip:hover{border-color:${C.accent};color:${C.accent}}
.chip.active{background:${C.navy};border-color:${C.navy};color:${C.white}}

/* Stats */
.stat-card{background:${C.white};border-radius:13px;padding:16px;box-shadow:0 2px 12px rgba(13,27,62,.07);text-align:center}
.stat-n{font-family:'Cormorant Garamond',serif;font-size:30px;color:${C.navy};font-weight:700}
.stat-l{font-size:12px;color:${C.grey};margin-top:3px}

/* Share bar */
.share-bar{background:linear-gradient(130deg,${C.navy},#1A4B6A);border-radius:12px;padding:13px 16px;display:flex;align-items:center;gap:11px;margin-bottom:18px}
.share-txt{font-family:monospace;font-size:12px;color:#fff;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* Login */
.login-shell{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:28px 16px;position:relative;overflow:hidden;background:#08122B}
.login-bg-svg{position:absolute;inset:0;width:100%;height:100%;z-index:0}
.login-box{position:relative;z-index:1}
.login-box{width:100%;max-width:420px}
.login-brand{text-align:center;margin-bottom:28px}
.login-name{font-family:'Cormorant Garamond',serif;color:${C.white};font-size:30px;letter-spacing:.5px}
.login-tag{color:${C.gold};font-size:11px;letter-spacing:1.5px;margin-top:4px}
.login-card{background:rgba(255,255,255,.05);border:1px solid rgba(201,168,76,.22);backdrop-filter:blur(14px);border-radius:18px;padding:28px 24px}
.login-card .input{background:rgba(255,255,255,.08);border-color:rgba(201,168,76,.28);color:#fff}
.login-card .input::placeholder{color:rgba(255,255,255,.33)}
.login-card .input:focus{border-color:${C.gold};background:rgba(255,255,255,.13)}
.login-card .lbl{color:rgba(201,168,76,.85)}
.login-err{color:#FF8080;font-size:12px;margin-top:8px;text-align:center}
.role-tabs{display:flex;gap:0;border:1.5px solid rgba(201,168,76,.3);border-radius:9px;overflow:hidden;margin-bottom:20px}
.role-tab{flex:1;padding:9px;border:none;background:transparent;color:rgba(255,255,255,.5);font-family:'Outfit',sans-serif;font-size:13px;font-weight:500;cursor:pointer;transition:all .2s}
.role-tab.active{background:rgba(201,168,76,.2);color:${C.gold}}

/* Modal */
.mo{position:fixed;inset:0;background:rgba(8,18,43,.68);display:flex;align-items:flex-end;justify-content:center;z-index:100}
@media(min-width:768px){.mo{align-items:center}.m{border-radius:16px!important;max-width:520px!important}}
.m{background:${C.white};border-radius:18px 18px 0 0;padding:24px 22px;width:100%;max-width:520px;max-height:90vh;overflow-y:auto;animation:su .26s ease}
@keyframes su{from{transform:translateY(55px);opacity:0}to{transform:translateY(0);opacity:1}}
.mh{width:34px;height:4px;background:${C.lgrey};border-radius:2px;margin:0 auto 18px}

/* Toast */
.toast{position:fixed;top:74px;left:50%;transform:translateX(-50%);background:${C.navy};color:${C.white};padding:9px 20px;border-radius:20px;font-size:13px;z-index:300;border:1px solid ${C.gold}44;white-space:nowrap;animation:ta 2.6s ease forwards;box-shadow:0 6px 22px rgba(8,18,43,.35)}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes ta{0%{opacity:0;transform:translateX(-50%) translateY(-8px)}12%{opacity:1;transform:translateX(-50%) translateY(0)}75%{opacity:1}100%{opacity:0}}

/* Student table */
.stu-table{width:100%;border-collapse:collapse}
.stu-table th{text-align:left;font-size:11px;font-weight:600;letter-spacing:.5px;color:${C.grey};text-transform:uppercase;padding:8px 12px;border-bottom:2px solid ${C.lgrey}}
.stu-table td{padding:10px 12px;font-size:13px;color:${C.navy};border-bottom:1px solid ${C.lgrey}96}
.stu-table tr:last-child td{border-bottom:none}
.stu-table tr:hover td{background:${C.card}}

/* Misc */
.divider{height:1px;background:${C.lgrey};margin:12px 0}
.empty{text-align:center;padding:44px 20px;color:${C.grey}}
.empty-icon{font-size:48px;margin-bottom:12px}
.empty-title{font-weight:700;font-size:16px;color:${C.navy};margin-bottom:6px}
.star{font-size:28px;cursor:pointer;transition:transform .15s;display:inline-block}
.star:hover{transform:scale(1.2)}
.stu-banner{background:rgba(8,18,43,.6);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.1);border-radius:13px;padding:12px 16px;color:#fff;display:flex;align-items:center;gap:13px;margin-bottom:14px}
.stu-global-bg{position:fixed;inset:0;z-index:0;background-size:cover;background-position:center;transition:all .5s}
.stu-global-overlay{position:fixed;inset:0;z-index:1;background:rgba(8,18,43,.52)}
.stu-page-content{position:relative;z-index:2}
.plan-mini{background:rgba(255,255,255,.92);backdrop-filter:blur(6px);border-radius:12px;padding:12px 14px;border-left:4px solid ${C.accent};transition:box-shadow .2s,transform .2s;cursor:default}
.plan-mini:hover{box-shadow:0 4px 18px rgba(0,0,0,.18);transform:translateY(-2px)}
.plan-mini.high{border-left-color:${C.red}}.plan-mini.medium{border-left-color:${C.gold}}.plan-mini.low{border-left-color:${C.green}}
.plan-mini-title{font-weight:700;color:${C.navy};font-size:14px;margin-bottom:3px}
.plan-mini-meta{font-size:11px;color:${C.grey};display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;align-items:center}
.plans-compact-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
@media(max-width:767px){.plans-compact-grid{grid-template-columns:1fr 1fr;gap:8px}}
@media(max-width:480px){.plans-compact-grid{grid-template-columns:1fr;gap:8px}}
.expand-panel{background:rgba(255,255,255,.95);border-radius:0 0 12px 12px;padding:12px 14px;margin-top:-4px;border-left:4px solid ${C.accent};border-top:1px solid ${C.lgrey}}
.expand-panel.high{border-left-color:${C.red}}.expand-panel.medium{border-left-color:${C.gold}}.expand-panel.low{border-left-color:${C.green}}
/* Fun zone */
.fun-canvas{border-radius:12px;cursor:crosshair;touch-action:none;display:block}
.color-swatch{width:28px;height:28px;border-radius:50%;cursor:pointer;border:3px solid transparent;transition:border-color .15s,transform .15s;flex-shrink:0}
.color-swatch.active{border-color:${C.navy};transform:scale(1.2)}
.color-swatch:hover{transform:scale(1.1)}
.stu-bg-wrap{position:fixed;inset:0;z-index:0;background-size:cover;background-position:center;transition:all .5s}
.stu-bg-overlay{position:fixed;inset:0;z-index:1;background:rgba(8,18,43,.55)}
.stu-content{position:relative;z-index:2}
.bg-picker-bar{position:fixed;bottom:64px;left:50%;transform:translateX(-50%);z-index:50;background:rgba(8,18,43,.85);backdrop-filter:blur(10px);border:1px solid rgba(201,168,76,.25);border-radius:40px;padding:8px 16px;display:flex;align-items:center;gap:10px;white-space:nowrap}
.bg-thumb{width:32px;height:32px;border-radius:50%;cursor:pointer;border:2px solid transparent;transition:all .2s;flex-shrink:0;background-size:cover;background-position:center}
.bg-thumb.active{border-color:${C.gold};transform:scale(1.15)}
.bg-thumb:hover{transform:scale(1.1)}
.admin-banner{background:linear-gradient(130deg,#2C1654,#1A3A6B);border-radius:13px;padding:15px 17px;color:#fff;display:flex;align-items:center;gap:13px;margin-bottom:18px}
`;

/* ─────────────────────────────────────────────────────────────
   SCHOOL BACKGROUND
───────────────────────────────────────────────────────────── */
const SchoolBgSVG = () => (
  <div style={{ position:"absolute", inset:0, zIndex:0, background:"linear-gradient(160deg,#040D1E 0%,#0D2A5E 45%,#0A3050 100%)", overflow:"hidden" }}>
    <style>{`@keyframes tw{0%,100%{opacity:.15}50%{opacity:.8}}`}</style>
    {[...Array(16)].map((_,i)=>(
      <div key={i} style={{ position:"absolute", width:i%3===0?3:1.5, height:i%3===0?3:1.5, borderRadius:"50%", background:"white", opacity:.3+i%3*.2, top:`${4+i*6}%`, left:`${(i*19+5)%94}%`, animation:`tw ${2+i%3}s ${i*.3}s ease-in-out infinite` }}/>
    ))}
    <div style={{ position:"absolute", bottom:"18%", left:"50%", transform:"translateX(-50%)", fontSize:80, opacity:.04 }}>🏫</div>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   BG GRADIENT LOOKUP
───────────────────────────────────────────────────────────── */
const voteCount = (plan) => Object.values(plan.votes || {}).filter(v => v === "yes").length;
const noVoteCount = (plan) => Object.values(plan.votes || {}).filter(v => v === "no").length;

const BG_GRADIENTS = {
  sky:      "linear-gradient(135deg,#e0f7ff,#b3e5fc,#81d4fa)",
  mint:     "linear-gradient(135deg,#e8f5e9,#c8e6c9,#a5d6a7)",
  peach:    "linear-gradient(135deg,#fff3e0,#ffe0b2,#ffcc80)",
  lavender: "linear-gradient(135deg,#f3e5f5,#e1bee7,#ce93d8)",
  lemon:    "linear-gradient(135deg,#fffde7,#fff9c4,#fff176)",
  rose:     "linear-gradient(135deg,#fce4ec,#f8bbd0,#f48fb1)",
  clouds:   "linear-gradient(160deg,#f0f4f8,#dde8f0,#c9d9e8)",
  coral:    "linear-gradient(135deg,#fff0ee,#ffd5cf,#ffb3a7)",
  aqua:     "linear-gradient(135deg,#e0fdf4,#ccfbf1,#99f6e4)",
  lilac:    "linear-gradient(135deg,#ede9fe,#ddd6fe,#c4b5fd)",
  night:    "linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)",
  forest:   "linear-gradient(135deg,#0d4f3c,#1a7a5e,#2d9e7a)",
  ocean:    "linear-gradient(160deg,#0a2a4a,#1a5276,#2e86c1)",
  sunset:   "linear-gradient(135deg,#4a1a0a,#8a3a1a,#c4622d)",
  purple:   "linear-gradient(135deg,#2c0a3f,#4a1270,#6b1fa0)",
};
const getBgStyle = (studentBg) => {
  if (!studentBg) return {};
  if (studentBg.startsWith("data:")) return { backgroundImage:`url(${studentBg})` };
  return { background: BG_GRADIENTS[studentBg] || "" };
};

/* ─────────────────────────────────────────────────────────────
/* ─────────────────────────────────────────────────────────────
   LOGO COMPONENTS
───────────────────────────────────────────────────────────── */
const SchoolLogo = ({ src, name, size = 88, fontSize = 30 }) => {
  const initials = name ? name.split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase() : "S";
  if (src) return <img src={src} width={size} height={size} alt={name} style={{ borderRadius:"50%", objectFit:"cover", display:"block", border:`2px solid ${C.gold}` }} />;
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", border:`2px solid ${C.gold}`, background:`linear-gradient(135deg,${C.navy},${C.accent})`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"serif", fontSize, color:C.gold, fontWeight:700, flexShrink:0 }}>
      {initials}
    </div>
  );
};
const SchoolLogoSmall = ({ src, name, size = 40 }) => <SchoolLogo src={src} name={name} size={size} fontSize={Math.round(size*0.38)} />;


/* ─────────────────────────────────────────────────────────────
   DODGE GAME — avoid falling obstacles
───────────────────────────────────────────────────────────── */
const DodgeGame = ({ dodgePlaying, setDodgePlaying, dodgeScore, setDodgeScore, dodgeHigh, setDodgeHigh, dodgeDead, setDodgeDead, setActivityLog, currentUser }) => {
  const W = 320, H = 420;
  const CAR_W = 36, CAR_H = 56;
  const OBS_W = 40, OBS_H = 30;
  const LANE_XS = [40, 120, 200, 260]; // 4 lane centres

  const [carLane, setCarLane] = React.useState(1);
  const [obstacles, setObstacles] = React.useState([]);
  const [tick, setTick] = React.useState(0);
  const scoreRef = React.useRef(0);
  const tickRef = React.useRef(0);
  const obsRef = React.useRef([]);
  const deadRef = React.useRef(false);
  const laneRef = React.useRef(1);
  const rafRef = React.useRef(null);
  const lastTimeRef = React.useRef(null);

  const CAR_Y = H - CAR_H - 14;
  const carX = LANE_XS[laneRef.current] - CAR_W/2;

  const spawnObs = () => ({
    id: Date.now() + Math.random(),
    lane: Math.floor(Math.random() * 4),
    y: -OBS_H,
    emoji: ["🪨","🚧","🌵","🛢️","⛽"][Math.floor(Math.random()*5)],
  });

  const reset = () => {
    scoreRef.current = 0;
    tickRef.current = 0;
    obsRef.current = [];
    deadRef.current = false;
    laneRef.current = 1;
    setCarLane(1);
    setObstacles([]);
    setDodgeScore(0);
    setDodgeDead(false);
    lastTimeRef.current = null;
  };

  const startGame = () => {
    reset();
    setDodgePlaying(true);
  };

  React.useEffect(() => {
    if (!dodgePlaying || dodgeDead) return;

    const loop = (ts) => {
      if (!lastTimeRef.current) lastTimeRef.current = ts;
      const dt = ts - lastTimeRef.current;
      if (dt < 40) { rafRef.current = requestAnimationFrame(loop); return; } // ~25fps
      lastTimeRef.current = ts;

      if (deadRef.current) return;

      tickRef.current += 1;
      scoreRef.current += 1;

      const speed = 4 + Math.floor(scoreRef.current / 80) * 0.8;
      let obs = obsRef.current.map(o => ({ ...o, y: o.y + speed }));

      // Spawn new obstacle every ~40 ticks, max 4 on screen
      if (tickRef.current % 38 === 0 && obs.length < 5) {
        obs = [...obs, spawnObs()];
      }

      // Remove off-screen
      obs = obs.filter(o => o.y < H + OBS_H);

      // Collision check
      const cx = LANE_XS[laneRef.current] - CAR_W/2;
      const cy = CAR_Y;
      for (const o of obs) {
        const ox = LANE_XS[o.lane] - OBS_W/2;
        const oy = o.y;
        if (
          cx < ox + OBS_W - 4 && cx + CAR_W > ox + 4 &&
          cy < oy + OBS_H - 4 && cy + CAR_H > oy + 4
        ) {
          deadRef.current = true;
          const final = scoreRef.current;
          setDodgeScore(final);
          setDodgeHigh(h => { const nh=Math.max(h,final); return nh; });
          setDodgeDead(true);
          setDodgePlaying(false);
          const nd=new Date(); setActivityLog(log=>[{id:Date.now(),studentName:currentUser?.name||"Student",action:`🚗 Played Dodge! — scored ${final}`,planTitle:"",date:nd.toLocaleDateString(),time:nd.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})},...log].slice(0,200));
          obsRef.current = obs;
          setObstacles([...obs]);
          return;
        }
      }

      obsRef.current = obs;
      setDodgeScore(scoreRef.current);
      setObstacles([...obs]);
      setTick(t => t+1);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [dodgePlaying, dodgeDead]);

  // Keyboard controls
  React.useEffect(() => {
    const handler = e => {
      if (!dodgePlaying) return;
      if (e.key === "ArrowLeft")  { const nl = Math.max(0, laneRef.current-1); laneRef.current=nl; setCarLane(nl); }
      if (e.key === "ArrowRight") { const nl = Math.min(3, laneRef.current+1); laneRef.current=nl; setCarLane(nl); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [dodgePlaying]);

  const moveLeft  = () => { const nl=Math.max(0,laneRef.current-1); laneRef.current=nl; setCarLane(nl); };
  const moveRight = () => { const nl=Math.min(3,laneRef.current+1); laneRef.current=nl; setCarLane(nl); };

  const carXPos = LANE_XS[carLane] - CAR_W/2;

  return (
    <div className="card" style={{ background:"rgba(255,255,255,.95)", textAlign:"center" }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
        <div style={{ fontWeight:700, fontSize:15, color:C.navy }}>🚗 Dodge!</div>
        <div style={{ fontSize:12, color:C.grey }}>
          <span style={{ color:C.gold, fontWeight:700 }}>Score: {dodgeScore}</span>
          {dodgeHigh > 0 && <span style={{ marginLeft:8 }}>🏆 Best: {dodgeHigh}</span>}
        </div>
      </div>
      <div style={{ fontSize:12, color:C.grey, marginBottom:10 }}>
        {dodgePlaying ? `Speed: ${(4 + Math.floor(dodgeScore/80)*0.8).toFixed(1)}x` : "Dodge the obstacles! Use arrow keys or tap ◀ ▶"}
      </div>

      {/* Game canvas */}
      <div style={{ position:"relative", width:W, height:H, background:"linear-gradient(180deg,#1a2a4a,#0d1b3e)", borderRadius:14, margin:"0 auto 12px", overflow:"hidden", border:`3px solid ${C.accent}` }}>
        {/* Road lanes */}
        {[80,160,240].map(x => (
          <div key={x} style={{ position:"absolute", left:x, top:0, width:2, height:"100%", background:"rgba(255,255,255,.12)", backgroundImage:"repeating-linear-gradient(to bottom,rgba(255,255,255,.25) 0,rgba(255,255,255,.25) 20px,transparent 20px,transparent 40px)" }} />
        ))}

        {/* Obstacles */}
        {obstacles.map(o => (
          <div key={o.id} style={{ position:"absolute", left:LANE_XS[o.lane]-OBS_W/2, top:o.y, width:OBS_W, height:OBS_H, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, filter:"drop-shadow(0 2px 4px rgba(0,0,0,.5))" }}>
            {o.emoji}
          </div>
        ))}

        {/* Player car */}
        <div style={{ position:"absolute", left:carXPos, top:CAR_Y, width:CAR_W, height:CAR_H, fontSize:32, display:"flex", alignItems:"center", justifyContent:"center", transition:"left .1s", filter:"drop-shadow(0 0 8px #C9A84C)" }}>
          🚗
        </div>

        {/* Dead overlay */}
        {dodgeDead && (
          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.7)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", borderRadius:11 }}>
            <div style={{ fontSize:40, marginBottom:8 }}>💥</div>
            <div style={{ color:"white", fontFamily:"'Cormorant Garamond',serif", fontSize:24, marginBottom:4 }}>Game Over!</div>
            <div style={{ color:C.gold, fontSize:18, fontWeight:700, marginBottom:4 }}>Score: {dodgeScore}</div>
            {dodgeScore === dodgeHigh && dodgeHigh > 0 && <div style={{ color:"#7FFFC4", fontSize:13, marginBottom:8 }}>🏆 New High Score!</div>}
          </div>
        )}

        {/* Start overlay */}
        {!dodgePlaying && !dodgeDead && (
          <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.6)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", borderRadius:11 }}>
            <div style={{ fontSize:44, marginBottom:8 }}>🚗</div>
            <div style={{ color:"white", fontFamily:"'Cormorant Garamond',serif", fontSize:20, marginBottom:4 }}>Dodge the obstacles!</div>
            <div style={{ color:"rgba(255,255,255,.6)", fontSize:12, marginBottom:16 }}>Tap ◀ ▶ buttons or use arrow keys</div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div style={{ display:"flex", gap:12, justifyContent:"center", alignItems:"center" }}>
        {dodgePlaying ? <>
          <button className="btn btn-p" style={{ fontSize:22, padding:"10px 24px", borderRadius:12 }} onClick={moveLeft}>◀</button>
          <button className="btn btn-d btn-sm" onClick={() => { setDodgePlaying(false); setDodgeDead(true); setDodgeScore(scoreRef.current); setDodgeHigh(h=>Math.max(h,scoreRef.current)); }}>Stop</button>
          <button className="btn btn-p" style={{ fontSize:22, padding:"10px 24px", borderRadius:12 }} onClick={moveRight}>▶</button>
        </> : <>
          <button className="btn btn-g" style={{ padding:"12px 32px", fontSize:15 }} onClick={startGame}>
            {dodgeDead ? "🔄 Play Again" : "▶ Start Game"}
          </button>
        </>}
      </div>
      {dodgePlaying && <div style={{ fontSize:11, color:C.grey, marginTop:8 }}>Score increases with time — how far can you go?</div>}
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────
   PLAN CARD
───────────────────────────────────────────────────────────── */
const PlanCard = ({ plan, isTeacher, role, currentUser, openFb, setOpenFb,
                    fbText, setFbText, fbRating, setFbRating,
                    castVote, submitFeedback, delPlan, setSelPlan, setModal }) => {
  const myVote = currentUser ? (plan.votes || {})[currentUser.id] : null;
  const yesCount = Object.values(plan.votes || {}).filter(v => v === "yes").length;
  const noCount  = Object.values(plan.votes || {}).filter(v => v === "no").length;
  const total = yesCount + noCount;
  const fbOpen = openFb[plan.id];
  const localFbText = fbText[plan.id] || "";
  const localFbRating = fbRating[plan.id] || 0;

  return (
    <div className={`pc ${plan.priority || "medium"}`}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
        <div className="pt">{plan.title}</div>
        <span className={`badge b${(plan.priority||"m")[0]}`}>{plan.priority}</span>
      </div>
      <div className="pd">{plan.desc || plan.description}</div>
      <div className="pm">
        {(plan.due_date||plan.dueDate) && <span>📅 {plan.due_date||plan.dueDate}</span>}
        {plan.reminder && plan.reminder !== "null" && <span className="rem-badge">🔔 {plan.reminder}</span>}
        {plan.category && <span className="tag">{plan.category}</span>}
      </div>
      {total > 0 && <>
        <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:C.grey, marginTop:8 }}>
          <span>👍 {yesCount} support</span><span>👎 {noCount} against</span>
        </div>
        <div className="vbar"><div className="vfill" style={{ width:`${(yesCount/total)*100}%` }} /></div>
      </>}
      <div className="vote-strip">
        {role === "student" && <>
          <button className={`vote-btn ${myVote==="yes"?"voted":""}`} onClick={() => castVote(plan.id,"yes")}>
            👍 {myVote==="yes"?"Supported (change?)":"Support"}
          </button>
          <button className={`vote-btn ${myVote==="no"?"voted-no":""}`} onClick={() => castVote(plan.id,"no")}>
            👎 {myVote==="no"?"Opposed (change?)":"Oppose"}
          </button>
        </>}
        <span className="fb-count" onClick={() => setOpenFb(f => ({ ...f, [plan.id]: !fbOpen }))}>
          💬 {(plan.feedback||[]).length} feedback{fbOpen ? " ▲" : " ▼"}
        </span>
        {isTeacher && <button className="btn btn-sm" style={{ background:C.accent, color:"#fff", marginLeft:"auto" }} onClick={() => { setSelPlan(plan); setModal("detail"); }}>View</button>}
        {isTeacher && <button className="btn btn-d btn-sm" onClick={() => delPlan(plan.id)}>Delete</button>}
      </div>
      {fbOpen && (
        <div className="fb-panel">
          {role === "student" && (
            <div style={{ marginBottom:12 }}>
              <div style={{ display:"flex", gap:6, marginBottom:8 }}>
                {[1,2,3,4,5].map(s => (
                  <span key={s} className="star"
                    onClick={() => setFbRating(f => ({ ...f, [plan.id]: s }))}
                    style={{ opacity: s <= localFbRating ? 1 : 0.25, fontSize:22 }}>⭐</span>
                ))}
              </div>
              <textarea className="input" style={{ marginBottom:8, minHeight:70, fontSize:13 }}
                placeholder="Write your feedback on this plan..."
                value={localFbText}
                onChange={e => setFbText(f => ({ ...f, [plan.id]: e.target.value }))}
              />
              <button className="btn btn-p btn-sm" onClick={() => submitFeedback(plan.id)}>Submit Feedback</button>
            </div>
          )}
          {(plan.feedback||[]).length === 0
            ? <div style={{ fontSize:13, color:C.grey, textAlign:"center", padding:"10px 0" }}>No feedback yet</div>
            : (plan.feedback||[]).map(fb => (
              <div key={fb.id} className="fb-item">
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                  <span style={{ fontWeight:600, fontSize:12, color:C.navy }}>{fb.author}</span>
                  <span style={{ fontSize:11, color:C.grey }}>{fb.date}</span>
                </div>
                {fb.rating > 0 && <div style={{ fontSize:13, marginBottom:3 }}>{Array(fb.rating).fill("⭐").join("")}</div>}
                {fb.text && <div style={{ fontSize:13, color:"#4A5568", lineHeight:1.5 }}>{fb.text}</div>}
                {fb.reply && (
                  <div style={{ marginTop:6, marginLeft:10, background:"#EAF4FB", borderLeft:"3px solid #1A6B8A", borderRadius:"0 7px 7px 0", padding:"7px 10px" }}>
                    <div style={{ fontSize:10, fontWeight:700, color:"#1A6B8A", marginBottom:2 }}>👩‍🏫 {fb.replyBy}</div>
                    <div style={{ fontSize:12, color:"#1a1a2e" }}>{fb.replyEmoji && <span style={{ marginRight:5 }}>{fb.replyEmoji}</span>}{fb.reply}</div>
                  </div>
                )}
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
};


export default function App() {
  useEffect(() => {
    let el = document.getElementById("rc-css");
    if (!el) { el = document.createElement("style"); el.id = "rc-css"; document.head.appendChild(el); }
    el.textContent = CSS;
  }, []);

  // ── Auth state
  const [screen, setScreen] = useState("login"); // login | app
  const [role, setRole] = useState("teacher");   // teacher | student | admin
  const [currentUser, setCurrentUser] = useState(null);

  // ── Data (loaded from Supabase)
  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [plans, setPlans] = useState([]);
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(null);

  // ── UI
  const [tab, setTab] = useState("plans");
  const [listId, setListId] = useState(null);
  const [saved, setSaved] = useState([]);
  const [modal, setModal] = useState(null);
  const [selPlan, setSelPlan] = useState(null);
  const [toast, setToast] = useState(null);
  const [openFb, setOpenFb] = useState({});       // planId -> bool
  const [loginRole, setLoginRole] = useState("teacher");

  // ── Login form
  const [lf, setLf] = useState({ email: "", password: "", name: "", teacherName: "" });
  const [loginErr, setLoginErr] = useState("");

  // ── Signup state
  const [showSignup, setShowSignup] = useState(false);
  const [signupForm, setSignupForm] = useState({ name:"", email:"", password:"", confirmPassword:"", role:"teacher", school:"" });
  const [signupErr, setSignupErr] = useState("");
  const [signupSuccess, setSignupSuccess] = useState("");

  // ── New plan / list form
  const [np, setNp] = useState({ title:"", desc:"", priority:"medium", dueDate:"", reminder:"", category:"" });
  const [newListName, setNewListName] = useState("");

  // ── Admin forms
  const [newTeacher, setNewTeacher] = useState({ name:"", email:"", password:"", school:"Repton Abu Dhabi" });
  const [newClass, setNewClass] = useState({ name:"", teacherId:"" });
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentClassId, setNewStudentClassId] = useState("");
  const [addToClassId, setAddToClassId] = useState("");

  // ── Edit state
  const [editTeacher, setEditTeacher] = useState(null); // teacher object being edited
  const [editStudent, setEditStudent] = useState(null); // student object being edited
  const [editTeacherForm, setEditTeacherForm] = useState({ name:"", email:"", password:"", school:"" });
  const [editStudentForm, setEditStudentForm] = useState({ name:"", classId:"" });

  // ── School branding (set by admin)
  const [schoolBranding, setSchoolBranding] = useState({
    name: "Your School",
    tagline: "The future belongs to you!",
    emailDomain: "@school.edu",
    logo: null,
  });
  const [brandingForm, setBrandingForm] = useState({ name:"", tagline:"", emailDomain:"", logo:null });

  // ── Student custom background
  const [studentBg, setStudentBg] = useState(null); // base64 or null = use default animated bg

  // ── Feedback forms (per plan)
  const [fbText, setFbText] = useState({});
  const [fbRating, setFbRating] = useState({});
  const [replyText, setReplyText] = useState({});
  const [activityLog, setActivityLog] = useState([]);
  const [histFilter, setHistFilter]   = useState("all");

  // ── PlayG game states
  const [pgGame, setPgGame]         = useState("quiz");       // quiz | snap | scramble
  // Quiz
  const [qIdx, setQIdx]             = useState(0);
  const [qScore, setQScore]         = useState(0);
  const [qAns, setQAns]             = useState(null);         // null | correct | wrong
  const [qSelected, setQSelected]   = useState(null);
  const [qRoundDone, setQRoundDone] = useState(false);
  // Dodge game
  const [dodgePlaying, setDodgePlaying] = useState(false);
  const [dodgeScore, setDodgeScore]     = useState(0);
  const [dodgeHigh, setDodgeHigh]       = useState(0);
  const [dodgeDead, setDodgeDead]       = useState(false);
  // Word Scramble
  const [wsQueue, setWsQueue]         = useState([]);
  const [wsPos, setWsPos]             = useState(0);
  const [wsGuess, setWsGuess]         = useState("");
  const [wsScrambled, setWsScrambled] = useState("");
  const [wsResult, setWsResult]       = useState(null);
  const [wsScore, setWsScore]         = useState(0);
  const [wsDone, setWsDone]           = useState(false);

  const toast$ = msg => { setToast(msg); setTimeout(() => setToast(null), 2800); };

  /* ── Edit Teacher ── */
  const openEditTeacher = (t) => {
    setEditTeacher(t);
    setEditTeacherForm({ name: t.name||"", email: t.email||"", password: t.password||"", school: t.school||"" });
    setModal("editTeacher");
  };
  const saveEditTeacher = async () => {
    if (!editTeacherForm.name || !editTeacherForm.email || !editTeacherForm.password) return toast$("Fill all fields");
    const dup = teachers.find(t => t.email === editTeacherForm.email && t.id !== editTeacher.id);
    if (dup) return toast$("Email already used by another teacher");
    await db.update("teachers", { id: editTeacher.id }, { name: editTeacherForm.name, email: editTeacherForm.email, password: editTeacherForm.password, school: editTeacherForm.school });
    await loadAll();
    setModal(null); setEditTeacher(null); toast$("Teacher updated ✓");
  };

  /* ── Edit Student ── */
  const openEditStudent = (s) => {
    setEditStudent(s);
    setEditStudentForm({ name: s.name||"", classId: s.class_id||s.classId||"" });
    setModal("editStudent");
  };
  const saveEditStudent = async () => {
    if (!editStudentForm.name.trim()) return toast$("Name is required");
    const oldCid = editStudent.class_id || editStudent.classId;
    const newCid = editStudentForm.classId;
    await db.update("students", { id: editStudent.id }, { name: editStudentForm.name.trim(), class_id: newCid||null });
    if (oldCid !== newCid) {
      if (oldCid) {
        const oc = classes.find(c => c.id === oldCid);
        await db.update("classes", { id: oldCid }, { student_ids: (oc?.student_ids||[]).filter(id => id !== editStudent.id) });
      }
      if (newCid) {
        const nc = classes.find(c => c.id === newCid);
        await db.update("classes", { id: newCid }, { student_ids: [...(nc?.student_ids||[]), editStudent.id] });
      }
    }
    await loadAll();
    setModal(null); setEditStudent(null); toast$("Student updated ✓");
  };

  /* ── Load all data from Supabase ── */
  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [t, c, s, p, l, b] = await Promise.all([
        db.get("teachers"),
        db.get("classes"),
        db.get("students"),
        db.get("plans"),
        db.get("lists"),
        db.get("school_branding", { id: 1 }),
      ]);
      if (t?.error || c?.error || s?.error || p?.error || l?.error) {
        setDbError("Could not connect to database. Check your Supabase tables are created.");
        setLoading(false); return;
      }
      setTeachers(t || []);
      setClasses(c || []);
      setStudents(s || []);
      setPlans((p || []).map(x => ({ ...x, desc: x.description || x.desc || "", votes: (typeof x.votes === "object" && x.votes !== null && !Array.isArray(x.votes)) ? x.votes : {}, feedback: Array.isArray(x.feedback) ? x.feedback : [] })));
      setLists(l || []);
      if (b && b[0]) {
        setSchoolBranding({
          name: b[0].name || "Your School",
          tagline: b[0].tagline || "The future belongs to you!",
          emailDomain: b[0].email_domain || "@school.edu",
          logo: b[0].logo || null,
        });
      }
      setDbError(null);
    } catch(e) {
      setDbError("Network error: " + e.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  /* ── Password strength ── */
  const checkPassword = (pw) => {
    const checks = {
      length:    pw.length >= 8,
      upper:     /[A-Z]/.test(pw),
      lower:     /[a-z]/.test(pw),
      number:    /[0-9]/.test(pw),
      special:   /[!@#$%^&*()_+\-=\[\]{};':"\|,.<>\/?]/.test(pw),
    };
    const passed = Object.values(checks).filter(Boolean).length;
    return { checks, passed, strong: passed >= 4 && checks.length };
  };

  /* ── Signup handler ── */
  const doSignup = async () => {
    setSignupErr(""); setSignupSuccess("");
    const { name, email, password, confirmPassword, role: sRole, school } = signupForm;
    if (!name.trim())  return setSignupErr("Full name is required");
    if (!email.trim()) return setSignupErr("Email address is required");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setSignupErr("Enter a valid email address");
    if (password.length < 8) return setSignupErr("Password must be at least 8 characters");
    const strength = checkPassword(password);
    if (!strength.strong) return setSignupErr("Password is too weak — add uppercase, numbers and special characters");
    if (password !== confirmPassword) return setSignupErr("Passwords do not match");
    if (sRole === "teacher" && !school.trim()) return setSignupErr("School name is required");

    // Check for duplicate email
    if (sRole === "teacher" && teachers.find(t => t.email === email)) return setSignupErr("This email is already registered");
    if (sRole === "admin" && email === ADMIN_CREDS.email) return setSignupErr("This email is already in use");

    const newId = (sRole==="admin"?"adm":"t") + Date.now();
    const row = { id: newId, name: name.trim(), email: email.trim(), password, school: school.trim(), is_admin: sRole==="admin" };
    const res = await db.insert("teachers", row);
    if (res?.error || (Array.isArray(res) && res[0]?.code)) {
      setSignupErr("Could not create account: " + (res?.message || res[0]?.message || "unknown error"));
      return;
    }
    await loadAll();
    setSignupSuccess(`Account created! You can now sign in as ${sRole === "admin" ? "Admin" : "Teacher"}.`);
    setSignupForm({ name:"", email:"", password:"", confirmPassword:"", role:"teacher", school:"" });
  };

  /* ── LOGIN ── */
  const doLogin = () => {
    setLoginErr("");
    if (loginRole === "admin") {
      // Check hardcoded super-admin first
      if (lf.email === ADMIN_CREDS.email && lf.password === ADMIN_CREDS.password) {
        setCurrentUser({ role: "admin", email: lf.email, name: "Administrator" });
        setRole("admin"); setScreen("app"); setTab("teachers"); toast$("Welcome, Admin ✓");
        return;
      }
      // Check self-registered admins
      const regAdmin = teachers.find(t => (t.isAdmin || t.is_admin) && t.email === lf.email && t.password === lf.password);
      if (regAdmin) {
        setCurrentUser({ ...regAdmin, role: "admin" });
        setRole("admin"); setScreen("app"); setTab("teachers"); toast$(`Welcome, ${regAdmin.name} ✓`);
      } else { setLoginErr("Invalid admin credentials"); }
      return;
    }
    if (loginRole === "teacher") {
      const t = teachers.find(t => t.email === lf.email && t.password === lf.password);
      if (t) {
        setCurrentUser({ ...t, role: "teacher" });
        setRole("teacher"); setScreen("app"); setTab("plans");
        const tLists = lists.filter(l => (l.teacher_id||l.teacherId) === t.id);
        setListId(tLists[0]?.id || null);
        toast$(`Welcome, ${t.name} ✓`);
      } else { setLoginErr("Invalid email or password"); }
      return;
    }
    if (loginRole === "student") {
      const sName = lf.name.trim();
      const tName = lf.teacherName.trim();
      if (!sName) { setLoginErr("Please enter your full name"); return; }
      if (!tName) { setLoginErr("Please enter your teacher's name"); return; }

      // Find student by name
      const matchedStudent = students.find(
        s => s.name.toLowerCase() === sName.toLowerCase()
      );
      if (!matchedStudent) {
        setLoginErr("Student name not found. Ask your teacher to register you.");
        return;
      }

      // Find the class this student belongs to
      const studentClass = classes.find(c => c.id === (matchedStudent.class_id||matchedStudent.classId));
      if (!studentClass) {
        setLoginErr("You are not assigned to a class yet. Contact your teacher.");
        return;
      }

      // Find the teacher of that class
      const classTeacher = teachers.find(t => t.id === (studentClass.teacher_id||studentClass.teacherId));
      if (!classTeacher) {
        setLoginErr("No teacher assigned to your class. Contact admin.");
        return;
      }

      // Validate teacher name matches
      if (classTeacher.name.toLowerCase() !== tName.toLowerCase()) {
        setLoginErr(`Teacher name does not match. Your registered teacher is not "${tName}".`);
        return;
      }

      // All checks passed
      setCurrentUser({ ...matchedStudent, role: "student" });
      setRole("student"); setScreen("app"); setTab("plans");
      const now3 = new Date();
      setActivityLog(log => [{ id:Date.now(), studentName:matchedStudent.name, action:"🔑 Logged in", planTitle:"", date:now3.toLocaleDateString(), time:now3.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) }, ...log].slice(0,200));
      toast$(`Welcome, ${matchedStudent.name} ✓`);
    }
  };

  const doLogout = () => {
    setCurrentUser(null); setScreen("login"); setRole("teacher");
    setLf({ email:"", password:"", name:"", teacherName:"" }); setLoginErr("");
    setSaved([]); setOpenFb({});
  };

  /* ── Derived data ── */
  const myTeacherPlans = role === "teacher"
    ? plans.filter(p => (p.teacher_id || p.teacherId) === currentUser?.id)
    : plans;

  const myLists = role === "teacher"
    ? lists.filter(l => (l.teacher_id || l.teacherId) === currentUser?.id)
    : lists;

  // Auto-select first list when lists load
  useEffect(() => {
    if (!listId && myLists.length > 0) {
      setListId(myLists[0].id);
    }
  }, [myLists, listId]);

  const curListId = listId || myLists[0]?.id;
  const curPlans = myTeacherPlans.filter(p => (p.list_id || p.listId) === curListId);

  const myClass = role === "student"
    ? classes.find(c => c.id === (currentUser?.class_id || currentUser?.classId))
    : null;

  const studentVisiblePlans = role === "student"
    ? (myClass
        ? plans.filter(p => {
            const ptid = p.teacher_id || p.teacherId;
            const ctid = myClass.teacher_id || myClass.teacherId;
            return ctid === ptid;
          })
        : plans)
    : [];

  /* ── Plan operations ── */
  const addPlan = async () => {
    if (!np.title) return toast$("Plan title is required");
    const row = { id:"p"+Date.now(), title:np.title, description:np.desc || np.description || "", priority:np.priority || "medium", due_date:np.dueDate||null, reminder:np.reminder||null, category:np.category||null, list_id:curListId, teacher_id:currentUser?.id, votes:{}, feedback:[] };
    await db.insert("plans", row);
    await loadAll();
    setNp({ title:"", desc:"", priority:"medium", dueDate:"", reminder:"", category:"" });
    setModal(null); toast$("Plan added ✓");
  };

  const delPlan = async id => {
    await db.delete("plans", { id });
    await loadAll();
    setModal(null); toast$("Plan deleted");
  };

  const castVote = async (planId, value) => {
    const studentId = currentUser.id;
    const plan = plans.find(p => p.id === planId);
    if (!plan) return;
    const newVotes = { ...plan.votes };
    const prev = newVotes[studentId];
    if (newVotes[studentId] === value) { delete newVotes[studentId]; }
    else { newVotes[studentId] = value; }
    setPlans(p => p.map(x => x.id === planId ? { ...x, votes: newVotes } : x));
    await db.update("plans", { id: planId }, { votes: newVotes });
    // Log activity
    const action = newVotes[studentId] === "yes" ? "👍 Supported" : newVotes[studentId] === "no" ? "👎 Opposed" : prev ? "↩ Removed vote from" : "voted on";
    const now = new Date();
    setActivityLog(log => [{ id:Date.now(), studentName:currentUser.name, action, planTitle:plan.title, date:now.toLocaleDateString(), time:now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) }, ...log].slice(0,200));
  };

  const submitFeedback = async (planId) => {
    const txt = (fbText[planId] || "").trim();
    const rat = fbRating[planId] || 0;
    if (!txt && rat === 0) return toast$("Add a rating or comment");
    const plan = plans.find(p => p.id === planId);
    if (!plan) return;
    const newFb = [{ id: Date.now(), text: txt, rating: rat, author: currentUser.name, date: new Date().toLocaleDateString() }, ...plan.feedback];
    setPlans(prev => prev.map(p => p.id === planId ? { ...p, feedback: newFb } : p));
    await db.update("plans", { id: planId }, { feedback: newFb });
    setFbText(f => ({ ...f, [planId]: "" }));
    setFbRating(f => ({ ...f, [planId]: 0 }));
    // Log activity
    const now2 = new Date();
    setActivityLog(log => [{ id:Date.now(), studentName:currentUser.name, action:"💬 Gave feedback on", planTitle: plans.find(p=>p.id===planId)?.title||"a plan", date:now2.toLocaleDateString(), time:now2.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) }, ...log].slice(0,200));
    toast$("Feedback submitted ✓");
  };

  /* ── Teacher reply to feedback ── */
  const submitReply = async (planId, fbId) => {
    const txt = (replyText[fbId] || "").trim();
    if (!txt) return toast$("Type a reply first");
    const plan = plans.find(p => p.id === planId);
    if (!plan) return;
    const newFb = (plan.feedback || []).map(fb =>
      fb.id === fbId
        ? { ...fb, reply: txt, replyEmoji: replyText["emoji_"+fbId] || "", replyDate: new Date().toLocaleDateString(), replyBy: currentUser?.name }
        : fb
    );
    setPlans(prev => prev.map(p => p.id === planId ? { ...p, feedback: newFb } : p));
    await db.update("plans", { id: planId }, { feedback: newFb });
    setReplyText(r => ({ ...r, [fbId]: "", ["emoji_"+fbId]: "" }));
    toast$("Reply sent ✓");
  };

  /* ── Admin operations ── */
  const addTeacher = async () => {
    if (!newTeacher.name || !newTeacher.email || !newTeacher.password) return toast$("Fill all teacher fields");
    if (teachers.find(t => t.email === newTeacher.email)) return toast$("Email already exists");
    await db.insert("teachers", { ...newTeacher, id:"t"+Date.now(), is_admin: false });
    await loadAll();
    setNewTeacher({ name:"", email:"", password:"", school:"" });
    setModal(null); toast$("Teacher added ✓");
  };

  const removeTeacher = async id => {
    await db.delete("teachers", { id });
    await loadAll();
    toast$("Teacher removed");
  };

  const addClass = async () => {
    if (!newClass.name || !newClass.teacherId) return toast$("Fill all class fields");
    await db.insert("classes", { id:"c"+Date.now(), name:newClass.name, teacher_id:newClass.teacherId, student_ids:[] });
    await loadAll();
    setNewClass({ name:"", teacherId:"" });
    setModal(null); toast$("Class created ✓");
  };

  const removeClass = async id => {
    await db.delete("classes", { id });
    await loadAll();
    toast$("Class removed");
  };

  const addStudent = async () => {
    if (!newStudentName.trim() || !newStudentClassId) return toast$("Enter name and select class");
    const id = "s"+Date.now();
    const cls = classes.find(c => c.id === newStudentClassId);
    const newIds = [...(cls?.student_ids || cls?.studentIds || []), id];
    await db.insert("students", { id, name: newStudentName.trim(), class_id: newStudentClassId });
    await db.update("classes", { id: newStudentClassId }, { student_ids: newIds });
    await loadAll();
    setNewStudentName("");
    toast$("Student added ✓");
  };

  const removeStudent = async id => {
    const stu = students.find(s => s.id === id);
    await db.delete("students", { id });
    if (stu?.class_id || stu?.classId) {
      const cid = stu.class_id || stu.classId;
      const cls = classes.find(c => c.id === cid);
      const newIds = (cls?.student_ids || cls?.studentIds || []).filter(sid => sid !== id);
      await db.update("classes", { id: cid }, { student_ids: newIds });
    }
    await loadAll();
    toast$("Student removed");
  };

  /* ── Teacher: add list ── */
  const addList = async () => {
    if (!newListName) return;
    const id = "l"+Date.now();
    await db.insert("lists", { id, name: newListName, teacher_id: currentUser.id });
    await loadAll();
    setNewListName(""); setModal(null); toast$("List created ✓");
  };

  const delList = async id => {
    await db.delete("lists", { id });
    await loadAll();
    if (curListId === id) setListId(null);
    toast$("List deleted");
  };

  /* ── Quiz handler (must be at App level to avoid stale closure) ── */
  const pickAnswer = (i) => {
    if (qAns) return;
    setQSelected(i);
    setQIdx(prev => {
      const QUIZ_ANS = [1,2,1,3,1,2,2,1,3,2]; // answers for each question
      const correct = i === QUIZ_ANS[prev];
      setQAns(correct ? "correct" : "wrong");
      if (correct) {
        setQScore(s => s+1);
        const n = new Date();
        setActivityLog(log => [{
          id:Date.now(), studentName:currentUser?.name||"Student",
          action:"🧠 Answered correctly in Quiz",
          planTitle:"",
          date:n.toLocaleDateString(),
          time:n.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})
        },...log].slice(0,200));
      }
      const nextIdx = (prev+1) % 10;
      setTimeout(() => {
        if (nextIdx === 0) {
          setQRoundDone(true);
          setQScore(s => {
            const ns = new Date();
            setActivityLog(log => [{
              id:Date.now()+1, studentName:currentUser?.name||"Student",
              action:`🧠 Completed Quiz round`,
              planTitle:"",
              date:ns.toLocaleDateString(),
              time:ns.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})
            },...log].slice(0,200));
            return s;
          });
        }
        setQIdx(nextIdx);
        setQAns(null);
        setQSelected(null);
      }, 1100);
      return prev;
    });
  };

  /* PlanCard is defined outside App — see below HELPERS section */

  /* ─────────────────── SIDEBAR ITEMS ─────────────────── */
  const teacherNav = [
    { id:"plans",    icon:"📋", label:"Future Plans" },
    { id:"classes",  icon:"🏫", label:"My Classes" },
    { id:"feedback", icon:"💬", label:"Student Feedback" },
    { id:"history",  icon:"📜", label:"Student History" },
  ];
  const studentNav = [
    { id:"plans",      icon:"📋", label:"School Plans" },
    { id:"feedback",   icon:"💬", label:"My Feedback" },
    { id:"playg",      icon:"🎮", label:"PlayG" },
    { id:"background", icon:"🎨", label:"Background" },
  ];
  const adminNav = [
    { id:"teachers", icon:"👩‍🏫", label:"Teachers" },
    { id:"classes",  icon:"🏫", label:"Classes" },
    { id:"students", icon:"🎓", label:"Students" },
    { id:"settings", icon:"⚙️", label:"School Settings" },
  ];
  const navItems = role === "admin" ? adminNav : role === "teacher" ? teacherNav : studentNav;

  /* ─────────────────── LOADING / ERROR SCREENS ─────────────────── */
  if (loading) return <>
    <style>{CSS}</style>
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:C.dark }}>
      <SchoolBgSVG />
      <div style={{ position:"relative", zIndex:1, textAlign:"center" }}>
        <div style={{ width:60, height:60, border:`3px solid ${C.gold}33`, borderTop:`3px solid ${C.gold}`, borderRadius:"50%", animation:"spin 1s linear infinite", margin:"0 auto 20px" }} />
        <div style={{ fontFamily:"'Cormorant Garamond',serif", color:C.white, fontSize:22 }}>Loading ReptonChoice…</div>
        <div style={{ color:C.gold, fontSize:12, marginTop:6, letterSpacing:1 }}>CONNECTING TO DATABASE</div>
      </div>
    </div>
  </>;

  if (dbError) return <>
    <style>{CSS}</style>
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:C.dark, padding:24 }}>
      <div style={{ textAlign:"center", maxWidth:420 }}>
        <div style={{ fontSize:48, marginBottom:16 }}>⚠️</div>
        <div style={{ fontFamily:"'Cormorant Garamond',serif", color:C.white, fontSize:22, marginBottom:10 }}>Database Error</div>
        <div style={{ color:"#FF8080", fontSize:13, marginBottom:20, lineHeight:1.6 }}>{dbError}</div>
        <div style={{ color:C.grey, fontSize:12, marginBottom:20, lineHeight:1.7 }}>
          Make sure you have created all tables in Supabase SQL Editor.<br/>
          Check that RLS (Row Level Security) is disabled for all tables.
        </div>
        <button className="btn btn-g" onClick={loadAll}>Try Again</button>
      </div>
    </div>
  </>;

  /* ─────────────────── SIGNUP SCREEN ─────────────────── */
  if (screen === "login" && showSignup) {
    const pw = signupForm.password;
    const strength = checkPassword(pw);
    const barColor = (i) => {
      if (!pw) return "";
      if (strength.passed <= 1) return i < strength.passed ? "fail" : "";
      if (strength.passed <= 3) return i < strength.passed ? "warn" : "";
      return i < strength.passed ? "pass" : "";
    };
    return <>
        <div className="signup-shell">
        <SchoolBgSVG />
        <div className="login-box" style={{ paddingBottom:32, position:"relative", zIndex:1 }}>
          <div className="login-brand" style={{ marginBottom:20 }}>
            <div style={{ display:"flex", justifyContent:"center", marginBottom:12 }}><SchoolLogo src={schoolBranding.logo} name={schoolBranding.name} size={64} /></div>
            <div className="login-name" style={{ fontSize:24 }}>{schoolBranding.name}</div>
            <div className="login-tag">Create Your Account</div>
          </div>
          <div className="login-card">
            {/* Role selector */}
            <div style={{ marginBottom:16 }}>
              <div className="lbl" style={{ color:"rgba(201,168,76,.85)", marginBottom:8 }}>I am registering as</div>
              <div className="role-tabs" style={{ marginBottom:0 }}>
                <button className={`role-tab ${signupForm.role==="teacher"?"active":""}`} onClick={() => setSignupForm(f=>({...f,role:"teacher"}))}>👩‍🏫 Teacher</button>
                <button className={`role-tab ${signupForm.role==="admin"?"active":""}`} onClick={() => setSignupForm(f=>({...f,role:"admin"}))}>🔐 Admin</button>
              </div>
            </div>

            <div className="ig"><div className="lbl">Full Name</div>
              <input className="input" placeholder="Your full name" value={signupForm.name} onChange={e => setSignupForm(f=>({...f,name:e.target.value}))} />
            </div>
            <div className="ig"><div className="lbl">Email Address</div>
              <input className="input" placeholder="your@email.com" value={signupForm.email} onChange={e => setSignupForm(f=>({...f,email:e.target.value}))} />
            </div>
            {signupForm.role === "teacher" && (
              <div className="ig"><div className="lbl">School Name</div>
                <input className="input" placeholder="e.g. Greenwood Academy" value={signupForm.school} onChange={e => setSignupForm(f=>({...f,school:e.target.value}))} />
              </div>
            )}
            <div className="ig">
              <div className="lbl">Password <span style={{ color:C.grey, fontWeight:400, textTransform:"none", letterSpacing:0 }}>(min 8 chars, must be strong)</span></div>
              <input className="input" type="password" placeholder="Create a strong password" value={pw} onChange={e => setSignupForm(f=>({...f,password:e.target.value}))} />
              {pw && <>
                <div className="pw-strength">
                  {[0,1,2,3,4].map(i => <div key={i} className={`pw-bar ${barColor(i)}`} />)}
                </div>
                <div style={{ fontSize:11, color: strength.passed>=4&&strength.checks.length ? C.green : strength.passed>=3 ? C.gold : C.red, marginTop:4, fontWeight:600 }}>
                  {strength.passed>=4&&strength.checks.length ? "✅ Strong password" : strength.passed>=3 ? "⚠️ Medium — add more variety" : "❌ Weak password"}
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"2px 10px", marginTop:6 }}>
                  {[["length","8+ characters"],["upper","Uppercase letter"],["lower","Lowercase letter"],["number","Number"],["special","Special character (!@#…)"]].map(([k,label]) => (
                    <div key={k} className={`pw-check ${strength.checks[k]?"ok":""}`}>
                      {strength.checks[k]?"✓":"○"} {label}
                    </div>
                  ))}
                </div>
              </>}
            </div>
            <div className="ig"><div className="lbl">Confirm Password</div>
              <input className="input" type="password" placeholder="Repeat your password" value={signupForm.confirmPassword} onChange={e => setSignupForm(f=>({...f,confirmPassword:e.target.value}))} />
              {signupForm.confirmPassword && (
                <div style={{ fontSize:11, marginTop:4, color: signupForm.password===signupForm.confirmPassword ? C.green : C.red }}>
                  {signupForm.password===signupForm.confirmPassword ? "✓ Passwords match" : "✗ Passwords do not match"}
                </div>
              )}
            </div>

            {signupErr && <div className="login-err" style={{ marginBottom:8 }}>⚠ {signupErr}</div>}
            {signupSuccess && <div className="signup-success">{signupSuccess}</div>}

            {!signupSuccess && <button className="btn btn-g btn-full" style={{ marginTop:4 }} onClick={doSignup}>Create Account →</button>}

            <div className="login-link" style={{ marginTop:16 }} onClick={() => { setShowSignup(false); setSignupErr(""); setSignupSuccess(""); setSignupForm({ name:"", email:"", password:"", confirmPassword:"", role:"teacher", school:"" }); }}>
              ← Back to Sign In
            </div>
          </div>
        </div>
      </div>
    </>;
  }

  /* ─────────────────── LOGIN SCREEN ─────────────────── */
  if (screen === "login") return <>
    <div className="login-shell">
      <SchoolBgSVG />
      <div className="login-box">
        <div className="login-brand">
          <div style={{ display:"flex", justifyContent:"center", marginBottom:14 }}><SchoolLogo src={schoolBranding.logo} name={schoolBranding.name} size={80} /></div>
          <div className="login-name">{schoolBranding.name}</div>
          <div className="login-tag">{schoolBranding.tagline}</div>
        </div>
        <div className="login-card">
          <div className="role-tabs">
            {[["teacher","👩‍🏫 Teacher"],["student","🎓 Student"],["admin","🔐 Admin"]].map(([r,l]) => (
              <button key={r} className={`role-tab ${loginRole === r ? "active" : ""}`} onClick={() => { setLoginRole(r); setLoginErr(""); setLf({ email:"", password:"", name:"", teacherName:"" }); }}>{l}</button>
            ))}
          </div>

          {loginRole === "student" ? (
            <>
              <div className="ig">
                <div className="lbl">Your Full Name</div>
                <input className="input" placeholder="e.g. Sara Ahmed" value={lf.name} onChange={e => setLf(f => ({ ...f, name: e.target.value }))} />
              </div>
              <div className="ig">
                <div className="lbl">Your Teacher's Name</div>
                <input className="input" placeholder="e.g. Ms. Aisha Rahman" value={lf.teacherName} onChange={e => setLf(f => ({ ...f, teacherName: e.target.value }))} onKeyDown={e => e.key === "Enter" && doLogin()} />
              </div>
            </>
          ) : <>
            <div className="ig"><div className="lbl">Email Address</div><input className="input" placeholder={`email${schoolBranding.emailDomain}`} value={lf.email} onChange={e => setLf(f => ({ ...f, email: e.target.value }))} /></div>
            <div className="ig"><div className="lbl">Password</div><input className="input" type="password" placeholder="••••••••" value={lf.password} onChange={e => setLf(f => ({ ...f, password: e.target.value }))} onKeyDown={e => e.key==="Enter" && doLogin()} /></div>
          </>}

          {loginErr && <div className="login-err">⚠ {loginErr}</div>}
          <button className="btn btn-g btn-full" style={{ marginTop:14 }} onClick={doLogin}>
            {loginRole === "admin" ? "Admin Login →" : loginRole === "teacher" ? "Sign In →" : "Enter as Student →"}
          </button>

          {loginRole !== "student" && (
            <div style={{ marginTop:14, padding:"10px 14px", background:"rgba(201,168,76,.08)", borderRadius:9, fontSize:12, color:"rgba(255,255,255,.6)", lineHeight:1.6 }}>
              <strong style={{ color:C.gold }}>Note:</strong> Accounts are created by the school admin. Contact your admin for login credentials.
            </div>
          )}

          {loginRole === "student" && (
            <div style={{ marginTop:14, padding:"10px 14px", background:"rgba(201,168,76,.08)", borderRadius:9, fontSize:12, color:"rgba(255,255,255,.6)", lineHeight:1.6 }}>
              <strong style={{ color:C.gold }}>Note:</strong> Enter your full name and your teacher's name exactly as registered.
            </div>
          )}
        </div>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  </>;

  /* ─────────────────── APP SHELL ─────────────────── */
  const schoolName = currentUser?.school || "Repton Abu Dhabi";

  return <>
    <div className="shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sb-top">
          <div className="sb-logorow"><SchoolLogoSmall src={schoolBranding.logo} name={schoolBranding.name} size={46} /></div>
          <div className="sb-school">{schoolBranding.name || schoolName}</div>
          <div className="sb-sub">{schoolBranding.tagline}</div>
        </div>
        <nav className="sb-nav">
          {navItems.map(n => (
            <button key={n.id} className={`sb-item ${tab === n.id ? "active" : ""}`} onClick={() => {
              setTab(n.id);
              if(n.id==="playg" && role==="student" && currentUser?.name){
                const tn=new Date();
                setActivityLog(log=>[{id:Date.now(),studentName:currentUser.name,action:"🎮 Opened PlayG",planTitle:"",date:tn.toLocaleDateString(),time:tn.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})},...log].slice(0,200));
              }
              if(n.id==="plans" && role==="student" && currentUser?.name){
                const tn=new Date();
                setActivityLog(log=>[{id:Date.now(),studentName:currentUser.name,action:"📋 Viewed School Plans",planTitle:"",date:tn.toLocaleDateString(),time:tn.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})},...log].slice(0,200));
              }
            }}>
              <span className="sb-icon">{n.icon}</span><span>{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="sb-foot">
          <div className="uchip">
            <div className="uav">{(currentUser?.name||"?")[0].toUpperCase()}</div>
            <div className="uemail">{role === "student" ? currentUser?.name : currentUser?.email}</div>
            <button className="lo-btn" title="Log out" onClick={doLogout}>⏻</button>
          </div>
        </div>
      </aside>

      <div className="main">
        {/* Mobile topbar */}
        <header className="topbar">
          <div className="tb-logo-wrap"><SchoolLogoSmall src={schoolBranding.logo} name={schoolBranding.name} size={36} /></div>
          <div className="tb-info"><h1>{schoolBranding.name || schoolName}</h1><p>{schoolBranding.tagline}</p></div>
          <button className="tb-out" onClick={doLogout} title="Logout">⏻</button>
        </header>

        <main className="page" style={role === "student" && studentBg ? {
          ...(studentBg.startsWith("data:") ? { backgroundImage:`url(${studentBg})`, backgroundSize:"cover", backgroundPosition:"center", backgroundAttachment:"fixed" } : { background: BG_GRADIENTS[studentBg] || "none" })
        } : {}}>

          {role === "student" && studentBg && (
            <div style={{ position:"fixed", inset:0, background: ["sky","mint","peach","lavender","lemon","rose","clouds","coral","aqua","lilac"].includes(studentBg) ? "rgba(255,255,255,.15)" : "rgba(0,0,0,.4)", zIndex:0, pointerEvents:"none" }} />
          )}
          <div style={role === "student" && studentBg ? { position:"relative", zIndex:1 } : {}}>

          {/* ══════════════════ TEACHER TABS ══════════════════ */}
          {role === "teacher" && tab === "plans" && <>
            <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:10 }}>
              <div><div className="sec-title">Future Plans</div><div className="sec-sub">{myLists.find(l => l.id === curListId)?.name || "Select a list"}</div></div>
              <button className="btn btn-g" onClick={() => setModal("add")}>+ Add Plan</button>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(130px,1fr))", gap:14, marginBottom:20 }}>
              <div className="stat-card"><div className="stat-n">{myTeacherPlans.length}</div><div className="stat-l">My Plans</div></div>
              <div className="stat-card"><div className="stat-n">{myTeacherPlans.filter(p=>p.priority==="high").length}</div><div className="stat-l">High Priority</div></div>
              <div className="stat-card"><div className="stat-n" style={{ color:"#2D7A4F" }}>{myTeacherPlans.reduce((a,p)=>a+voteCount(p),0)}</div><div className="stat-l">👍 Support Votes</div></div>
              <div className="stat-card"><div className="stat-n" style={{ color:"#B03A2E" }}>{myTeacherPlans.reduce((a,p)=>a+Object.values(p.votes||{}).filter(v=>v==="no").length,0)}</div><div className="stat-l">👎 Against Votes</div></div>
            </div>
            
            <div className="chip-row">
              {myLists.map(l => <button key={l.id} className={`chip ${curListId === l.id ? "active" : ""}`} onClick={() => setListId(l.id)}>{l.name} ({myTeacherPlans.filter(p=>(p.list_id||p.listId)===l.id).length})</button>)}
            </div>
            {curPlans.length === 0
              ? <div className="empty"><div className="empty-icon">📋</div><div className="empty-title">No plans yet</div><p style={{ fontSize:13 }}>Tap "+ Add Plan" to get started</p></div>
              : <div className="plans-grid">{curPlans.map(p => <PlanCard key={p.id} plan={p} isTeacher={true} role={role} currentUser={currentUser} openFb={openFb} setOpenFb={setOpenFb} fbText={fbText} setFbText={setFbText} fbRating={fbRating} setFbRating={setFbRating} castVote={castVote} submitFeedback={submitFeedback} delPlan={delPlan} setSelPlan={setSelPlan} setModal={setModal} />)}</div>}
          </>}

          {role === "teacher" && tab === "save" && <>
            <div style={{ marginBottom:20 }}><div className="sec-title">Saved Plans</div><div className="sec-sub">{saved.length} bookmarked</div></div>
            {saved.length === 0
              ? <div className="empty"><div className="empty-icon">🔖</div><div className="empty-title">Nothing saved</div></div>
              : <div className="plans-grid">{saved.map(p => <PlanCard key={p.id} plan={plans.find(x=>x.id===p.id)||p} isTeacher={true} role={role} currentUser={currentUser} openFb={openFb} setOpenFb={setOpenFb} fbText={fbText} setFbText={setFbText} fbRating={fbRating} setFbRating={setFbRating} castVote={castVote} submitFeedback={submitFeedback} delPlan={delPlan} setSelPlan={setSelPlan} setModal={setModal} />)}</div>}
          </>}

          {role === "teacher" && tab === "lists" && <>
            <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom:20, flexWrap:"wrap", gap:10 }}>
              <div><div className="sec-title">Lists & Reminders</div></div>
              <button className="btn btn-g" onClick={() => setModal("list")}>+ New List</button>
            </div>
            <div className="two-col">
              <div>
                <div style={{ fontWeight:700, fontSize:15, color:C.navy, marginBottom:12 }}>📂 Your Lists</div>
                {myLists.map(l => (
                  <div key={l.id} className={`list-row ${curListId === l.id ? "active" : ""}`} onClick={() => { setListId(l.id); setTab("plans"); }}>
                    <div><div className="ln">{l.name}</div><div className="lc">{myTeacherPlans.filter(p=>p.listId===l.id).length} plans</div></div>
                    <button className="btn btn-d btn-sm" onClick={e => { e.stopPropagation(); delList(l.id); }}>Delete</button>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontWeight:700, fontSize:15, color:C.navy, marginBottom:12 }}>🔔 Reminders</div>
                {myTeacherPlans.filter(p=>p.reminder).length === 0
                  ? <div style={{ fontSize:13, color:C.grey }}>No reminders set</div>
                  : myTeacherPlans.filter(p=>p.reminder).map(p => (
                    <div key={p.id} style={{ display:"flex", alignItems:"center", gap:11, padding:"10px 0", borderBottom:`1px solid ${C.lgrey}` }}>
                      <div style={{ width:9, height:9, borderRadius:"50%", flexShrink:0, background: p.priority==="high"?C.red:p.priority==="medium"?C.gold:C.green }} />
                      <div style={{ flex:1 }}><div style={{ fontSize:13, fontWeight:600, color:C.navy }}>{p.title}</div><div style={{ fontSize:11, color:C.grey }}>🔔 {p.reminder}</div></div>
                      <span className={`badge b${p.priority[0]}`}>{p.priority}</span>
                    </div>
                  ))}
              </div>
            </div>
          </>}

          {role === "teacher" && tab === "classes" && <>
            <div style={{ marginBottom:20 }}><div className="sec-title">My Classes</div><div className="sec-sub">Students registered in your classes</div></div>
            {classes.filter(c => (c.teacher_id||c.teacherId) === currentUser?.id).length === 0
              ? <div className="empty"><div className="empty-icon">🏫</div><div className="empty-title">No classes assigned</div><p style={{ fontSize:13 }}>Ask the admin to assign a class to you</p></div>
              : classes.filter(c => (c.teacher_id||c.teacherId) === currentUser?.id).map(cls => {
                const clsStudents = students.filter(s => (s.class_id||s.classId) === cls.id);
                return (
                  <div key={cls.id} className="card" style={{ marginBottom:16 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
                      <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:18, color:C.navy }}>{cls.name}</div>
                      <span style={{ background:C.lgrey, color:C.accent, padding:"3px 10px", borderRadius:20, fontSize:12, fontWeight:600 }}>{clsStudents.length} students</span>
                    </div>
                    {clsStudents.length === 0
                      ? <div style={{ fontSize:13, color:C.grey }}>No students in this class yet</div>
                      : <table className="stu-table">
                          <thead><tr><th>#</th><th>Student Name</th><th>Class</th></tr></thead>
                          <tbody>{clsStudents.map((s,i) => (
                            <tr key={s.id}><td>{i+1}</td><td>{s.name}</td><td>{cls.name}</td></tr>
                          ))}</tbody>
                        </table>
                    }
                  </div>
                );
              })}
          </>}

          {role === "teacher" && tab === "feedback" && <>
            <div style={{ marginBottom:20 }}>
              <div className="sec-title">Student Feedback</div>
              <div className="sec-sub">Read and reply to feedback on your plans</div>
            </div>
            {myTeacherPlans.every(p => (p.feedback||[]).length === 0)
              ? <div className="empty"><div className="empty-icon">💬</div><div className="empty-title">No feedback yet</div><p style={{ fontSize:13 }}>Feedback from students will appear here</p></div>
              : myTeacherPlans.filter(p=>(p.feedback||[]).length>0).map(plan => (
                <div key={plan.id} className="card" style={{ marginBottom:16 }}>
                  <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:18, color:C.navy, marginBottom:14, paddingBottom:10, borderBottom:`1px solid ${C.lgrey}` }}>
                    📋 {plan.title}
                    <span style={{ marginLeft:10, fontSize:12, color:C.grey, fontFamily:"'Outfit',sans-serif", fontWeight:400 }}>{(plan.feedback||[]).length} response{(plan.feedback||[]).length!==1?"s":""}</span>
                  </div>
                  {(plan.feedback||[]).map(fb => (
                    <div key={fb.id} style={{ marginBottom:16, paddingBottom:16, borderBottom:`1px solid ${C.lgrey}96` }}>
                      {/* Student feedback */}
                      <div style={{ background:C.card, borderRadius:10, padding:12, marginBottom:8 }}>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                          <span style={{ fontWeight:700, fontSize:13, color:C.navy }}>🎓 {fb.author}</span>
                          <span style={{ fontSize:11, color:C.grey }}>{fb.date}</span>
                        </div>
                        {fb.rating>0 && <div style={{ fontSize:14, marginBottom:4 }}>{Array(fb.rating).fill("⭐").join("")}{Array(5-fb.rating).fill("☆").join("")}</div>}
                        {fb.text && <div style={{ fontSize:13, color:"#4A5568", lineHeight:1.6 }}>{fb.text}</div>}
                      </div>

                      {/* Existing reply */}
                      {fb.reply && (
                        <div style={{ background:`${C.accent}12`, border:`1px solid ${C.accent}30`, borderRadius:10, padding:12, marginBottom:8, marginLeft:16 }}>
                          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                            <span style={{ fontWeight:700, fontSize:12, color:C.accent }}>👩‍🏫 {fb.replyBy} (Teacher)</span>
                            <span style={{ fontSize:11, color:C.grey }}>{fb.replyDate}</span>
                          </div>
                          <div style={{ fontSize:13, color:C.navy, lineHeight:1.6 }}>
                            {fb.replyEmoji && <span style={{ marginRight:6, fontSize:16 }}>{fb.replyEmoji}</span>}
                            {fb.reply}
                          </div>
                          <button className="btn btn-o btn-sm" style={{ marginTop:8, fontSize:11 }}
                            onClick={() => setReplyText(r => ({ ...r, [fb.id]: fb.reply, ["emoji_"+fb.id]: fb.replyEmoji||"" }))}>
                            ✏️ Edit reply
                          </button>
                        </div>
                      )}

                      {/* Reply input */}
                      {(!fb.reply || replyText[fb.id] !== undefined) && (
                        <div style={{ marginLeft:16 }}>
                          {/* Emoji picker row */}
                          <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:8 }}>
                            <div style={{ fontSize:11, color:C.grey, width:"100%", marginBottom:2 }}>Add an emoji reaction:</div>
                            {["👍","👏","🌟","💡","❤️","🎉","✅","💪","🤔","😊","🙌","🔥","💯","🚀","📚","🏆"].map(em => (
                              <span key={em} onClick={() => setReplyText(r => ({ ...r, ["emoji_"+fb.id]: r["emoji_"+fb.id]===em ? "" : em }))}
                                style={{ fontSize:20, cursor:"pointer", padding:"2px 4px", borderRadius:6, background: replyText["emoji_"+fb.id]===em ? C.gold+"33" : "transparent", border: replyText["emoji_"+fb.id]===em ? `1.5px solid ${C.gold}` : "1.5px solid transparent", transition:"all .15s" }}>
                                {em}
                              </span>
                            ))}
                          </div>
                          <div style={{ display:"flex", gap:8, alignItems:"flex-start" }}>
                            <div style={{ flex:1 }}>
                              {replyText["emoji_"+fb.id] && (
                                <div style={{ fontSize:13, marginBottom:4, color:C.accent }}>
                                  Selected: <span style={{ fontSize:18 }}>{replyText["emoji_"+fb.id]}</span>
                                  <span style={{ cursor:"pointer", marginLeft:6, color:C.grey, fontSize:11 }} onClick={() => setReplyText(r=>({...r,["emoji_"+fb.id]:""}))}>✕ clear</span>
                                </div>
                              )}
                              <textarea className="input" rows={2}
                                style={{ fontSize:13, minHeight:60, resize:"vertical" }}
                                placeholder={fb.reply ? "Edit your reply..." : "Write a reply to this student..."}
                                value={replyText[fb.id] !== undefined ? replyText[fb.id] : ""}
                                onChange={e => setReplyText(r => ({ ...r, [fb.id]: e.target.value }))}
                              />
                            </div>
                            <button className="btn btn-acc btn-sm" style={{ marginTop:0, flexShrink:0 }}
                              onClick={() => submitReply(plan.id, fb.id)}>
                              Send ↗
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Show reply button if no reply yet and not in editing mode */}
                      {!fb.reply && replyText[fb.id] === undefined && (
                        <button className="btn btn-o btn-sm" style={{ marginLeft:16, fontSize:12 }}
                          onClick={() => setReplyText(r => ({ ...r, [fb.id]: "" }))}>
                          ↩ Reply to this feedback
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ))}
          </>}


          {role === "teacher" && tab === "history" && (() => {
            // ── Derived stats ────────────────────────────────────────────────
            const myClasses = classes.filter(c => (c.teacher_id||c.teacherId) === currentUser?.id);
            const myStudentIds = myClasses.flatMap(c => c.student_ids||c.studentIds||[]);
            const myStudents = students.filter(s => myStudentIds.includes(s.id));

            const activeStudents = [...new Set(activityLog.map(a => a.studentName))].length;
            const voteEvents    = activityLog.filter(a => a.action.includes("Supported") || a.action.includes("Opposed") || a.action.includes("Removed vote"));
            const feedbackEvents= activityLog.filter(a => a.action.includes("feedback"));
            const gameEvents    = activityLog.filter(a => a.action.includes("Quiz") || a.action.includes("Dodge") || a.action.includes("Scramble"));
            const loginEvents   = activityLog.filter(a => a.action.includes("Logged in"));

            // ── Filter state ─────────────────────────────────────────────────
            const filtered = histFilter === "all" ? activityLog
              : histFilter === "votes"    ? voteEvents
              : histFilter === "feedback" ? feedbackEvents
              : histFilter === "games"    ? gameEvents
              : loginEvents;

            // ── Category colour helper ────────────────────────────────────────
            const catColor = (action) =>
              action.includes("Supported") ? C.green :
              action.includes("Opposed")   ? C.red :
              action.includes("feedback")  ? C.accent :
              action.includes("Quiz") || action.includes("Dodge") || action.includes("Scramble") ? "#8E44AD" :
              action.includes("Logged")    ? C.gold : C.grey;

            return <>
              {/* Header */}
              <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom:18, flexWrap:"wrap", gap:10 }}>
                <div>
                  <div className="sec-title">📜 Student Monitor</div>
                  <div className="sec-sub">Live activity from your students this session</div>
                </div>
                {activityLog.length > 0 && <button className="btn btn-o btn-sm" style={{ fontSize:11 }} onClick={() => setActivityLog([])}>🗑 Clear Log</button>}
              </div>

              {/* Stats row */}
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))", gap:10, marginBottom:18 }}>
                {[
                  { label:"Students Online", val:activeStudents, icon:"🟢", color:C.green },
                  { label:"Total Activities", val:activityLog.length, icon:"📊", color:C.navy },
                  { label:"Votes Cast",       val:voteEvents.length,    icon:"🗳️",  color:C.accent },
                  { label:"Feedback Given",   val:feedbackEvents.length, icon:"💬", color:"#E67E22" },
                  { label:"Games Played",     val:gameEvents.length,     icon:"🎮", color:"#8E44AD" },
                ].map(s => (
                  <div key={s.label} className="stat-card" style={{ padding:12 }}>
                    <div style={{ fontSize:20, marginBottom:4 }}>{s.icon}</div>
                    <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:26, color:s.color, fontWeight:700, lineHeight:1 }}>{s.val}</div>
                    <div style={{ fontSize:11, color:C.grey, marginTop:3 }}>{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Per-student summary */}
              {myStudents.length > 0 && activityLog.length > 0 && (
                <div className="card" style={{ marginBottom:16 }}>
                  <div style={{ fontWeight:700, fontSize:14, color:C.navy, marginBottom:12 }}>👥 Student Summary</div>
                  {myStudents.map(s => {
                    const stuLog = activityLog.filter(a => a.studentName === s.name);
                    const lastSeen = stuLog[0];
                    return (
                      <div key={s.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 0", borderBottom:`1px solid ${C.lgrey}` }}>
                        <div style={{ width:32, height:32, borderRadius:"50%", background:`linear-gradient(135deg,${C.navy},${C.accent})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, color:C.gold, fontWeight:700, flexShrink:0 }}>
                          {s.name[0].toUpperCase()}
                        </div>
                        <div style={{ flex:1 }}>
                          <div style={{ fontWeight:600, fontSize:13, color:C.navy }}>{s.name}</div>
                          <div style={{ fontSize:11, color:C.grey }}>
                            {stuLog.length === 0 ? "No activity yet" : `${stuLog.length} activities · Last: ${lastSeen?.action}`}
                          </div>
                        </div>
                        <div style={{ display:"flex", gap:5 }}>
                          {stuLog.some(a=>a.action.includes("Logged"))    && <span title="Logged in"   style={{ fontSize:14 }}>🔑</span>}
                          {stuLog.some(a=>a.action.includes("Supported") || a.action.includes("Opposed")) && <span title="Voted" style={{ fontSize:14 }}>🗳️</span>}
                          {stuLog.some(a=>a.action.includes("feedback"))  && <span title="Gave feedback" style={{ fontSize:14 }}>💬</span>}
                          {stuLog.some(a=>a.action.includes("Quiz") || a.action.includes("Dodge") || a.action.includes("Scramble")) && <span title="Played games" style={{ fontSize:14 }}>🎮</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Filter tabs */}
              {activityLog.length > 0 && (
                <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
                  {[
                    ["all","All",activityLog.length],
                    ["votes","🗳️ Votes",voteEvents.length],
                    ["feedback","💬 Feedback",feedbackEvents.length],
                    ["games","🎮 Games",gameEvents.length],
                    ["logins","🔑 Logins",loginEvents.length],
                  ].map(([id,label,count]) => (
                    <button key={id} className={`btn btn-sm ${histFilter===id?"btn-p":"btn-o"}`}
                      style={{ fontSize:12 }}
                      onClick={() => setHistFilter(id)}>
                      {label} <span style={{ opacity:.7 }}>({count})</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Activity feed */}
              {filtered.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon">📜</div>
                  <div className="empty-title">{activityLog.length === 0 ? "No activity yet" : "No activity in this category"}</div>
                  <p style={{ fontSize:13 }}>
                    {activityLog.length === 0
                      ? "Student logins, votes, feedback and game scores will appear here in real time"
                      : "Try a different filter above"}
                  </p>
                </div>
              ) : (
                <div className="card">
                  <div style={{ fontSize:12, color:C.grey, marginBottom:12 }}>Showing {filtered.length} of {activityLog.length} activities</div>
                  {filtered.map((a, i) => (
                    <div key={a.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 0", borderBottom: i < filtered.length-1 ? `1px solid ${C.lgrey}` : "none" }}>
                      {/* Avatar */}
                      <div style={{ width:32, height:32, borderRadius:"50%", background:`linear-gradient(135deg,${C.navy},${C.accent})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, color:C.gold, fontWeight:700, flexShrink:0 }}>
                        {a.studentName[0]?.toUpperCase()}
                      </div>
                      {/* Coloured action dot */}
                      <div style={{ width:8, height:8, borderRadius:"50%", background:catColor(a.action), flexShrink:0 }} />
                      {/* Activity line */}
                      <div style={{ flex:1, minWidth:0 }}>
                        <span style={{ fontWeight:700, fontSize:13, color:C.navy }}>{a.studentName}</span>
                        <span style={{ fontSize:13, color:"#4A5568" }}> {a.action}</span>
                        {a.planTitle && <span style={{ fontSize:12, color:C.accent, fontStyle:"italic" }}> {a.planTitle}</span>}
                      </div>
                      {/* Time */}
                      <div style={{ fontSize:10, color:C.grey, flexShrink:0, textAlign:"right", lineHeight:1.4 }}>
                        <div style={{ fontWeight:600 }}>{a.time}</div>
                        <div>{a.date}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>;
          })()}

          {/* ══════════════════ STUDENT TABS ══════════════════ */}
          {role === "student" && tab === "plans" && <>
            <div className="stu-page-content">
              <div className="stu-banner">
                <span style={{ fontSize:22 }}>📋</span>
                <div><div style={{ fontWeight:600, fontSize:14 }}>School Future Plans</div><div style={{ fontSize:11, opacity:.8 }}>Tap a plan to vote & give feedback</div></div>
              </div>
              {studentVisiblePlans.length === 0
                ? <div className="empty" style={{ color:"white" }}><div className="empty-icon">📭</div><div className="empty-title" style={{ color:"white" }}>No plans yet</div></div>
                : <div className="plans-compact-grid">
                    {studentVisiblePlans.map(p => <PlanCard key={p.id} plan={p} isTeacher={false} role={role} currentUser={currentUser} openFb={openFb} setOpenFb={setOpenFb} fbText={fbText} setFbText={setFbText} fbRating={fbRating} setFbRating={setFbRating} castVote={castVote} submitFeedback={submitFeedback} delPlan={delPlan} setSelPlan={setSelPlan} setModal={setModal} />)}
                  </div>
              }
            </div>
          </>}




          {role === "student" && tab === "playg" && (() => {
            // ── Data ──────────────────────────────────────────────────────────
            const QUIZ = [
              { q:"What is 12 × 12?", opts:["132","144","154","124"], ans:1 },
              { q:"Which planet is closest to the Sun?", opts:["Venus","Earth","Mercury","Mars"], ans:2 },
              { q:"How many sides does a hexagon have?", opts:["5","6","7","8"], ans:1 },
              { q:"What is the capital of France?", opts:["Berlin","Rome","Madrid","Paris"], ans:3 },
              { q:"Which animal is the fastest on land?", opts:["Lion","Cheetah","Horse","Leopard"], ans:1 },
              { q:"What is 25% of 200?", opts:["25","40","50","75"], ans:2 },
              { q:"How many months have 31 days?", opts:["5","6","7","8"], ans:2 },
              { q:"What colour do you get mixing red and blue?", opts:["Green","Purple","Orange","Brown"], ans:1 },
              { q:"What is the largest ocean?", opts:["Atlantic","Indian","Arctic","Pacific"], ans:3 },
              { q:"How many degrees in a right angle?", opts:["45","60","90","180"], ans:2 },
            ];



            // pickAnswer is defined at App level



            return (
              <div>
                {/* Game selector */}
                <div style={{ marginBottom:16 }}>
                  <div className="sec-title" style={{ color: studentBg?"white":C.navy, marginBottom:4 }}>🎮 PlayG</div>
                  <div style={{ fontSize:13, color: studentBg?"rgba(255,255,255,.7)":C.grey }}>Pick a game and have fun!</div>
                </div>
                <div style={{ display:"flex", gap:8, marginBottom:18, flexWrap:"wrap" }}>
                  {[["quiz","🧠 Quiz"],["snap","🚗 Dodge!"],["scramble","🔤 Scramble"]].map(([id,label])=>(
                    <button key={id} className={`btn btn-sm ${pgGame===id?"btn-g":"btn-o"}`}
                      style={{ fontWeight:700 }}
                      onClick={()=>{
                        setPgGame(id);
                        if(id==="snap"){setDodgePlaying(false);setDodgeDead(false);setDodgeScore(0);}
                        if(id==="quiz"){setQIdx(0);setQScore(0);setQAns(null);setQSelected(null);setQRoundDone(false);}
                        if(id==="scramble"){setWsQueue([]);setWsScore(0);setWsDone(false);}
                        const gn=new Date();
                        const gLabel = id==="quiz"?"🧠 Quiz":id==="snap"?"🚗 Dodge!":"🔤 Word Scramble";
                        if(currentUser?.name) setActivityLog(log=>[{id:Date.now(),studentName:currentUser.name,action:`🎮 Started ${gLabel}`,planTitle:"",date:gn.toLocaleDateString(),time:gn.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})},...log].slice(0,200));
                      }}>
                      {label}
                    </button>
                  ))}
                </div>

                {/* ── QUIZ ── */}
                {pgGame === "quiz" && (
                  <div className="card" style={{ background:"rgba(255,255,255,.95)" }}>
                    {qRoundDone ? (
                      /* ── Results screen ── */
                      <div style={{ textAlign:"center", padding:"10px 0" }}>
                        <div style={{ fontSize:52, marginBottom:10 }}>
                          {qScore===10?"🏆":qScore>=8?"🌟":qScore>=6?"👍":qScore>=4?"😊":"💪"}
                        </div>
                        <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:26, color:C.navy, marginBottom:6 }}>Quiz Complete!</div>
                        <div style={{ fontSize:15, color:C.grey, marginBottom:6 }}>You scored</div>
                        <div style={{ fontSize:56, fontWeight:700, color:qScore>=8?C.green:qScore>=5?C.gold:C.red, lineHeight:1, marginBottom:6 }}>
                          {qScore}<span style={{ fontSize:26, color:C.grey }}>/10</span>
                        </div>
                        <div style={{ display:"flex", justifyContent:"center", gap:4, marginBottom:14 }}>
                          {[...Array(10)].map((_,i)=>(
                            <div key={i} style={{ width:20, height:8, borderRadius:4, background: i<qScore ? C.green : C.lgrey }} />
                          ))}
                        </div>
                        <div style={{ fontSize:14, color:C.grey, marginBottom:22 }}>
                          {qScore===10?"Perfect score! You're a genius! 🎉":
                           qScore>=8 ?"Excellent work! Almost perfect!":
                           qScore>=6 ?"Good job! Keep practising!":
                           qScore>=4 ?"Not bad — try again to improve!":
                                       "Keep going — practice makes perfect!"}
                        </div>
                        <button className="btn btn-g" style={{ padding:"12px 36px", fontSize:15 }}
                          onClick={()=>{ setQIdx(0); setQScore(0); setQAns(null); setQSelected(null); setQRoundDone(false); }}>
                          🔄 Play Again
                        </button>
                      </div>
                    ) : (
                      /* ── Question screen ── */
                      <>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                          <div style={{ fontWeight:700, fontSize:15, color:C.navy }}>🧠 School Quiz</div>
                          <div style={{ fontSize:13, color:C.gold, fontWeight:700 }}>Score: {qScore}/10</div>
                        </div>
                        {/* Progress bar */}
                        <div style={{ background:C.lgrey, borderRadius:20, height:6, marginBottom:12, overflow:"hidden" }}>
                          <div style={{ background:C.gold, height:"100%", borderRadius:20, width:`${(qIdx/10)*100}%`, transition:"width .4s" }} />
                        </div>
                        <div style={{ fontSize:12, color:C.grey, marginBottom:10 }}>Question {qIdx+1} of 10</div>
                        <div style={{ fontWeight:700, fontSize:16, color:C.navy, marginBottom:16, lineHeight:1.5 }}>{QUIZ[qIdx].q}</div>
                        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                          {QUIZ[qIdx].opts.map((opt, i) => {
                            let bg = C.white, border = C.lgrey, color = C.navy;
                            if (qAns && i === QUIZ[qIdx].ans) { bg="#E5F5EC"; border=C.green; color=C.green; }
                            else if (qAns && i === qSelected) { bg="#FFE5E5"; border=C.red; color=C.red; }
                            return (
                              <button key={i} onClick={()=>pickAnswer(i)}
                                style={{ padding:"12px 10px", borderRadius:10, border:`2px solid ${border}`, background:bg, color, fontWeight:600, fontSize:13, cursor:"pointer", transition:"all .2s", fontFamily:"'Outfit',sans-serif" }}>
                                {String.fromCharCode(65+i)}. {opt}
                              </button>
                            );
                          })}
                        </div>
                        {qAns && (
                          <div style={{ marginTop:12, textAlign:"center", fontSize:16, fontWeight:700, color:qAns==="correct"?C.green:C.red }}>
                            {qAns==="correct" ? "✅ Correct!" : `❌ Answer: ${QUIZ[qIdx].opts[QUIZ[qIdx].ans]}`}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* ── DODGE GAME ── */}
                {pgGame === "snap" && <DodgeGame
                  dodgePlaying={dodgePlaying} setDodgePlaying={setDodgePlaying}
                  dodgeScore={dodgeScore} setDodgeScore={setDodgeScore}
                  dodgeHigh={dodgeHigh} setDodgeHigh={setDodgeHigh}
                  dodgeDead={dodgeDead} setDodgeDead={setDodgeDead}
                  setActivityLog={setActivityLog} currentUser={currentUser}
                />}

                {/* ── WORD SCRAMBLE ── */}
                {pgGame === "scramble" && (() => {
                  const ALL_WORDS = [
                    {word:"SCHOOL",hint:"Where you learn every day"},
                    {word:"TEACHER",hint:"Who guides you in class"},
                    {word:"FUTURE",hint:"What comes after today"},
                    {word:"SCIENCE",hint:"Study of nature and experiments"},
                    {word:"LIBRARY",hint:"A place full of books"},
                    {word:"RAINBOW",hint:"Appears after rain"},
                    {word:"PLANET",hint:"Orbits around a star"},
                    {word:"HISTORY",hint:"Study of the past"},
                    {word:"FOOTBALL",hint:"Popular sport with a round ball"},
                    {word:"DOLPHIN",hint:"A smart ocean mammal"},
                    {word:"VOLCANO",hint:"Mountain that erupts"},
                    {word:"PYRAMID",hint:"Ancient Egyptian structure"},
                    {word:"COMPASS",hint:"Used for navigation"},
                    {word:"GALAXY",hint:"A massive star system"},
                    {word:"JUNGLE",hint:"Dense tropical forest"},
                    {word:"THUNDER",hint:"Loud sound during a storm"},
                  ];
                  const ROUND = 8;
                  const curWord = wsQueue.length > 0 ? ALL_WORDS[wsQueue[wsPos]] : null;

                  const startWs = () => {
                    const shuffled = [...Array(ALL_WORDS.length).keys()].sort(()=>Math.random()-.5).slice(0,ROUND);
                    const sc = (w) => w.split("").sort(()=>Math.random()-.5).join("");
                    setWsQueue(shuffled);
                    setWsPos(0);
                    setWsScore(0);
                    setWsDone(false);
                    setWsGuess("");
                    setWsResult(null);
                    setWsScrambled(sc(ALL_WORDS[shuffled[0]].word));
                  };

                  const checkWs = () => {
                    if (!curWord) return;
                    if (wsGuess === curWord.word) {
                      const ns = wsScore + 1;
                      setWsScore(ns);
                      setWsResult("correct");
                      setTimeout(() => {
                        if (wsPos + 1 >= ROUND) {
                          setWsDone(true);
                          const nw=new Date(); setActivityLog(log=>[{id:Date.now(),studentName:currentUser.name,action:`🔤 Completed Word Scramble — scored ${wsScore+1}/8`,planTitle:"",date:nw.toLocaleDateString(),time:nw.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})},...log].slice(0,200));
                          return;
                        }
                        const ni = wsPos + 1;
                        setWsPos(ni);
                        setWsScrambled(ALL_WORDS[wsQueue[ni]].word.split("").sort(()=>Math.random()-.5).join(""));
                        setWsGuess(""); setWsResult(null);
                      }, 900);
                    } else { setWsResult("wrong"); }
                  };

                  const skipWs = () => {
                    if (wsPos + 1 >= ROUND) { setWsDone(true); return; }
                    const ni = wsPos + 1;
                    setWsPos(ni);
                    setWsScrambled(ALL_WORDS[wsQueue[ni]].word.split("").sort(()=>Math.random()-.5).join(""));
                    setWsGuess(""); setWsResult(null);
                  };

                  // Not started
                  if (wsQueue.length === 0) return (
                    <div className="card" style={{ background:"rgba(255,255,255,.95)", textAlign:"center", maxWidth:420, margin:"0 auto" }}>
                      <div style={{ fontSize:48, marginBottom:12 }}>🔤</div>
                      <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:22, color:C.navy, marginBottom:8 }}>Word Scramble</div>
                      <div style={{ fontSize:13, color:C.grey, marginBottom:20 }}>Unscramble 8 random words — no repeats each round!</div>
                      <button className="btn btn-g" style={{ padding:"12px 32px", fontSize:15 }} onClick={startWs}>▶ Start</button>
                    </div>
                  );

                  // Round complete
                  if (wsDone) return (
                    <div className="card" style={{ background:"rgba(255,255,255,.95)", textAlign:"center", maxWidth:420, margin:"0 auto", padding:28 }}>
                      <div style={{ fontSize:52, marginBottom:10 }}>
                        {wsScore===8?"🏆":wsScore>=6?"🌟":wsScore>=4?"👍":"💪"}
                      </div>
                      <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:26, color:C.navy, marginBottom:6 }}>Round Complete!</div>
                      <div style={{ fontSize:16, color:C.grey, marginBottom:4 }}>You scored</div>
                      <div style={{ fontSize:52, fontWeight:700, color:wsScore>=6?C.green:wsScore>=4?C.gold:C.red, marginBottom:8 }}>
                        {wsScore} <span style={{ fontSize:24, color:C.grey }}>/ 8</span>
                      </div>
                      <div style={{ fontSize:14, color:C.grey, marginBottom:24 }}>
                        {wsScore===8?"Perfect! You're a word wizard! 🎉":
                         wsScore>=6?"Great job! Almost perfect!":
                         wsScore>=4?"Good effort! Try again?":
                         "Keep practicing — you'll get there!"}
                      </div>
                      <button className="btn btn-g" style={{ padding:"12px 36px", fontSize:15 }} onClick={startWs}>🔄 Play Again</button>
                    </div>
                  );

                  // Playing
                  return (
                    <div className="card" style={{ background:"rgba(255,255,255,.95)", textAlign:"center", maxWidth:420, margin:"0 auto" }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                        <div style={{ fontWeight:700, fontSize:15, color:C.navy }}>🔤 Word Scramble</div>
                        <div style={{ fontSize:13, fontWeight:700, color:C.gold }}>Score: {wsScore}/8</div>
                      </div>
                      {/* Progress bar */}
                      <div style={{ background:C.lgrey, borderRadius:20, height:6, marginBottom:14, overflow:"hidden" }}>
                        <div style={{ background:C.gold, height:"100%", borderRadius:20, width:`${(wsPos/ROUND)*100}%`, transition:"width .4s" }} />
                      </div>
                      <div style={{ fontSize:12, color:C.grey, marginBottom:8 }}>Word {wsPos+1} of {ROUND}</div>
                      <div style={{ fontSize:11, color:C.grey, marginBottom:10 }}>💡 {curWord.hint}</div>
                      <div style={{ fontSize:36, fontWeight:700, letterSpacing:8, color:C.navy, background:C.card, padding:16, borderRadius:12, marginBottom:16, fontFamily:"monospace" }}>
                        {wsScrambled}
                      </div>
                      <input className="input" style={{ textAlign:"center", fontSize:20, letterSpacing:5, marginBottom:10, textTransform:"uppercase" }}
                        placeholder="Type your answer…"
                        value={wsGuess}
                        onChange={e=>setWsGuess(e.target.value.toUpperCase())}
                        onKeyDown={e=>e.key==="Enter"&&checkWs()} />
                      {wsResult==="correct" && <div style={{ color:C.green, fontWeight:700, fontSize:16, marginBottom:8 }}>✅ Correct!</div>}
                      {wsResult==="wrong"   && <div style={{ color:C.red,   fontWeight:700, fontSize:14, marginBottom:8 }}>❌ Try again!</div>}
                      <div style={{ display:"flex", gap:8, justifyContent:"center" }}>
                        <button className="btn btn-g" onClick={checkWs}>Check ✓</button>
                        <button className="btn btn-o" onClick={skipWs}>Skip →</button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          })()}

          {role === "student" && tab === "background" && <>
            <div style={{ marginBottom:20 }}>
              <div className="sec-title">🎨 My Background</div>
              <div className="sec-sub">Choose a background for your School Plans page</div>
            </div>

            {/* Colour presets */}
            <div className="card" style={{ marginBottom:16 }}>
              <div style={{ fontWeight:700, fontSize:14, color:C.navy, marginBottom:14 }}>Colour Themes</div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(140px,1fr))", gap:10 }}>
                {[
                  ["none",    "Default",     "linear-gradient(135deg,#0D1B3E,#1A6B8A)"],
                  ["sky",     "Sky Blue",    "linear-gradient(135deg,#e0f7ff,#b3e5fc,#81d4fa)"],
                  ["mint",    "Mint",        "linear-gradient(135deg,#e8f5e9,#c8e6c9,#a5d6a7)"],
                  ["peach",   "Peach",       "linear-gradient(135deg,#fff3e0,#ffe0b2,#ffcc80)"],
                  ["lavender","Lavender",    "linear-gradient(135deg,#f3e5f5,#e1bee7,#ce93d8)"],
                  ["lemon",   "Lemon",       "linear-gradient(135deg,#fffde7,#fff9c4,#fff176)"],
                  ["rose",    "Rose Pink",   "linear-gradient(135deg,#fce4ec,#f8bbd0,#f48fb1)"],
                  ["clouds",  "Clouds",      "linear-gradient(160deg,#f0f4f8,#dde8f0,#c9d9e8)"],
                  ["coral",   "Coral",       "linear-gradient(135deg,#fff0ee,#ffd5cf,#ffb3a7)"],
                  ["aqua",    "Aqua",        "linear-gradient(135deg,#e0fdf4,#ccfbf1,#99f6e4)"],
                  ["lilac",   "Lilac",       "linear-gradient(135deg,#ede9fe,#ddd6fe,#c4b5fd)"],
                  ["night",   "Night Sky",   "linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)"],
                  ["forest",  "Forest",      "linear-gradient(135deg,#0d4f3c,#1a7a5e,#2d9e7a)"],
                  ["ocean",   "Ocean",       "linear-gradient(160deg,#0a2a4a,#1a5276,#2e86c1)"],
                  ["sunset",  "Sunset",      "linear-gradient(135deg,#4a1a0a,#8a3a1a,#c4622d)"],
                  ["purple",  "Purple",      "linear-gradient(135deg,#2c0a3f,#4a1270,#6b1fa0)"],
                ].map(([key, label, grad]) => {
                  const isActive = key === "none" ? !studentBg || studentBg === key : studentBg === key;
                  return (
                    <div key={key} onClick={() => setStudentBg(key === "none" ? null : key)}
                      style={{ cursor:"pointer", borderRadius:12, overflow:"hidden", border:`3px solid ${isActive ? C.gold : "transparent"}`, transition:"border-color .2s" }}>
                      <div style={{ background:grad, height:70, width:"100%" }} />
                      <div style={{ padding:"6px 10px", background:C.white, fontSize:12, fontWeight:600, color:C.navy, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                        {label}
                        {isActive && <span style={{ color:C.gold, fontSize:14 }}>✓</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upload custom image */}
            <div className="card" style={{ marginBottom:16 }}>
              <div style={{ fontWeight:700, fontSize:14, color:C.navy, marginBottom:10 }}>📷 Upload Your Own Photo</div>
              <div style={{ fontSize:13, color:C.grey, marginBottom:12 }}>Choose a photo from your Photos app or Files. It will be used as your background.</div>
              <label style={{ cursor:"pointer", display:"block" }}>
                <div style={{ border:`2px dashed ${C.lgrey}`, borderRadius:12, padding:"20px", textAlign:"center", background:C.card, transition:"border-color .2s" }}
                  onDragOver={e => e.preventDefault()}>
                  <div style={{ fontSize:32, marginBottom:8 }}>📷</div>
                  <div style={{ fontSize:13, fontWeight:600, color:C.navy, marginBottom:4 }}>Tap to choose a photo</div>
                  <div style={{ fontSize:11, color:C.grey }}>JPG, PNG, HEIC supported</div>
                </div>
                <input type="file" accept="image/*" style={{ display:"none" }} onChange={e => {
                  const file = e.target.files[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = ev => setStudentBg(ev.target.result);
                  reader.readAsDataURL(file);
                }} />
              </label>
              {studentBg && studentBg.startsWith("data:") && (
                <div style={{ marginTop:12, display:"flex", alignItems:"center", gap:10 }}>
                  <img src={studentBg} alt="bg preview" style={{ width:60, height:40, objectFit:"cover", borderRadius:8, border:`2px solid ${C.gold}` }} />
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:600, color:C.green }}>✓ Custom photo active</div>
                    <div style={{ fontSize:11, color:C.grey }}>Your uploaded photo is set as background</div>
                  </div>
                  <button className="btn btn-d btn-sm" onClick={() => setStudentBg(null)}>Remove</button>
                </div>
              )}
            </div>

            {/* Preview */}
            <div className="card">
              <div style={{ fontWeight:700, fontSize:14, color:C.navy, marginBottom:10 }}>👁 Preview</div>
              <div style={{
                height:120, borderRadius:12, overflow:"hidden", position:"relative",
                background: studentBg && studentBg.startsWith("data:") ? "none"
                  : studentBg ? (BG_GRADIENTS[studentBg] || "linear-gradient(135deg,#0D1B3E,#1A6B8A)")
                  : "linear-gradient(135deg,#0D1B3E,#1A6B8A)"
              }}>
                {studentBg && studentBg.startsWith("data:") && <img src={studentBg} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }} />}
                <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,.45)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <div style={{ color:"white", fontFamily:"'Cormorant Garamond',serif", fontSize:18, textAlign:"center" }}>School Plans will appear here</div>
                </div>
              </div>
              <button className="btn btn-p btn-full" style={{ marginTop:12 }} onClick={() => setTab("plans")}>← Go to School Plans</button>
            </div>
          </>}

          {role === "student" && tab === "feedback" && <>
            <div style={{ marginBottom:20 }}><div className="sec-title">My Feedback</div><div className="sec-sub">Your submitted feedback on school plans</div></div>
            {plans.every(p => !p.feedback.some(f => f.author === currentUser?.name))
              ? <div className="empty"><div className="empty-icon">💬</div><div className="empty-title">No feedback submitted yet</div><p style={{ fontSize:13 }}>Go to School Plans and expand a plan to leave feedback</p></div>
              : plans.filter(p => p.feedback.some(f => f.author === currentUser?.name)).map(plan => (
                <div key={plan.id} className="card" style={{ marginBottom:14 }}>
                  <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:16, color:C.navy, marginBottom:10 }}>{plan.title}</div>
                  {plan.feedback.filter(f => f.author === currentUser?.name).map(fb => (
                    <div key={fb.id} className="fb-item">
                      {fb.rating>0 && <div style={{ fontSize:13, marginBottom:3 }}>{Array(fb.rating).fill("⭐").join("")}</div>}
                      {fb.text && <div style={{ fontSize:13, color:"#4A5568" }}>{fb.text}</div>}
                      <div style={{ fontSize:11, color:C.grey, marginTop:3 }}>{fb.date}</div>
                    </div>
                  ))}
                </div>
              ))}
          </>}

          {/* ══════════════════ ADMIN TABS ══════════════════ */}

          {role === "admin" && tab === "settings" && <>
            <div className="admin-banner"><span style={{ fontSize:26 }}>⚙️</span><div><div style={{ fontWeight:600, fontSize:15 }}>School Settings</div><div style={{ fontSize:12, opacity:.8, marginTop:2 }}>Customise branding shown to all users</div></div></div>

            <div className="two-col" style={{ marginBottom:20 }}>
              {/* Preview */}
              <div className="card" style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:14, padding:28 }}>
                <div style={{ fontWeight:700, fontSize:13, color:C.grey, letterSpacing:.5, textTransform:"uppercase", marginBottom:4 }}>Live Preview</div>
                <SchoolLogo src={schoolBranding.logo} name={schoolBranding.name} size={90} />
                <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:22, color:C.navy, textAlign:"center" }}>{schoolBranding.name}</div>
                <div style={{ fontSize:12, color:C.gold, letterSpacing:1, textAlign:"center" }}>{schoolBranding.tagline}</div>
                <div style={{ fontSize:11, color:C.grey }}>Email domain: <strong>{schoolBranding.emailDomain}</strong></div>
              </div>

              {/* Form */}
              <div className="card">
                <div style={{ fontWeight:700, fontSize:15, color:C.navy, marginBottom:16 }}>Update Branding</div>
                <div className="ig">
                  <div className="lbl">School Logo</div>
                  <input type="file" accept="image/*" className="input" style={{ padding:"7px 10px", fontSize:12 }}
                    onChange={e => {
                      const file = e.target.files[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = ev => setBrandingForm(f => ({ ...f, logo: ev.target.result }));
                      reader.readAsDataURL(file);
                    }} />
                  {brandingForm.logo && <img src={brandingForm.logo} alt="preview" style={{ marginTop:8, width:60, height:60, borderRadius:"50%", objectFit:"cover", border:`2px solid ${C.gold}` }} />}
                </div>
                <div className="ig">
                  <div className="lbl">School Name</div>
                  <input className="input" placeholder={schoolBranding.name} value={brandingForm.name}
                    onChange={e => setBrandingForm(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="ig">
                  <div className="lbl">Tagline</div>
                  <input className="input" placeholder={schoolBranding.tagline} value={brandingForm.tagline}
                    onChange={e => setBrandingForm(f => ({ ...f, tagline: e.target.value }))} />
                </div>
                <div className="ig">
                  <div className="lbl">Email Domain</div>
                  <input className="input" placeholder={schoolBranding.emailDomain} value={brandingForm.emailDomain}
                    onChange={e => setBrandingForm(f => ({ ...f, emailDomain: e.target.value }))} />
                  <div style={{ fontSize:11, color:C.grey, marginTop:4 }}>e.g. @myschool.edu — used as placeholder on the login page</div>
                </div>
                <button className="btn btn-g btn-full" onClick={async () => {
                  const updated = {
                    name:         brandingForm.name        || schoolBranding.name,
                    tagline:      brandingForm.tagline     || schoolBranding.tagline,
                    email_domain: brandingForm.emailDomain || schoolBranding.emailDomain,
                    logo:         brandingForm.logo        !== null ? brandingForm.logo : schoolBranding.logo,
                  };
                  await db.upsert("school_branding", { id:1, ...updated });
                  setSchoolBranding({ name:updated.name, tagline:updated.tagline, emailDomain:updated.email_domain, logo:updated.logo });
                  setBrandingForm({ name:"", tagline:"", emailDomain:"", logo:null });
                  toast$("School branding updated ✓");
                }}>Save Branding</button>
              </div>
            </div>

            {/* Current settings summary */}
            <div className="card">
              <div style={{ fontWeight:700, fontSize:15, color:C.navy, marginBottom:12 }}>Current Settings</div>
              <table className="stu-table">
                <tbody>
                  <tr><td style={{ color:C.grey, width:140 }}>School Name</td><td style={{ fontWeight:600 }}>{schoolBranding.name}</td></tr>
                  <tr><td style={{ color:C.grey }}>Tagline</td><td>{schoolBranding.tagline}</td></tr>
                  <tr><td style={{ color:C.grey }}>Email Domain</td><td><span style={{ fontFamily:"monospace", background:C.lgrey, padding:"2px 8px", borderRadius:6, fontSize:12 }}>{schoolBranding.emailDomain}</span></td></tr>
                  <tr><td style={{ color:C.grey }}>Logo</td><td>{schoolBranding.logo ? <img src={schoolBranding.logo} alt="logo" style={{ width:36, height:36, borderRadius:"50%", objectFit:"cover" }} /> : <span style={{ color:C.grey, fontStyle:"italic" }}>Using initials placeholder</span>}</td></tr>
                </tbody>
              </table>
            </div>
          </>}

          {role === "admin" && tab === "teachers" && <>
            <div className="admin-banner"><span style={{ fontSize:26 }}>👩‍🏫</span><div><div style={{ fontWeight:600, fontSize:15 }}>Teacher Management</div><div style={{ fontSize:12, opacity:.8, marginTop:2 }}>Add and manage teachers on the platform</div></div></div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <div className="sec-title" style={{ fontSize:18 }}>Teachers ({teachers.length})</div>
              <button className="btn btn-g" onClick={() => setModal("addTeacher")}>+ Add Teacher</button>
            </div>
            <div className="card">
              <table className="stu-table">
                <thead><tr><th>Name</th><th>Email</th><th>School</th><th>Password</th><th>Actions</th></tr></thead>
                <tbody>{teachers.map(t => (
                  <tr key={t.id}>
                    <td style={{ fontWeight:600 }}>{t.name}</td>
                    <td style={{ color:C.grey }}>{t.email}</td>
                    <td>{t.school}</td>
                    <td><span style={{ fontFamily:"monospace", background:C.lgrey, padding:"2px 8px", borderRadius:6, fontSize:12 }}>{t.password}</span></td>
                    <td style={{ display:"flex", gap:6 }}>
                      <button className="btn btn-acc btn-sm" onClick={() => openEditTeacher(t)}>✏️ Edit</button>
                      <button className="btn btn-d btn-sm" onClick={() => removeTeacher(t.id)}>Remove</button>
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </>}

          {role === "admin" && tab === "classes" && <>
            <div className="admin-banner"><span style={{ fontSize:26 }}>🏫</span><div><div style={{ fontWeight:600, fontSize:15 }}>Class Management</div><div style={{ fontSize:12, opacity:.8, marginTop:2 }}>Create classes and assign teachers</div></div></div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <div className="sec-title" style={{ fontSize:18 }}>Classes ({classes.length})</div>
              <button className="btn btn-g" onClick={() => setModal("addClass")}>+ Create Class</button>
            </div>
            <div className="plans-grid">
              {classes.map(cls => {
                const teacher = teachers.find(t => t.id === (cls.teacher_id || cls.teacherId));
                const clsStudents = students.filter(s => (s.class_id||s.classId) === cls.id);
                return (
                  <div key={cls.id} className="card">
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                      <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:17, color:C.navy }}>{cls.name}</div>
                      <button className="btn btn-d btn-sm" onClick={() => removeClass(cls.id)}>Remove</button>
                    </div>
                    <div style={{ fontSize:13, color:C.grey, marginBottom:8 }}>👩‍🏫 {teacher?.name || "Unassigned"}</div>
                    <div style={{ fontSize:13, color:C.grey, marginBottom:12 }}>🎓 {clsStudents.length} students</div>
                    {clsStudents.length > 0 && (
                      <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                        {clsStudents.map(s => <span key={s.id} style={{ background:C.lgrey, color:C.navy, padding:"3px 10px", borderRadius:20, fontSize:12 }}>{s.name}</span>)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>}

          {role === "admin" && tab === "students" && <>
            <div className="admin-banner"><span style={{ fontSize:26 }}>🎓</span><div><div style={{ fontWeight:600, fontSize:15 }}>Student Management</div><div style={{ fontSize:12, opacity:.8, marginTop:2 }}>Register students and assign them to classes</div></div></div>
            <div className="card" style={{ marginBottom:16 }}>
              <div style={{ fontWeight:700, fontSize:15, color:C.navy, marginBottom:12 }}>Add New Student</div>
              <div className="two-col">
                <div className="ig"><div className="lbl">Student Name</div><input className="input" placeholder="Full name" value={newStudentName} onChange={e => setNewStudentName(e.target.value)} /></div>
                <div className="ig"><div className="lbl">Assign to Class</div>
                  <select className="input" value={newStudentClassId} onChange={e => setNewStudentClassId(e.target.value)}>
                    <option value="">Select class…</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <button className="btn btn-g" onClick={addStudent}>Add Student</button>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <div className="sec-title" style={{ fontSize:18 }}>All Students ({students.length})</div>
            </div>
            <div className="card">
              <table className="stu-table">
                <thead><tr><th>#</th><th>Name</th><th>Class</th><th>Teacher</th><th>Actions</th></tr></thead>
                <tbody>{students.map((s,i) => {
                  const cls = classes.find(c => c.id === (s.classId||s.class_id));
                  const teacher = teachers.find(t => t.id === (cls?.teacherId||cls?.teacher_id));
                  return (
                    <tr key={s.id}>
                      <td>{i+1}</td>
                      <td style={{ fontWeight:600 }}>{s.name}</td>
                      <td>{cls?.name || <span style={{ color:C.grey }}>Unassigned</span>}</td>
                      <td style={{ color:C.grey }}>{teacher?.name || "—"}</td>
                      <td style={{ display:"flex", gap:6 }}>
                        <button className="btn btn-acc btn-sm" onClick={() => openEditStudent(s)}>✏️ Edit</button>
                        <button className="btn btn-d btn-sm" onClick={() => removeStudent(s.id)}>Remove</button>
                      </td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          </>}

          </div>
        </main>

        {/* Mobile bottom nav */}
        <nav className="bnav">
          {navItems.map(n => (
            <button key={n.id} className={`bn-item ${tab === n.id ? "active" : ""}`} onClick={() => {
              setTab(n.id);
              if(n.id==="playg" && role==="student" && currentUser?.name){
                const tn=new Date();
                setActivityLog(log=>[{id:Date.now(),studentName:currentUser.name,action:"🎮 Opened PlayG",planTitle:"",date:tn.toLocaleDateString(),time:tn.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})},...log].slice(0,200));
              }
            }}>
              <span style={{ fontSize:20 }}>{n.icon}</span>
              <span>{n.label.split(" ")[0]}</span>
              <div className="bn-dot" />
            </button>
          ))}
        </nav>
      </div>
    </div>

    {/* ══════════════ MODALS ══════════════ */}
    {modal && (
      <div className="mo" onClick={() => setModal(null)}>
        <div className="m" onClick={e => e.stopPropagation()}>
          <div className="mh" />

          {modal === "add" && <>
            <div className="sec-title" style={{ marginBottom:16 }}>Add Future Plan</div>
            <div className="ig"><div className="lbl">Title *</div><input className="input" placeholder="e.g. New Computer Lab" value={np.title} onChange={e => setNp(p=>({...p,title:e.target.value}))} /></div>
            <div className="ig"><div className="lbl">Description</div><textarea className="input" placeholder="Describe this improvement..." value={np.desc} onChange={e => setNp(p=>({...p,desc:e.target.value}))} /></div>
            <div className="two-col">
              <div className="ig"><div className="lbl">Priority</div><select className="input" value={np.priority} onChange={e => setNp(p=>({...p,priority:e.target.value}))}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></div>
              <div className="ig"><div className="lbl">Category</div><input className="input" placeholder="e.g. Technology" value={np.category} onChange={e => setNp(p=>({...p,category:e.target.value}))} /></div>
            </div>
            <div className="two-col">
              <div className="ig"><div className="lbl">📅 Due Date</div><input className="input" type="date" value={np.dueDate} onChange={e => setNp(p=>({...p,dueDate:e.target.value}))} /></div>
              <div className="ig"><div className="lbl">🔔 Reminder</div><input className="input" type="date" value={np.reminder} onChange={e => setNp(p=>({...p,reminder:e.target.value}))} /></div>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-o btn-full" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-g btn-full" onClick={addPlan}>Add Plan</button>
            </div>
          </>}

          {modal === "list" && <>
            <div className="sec-title" style={{ marginBottom:16 }}>Create New List</div>
            <div className="ig"><div className="lbl">List Name</div><input className="input" placeholder="e.g. Technology Plans" value={newListName} onChange={e => setNewListName(e.target.value)} /></div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-o btn-full" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-g btn-full" onClick={addList}>Create</button>
            </div>
          </>}

          {modal === "detail" && selPlan && <>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
              <div className="sec-title" style={{ fontSize:18, flex:1, paddingRight:12 }}>{selPlan.title}</div>
              <span className={`badge b${selPlan.priority[0]}`}>{selPlan.priority}</span>
            </div>
            <div style={{ fontSize:13, color:"#4A5568", lineHeight:1.6, marginBottom:12 }}>{selPlan.desc || selPlan.description}</div>
            <div className="divider" />
            <div className="two-col" style={{ marginBottom:12 }}>
              {selPlan.dueDate && <div><div className="lbl">Due Date</div><div style={{ fontSize:13 }}>📅 {selPlan.dueDate}</div></div>}
              {selPlan.reminder && <div><div className="lbl">Reminder</div><div style={{ fontSize:13 }}>🔔 {selPlan.reminder}</div></div>}
              {selPlan.category && <div><div className="lbl">Category</div><span className="tag">{selPlan.category}</span></div>}
              <div><div className="lbl">Support votes</div><div style={{ fontSize:13 }}>👍 {voteCount(selPlan)}</div></div>
              <div><div className="lbl">Feedback</div><div style={{ fontSize:13 }}>💬 {selPlan.feedback.length}</div></div>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-o btn-full" onClick={() => setModal(null)}>Close</button>
              <button className="btn btn-d btn-full" onClick={() => delPlan(selPlan.id)}>Delete Plan</button>
            </div>
          </>}

          {modal === "addTeacher" && <>
            <div className="sec-title" style={{ marginBottom:16 }}>Add New Teacher</div>
            <div className="ig"><div className="lbl">Full Name</div><input className="input" placeholder="e.g. Ms. Sara Ahmed" value={newTeacher.name} onChange={e => setNewTeacher(t=>({...t,name:e.target.value}))} /></div>
            <div className="ig"><div className="lbl">Email Address</div><input className="input" placeholder="teacher@repton.ae" value={newTeacher.email} onChange={e => setNewTeacher(t=>({...t,email:e.target.value}))} /></div>
            <div className="ig"><div className="lbl">Password</div><input className="input" placeholder="Strong password" value={newTeacher.password} onChange={e => setNewTeacher(t=>({...t,password:e.target.value}))} /></div>
            <div className="ig"><div className="lbl">School</div><input className="input" value={newTeacher.school} onChange={e => setNewTeacher(t=>({...t,school:e.target.value}))} /></div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-o btn-full" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-g btn-full" onClick={addTeacher}>Add Teacher</button>
            </div>
          </>}

          {modal === "addClass" && <>
            <div className="sec-title" style={{ marginBottom:16 }}>Create New Class</div>
            <div className="ig"><div className="lbl">Class Name</div><input className="input" placeholder="e.g. Year 9 – Alpha" value={newClass.name} onChange={e => setNewClass(c=>({...c,name:e.target.value}))} /></div>
            <div className="ig"><div className="lbl">Assign Teacher</div>
              <select className="input" value={newClass.teacherId} onChange={e => setNewClass(c=>({...c,teacherId:e.target.value}))}>
                <option value="">Select teacher…</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-o btn-full" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-g btn-full" onClick={addClass}>Create Class</button>
            </div>
          </>}

          {modal === "editTeacher" && editTeacher && <>
            <div className="sec-title" style={{ marginBottom:4 }}>✏️ Edit Teacher</div>
            <div style={{ fontSize:12, color:C.grey, marginBottom:16 }}>Editing: {editTeacher.name}</div>
            <div className="ig"><div className="lbl">Full Name</div><input className="input" value={editTeacherForm.name} onChange={e => setEditTeacherForm(f=>({...f,name:e.target.value}))} /></div>
            <div className="ig"><div className="lbl">Email Address</div><input className="input" value={editTeacherForm.email} onChange={e => setEditTeacherForm(f=>({...f,email:e.target.value}))} /></div>
            <div className="ig"><div className="lbl">Password</div><input className="input" value={editTeacherForm.password} onChange={e => setEditTeacherForm(f=>({...f,password:e.target.value}))} /></div>
            <div className="ig"><div className="lbl">School</div><input className="input" value={editTeacherForm.school} onChange={e => setEditTeacherForm(f=>({...f,school:e.target.value}))} /></div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-o btn-full" onClick={() => { setModal(null); setEditTeacher(null); }}>Cancel</button>
              <button className="btn btn-g btn-full" onClick={saveEditTeacher}>Save Changes</button>
            </div>
          </>}

          {modal === "editStudent" && editStudent && <>
            <div className="sec-title" style={{ marginBottom:4 }}>✏️ Edit Student</div>
            <div style={{ fontSize:12, color:C.grey, marginBottom:16 }}>Editing: {editStudent.name}</div>
            <div className="ig"><div className="lbl">Full Name</div><input className="input" value={editStudentForm.name} onChange={e => setEditStudentForm(f=>({...f,name:e.target.value}))} /></div>
            <div className="ig"><div className="lbl">Assign to Class</div>
              <select className="input" value={editStudentForm.classId} onChange={e => setEditStudentForm(f=>({...f,classId:e.target.value}))}>
                <option value="">Unassigned</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <button className="btn btn-o btn-full" onClick={() => { setModal(null); setEditStudent(null); }}>Cancel</button>
              <button className="btn btn-g btn-full" onClick={saveEditStudent}>Save Changes</button>
            </div>
          </>}
        </div>
      </div>
    )}

    {toast && <div className="toast">{toast}</div>}
  </>;
}