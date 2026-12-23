"use strict";
{
const $ = id => document.getElementById(id);
const MOBIL = () => innerWidth <= 1200, IOS = /iPhone|iPad|iPod/.test(navigator.userAgent),
  ALS_APP = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const DEMO = new URLSearchParams(location.search).has("demo"), ABLAGE = DEMO ? "demo_" : "sb_";   // ?demo = leere Vorführung ohne Datenbank
const lager = {
  lies(k, sonst){ try { return JSON.parse(localStorage.getItem(ABLAGE + k)) ?? sonst; } catch(e){ return sonst; } },
  merke(k, v){ try { localStorage.setItem(ABLAGE + k, JSON.stringify(v)); } catch(e){} }
};
const el = (art, klasse, text) => { const e = document.createElement(art); if (klasse) e.className = klasse; if (text != null) e.textContent = text; return e; };
const knopf = (text, tun) => { const b = el("button", "hbtn", text); b.type = "button"; b.onclick = tun; return b; };

/* ---------- Hintergrund ---------- */
const bg = $("bg"), bctx = bg.getContext("2d");
let BW=0, BH=0, DPR=1;
const sprites = {};
function sprite(farbe){
  if (sprites[farbe]) return sprites[farbe];
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), gr = g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0, farbe.replace("A","1")); gr.addColorStop(.35, farbe.replace("A",".55")); gr.addColorStop(1, farbe.replace("A","0"));
  g.fillStyle = gr; g.fillRect(0,0,64,64);
  return sprites[farbe] = c;
}
const FARBEN = ["rgba(63,215,255,A)","rgba(255,154,60,A)","rgba(255,255,255,A)","rgba(47,123,255,A)"];
let bokeh = [], funken = [], netz = [];
function bgAufbau(){
  DPR = Math.min(devicePixelRatio || 1, MOBIL() ? 2 : 1.5);
  BW = innerWidth; BH = innerHeight;
  // iPhone als Home-Bildschirm-App: innerHeight ist um die Statusleiste zu klein -> unten blieb ein Streifen
  const rest = screen.height - innerHeight;
  if (IOS && ALS_APP && innerWidth < innerHeight && rest > 0 && rest < 80) BH = screen.height;
  document.documentElement.style.setProperty("--hoehe", BH + "px");
  const bd = MOBIL() ? 1 : DPR;      // weiche Lichtpunkte brauchen am Handy keine volle Auflösung
  bg.width = BW*bd; bg.height = BH*bd; bctx.setTransform(bd,0,0,bd,0,0);
  const f = MOBIL() ? .45 : 1;
  bokeh = Array.from({length: Math.round(34*f)}, () => ({
    x: Math.random()*BW, y: Math.random()*BH, r: 8 + Math.random()*34,
    vx: (Math.random()-.5)*.08, vy: -.03 - Math.random()*.08,
    a: .05 + Math.random()*.22, f: FARBEN[Math.random() < .55 ? 0 : Math.random() < .6 ? 1 : (Math.random()<.5?2:3)],
    p: Math.random()*6.28
  }));
  funken = Array.from({length: Math.round(60*f)}, () => ({
    x: Math.random()*BW, y: Math.random()*BH, r: .6 + Math.random()*1.4,
    vy: -.1 - Math.random()*.35, a: .3 + Math.random()*.7, f: Math.random() < .75 ? "#7fe6ff" : "#ffb070"
  }));
  netz = Array.from({length: Math.round(26*f)}, () => ({
    x: Math.random()*BW, y: Math.random()*BH, vx: (Math.random()-.5)*.18, vy: (Math.random()-.5)*.18
  }));
}
function bgZeichnen(t, f60){         // f60 = vergangene Zeit in 1/60-Sekunden
  bctx.clearRect(0,0,BW,BH);
  bctx.globalCompositeOperation = "lighter";
  for (const b of bokeh){
    b.x += b.vx*f60; b.y += b.vy*f60;
    if (b.y < -60) { b.y = BH + 60; b.x = Math.random()*BW; }
    if (b.x < -60) b.x = BW + 60; if (b.x > BW + 60) b.x = -60;
    bctx.globalAlpha = b.a * (.75 + .25*Math.sin(t/1400 + b.p));
    bctx.drawImage(sprite(b.f), b.x - b.r, b.y - b.r, b.r*2, b.r*2);
  }
  // Netzwerk
  bctx.globalAlpha = 1; bctx.lineWidth = .7;
  for (const n of netz){
    n.x += n.vx*f60; n.y += n.vy*f60;
    if (n.x < 0) n.vx = Math.abs(n.vx); else if (n.x > BW) n.vx = -Math.abs(n.vx);
    if (n.y < 0) n.vy = Math.abs(n.vy); else if (n.y > BH) n.vy = -Math.abs(n.vy);
  }
  for (let i=0;i<netz.length;i++) for (let j=i+1;j<netz.length;j++){
    const a = netz[i], b = netz[j], dx = a.x-b.x, dy = a.y-b.y, d = Math.sqrt(dx*dx+dy*dy);
    if (d < 170){
      bctx.strokeStyle = `rgba(63,215,255,${(1-d/170)*.22})`;
      bctx.beginPath(); bctx.moveTo(a.x,a.y); bctx.lineTo(b.x,b.y); bctx.stroke();
    }
  }
  for (const n of netz){ bctx.globalAlpha = .8; bctx.drawImage(sprite(FARBEN[0]), n.x-5, n.y-5, 10, 10); }
  // Funken
  for (const f of funken){
    f.y += f.vy*f60; if (f.y < -5){ f.y = BH + 5; f.x = Math.random()*BW; }
    bctx.globalAlpha = f.a * (.5 + .5*Math.sin(t/500 + f.x));
    bctx.fillStyle = f.f; bctx.beginPath(); bctx.arc(f.x, f.y, f.r, 0, 6.283); bctx.fill();
  }
  bctx.globalAlpha = 1; bctx.globalCompositeOperation = "source-over";
}


/* ---------- Menü ---------- */
const ICON = {
  wetter:'<circle cx="8" cy="8" r="3"/><path d="M8 2v1.5M3.8 3.8l1 1M2 8h1.5M12.2 3.8l-1 1"/><path d="M7 19h10a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 7 19z"/>',
  kalender:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17.300h.01M12 17.300h.01"/>',
  claude:'<path d="M12 2.5l2.2 6.3 6.3 2.2-6.3 2.2L12 19.5l-2.2-6.3L3.5 11l6.3-2.2z"/>',
  sprache:'<path d="M3 6h10M8 3.5V6M11 6c-1 4-4 7-7.5 8.500M5.500 9c1.500 2.500 4 4.500 6.500 5.500M12 20.500l4.500-10 4.500 10M13.500 17.500h6"/>',
  einkauf:'<path d="M3 4h2.500l2.200 11h10l2-8H6.200"/><circle cx="9" cy="19" r="1.500"/><circle cx="16.500" cy="19" r="1.500"/>',
  aufgaben:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.500 6l1.500 1.500L7.500 5M3.500 12l1.500 1.500L7.500 11M3.500 18l1.500 1.500L7.500 17"/>',
  notizen:'<path d="M5 3.500h10l4 4V20.500H5zM15 3.500v4h4M8 12h8M8 16h5"/>',
  essen:'<path d="M7 3v7a2.500 2.500 0 0 1-5 0V3M4.500 3v18M20 21V3c-3 1-4.500 4-4.500 8.500H20"/>',
  verlauf:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>'
};
const MENUE = [
  {id:"wetter", titel:"WETTER", icon:"wetter", orange:true},
  {id:"einkauf", titel:"EINKAUF", icon:"einkauf"},
  {id:"essen", titel:"ESSEN", icon:"essen", orange:true},
  {id:"aufgaben", titel:"AUFGABEN", icon:"aufgaben"},
  {id:"notizen", titel:"NOTIZEN", icon:"notizen"},
  {id:"verlauf", titel:"VERLAUF", icon:"verlauf"},
  {id:"sprache", titel:"ÜBERSETZEN", icon:"sprache"},
  {id:"claude", titel:"FRAGEN", icon:"claude", orange:true},
  {id:"kalender", titel:"KALENDER", icon:"kalender"}
];
const LISTEN = {einkauf:"EINKAUF", aufgaben:"AUFGABEN", notizen:"NOTIZEN"};

function kernBauen(){
  let ticks = "";
  for (let i=0;i<72;i++){
    const w = i*5*Math.PI/180, lang = i%6===0 ? 7 : 3.5;
    const r1 = 92, r2 = r1 - lang;
    ticks += `<line x1="${100+r1*Math.cos(w)}" y1="${100+r1*Math.sin(w)}" x2="${100+r2*Math.cos(w)}" y2="${100+r2*Math.sin(w)}"/>`;
  }
  let wellen = "";
  for (let i=0;i<9;i++){
    const h = [6,12,18,10,22,10,18,12,6][i];
    wellen += `<rect class="welle" x="${80+i*5}" y="${128-h/2}" width="2.4" height="${h}" rx="1.2" style="transform-origin:${81+i*5}px 128px;animation-delay:${i*-.09}s"/>`;
  }
  // Leuchten = breiter, blasser Strich unter dem scharfen (statt Filter, der jedes Bild neu rechnet)
  const V = 'viewBox="0 0 200 200" fill="none" stroke="var(--c)"';
  const bogen = '<circle cx="100" cy="100" r="80" stroke-dasharray="60 25 8 25 90 40"';
  const pfade = '<path d="M100 29 a71 71 0 0 1 61 35"/><path d="M100 171 a71 71 0 0 1 -61 -35"/>';
  $("kern").innerHTML = `
  <div class="schein"></div>
  <div class="schicht dreh l"><svg ${V} stroke-width="1" opacity=".75">${ticks}</svg></div>
  <div class="schicht dreh r"><svg ${V} stroke-linecap="round">
    ${bogen} stroke-width="9" opacity=".18"/>${bogen} stroke-width="3" opacity=".9"/></svg></div>
  <div class="schicht dreh s"><svg ${V} stroke-linecap="round">
    <circle cx="100" cy="100" r="71" stroke-width="1" stroke-dasharray="2 5" stroke-linecap="butt" opacity=".7"/>
    <g stroke-width="9" opacity=".18">${pfade}</g><g stroke-width="3">${pfade}</g></svg></div>
  <div class="schicht pulsring" style="opacity:0"><svg ${V}><circle cx="100" cy="100" r="62" stroke-width="2"/></svg></div>
  <svg viewBox="0 0 200 200">
    <defs>
      <radialGradient id="orbg" cx="50%" cy="40%" r="60%">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".95"/>
        <stop offset=".25" stop-color="var(--c)" stop-opacity=".85"/>
        <stop offset=".7" stop-color="#0a3a66" stop-opacity=".55"/>
        <stop offset="1" stop-color="#020a14" stop-opacity=".2"/>
      </radialGradient>
    </defs>
    <circle cx="100" cy="100" r="60" fill="rgba(3,14,26,.55)" stroke="var(--c)" stroke-width="1.5"/>
    <circle class="orb" cx="100" cy="100" r="50" fill="url(#orbg)" opacity=".9"/>
    <circle cx="100" cy="100" r="50" fill="none" stroke="#fff" stroke-opacity=".25"/>
    <text class="klein" id="kernname" x="100" y="78" text-anchor="middle">SCHWIMMBUTZ</text>
    <text class="label" id="kernlabel" x="100" y="106" text-anchor="middle">SPRECHEN</text>
    <g fill="var(--c)">${wellen}</g>
  </svg>`;
}
kernBauen();


const RUHE = "TIPPE AUF DEN KERN UND SPRICH";
function setZustand(z, text){
  $("kern").className = z === "bereit" ? "" : z;
  $("kernlabel").textContent = {bereit:"SPRECHEN", hoert:"ICH HÖRE", denkt:"LADE …", spricht:"STOPP"}[z];
  $("statustext").textContent = text || (z === "bereit" ? RUHE : z === "hoert" ? "ICH HÖRE ZU" : z === "denkt" ? "EINEN MOMENT" : "TIPPEN ZUM STOPPEN");
  zustand = z;
}
let zustand = "bereit";

/* ---------- Ring ---------- */
const buehne = $("buehne"), orbit = $("orbit"), linien = $("linien"), lctx = linien.getContext("2d");
let knoten = [], winkel = 0, ziel = null, zielFertig = null, tempo = 0, pause = false, hover = false;
let MX=0, MY=0, R=300, VERH=.38, KERN=190;
let LX=0, LY=0, LW=0, LH=0, gezeichnet=null;

function ringBauen(){
  orbit.innerHTML = "";
  knoten.forEach(k => k.el.remove()); vorne = null;
  knoten = MENUE.map((m, i) => {
    const el = document.createElement("div");
    el.className = "knoten" + (m.orange ? " orange" : "");
    el.innerHTML = `<div class="kreis"><svg viewBox="0 0 24 24">${ICON[m.icon]}</svg></div><div class="beschr">${m.titel}</div>`;
    el.dataset.i = i;
    el.tabIndex = 0; el.setAttribute("role","button"); el.setAttribute("aria-label", m.titel);
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); pause = true; nachVorne(i, null); oeffneMenue(m.id); } });
    buehne.appendChild(el);
    return {el, m};
  });
  layout();
}

function layout(){
  const w = innerWidth, h = innerHeight;
  const mobil = MOBIL();
  MX = w/2;
  MY = mobil ? h*0.44 : h*0.47;
  const quer = mobil && w > h*1.1;   // schmales, aber breites Fenster (z. B. Tablet quer)
  R = quer ? Math.min(w*0.34, h*0.48, 320) : mobil ? Math.min(w*0.40, 175) : Math.max(220, Math.min(w*0.24, h*0.42, 380));
  VERH = quer ? 0.42 : mobil ? 0.62 : 0.36;
  KERN = quer ? Math.min(190, R*0.6) : mobil ? Math.min(150, w*0.36) : Math.max(150, Math.min(220, R*0.62));
  // Linien-Leinwand nur so groß wie der Ring, nicht wie der ganze Bildschirm
  LX = MX - R - 4; LY = MY - R*VERH - 4; LW = 2*R + 8; LH = 2*R*VERH + 8;
  linien.style.left = LX+"px"; linien.style.top = LY+"px"; linien.style.width = LW+"px"; linien.style.height = LH+"px";
  linien.width = LW*DPR; linien.height = LH*DPR; lctx.setTransform(DPR,0,0,DPR,-LX*DPR,-LY*DPR);
  gezeichnet = null;
  const k = $("kern"); k.style.left = MX+"px"; k.style.top = MY+"px"; k.style.width = KERN+"px"; k.style.height = KERN+"px";
  const sz = $("statuszeile");
  if (mobil){ sz.style.top = (MY + R*VERH + 70) + "px"; sz.style.bottom = "auto"; } else { sz.style.top = "auto"; sz.style.bottom = "92px"; }

  // Umlaufbahn als geneigte 3D-Ebene mit leuchtenden Ringen
  const kipp = Math.acos(VERH) * 180 / Math.PI;
  const D = R*2 + 150, D2 = D/2;
  orbit.style.left = MX+"px"; orbit.style.top = MY+"px";
  orbit.innerHTML = `
    <div class="boden" style="left:${-R*1.25}px;top:${-R*1.25*VERH}px;width:${R*2.5}px;height:${R*2.5*VERH}px"></div>
    <div class="ebene" style="left:${-D2}px;top:${-D2}px;width:${D}px;height:${D}px;transform:rotateX(${kipp}deg)"></div>`;
  const ebene = orbit.querySelector(".ebene");
  // Jede Schicht wird genau einmal gemalt (samt Leuchten) und danach nur noch als Bild gedreht
  const schicht = (klasse, malen) => {
    const d = document.createElement("div"); d.className = "schicht " + klasse;
    const c = document.createElement("canvas"); c.width = c.height = Math.round(D*DPR);
    const g = c.getContext("2d"); g.setTransform(DPR,0,0,DPR,0,0); g.translate(D2,D2);
    g.strokeStyle = g.shadowColor = "#3fd7ff"; g.shadowBlur = 8*DPR; g.lineWidth = 1;
    malen(g); d.appendChild(c); ebene.appendChild(d);
  };
  const kreis = (g, r, breite, alpha, strich) => {
    g.globalAlpha = alpha; g.lineWidth = breite; g.setLineDash(strich || []);
    g.beginPath(); g.arc(0,0,r,0,2*Math.PI); g.stroke();
  };
  schicht("", g => {
    kreis(g, R, 2, .75); kreis(g, R*.55, 1, .3);
    g.strokeStyle = g.shadowColor = "#ff9a3c"; kreis(g, R+58, 1, .55, [1,7]);
  });
  schicht("dreh r", g => kreis(g, R+22, 1, .55, [4,10]));
  schicht("dreh l", g => {
    g.globalAlpha = .5; g.beginPath();
    for (let i=0;i<120;i++){
      const a = i*3*Math.PI/180, r1 = R+38, r2 = r1 + (i%10===0 ? 12 : 5);
      g.moveTo(r1*Math.cos(a), r1*Math.sin(a)); g.lineTo(r2*Math.cos(a), r2*Math.sin(a));
    }
    g.stroke();
  });
  schicht("dreh s", g => { g.lineCap = "round"; kreis(g, R-26, 3, .65, [R*.9, R*2.2]); });
}

function wrap(a){ a = (a + Math.PI) % (2*Math.PI); if (a < 0) a += 2*Math.PI; return a - Math.PI; }
const SCHRITT = () => 2*Math.PI / knoten.length;

let vorne = null;
function ringZeichnen(dt){
  if (ziel !== null){
    const diff = ziel - winkel;
    winkel += diff * Math.min(1, dt*7);
    if (Math.abs(diff) < .002){ winkel = ziel; ziel = null; if (zielFertig){ const f = zielFertig; zielFertig = null; f(); } }
  } else if (!ziehen){
    if (Math.abs(tempo) > .02){ winkel += tempo*dt; tempo *= Math.pow(.15, dt); }
    else if (!pause && !hover) winkel += 0.16*dt;
  }
  if (winkel === gezeichnet) return;          // nichts bewegt -> nichts neu zeichnen
  gezeichnet = winkel;
  const hell = MOBIL() ? .5 : .28;            // hintere Punkte am Handy besser lesbar
  lctx.clearRect(LX,LY,LW,LH);
  let vorderster = null, maxT = -2;
  knoten.forEach((k, i) => {
    const th = winkel + i*SCHRITT();
    const x = R*Math.sin(th), y = R*VERH*Math.cos(th), tiefe = Math.cos(th);   // tiefe 1 = vorne
    const n = (tiefe + 1)/2;
    const s = 0.55 + 0.5*n;
    k.el.style.transform = `translate(${MX + x}px, ${MY + y}px) translate(-50%,-50%) scale(${s.toFixed(3)}) rotateY(${(-Math.sin(th)*28).toFixed(1)}deg)`;
    k.el.style.opacity = (hell + (1-hell)*n).toFixed(2);
    const z = Math.round(50 + tiefe*8)*5 - 200;   // wenige Stufen, nur bei Änderung setzen
    if (z !== k.z) k.el.style.zIndex = k.z = z;
    if (tiefe > maxT){ maxT = tiefe; vorderster = k; }
    // Leuchtlinie vom Kern zum Knoten (nur vordere Hälfte)
    if (tiefe > -0.2){
      const gr = lctx.createLinearGradient(MX, MY, MX+x, MY+y);
      gr.addColorStop(0, "rgba(63,215,255,0)");
      gr.addColorStop(1, k.m.orange ? `rgba(255,154,60,${.45*n})` : `rgba(63,215,255,${.45*n})`);
      lctx.strokeStyle = gr; lctx.lineWidth = 1;
      lctx.beginPath(); lctx.moveTo(MX, MY); lctx.lineTo(MX+x, MY+y); lctx.stroke();
    }
  });
  if (vorderster !== vorne){
    if (vorne) vorne.el.classList.remove("vorne");
    vorderster.el.classList.add("vorne"); vorne = vorderster;
  }
}

function nachVorne(i, danach){
  ziel = winkel - wrap(winkel + i*SCHRITT());
  zielFertig = danach;
  tempo = 0;
}

// Drehen per Maus / Finger
let ziehen = false, startX = 0, letzteX = 0, letzteT = 0, bewegt = false, startEl = null;
buehne.addEventListener("pointerdown", e => {
  if (e.target.closest("#kern")) return;
  ziehen = true; bewegt = false; startX = letzteX = e.clientX; letzteT = performance.now();
  startEl = e.target.closest(".knoten"); if (startEl) startEl.classList.add("gedrueckt"); ziel = null; zielFertig = null; tempo = 0;
  buehne.classList.add("zieht");
});
addEventListener("pointermove", e => {
  if (!ziehen) return;
  const dx = e.clientX - letzteX, jetzt = performance.now();
  if (!bewegt && Math.abs(e.clientX - startX) > 6){ bewegt = true; loslassen(); }
  const d = dx * (1.6 / R);
  winkel += d;
  tempo = Math.max(-7, Math.min(7, d / Math.max(.008, (jetzt - letzteT)/1000)));
  letzteX = e.clientX; letzteT = jetzt;
});
function loslassen(){ if (startEl) startEl.classList.remove("gedrueckt"); }
addEventListener("pointercancel", () => { ziehen = false; loslassen(); buehne.classList.remove("zieht"); });
let klickSperre = 0;                          // derselbe Fingertipp soll nicht gleich im neuen Menü landen
$("untermenue").addEventListener("click", e => {
  if (performance.now() < klickSperre){ e.stopPropagation(); e.preventDefault(); }
}, true);
addEventListener("pointerup", () => {
  if (!ziehen) return;
  ziehen = false; loslassen();
  if (bewegt && performance.now() - letzteT > 80) tempo = 0;   // Finger stand still -> nicht weiterschleudern
  buehne.classList.remove("zieht");
  if (!bewegt){
    tempo = 0;
    if (startEl){
      const i = +startEl.dataset.i;
      pause = true;
      if (MOBIL()){                           // Handy: Menü sofort öffnen, der Ring dreht nebenbei nach
        nachVorne(i, null); klickSperre = performance.now() + 300; oeffneMenue(MENUE[i].id);
      } else nachVorne(i, () => oeffneMenue(MENUE[i].id));
    } else if (!$("untermenue").classList.contains("offen")) {
      pause = false;
    }
  }
});
buehne.addEventListener("wheel", e => { tempo += (e.deltaY > 0 ? 1 : -1) * 1.2; }, {passive:true});


/* ---------- Fenster ---------- */
let offen = null;
function fenster(id, titel){
  offen = id; pause = true; $("fenster").classList.toggle("hoch", id === "kalender"); $("titel").textContent = titel; $("inhalt").textContent = "";
  $("fenster").classList.add("offen"); $("untermenue").classList.add("offen"); $("inhalt").scrollTop = 0;
  return $("inhalt");
}
function schliessen(){ offen = null; pause = false; $("fenster").classList.remove("offen"); $("untermenue").classList.remove("offen"); }
$("zu").onclick = schliessen;
$("fenster").addEventListener("click", e => { if (performance.now() < klickSperre){ e.stopPropagation(); e.preventDefault(); } }, true);
addEventListener("keydown", e => { if (e.key === "Escape") schliessen(); });

function tippen(vorgabe, hinweis){ $("feld").value = vorgabe || ""; $("feld").placeholder = hinweis || "Frag mich etwas …"; $("feld").focus(); }

function oeffneMenue(id){
  if (LISTEN[id]) return zeigeListe(id);
  if (id === "verlauf") return zeigeVerlauf();
  if (id === "kalender") return zeigeKalender();
  if (id === "essen") return zeigeEssen();
  const f = fenster(id, MENUE.find(m => m.id === id).titel), g = el("div", "gitter");
  if (id === "wetter"){
    const z = el("form", "neu"), i = el("input"), b = el("button", "hbtn", "Zeigen"), box = el("div");
    i.value = lager.lies("ort", "Köln"); i.id = "ort"; i.setAttribute("aria-label", "Ort"); i.enterKeyHint = "search";
    z.append(i, b); f.append(z, box);
    z.onsubmit = e => { e.preventDefault(); i.blur(); const o = i.value.trim(); if (o) wetterZeigen(box, o, 0, true); };
    wetterZeigen(box, i.value, 0); return;
  } else if (id === "sprache"){
    f.append(el("p", "leise", "Sprache wählen, dann den Text unten eintippen."));
    ["Englisch","Türkisch","Spanisch","Französisch","Italienisch","Polnisch","Russisch","Deutsch"].forEach(s => g.append(knopf(s, () => { schliessen(); tippen(`Übersetze ins ${s}e: `); })));
  } else {
    g.append(knopf("Eigene Frage", () => { schliessen(); tippen(); }));
    [["Witz erzählen","Erzähl mir einen Witz"],["Etwas lernen","Erzähl mir einen Fakt"],["Was koche ich?","Was koche ich heute?"]].forEach(([a, b]) => g.append(knopf(a, () => fragen(b))));
  }
  f.append(g);
}

/* ---------- Verlauf ---------- */
let verlauf = lager.lies("verlauf", []);
function zeigeVerlauf(){
  const f = fenster("verlauf", "VERLAUF");
  if (!verlauf.length){ f.append(el("p", "leise", "Noch nichts gefragt.")); return; }
  verlauf.slice().reverse().forEach(v => f.append(el("div", "zeit", new Date(v.t).toLocaleString("de-DE", {day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})), el("p", "frage", v.f), el("p", "antwort", v.a)));
  f.append(knopf("Verlauf löschen", () => { verlauf = []; lager.merke("verlauf", verlauf); zeigeVerlauf(); }));
}

/* ---------- Listen (gemeinsam: jeder mit dem Link sieht und bearbeitet dieselben Einträge) ---------- */
const DATENBANK = DEMO ? "" : "https://schwimmbutz-default-rtdb.europe-west1.firebasedatabase.app";                          // Adresse der Firebase-Datenbank, ohne Schrägstrich am Ende
const TEXTLAENGE = 300;
let stand = lager.lies("stand", {});           // letzter bekannter Stand vom Server: {id: eintrag}
let offeneAenderungen = lager.lies("warte", {}); // noch nicht übertragen: {id: eintrag oder null = gelöscht}
let eigeneAlte = lager.lies("eintraege", []);  // Einträge aus der Zeit vor der gemeinsamen Liste
let verbunden = false, sendet = false, strom = null;
const alleEintraege = () => Object.entries({...stand, ...offeneAenderungen}).filter(([, e]) => e && e.text)
  .map(([id, e]) => ({id, ...e})).sort((a, b) => (a.zeit || 0) - (b.zeit || 0) || (a.id < b.id ? -1 : 1));
const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8).padEnd(6, "0");
function aendern(id, eintrag){
  offeneAenderungen[id] = eintrag; lager.merke("warte", offeneAenderungen); auffrischen(); senden();
}
function eintragen(liste, text){ aendern(neueId(), {liste, text: text.slice(0, TEXTLAENGE), ok: false, zeit: Date.now()}); }
/* ---------- Zugangscode ----------
   Der Code selbst wird nirgends gespeichert. Aus ihm wird ein langer Schlüssel berechnet, und die Datenbank
   gibt die Einträge nur unter genau diesem Schlüssel heraus (geprüft von den Firebase-Regeln, nicht nur von dieser Seite). */
let schluessel = lager.lies("schluessel", null), gesperrt = !schluessel && lager.lies("gesperrt", false);
const CODELAENGE = 6, CODETAGE = 30;           // so viele Tage merkt sich ein Gerät den Zugang
if (schluessel && !lager.lies("code_am", 0)) lager.merke("code_am", Date.now());
const abgelaufen = () => !!schluessel && Date.now() - lager.lies("code_am", 0) > CODETAGE*864e5;
const basis = (k = schluessel) => DATENBANK + (k ? `/raum/${k}` : "") + "/eintraege";
async function schluesselAus(code){
  const roh = await crypto.subtle.importKey("raw", new TextEncoder().encode(code.trim().normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
  const b = await crypto.subtle.deriveBits({name:"PBKDF2", hash:"SHA-256", salt: new TextEncoder().encode("schwimmbutz-zugang-1"), iterations: 300000}, roh, 256);
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2,"0")).join("");
}
async function abruf(url, optionen){
  const ab = new AbortController(), t = setTimeout(() => ab.abort(), 10000);
  try { return await fetch(url, {...optionen, signal: ab.signal, cache: "no-store"}); } finally { clearTimeout(t); }
}
async function zugang(k = schluessel){
  try { const r = await abruf(basis(k) + ".json?shallow=true"); return r.ok ? "ok" : r.status === 401 || r.status === 403 ? "zu" : "offline"; } catch(e){ return "offline"; }
}
function sperren(){
  if (gesperrt && $("schloss")) return;
  gesperrt = true; schluessel = null; stand = {}; strom?.close(); strom = null; verbunden = false;
  lager.merke("gesperrt", true); lager.merke("schluessel", null); lager.merke("stand", stand);
  schliessen(); schlossZeigen(false);
}
async function pruefen(){                      // Code inzwischen eingerichtet, geändert oder aufgehoben?
  if (!DATENBANK) return;
  const k = schluessel, z = await zugang(k); if (k !== schluessel) return;
  if (z === "zu"){ if (!gesperrt && !$("schloss")) sperren(); }
  else if (z === "ok" && gesperrt) oeffnen(null);
  else if (z === "ok" && abgelaufen()) sperren();   // nur mit Internet, damit offline niemand ausgesperrt wird
}
function oeffnen(k){
  schluessel = k; gesperrt = false; stand = {};
  lager.merke("schluessel", k); lager.merke("code_am", Date.now()); lager.merke("gesperrt", false); lager.merke("stand", stand);
  $("schloss")?.remove(); [...document.body.children].forEach(e => { e.inert = false; });
  verbinden(); return senden();
}
function schlossZeigen(neu){
  $("schloss")?.remove();
  const box = el("form"), h = el("h2", "", neu ? "CODE FESTLEGEN" : "SCHWIMMBUTZ"), info = el("p", "leise", neu
    ? `Alle brauchen diesen Code, um die App zu öffnen. Mindestens ${CODELAENGE} Zeichen, am besten zwei bis drei Wörter. Nimm kein Passwort, das du woanders benutzt.` : `Gib den Code ein. Dieses Gerät fragt dann erst in ${CODETAGE} Tagen wieder.`);
  const feld = (name, id) => { const i = el("input"); i.type = "password"; i.id = id; i.placeholder = name; i.setAttribute("aria-label", name); i.autocomplete = neu ? "new-password" : "current-password"; i.maxLength = 100; return i; };
  const a = feld("Code", "code1"), b = neu ? feld("Code wiederholen", "code2") : null, los = el("button", "hbtn breit", neu ? "Code festlegen" : "Öffnen"), meldung = el("p", "meldung");
  const zeigen = knopf("Code anzeigen", () => { const an = a.type === "password"; [a, b].forEach(i => { if (i) i.type = an ? "text" : "password"; }); zeigen.textContent = an ? "Code verbergen" : "Code anzeigen"; });
  meldung.setAttribute("role", "alert"); box.id = "schloss"; box.append(h, info, a, ...(b ? [b] : []), los, zeigen, meldung);
  [...document.body.children].forEach(e => { e.inert = true; }); document.body.append(box);
  if (neu) abruf(basis("0") + ".json").then(r => { if (r.ok) throw 0; meldung.textContent = "Verbindung zur Datenbank steht."; }).catch(() => { meldung.textContent = "Gerade keine Verbindung zur Datenbank."; });
  box.onsubmit = async e => {
    e.preventDefault(); const code = a.value.trim();
    if (neu && code.length < CODELAENGE){ meldung.textContent = `Der Code braucht mindestens ${CODELAENGE} Zeichen.`; return; }
    if (neu && code !== b.value.trim()){ meldung.textContent = "Die beiden Eingaben sind verschieden."; return; }
    if (!code) return;
    los.disabled = true; meldung.textContent = "Einen Moment …";
    try {
      const k = await schluesselAus(code);
      if (neu) await einrichten(k);
      else {
        const z = await zugang(k);
        if (z === "ok") await oeffnen(k);
        else { meldung.textContent = z === "zu" ? "Der Code stimmt nicht." : "Keine Verbindung. Versuch es gleich noch einmal."; a.select(); }
      }
    } catch(x){ meldung.textContent = typeof x === "string" ? x : "Keine Verbindung. Versuch es gleich noch einmal."; }
    los.disabled = false;
  };
}
async function einrichten(k){
  const vorher = await abruf(DATENBANK + "/eintraege.json");
  if (!vorher.ok) throw "Es gibt schon einen Code. Öffne die App normal und gib ihn ein.";
  const alte = await vorher.json() || {};
  const r = await abruf(DATENBANK + "/zugang/schluessel.json", {method:"PUT", body: JSON.stringify(k)});
  if (!r.ok) throw "Der Code konnte nicht gespeichert werden. Vielleicht gibt es schon einen.";
  offeneAenderungen = {...alte, ...offeneAenderungen}; lager.merke("warte", offeneAenderungen);   // Einträge umziehen
  history.replaceState(null, "", location.pathname);
  await oeffnen(k);
  if (!Object.keys(offeneAenderungen).length) for (const id in alte) await abruf(`${DATENBANK}/eintraege/${id}.json`, {method:"DELETE"}).catch(() => {});
}
async function senden(){
  if (sendet || !DATENBANK || gesperrt) return;
  sendet = true; let fehler = false;
  try {
    for (const id of Object.keys(offeneAenderungen)){
      const e = offeneAenderungen[id], ab = new AbortController(), t = setTimeout(() => ab.abort(), 10000);
      let r;
      try { r = await fetch(`${basis()}/${id}.json`, e ? {method:"PUT", body: JSON.stringify(e), signal: ab.signal} : {method:"DELETE", signal: ab.signal}); }
      finally { clearTimeout(t); }
      if (r.ok){ if (e) stand[id] = e; else delete stand[id]; }
      else if (r.status !== 400 && r.status !== 401 && r.status !== 403) throw new Error("HTTP " + r.status);
      else if (await zugang() !== "ok"){ pruefen(); throw new Error("kein Zugang"); }
      else patzer();                           // Server lehnt den Eintrag ab: nicht endlos wiederholen
      if (offeneAenderungen[id] === e) delete offeneAenderungen[id];
      lager.merke("warte", offeneAenderungen); lager.merke("stand", stand);
    }
  } catch(e){ fehler = true; } finally { sendet = false; auffrischen(); }
  if (!fehler && Object.keys(offeneAenderungen).length) return senden();
}
function verbinden(){
  if (!DATENBANK || gesperrt) return;
  strom?.close();
  const s = strom = new EventSource(basis() + ".json");
  const nachricht = teil => ev => {
    if (s !== strom) return;
    let d; try { d = JSON.parse(ev.data); } catch(e){ return; }
    if (!d) return;
    const [id, feld] = d.path.split("/").filter(Boolean);
    if (!id) stand = teil ? {...stand, ...d.data} : d.data || {};
    else if (feld){ if (stand[id]) stand[id] = {...stand[id], [feld]: d.data}; }
    else if (teil) stand[id] = {...stand[id], ...d.data};
    else stand[id] = d.data;
    for (const k in stand) if (!stand[k]) delete stand[k];
    verbunden = true; lager.merke("stand", stand); auffrischen(); senden();
  };
  s.addEventListener("put", nachricht(false)); s.addEventListener("patch", nachricht(true));
  ["cancel", "auth_revoked"].forEach(n => s.addEventListener(n, () => { if (s === strom) pruefen(); }));
  s.onerror = () => { if (s === strom){ if (s.readyState === 2) pruefen(); verbunden = false; auffrischen(); if (s.readyState === 2) setTimeout(() => { if (s === strom) verbinden(); }, 5000); } };
}
const patzer = () => { $("statustext").textContent = "EIN EINTRAG WURDE NICHT GESPEICHERT"; };
function zeigeListe(id){
  const f = fenster(id, LISTEN[id]), z = el("form", "neu"), i = el("input"), b = el("button", "hbtn", "Dazu");
  i.id = "neuereintrag"; i.placeholder = "Neuer Eintrag"; i.maxLength = TEXTLAENGE; i.setAttribute("aria-label", "Neuer Eintrag");
  const box = el("div"), hinweis = el("p", "leise"); box.id = "punkte"; hinweis.id = "listenhinweis";
  z.append(i, b); f.append(z, hinweis, box);
  z.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; i.value = ""; eintragen(id, t); };
  auffrischen();
}
function auffrischen(){
  if (offen === "kalender") return kalenderZeichnen();
  if (offen === "essen") return essenZeichnen();
  if (!LISTEN[offen] || !$("punkte")) return;
  const box = $("punkte"), meine = alleEintraege().filter(e => e.liste === offen), alte = eigeneAlte.filter(e => e.liste === offen);
  $("listenhinweis").textContent = verbunden ? "Gemeinsame Liste: Alle mit Zugang können sie lesen und ändern." : "Gerade keine Verbindung. Neue Einträge werden später übertragen.";
  box.textContent = "";
  if (alte.length) box.append(knopf(`${alte.length} alte${alte.length === 1 ? "n Eintrag" : " Einträge"} von diesem Gerät für alle freigeben`, () => {
    alte.forEach(e => { offeneAenderungen[neueId()] = {liste: e.liste, text: String(e.text).slice(0, TEXTLAENGE), ok: !!e.ok, zeit: e.zeit || Date.now()}; });
    eigeneAlte = eigeneAlte.filter(e => !alte.includes(e));
    lager.merke("warte", offeneAenderungen); lager.merke("eintraege", eigeneAlte); auffrischen(); senden();
  }));
  if (!meine.length){ box.append(el("p", "leise", "Noch leer.")); return; }
  meine.forEach(e => {
    const {id, ...inhalt} = e;
    const p = el("div", "punkt" + (e.ok ? " ok" : "")), l = el("label"), c = el("input"), w = el("button", "", "×");
    c.type = "checkbox"; c.checked = !!e.ok; w.type = "button"; w.setAttribute("aria-label", "Löschen: " + e.text);
    c.onchange = () => aendern(id, {...inhalt, ok: c.checked});
    w.onclick = () => aendern(id, null);
    l.append(c, el("span", "", e.text)); p.append(l, w); box.append(p);
  });
}

/* ---------- Kalender (gemeinsam wie die Listen, Einträge zusätzlich mit datum und evtl. uhr) ---------- */
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const vonIso = t => new Date(t + "T12:00");
// Schulferien NRW, erster und letzter Ferientag (Quelle: Ferienordnung des Schulministeriums NRW bis 2029/30)
const FERIEN = [
  ["Weihnachtsferien","2025-12-22","2026-01-06"],["Osterferien","2026-03-30","2026-04-11"],["Pfingstferien","2026-05-26","2026-05-26"],
  ["Sommerferien","2026-07-20","2026-09-01"],["Herbstferien","2026-10-17","2026-10-31"],["Weihnachtsferien","2026-12-23","2027-01-06"],["Osterferien","2027-03-22","2027-04-03"],["Pfingstferien","2027-05-18","2027-05-18"],
  ["Sommerferien","2027-07-19","2027-08-31"],["Herbstferien","2027-10-23","2027-11-06"],["Weihnachtsferien","2027-12-24","2028-01-08"],["Osterferien","2028-04-10","2028-04-22"],
  ["Sommerferien","2028-07-10","2028-08-22"],["Herbstferien","2028-10-23","2028-11-04"],["Weihnachtsferien","2028-12-21","2029-01-05"],["Osterferien","2029-03-26","2029-04-07"],["Pfingstferien","2029-05-22","2029-05-22"],
  ["Sommerferien","2029-07-02","2029-08-14"],["Herbstferien","2029-10-15","2029-10-27"],["Weihnachtsferien","2029-12-20","2030-01-04"],["Osterferien","2030-04-15","2030-04-27"],["Sommerferien","2030-06-24","2030-08-06"]
];
const ferienAm = t => FERIEN.find(f => t >= f[1] && t <= f[2])?.[0];
const feiertageCache = {};
function feiertage(jahr){                      // gesetzliche Feiertage in NRW, Ostern wird berechnet
  if (feiertageCache[jahr]) return feiertageCache[jahr];
  const a = jahr % 19, b = Math.floor(jahr/100), c = jahr % 100, h = (19*a + b - Math.floor(b/4) - Math.floor((b - Math.floor((b+8)/25) + 1)/3) + 15) % 30,
    l = (32 + 2*(b%4) + 2*Math.floor(c/4) - h - c%4) % 7, m = Math.floor((a + 11*h + 22*l)/451), x = h + l - 7*m + 114;
  const o = n => iso(new Date(jahr, Math.floor(x/31) - 1, x%31 + 1 + n, 12));
  return feiertageCache[jahr] = {[jahr+"-01-01"]:"Neujahr", [o(-2)]:"Karfreitag", [o(1)]:"Ostermontag", [jahr+"-05-01"]:"Tag der Arbeit", [o(39)]:"Christi Himmelfahrt",
    [o(50)]:"Pfingstmontag", [o(60)]:"Fronleichnam", [jahr+"-10-03"]:"Tag der Deutschen Einheit", [jahr+"-11-01"]:"Allerheiligen", [jahr+"-12-25"]:"1. Weihnachtstag", [jahr+"-12-26"]:"2. Weihnachtstag"};
}
const feiertagAm = t => feiertage(+t.slice(0, 4))[t];
let kalTag = iso(new Date()), kalMonat = kalTag.slice(0, 7);
const termine = () => alleEintraege().filter(e => e.liste === "kalender" && /^\d{4}-\d\d-\d\d$/.test(e.datum))
  .sort((a, b) => (a.datum + (a.uhr || "")).localeCompare(b.datum + (b.uhr || "")));
function kalBlaettern(n){
  const d = vonIso(kalMonat + "-01"); d.setMonth(d.getMonth() + n); kalMonat = iso(d).slice(0, 7);
  kalTag = kalMonat === iso(new Date()).slice(0, 7) ? iso(new Date()) : kalMonat + "-01"; kalenderZeichnen();
}
function kalWaehlen(t){ kalTag = t; kalMonat = t.slice(0, 7); kalenderZeichnen(); }
function zeigeKalender(){
  kalTag = iso(new Date()); kalMonat = kalTag.slice(0, 7);
  const f = fenster("kalender", "KALENDER"), kopf = el("div", "kalkopf"), mon = el("b"), zur = knopf("‹", () => kalBlaettern(-1)), vor = knopf("›", () => kalBlaettern(1));
  zur.setAttribute("aria-label", "Voriger Monat"); vor.setAttribute("aria-label", "Nächster Monat");
  mon.id = "kalmonat"; mon.setAttribute("aria-live", "polite"); kopf.append(zur, mon, vor);
  const g = el("div", "kalgitter"), frei = el("div", "kalfrei"), tag = el("h3"), box = el("div"), bald = el("div"), hinweis = el("p", "leise");
  g.id = "kaltage"; frei.id = "kalfrei"; tag.id = "kaltag"; box.id = "kaltermine"; bald.id = "kalbald"; hinweis.id = "kalhinweis";
  const z = el("form", "neu kalneu"), i = el("input"), l = el("label", "leise", "Uhrzeit (freiwillig)"), u = el("input"), b = el("button", "hbtn", "Eintragen");
  i.id = "neuertermin"; i.placeholder = "Neuer Termin"; i.maxLength = TEXTLAENGE; i.setAttribute("aria-label", "Neuer Termin"); u.type = "time"; u.id = "terminuhr"; l.htmlFor = u.id;
  z.append(i, l, u, b); f.append(kopf, g, frei, tag, box, z, bald, hinweis);
  z.onsubmit = e => {
    e.preventDefault(); const t = i.value.trim(); if (!t){ i.focus(); return; }
    const neu = {liste: "kalender", text: t.slice(0, TEXTLAENGE), ok: false, zeit: Date.now(), datum: kalTag};
    if (/^\d\d:\d\d/.test(u.value)) neu.uhr = u.value.slice(0, 5);
    i.value = u.value = ""; i.blur(); aendern(neueId(), neu);
  };
  kalenderZeichnen();
}
function kalenderZeichnen(){
  const g = $("kaltage"); if (!g) return;
  const alle = termine(), heute = iso(new Date()), erster = vonIso(kalMonat + "-01"), belegt = {};
  alle.forEach(e => { belegt[e.datum] = (belegt[e.datum] || 0) + 1; });
  $("kalmonat").textContent = erster.toLocaleDateString("de-DE", {month:"long", year:"numeric"});
  g.textContent = "";
  ["Mo","Di","Mi","Do","Fr","Sa","So"].forEach(t => g.append(el("span", "leise", t)));
  const tage = new Date(erster.getFullYear(), erster.getMonth() + 1, 0).getDate();
  for (let n = 1; n <= tage; n++){
    const t = `${kalMonat}-${String(n).padStart(2,"0")}`, b = el("button", (t === heute ? "heute " : "") + (t === kalTag ? "wahl " : "") + (belegt[t] ? "belegt " : "") + (feiertagAm(t) ? "feiertag " : "") + (ferienAm(t) ? "ferien" : ""), n);
    b.type = "button"; b.onclick = () => kalWaehlen(t); b.setAttribute("aria-pressed", t === kalTag);
    b.setAttribute("aria-label", vonIso(t).toLocaleDateString("de-DE", {day:"numeric", month:"long"}) + (belegt[t] ? `, ${belegt[t]} Termin${belegt[t] > 1 ? "e" : ""}` : "") + [feiertagAm(t), ferienAm(t)].filter(Boolean).map(x => ", " + x).join(""));
    if (n === 1) b.style.gridColumnStart = (erster.getDay() + 6) % 7 + 1;
    g.append(b);
  }
  const kurz = t => `${+t.slice(8)}.${+t.slice(5, 7)}.`, frei = $("kalfrei"); frei.textContent = "";
  Object.entries(feiertage(+kalMonat.slice(0, 4))).filter(([t]) => t.startsWith(kalMonat)).sort().forEach(([t, name]) => frei.append(el("span", "f", `${kurz(t)} ${name}`)));
  FERIEN.filter(f => f[1].slice(0, 7) <= kalMonat && f[2].slice(0, 7) >= kalMonat).forEach(f => frei.append(el("span", "s", `${kurz(f[1])}${f[1] === f[2] ? "" : "–" + kurz(f[2])} ${f[0]}`)));
  $("kaltag").textContent = (kalTag === heute ? "Heute, " : "") + vonIso(kalTag).toLocaleDateString("de-DE", {weekday:"long", day:"numeric", month:"long"});
  const box = $("kaltermine"), meine = alle.filter(e => e.datum === kalTag); box.textContent = "";
  if (!meine.length) box.append(el("p", "leise", "Keine Termine."));
  meine.forEach(e => {
    const p = el("div", "punkt termin"), w = el("button", "", "×"); w.type = "button"; w.setAttribute("aria-label", "Löschen: " + e.text);
    w.onclick = () => aendern(e.id, null);
    p.append(el("b", "", e.uhr || "–"), el("span", "", e.text), w); box.append(p);
  });
  const bald = $("kalbald"), naechste = alle.filter(e => e.datum >= heute && e.datum !== kalTag).slice(0, 5); bald.textContent = "";
  if (naechste.length) bald.append(el("h3", "", "Nächste Termine"));
  naechste.forEach(e => {
    const b = el("button", "naechster"); b.type = "button"; b.onclick = () => { kalWaehlen(e.datum); $("inhalt").scrollTop = 0; };
    b.append(el("b", "", vonIso(e.datum).toLocaleDateString("de-DE", {weekday:"short", day:"2-digit", month:"2-digit"}) + (e.uhr ? " " + e.uhr : "")), el("span", "", e.text)); bald.append(b);
  });
  $("kalhinweis").textContent = verbunden ? "Gemeinsamer Kalender: Alle mit Zugang können ihn lesen und ändern. Geht auch per Sprache: „Termin morgen 15 Uhr Zahnarzt“." : "Gerade keine Verbindung. Neue Termine werden später übertragen.";
}
addEventListener("online", verbinden);
document.addEventListener("visibilitychange", () => { if (!document.hidden){ verbinden(); if (gesperrt || abgelaufen()) pruefen(); } });
setInterval(() => { if (Object.keys(offeneAenderungen).length) senden(); }, 15000);
// "Setz Milch auf die Einkaufsliste", "Wir brauchen Eier und Brot", "Lösche Milch von der Einkaufsliste", "Hake Milch ab"
const LISTENWORT = "(einkaufsliste|einkaufszettel|aufgabenliste|aufgaben|to-?do-?liste|notizliste|notizen)";
const welcheListe = w => /einkauf/i.test(w) ? "einkauf" : /notiz/i.test(w) ? "notizen" : "aufgaben";
const einzeln = (liste, x) => liste === "einkauf" ? x.split(/\s*,\s*(?:und\s+)?|\s+und\s+/i).map(y => y.trim()).filter(Boolean) : [x.trim()];
function listenbefehl(text){
  const t = text.replace(/[.!]+$/, "").replace(/^(?:(?:bitte|kannst du|könntest du|du)\s+)+/i, "").trim(); let m;
  if (/\?$/.test(t) && !/^(kannst|könntest) du/i.test(text) || /^(?:was|wer|wie|wo|wann|warum|welche\S*|steht|stehen|ist|sind|haben?|gibt|lies|zeige?|nenne?)\s/i.test(t)) return;
  const auf = `(?:auf|in|an|zu|zur|unter)\\s+(?:(?:die|den|der|meine|meiner|meinen|unsere|unserer|unseren)\\s+)?${LISTENWORT}`;
  if (m = t.match(new RegExp(`^(?:lösche?|entferne?|streiche?|nimm|nehme?)\\s+(.+?)\\s+(?:von|aus|in|auf|bei)\\s+(?:(?:der|den|dem|meiner|meinen|unserer|unseren)\\s+)?${LISTENWORT}(?:\\s+(?:runter|raus|weg|löschen))?$`, "i"))) return {art: "weg", liste: welcheListe(m[2]), was: m[1]};
  if (m = t.match(/^(?:hake?|streiche?)\s+(.+?)\s+ab$/i) || t.match(/^(.+?)\s+(?:ist|sind|habe ich|haben wir)\s+(?:schon\s+)?(?:erledigt|gekauft|eingekauft|abgehakt)$/i)) return {art: "ab", was: m[1]};
  if (m = t.match(new RegExp(`^(?:setze?|schreibe?|packe?|tue?|füge?|mache?|notiere?)?\\s*(.+?)\\s+${auf}(?:\\s+(?:hinzu|setzen|schreiben|packen|tun|hinzufügen|eintragen|ein|drauf))?\\??$`, "i"))) return {art: "neu", liste: welcheListe(m[2]), was: einzeln(welcheListe(m[2]), m[1].replace(/^(?:mir|uns|noch|bitte)\s+/i, ""))};
  if (m = t.match(/^(?:notiere|notiz|merke? dir)\s*[:,]?\s+(.+)$/i)) return {art: "neu", liste: "notizen", was: [m[1]]};
  if (m = t.match(/^(?:neue\s+)?aufgabe\s*[:,]?\s+(.+)$/i)) return {art: "neu", liste: "aufgaben", was: [m[1]]};
  if (m = t.match(/^(?:wir brauchen(?: noch)?|ich brauche noch|kaufe?|einkaufen\s*:)\s+(.+)$/i)) return {art: "neu", liste: "einkauf", was: einzeln("einkauf", m[1])};
}
function listenTun(frage, b){
  const name = {einkauf: "Einkauf", aufgaben: "Aufgaben", notizen: "Notizen"}, auf = l => knopf(`${name[l]} öffnen`, () => zeigeListe(l));
  if (b.art === "neu"){ b.was.forEach((x, i) => aendern(neueId(), {liste: b.liste, text: x.slice(0, TEXTLAENGE), ok: false, zeit: Date.now() + i})); return antworte(frage, `${b.was.join(", ")} ${b.was.length > 1 ? "stehen" : "steht"} jetzt unter ${name[b.liste]}.`, auf(b.liste)); }
  const w = b.was.toLowerCase().replace(/^(?:die|der|das|den|ein|eine|einen)\s+/, ""), alle = alleEintraege().filter(e => b.liste ? e.liste === b.liste : (e.liste === "einkauf" || e.liste === "aufgaben") && !e.ok);
  let l = alle.filter(e => e.text.toLowerCase() === w); if (!l.length) l = alle.filter(e => e.text.toLowerCase().includes(w));
  if (!l.length) return antworte(frage, `„${b.was}“ finde ich nicht.`);
  if (l.length > 1) return antworte(frage, `Das passt auf mehrere Einträge: ${l.map(e => e.text).join(", ")}. Sag bitte genau, welchen du meinst.`, auf(l[0].liste));
  const {id, ...e} = l[0], zurueck = knopf("Rückgängig", () => { aendern(id, e); antworte("Rückgängig", `${e.text} steht wieder unter ${name[e.liste]}.`); });
  aendern(id, b.art === "weg" ? null : {...e, ok: true});
  antworte(frage, b.art === "weg" ? `${e.text} ist gelöscht.` : `${e.text} ist abgehakt.`, zurueck);
}

/* ---------- Termine aus gesprochenen oder getippten Sätzen ---------- */
// "Termin morgen 15 Uhr Zahnarzt", "Trag am 24.12. um 18:30 Uhr Essen in den Kalender ein", "Was steht morgen im Kalender?"
const MONATE = ["januar","februar","märz","april","mai","juni","juli","august","september","oktober","november","dezember"];
const WTAGE = ["sonntag","montag","dienstag","mittwoch","donnerstag","freitag","samstag"];
const ZAHL = {ein:1,eins:1,einem:1,einer:1,zwei:2,drei:3,vier:4,fünf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwölf:12};
function terminbefehl(text, jetzt = new Date()){
  let t = " " + text.trim().replace(/[.!?]+$/, m => /\d\.$/.test(text.trim()) ? m : "").replace(/\s+/g, " ") + " ";
  const abfrage = /^ (?:kannst du |könntest du |bitte |mir )*(?:was|welche[nrs]?|wie viele|wann|habe? ich|haben wir|gibt es|zeige?|lies|lese|nenne?|sage?|nächste[rn]? termine?|meine termine)(?= )|(?:nennen|vorlesen|sagen|zeigen|ansagen) $/i.test(t) && /termin|kalender/i.test(t);
  const plan = /^ was (?:steht|liegt|habe? ich|haben wir|ist)(?= ).* (?:an|vor|geplant|los) $/i.test(t);
  const neu = /^ (?:bitte )?(?:neue[rn]? |einen (?:neuen )?)?termin(?=[ :,])/i.test(t)
    || /^ (?:bitte |kannst du |du )*(?:trage?|schreibe?|setze?|packe?|mache?|erstelle?|lege?|notiere?|speichere?|füge?)(?= )/i.test(t) && /[ ](?:termin|(?:in den|im|in meinen|zum) kalender)(?=[ :,])/i.test(t)
    || / (?:in den|in meinen|im) kalender (?:ein|eintragen|hinzufügen|setzen|schreiben|packen) $/i.test(t);
  if (!abfrage && !neu && !plan) return;
  const nimm = re => { const m = t.match(re); if (m) t = t.replace(m[0], " "); return m; };
  const z = "(?=[ ,:!?]|$)", vor = "(?: (?:am|für|an|den|der|ab|vom))*", zahl = Object.keys(ZAHL).join("|"), num = x => ZAHL[x.toLowerCase()] || +x;
  // --- Tag ---
  const d = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate(), 12); let tag = null, m, falsch = false;
  const plus = n => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fest = (T, M, J) => {
    let j = J ? (+J < 100 ? 2000 + +J : +J) : d.getFullYear(), x = new Date(j, M, T, 12);
    if (!J && x < d) x = new Date(++j, M, T, 12);
    if (x.getMonth() !== M || x.getDate() !== T) falsch = true; else tag = x;
  };
  if (m = nimm(new RegExp(`${vor} (\\d{1,2})\\. ?(${MONATE.join("|")})(?: (\\d{4}))?${z}`, "i"))) fest(+m[1], MONATE.indexOf(m[2].toLowerCase()), m[3]);
  else if (m = nimm(new RegExp(`${vor} (\\d{1,2})\\. ?(\\d{1,2})(?:\\. ?(\\d{4}|\\d\\d(?!\\d|:| ?uhr)))?\\.?(?! ?uhr)${z}`, "i"))) fest(+m[1], m[2] - 1, m[3]);
  else if (m = nimm(new RegExp(`${vor} übermorgen${z}`, "i"))) tag = plus(2);
  else if (m = nimm(new RegExp(`${vor} heute${z}`, "i"))) tag = plus(0);
  else if (m = nimm(new RegExp(`(?: für| ab)? morgen${z}`, "i"))) tag = plus(1);
  else if (m = nimm(new RegExp(` in (\\d+|${zahl}) (tag|woche)(?:en|n)?${z}`, "i"))) tag = plus(num(m[1]) * (/w/i.test(m[2]) ? 7 : 1));
  else if (m = nimm(new RegExp(`${vor}( nächste woche)?${vor}(?: (?:nächste[rnm]?|kommende[rnm]?|diese[rnm]?))? (${WTAGE.join("|")}|sonnabend)(abend|nachmittag|vormittag|morgen|mittag)?${z}( nächste woche)?`, "i"))){
    const w = Math.max(0, WTAGE.indexOf(m[2].toLowerCase().replace("sonnabend", "samstag")));
    tag = m[1] || m[4] ? plus(7 - (d.getDay() + 6) % 7 + (w + 6) % 7) : plus((w - d.getDay() + 7) % 7 || 7);
    if (m[3]) t += m[3] + " ";
  } else if (m = nimm(/ am (\d{1,2})\.(?= )/i)){
    let x = new Date(d.getFullYear(), d.getMonth(), +m[1], 12); if (x < d) x = new Date(d.getFullYear(), d.getMonth() + 1, +m[1], 12);
    if (x.getDate() === +m[1]) tag = x; else falsch = true;
  }
  if (abfrage || plan){
    const a = {abfrage: true, datum: tag && iso(tag)}; if (plan) a.plan = true;
    if (!tag){
      const mo = plus(-((d.getDay() + 6) % 7)), ab = (x, n) => { const y = new Date(x); y.setDate(y.getDate() + n); return iso(y); }, nae = /(?:nächste|kommende)[rsnm]? (?:woche|wochenende|monat)/i.test(t);
      if (/wochenende/i.test(t)) [a.von, a.bis, a.titel] = [ab(mo, nae && d.getDay() % 6 === 0 ? 12 : 5), ab(mo, nae && d.getDay() % 6 === 0 ? 13 : 6), "Am Wochenende"];
      else if (/ woche /i.test(t)) [a.von, a.bis, a.titel] = nae ? [ab(mo, 7), ab(mo, 13), "Nächste Woche"] : [iso(d), ab(mo, 6), "Diese Woche"];
      else if (m = t.match(new RegExp(` (?:im|für) (${MONATE.join("|")}) `, "i"))){
        const M = MONATE.indexOf(m[1].toLowerCase()), j = d.getFullYear() + (M < d.getMonth() ? 1 : 0);
        [a.von, a.bis, a.titel] = [iso(new Date(j, M, 1, 12)), iso(new Date(j, M + 1, 0, 12)), "Im " + m[1][0].toUpperCase() + m[1].slice(1).toLowerCase()];
      } else if (/ monat /i.test(t)) [a.von, a.bis, a.titel] = nae ? [iso(new Date(d.getFullYear(), d.getMonth() + 1, 1, 12)), iso(new Date(d.getFullYear(), d.getMonth() + 2, 0, 12)), "Nächsten Monat"] : [iso(d), iso(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12)), "Diesen Monat"];
      else if (/^ wann /i.test(t)) a.suche = suchworte(t);
      else if (plan && !/^ was (?:steht|liegt) (?:als nächstes |demnächst |so |noch )*an $/i.test(t)) return;
    }
    return a;
  }
  // --- Uhrzeit ---
  const teil = nimm(/(?: am)? (früh|morgens?|vormittags?|mittags?|nachmittags?|abends?|nachts?)(?=[ ,]|$)/i)?.[1].toLowerCase() || "";
  let uhr = null, bis = "";
  const alsUhr = (h, min) => {
    const s = String(h); h = num(s); min = +min || 0;
    if (h < 12 && (/^(nachm|abend)/.test(teil) || !teil && h >= 1 && h <= 6 && s[0] !== "0")) h += 12;   // "3 Uhr" meint fast immer 15 Uhr
    if (h === 24) h = 0;
    if (h > 23 || min > 59){ falsch = true; return null; }
    return String(h).padStart(2,"0") + ":" + String(min).padStart(2,"0");
  };
  const std = `(\\d{1,2}|${zahl})`;
  if (m = nimm(new RegExp(` von ${std}(?:[:.](\\d\\d))?(?: uhr)? bis ${std}(?:[:.](\\d\\d))?(?: uhr)?${z}`, "i"))){ uhr = alsUhr(m[1], m[2]); bis = alsUhr(m[3], m[4]); }
  else if (m = nimm(new RegExp(`(?: (?:um|ab|gegen))? (halb|viertel nach|viertel vor|dreiviertel) ${std}(?: uhr)?${z}`, "i"))){
    const a = m[1].toLowerCase(), h = num(m[2]) - (a === "viertel nach" ? 0 : 1);
    uhr = alsUhr(h || 12, a === "halb" ? 30 : a === "viertel nach" ? 15 : 45);
  }
  else if (m = nimm(new RegExp(`(?: (?:um|ab|gegen))? ${std}(?:[:.](\\d\\d))? ?uhr(?: (\\d{1,2})(?=[ ,]|$))?${z}`, "i"))) uhr = alsUhr(m[1], m[2] || m[3]);
  else if (m = nimm(new RegExp(`(?: (?:um|ab|gegen))? (\\d{1,2}):(\\d\\d)${z}`, "i"))) uhr = alsUhr(m[1], m[2]);
  else if (m = nimm(new RegExp(` um ${std}${z}`, "i"))) uhr = alsUhr(m[1]);
  // --- Rest = Name des Termins ---
  let n = t.replace(/ (?:in den|im|in meinen|zum) kalender(?: (?:eintragen|ein|hinzufügen|hinzu|setzen|schreiben|packen))?(?=[ :,])/i, " ")
    .replace(/^ (?:bitte |kannst du |du )+/i, " ").replace(/^ (?:trage?|schreibe?|setze?|packe?|mache?|erstelle?|lege?|notiere?|speichere?|füge?) (?:bitte )?(?:mir )?(?:mal )?/i, " ")
    .replace(/^ ?(?:bitte )?(?:neue[rn]? |einen (?:neuen )?|den )?termin(?=[ :,])/i, " ").replace(/ (?:ein|an|hinzu|eintragen)[ ,]*$/i, " ")
    .replace(/^[ ,:–-]+|[ ,:–-]+$/g, "").replace(/\s+/g, " ").replace(/ ,/g, ",");
  if (/^(mit|bei|beim|zum|zur|für|im|in|auf)(?= )/i.test(n)) n = "Termin " + n;
  if (n) n = n[0].toUpperCase() + n.slice(1);
  if (falsch) return {fehler: "Dieses Datum oder diese Uhrzeit gibt es nicht. Sag es bitte noch einmal."};
  if (!tag && uhr) tag = plus(0);
  if (!tag) return {fehler: "An welchem Tag? Sag zum Beispiel: Termin morgen 15 Uhr Zahnarzt."};
  if (!n) return {fehler: "Wie heißt der Termin? Sag zum Beispiel: Termin morgen 15 Uhr Zahnarzt."};
  return {datum: iso(tag), uhr, text: (n + (bis ? ` (bis ${bis} Uhr)` : "")).slice(0, TEXTLAENGE)};
}
const suchworte = t => t.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, " ").split(/\s+/).map(w => w.replace(/termine?$/, ""))
  .filter(w => w.length > 2 && !/^(wann|ist|sind|hab|habe|haben|hat|ich|wir|muss|müssen|mein|meine[nrm]?|unser|unsere[nrm]?|der|die|das|den|dem|ein|eine[nrm]?|bei|beim|mit|von|vom|zum|zur|für|nächste[nrms]?|kalender|steht|stehen|noch|wieder|denn|eigentlich|das|gibt)$/.test(w));
// "Wann habe ich Zahnarzt?", "Wann sind Osterferien?": nur antworten, wenn der Kalender etwas dazu weiß
function wannbefehl(text){
  if (!/^\s*wann(?=\s)/i.test(text)) return;
  const w = suchworte(text), heute = iso(new Date()); if (!w.length) return;
  const passt = x => w.every(y => x.toLowerCase().includes(y));
  if (termine().some(e => e.datum >= heute && passt(e.text))) return {abfrage: true, suche: w};
  const f = FERIEN.find(f => f[2] >= heute && w.length === 1 && (w[0] === "ferien" || w[0] === "schulferien" || f[0].toLowerCase() === w[0]));
  if (f) return {satz: f[1] === f[2] ? `${f[0]} in NRW: ${tagname(f[1])}.` : `${f[0]} in NRW: von ${tagname(f[1])} bis ${tagname(f[2])}.`, datum: f[1] < heute ? heute : f[1]};
  const j = new Date().getFullYear(), h = [...Object.entries(feiertage(j)), ...Object.entries(feiertage(j + 1))].sort().find(([t, n]) => t >= heute && w.length === 1 && (w[0] === "feiertag" || n.toLowerCase() === w[0]));
  if (h) return {satz: `${h[1]}: ${tagname(h[0])}.`, datum: h[0]};
}
function tagname(t){
  const h = new Date(), m = new Date(); m.setDate(m.getDate() + 1);
  return (t === iso(h) ? "heute, " : t === iso(m) ? "morgen, " : "") + vonIso(t).toLocaleDateString("de-DE", {weekday:"long", day:"numeric", month:"long", ...(t.slice(0,4) !== iso(h).slice(0,4) && {year:"numeric"})});
}
const gross = x => x[0].toUpperCase() + x.slice(1);
const aktuell = async () => { for (let i = 0; i < 25 && !verbunden && DATENBANK && navigator.onLine !== false; i++) await new Promise(f => setTimeout(f, 100)); return verbunden || !DATENBANK ? "" : "\nGerade keine Verbindung, das ist der letzte bekannte Stand."; };
async function terminAntwort(frage, b){
  let a;
  if (b.fehler) a = b.fehler;
  else if (b.satz) a = b.satz;
  else if (b.abfrage){
    const alt = await aktuell(), alle = termine(), heute = iso(new Date()), was = e => (e.uhr ? e.uhr + " Uhr " : "") + e.text;
    const zeilen = l => l.map(e => `${gross(tagname(e.datum))}: ${was(e)}.`).join("\n");
    if (b.datum){
      const l = alle.filter(e => e.datum === b.datum), extra = [feiertagAm(b.datum), ferienAm(b.datum)].filter(Boolean);
      a = gross(tagname(b.datum)) + (extra.length ? ` (${extra.join(", ")})` : "") + ": " + (l.length ? l.map(was).join(", ") : "keine Termine") + ".";
    } else if (b.von){
      const l = alle.filter(e => e.datum >= b.von && e.datum <= b.bis); a = l.length ? `${b.titel}:\n${zeilen(l)}` : `${b.titel} stehen keine Termine im Kalender.`;
    } else if (b.suche?.length){
      const l = alle.filter(e => e.datum >= heute && b.suche.every(w => e.text.toLowerCase().includes(w))).slice(0, 5); a = l.length ? zeilen(l) : "Dazu finde ich keinen kommenden Termin.";
    } else {
      const l = alle.filter(e => e.datum >= heute).slice(0, 5); a = l.length ? "Die nächsten Termine:\n" + zeilen(l) : "Im Kalender stehen keine kommenden Termine.";
    }
    if (b.plan && (!b.datum || b.datum === heute)){
      const o = alleEintraege().filter(e => e.liste === "aufgaben" && !e.ok); if (o.length) a += `\nOffene Aufgaben: ${o.map(e => e.text).join(", ")}.`;
    }
    a += alt;
  } else {
    aendern(neueId(), {liste: "kalender", text: b.text, ok: false, zeit: Date.now(), datum: b.datum, ...(b.uhr && {uhr: b.uhr})});
    a = `Eingetragen: ${b.text}, ${tagname(b.datum)}${b.uhr ? ` um ${b.uhr} Uhr` : ""}.`;
  }
  antworte(frage, a, knopf("Kalender öffnen", () => { zeigeKalender(); if (b.datum || b.von) kalWaehlen(b.datum || b.von); }));
}

/* ---------- Listen vorlesen: "Was steht auf der Einkaufsliste?", "Welche Aufgaben habe ich?", "Steht Milch auf der Einkaufsliste?" ---------- */
function listenfrage(text){
  let t = " " + text.toLowerCase().replace(/[.,!?:]+/g, " ") + " ";
  t = t.replace(/ (?:hey|hallo|schwimmbutz|bitte|mal|noch|denn|gerade|aktuell|eigentlich|alles|mir|uns|jetzt|schon|kannst du|könntest du)(?= )/g, "").replace(/\s+/g, " ").trim();
  const L = "(?:(?:auf|in|unter|bei) )?(?:(?:der|den|die|dem|meiner|meinen|meine|unserer|unseren|unsere) )?(einkaufsliste|einkaufszettel|einkauf|einkäufe|aufgabenliste|aufgaben|to-?do-?liste|to-?dos?|notizliste|notizen)";
  const welche = x => /^eink/.test(x) ? "einkauf" : /^noti/.test(x) ? "notizen" : "aufgaben", q = x => t.match(new RegExp(`^${x}$`));
  let m;
  if (m = q(`(?:(?:was|welche (?:sachen|einträge|punkte)|wie ?viele? (?:sachen |einträge |punkte )?)(?: ?(?:steht|stehen|ist|sind|haben wir|habe? ich|gibt es))?|lies|lese|nenne?|sage?|zeige?) ${L}(?: (?:drauf|drin|offen|vor|an))?`)) return {liste: welche(m[1])};
  if (m = q(`${L}(?: vorlesen| lesen)?`)) return {liste: welche(m[1])};
  if (m = q(`(?:welche|wie ?viele|habe? ich|haben wir|gibt es) (?:offene[n]? )?(aufgaben|notizen|einkäufe|to-?dos)(?: (?:habe? ich|haben wir|gibt es|stehen|sind))?(?: (?:offen|an|zu erledigen))?`)) return {liste: welche(m[1])};
  if (q("was (?:(?:muss|müssen|soll|sollen|wollte|wollten) )?(?:(?:ich|wir) )?(?:heute |morgen )?(?:ein)?kaufen") || q("was (?:brauche|brauchen) (?:ich|wir)(?: (?:vom|aus dem) (?:einkaufen|supermarkt|laden))?")) return {liste: "einkauf"};
  if (q("was (?:muss|müssen|habe?|haben) (?:ich|wir) (?:heute )?(?:erledigen|machen|tun|zu tun|zu erledigen)")) return {liste: "aufgaben"};
  if (m = q(`(?:steht|stehen|ist|sind|haben wir|habe? ich) (.+?) (?:auf|in|unter) (?:der |den |meiner |meinen |unserer |unseren )?(einkaufsliste|einkaufszettel|aufgabenliste|aufgaben|to-?do-?liste|notizen)(?: drauf)?`)) return {liste: welche(m[2]), suche: m[1].replace(/^(?:die|der|das|den|ein|eine|einen) /, "")};
}
async function listenAntwort(frage, b){
  const alt = await aktuell(), alle = alleEintraege().filter(e => e.liste === b.liste), offenE = alle.filter(e => !e.ok), fertig = alle.filter(e => e.ok), namen = l => l.map(e => e.text).join(", ");
  const wo = {einkauf: "auf der Einkaufsliste", aufgaben: "bei den Aufgaben", notizen: "in den Notizen"}[b.liste], n = offenE.length;
  let a;
  if (b.suche){
    const l = alle.filter(e => e.text.toLowerCase().includes(b.suche)), o = l.filter(e => !e.ok);
    a = o.length ? `Ja, ${wo} steht: ${namen(o)}.` : l.length ? `${namen(l)} ist schon abgehakt.` : `Nein, „${gross(b.suche)}“ steht nicht ${wo}.`;
  } else if (!n) a = fertig.length ? `${gross(wo)} ist alles abgehakt.` : `${gross(wo)} steht nichts.`;
  else {
    a = `${gross(wo)} ${n === 1 ? "steht ein Eintrag" : `stehen ${n} Einträge`}:\n${offenE.map(e => e.text).join("\n")}`;
    if (fertig.length) a += `\nSchon abgehakt: ${namen(fertig)}.`;
  }
  antworte(frage, a + alt, knopf(`${gross(LISTEN[b.liste].toLowerCase())} öffnen`, () => zeigeListe(b.liste)));
}
/* ---------- Ende Termine ---------- */

/* ---------- Stimme (Vorlesen mit der Stimme des Handys) ---------- */
const kannSprechen = "speechSynthesis" in window;
let vorlesen = lager.lies("stimme_an", true);   // von Anfang an eingeschaltet, oben rechts abschaltbar
function stimmeZeigen(){ $("stimme").hidden = !kannSprechen; $("stimme").textContent = vorlesen ? "Stimme an" : "Stimme aus"; $("stimme").setAttribute("aria-pressed", vorlesen); $("stimme").classList.toggle("an", vorlesen); }
stimmeZeigen();
$("stimme").onclick = () => { vorlesen = !vorlesen; lager.merke("stimme_an", vorlesen); stimmeZeigen(); speechSynthesis.cancel(); if (vorlesen) sprechen("Stimme ist an."); };
let saetze = [];                               // Verweis behalten, sonst bricht manches Handy mitten im Satz ab
function sprechen(text, immer, sprache = "de"){
  if (!kannSprechen || !(vorlesen || immer)) return;
  speechSynthesis.cancel();
  const d = speechSynthesis.getVoices().filter(v => v.lang.startsWith(sprache)), stimme = d.find(v => v.default) || d.find(v => /^de[-_]DE/.test(v.lang)) || d[0];
  // Zeile für Zeile sprechen: mit Pausen dazwischen und ohne Abbruch bei langen Listen
  const teile = text.replace(/[„“()]/g, " ").replace(/(\d\d):00 Uhr/g, (x, h) => +h + " Uhr").replace(/(\d\d):(\d\d) Uhr/g, (x, h, m) => `${+h} Uhr ${+m}`).split("\n").map(x => x.trim()).filter(Boolean);
  const meine = saetze = teile.map(x => { const s = new SpeechSynthesisUtterance(x); s.lang = stimme?.lang || (sprache === "de" ? "de-DE" : sprache); if (stimme) s.voice = stimme; return s; });
  const ende = () => { if (saetze === meine && zustand === "spricht") setZustand("bereit"); };
  meine.forEach((s, i) => { s.onstart = () => { if (saetze === meine) setZustand("spricht"); }; s.onerror = ende; if (i === meine.length - 1) s.onend = ende; speechSynthesis.speak(s); });
}
// iPhone: Ton ist erst nach einer Berührung erlaubt, darum beim ersten Tippen kurz lautlos freischalten
if (kannSprechen) addEventListener("click", () => { if (speechSynthesis.speaking) return; const s = new SpeechSynthesisUtterance(" "); s.volume = 0; speechSynthesis.speak(s); }, {once: true, capture: true});

/* ---------- Wetter (Open-Meteo, kostenlos, ohne Anmeldung) ---------- */
const WCODE = {0:["☀️","klar"],1:["🌤️","meist klar"],2:["⛅","teils bewölkt"],3:["☁️","bedeckt"],45:["🌫️","Nebel"],48:["🌫️","Reifnebel"],
  51:["🌦️","leichter Niesel"],53:["🌦️","Niesel"],55:["🌧️","starker Niesel"],56:["🌧️","gefrierender Niesel"],57:["🌧️","gefrierender Niesel"],
  61:["🌦️","leichter Regen"],63:["🌧️","Regen"],65:["🌧️","starker Regen"],66:["🌧️","gefrierender Regen"],67:["🌧️","gefrierender Regen"],
  71:["🌨️","leichter Schneefall"],73:["🌨️","Schneefall"],75:["❄️","starker Schneefall"],77:["🌨️","Schneegriesel"],
  80:["🌦️","leichte Schauer"],81:["🌧️","Schauer"],82:["⛈️","starke Schauer"],85:["🌨️","Schneeschauer"],86:["❄️","starke Schneeschauer"],
  95:["⛈️","Gewitter"],96:["⛈️","Gewitter mit Hagel"],99:["⛈️","schweres Gewitter mit Hagel"]};
const wcode = c => WCODE[c] || ["🌡️","wechselhaft"], runde = x => Math.round(x);
async function hole(url){
  const ab = new AbortController(), t = setTimeout(() => ab.abort(), 12000);
  try { const r = await fetch(url, {signal: ab.signal}); if (!r.ok) throw new Error("HTTP " + r.status); return await r.json(); } finally { clearTimeout(t); }
}
async function wetterHolen(ort){
  const o = (await hole("https://geocoding-api.open-meteo.com/v1/search?count=1&language=de&name=" + encodeURIComponent(ort))).results?.[0];
  if (!o) throw {ort: true};
  const w = await hole(`https://api.open-meteo.com/v1/forecast?latitude=${o.latitude}&longitude=${o.longitude}&timezone=auto&forecast_days=7&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_gusts_10m_max`);
  return {name: o.name, ...w};
}
let wetterNr = 0;
async function wetterZeigen(box, ort, tag, merken){
  const nr = ++wetterNr; box.textContent = "";
  const warte = el("p", "leise", "Wetter wird geladen …"); box.append(warte);
  try {
    const w = await wetterHolen(ort); if (nr !== wetterNr) return;
    if (merken) lager.merke("ort", w.name);
    const d = w.daily, c = w.current, tagname = n => n === 0 ? "Heute" : n === 1 ? "Morgen" : new Date(d.time[n] + "T12:00").toLocaleDateString("de-DE", {weekday:"long"});
    const satz = `${tagname(tag)} in ${w.name}: ${wcode(d.weather_code[tag])[1]}, ${runde(d.temperature_2m_min[tag])} bis ${runde(d.temperature_2m_max[tag])} Grad, Regenwahrscheinlichkeit ${d.precipitation_probability_max[tag] ?? 0} Prozent, Böen bis ${runde(d.wind_gusts_10m_max[tag])} km/h.`;
    box.textContent = "";
    if (tag === 0){
      const j = el("div", "jetzt"), t = el("div");
      t.append(el("div", "", `${wcode(c.weather_code)[1]}, gefühlt ${runde(c.apparent_temperature)}°`), el("div", "leise", `Wind ${runde(c.wind_speed_10m)} km/h, Böen ${runde(c.wind_gusts_10m)} km/h`));
      j.append(el("i", "", wcode(c.weather_code)[0]), el("b", "", runde(c.temperature_2m) + "°"), t); box.append(j);
    }
    box.append(el("p", "antwort", satz));
    const g = el("div", "tage");
    d.time.forEach((x, n) => { const k = el("div"); k.append(el("span", "", n === 0 ? "Heute" : new Date(x + "T12:00").toLocaleDateString("de-DE", {weekday:"short"})), el("i", "", wcode(d.weather_code[n])[0]), el("b", "", `${runde(d.temperature_2m_max[n])}° / ${runde(d.temperature_2m_min[n])}°`), el("div", "leise", `${d.precipitation_probability_max[n] ?? 0} %`)); g.append(k); });
    const q = el("a", "", "Wetterdaten: Open-Meteo.com (CC BY 4.0)"); q.href = "https://open-meteo.com/"; q.target = "_blank"; q.rel = "noopener";
    box.append(g, el("p", "leise", "Prozent = Regenwahrscheinlichkeit"), q);
    return satz;
  } catch(e){
    if (nr !== wetterNr) return;
    box.textContent = ""; box.append(el("p", "antwort", e?.ort ? `Den Ort „${ort}“ habe ich nicht gefunden.` : "Das Wetter lässt sich gerade nicht laden. Hast du Internet?"));
  }
}

/* ---------- Befehle und Fragen ---------- */
const merken = (f, a) => { verlauf.push({t: Date.now(), f, a}); verlauf = verlauf.slice(-40); lager.merke("verlauf", verlauf); };
function antworte(frage, antwort, zusatz){
  const f = fenster("antwort", "SCHWIMMBUTZ"); f.append(el("p", "frage", frage), el("p", "antwort", antwort)); merken(frage, antwort);
  if (zusatz){ const g = el("div", "gitter"); g.append(...[].concat(zusatz)); if (kannSprechen) g.append(knopf("Vorlesen", () => sprechen(antwort, true))); f.append(g); }
  sprechen(antwort);
}
function wetterbefehl(t){
  if (!/\b(wetter|regnet es|temperatur draußen|wie warm|wie kalt)\b/i.test(t)) return;
  const ort = t.match(/\bin\s+([A-ZÄÖÜ][\wäöüß.-]*(?:\s+(?:am|an der|im|[A-ZÄÖÜ][\wäöüß.-]*))*)/);
  let tag = /übermorgen/i.test(t) ? 2 : /\bmorgen\b/i.test(t) ? 1 : 0;
  const tage = ["sonntag","montag","dienstag","mittwoch","donnerstag","freitag","samstag"], n = tage.findIndex(x => t.toLowerCase().includes(x));
  if (n >= 0) tag = (n - new Date().getDay() + 7) % 7;
  if (/wochenende/i.test(t)) tag = (6 - new Date().getDay() + 7) % 7;
  return {ort: ort ? ort[1].trim() : lager.lies("ort", "Köln"), tag};
}
async function fragen(text){
  text = text.trim().replace(/^(?:hey|hallo|hi|ok|okay)?[ ,]*schwimmbutz[ ,:!]+/i, ""); if (!text) return;
  const plan = essensbefehl(text); if (plan) return essensAntwort(text, plan);
  const liste = listenbefehl(text); if (liste) return listenTun(text, liste);
  const lf = listenfrage(text); if (lf) return listenAntwort(text, lf);
  const termin = terminbefehl(text) || wannbefehl(text); if (termin) return terminAntwort(text, termin);
  if (/^(wie\s?viel uhr|wie spät)/i.test(text)) return antworte(text, `Es ist ${new Date().toLocaleTimeString("de-DE", {hour:"2-digit",minute:"2-digit"})} Uhr.`);
  if (/^(welcher tag|welches datum|der wievielte)/i.test(text)) return antworte(text, `Heute ist ${new Date().toLocaleDateString("de-DE", {weekday:"long",day:"numeric",month:"long",year:"numeric"})}.`);
  const w = wetterbefehl(text);
  if (w){
    const f = fenster("antwort", "WETTER"), box = el("div"); f.append(el("p", "frage", text), box);
    const satz = await wetterZeigen(box, w.ort, w.tag); if (satz){ merken(text, satz); sprechen(satz); } return;
  }
  const m = text.match(/^(?:öffne|zeige?|gehe? zu[mr]?)\s+(?:mir\s+)?(?:den|die|das|dem|der)?\s*(kalender|einkauf|aufgaben|notizen|wetter|verlauf)[.!]?$/i);
  if (m) return oeffneMenue(m[1].toLowerCase());
  const u = uebersetzbefehl(text); if (u) return uebersetzen(text, u);
  const z = rechnen(text); if (z != null) return antworte(text, z);
  if (/\bwitz/i.test(text)) return antworte(text, zufall("witz", WITZE), knopf("Noch einer", () => fragen(text)));
  if (/^(?:erzähl|sag|nenn).*\b(?:fakt|wissen|interessantes|lernen)/i.test(text)) return antworte(text, zufall("fakt", FAKTEN), knopf("Noch einer", () => fragen(text)));
  if (/(?:was|etwas).*\b(?:koche|kochen|essen)\b|\brezept(?:idee|vorschlag)?\b/i.test(text) && !/\bvon\b|\bfür\b/i.test(text)) {
    const idee = zufall("essen", GERICHTE), name = idee.split(":")[0]; return antworte(text, idee, [knopf("Andere Idee", () => fragen(text)), ...(findeGericht(name) ? [knopf("Zutaten eintragen", () => essensAntwort(name, {gerichte: [{name}]}))] : [])]);
  }
  if (/^(?:hallo|hi|hey|guten (?:morgen|tag|abend)|moin)[.!]?$/i.test(text)) return antworte(text, "Hallo! Was kann ich für dich tun?");
  if (/^(?:danke|vielen dank|dankeschön)[.!]?$/i.test(text)) return antworte(text, "Gern!");
  if (/^(?:hilfe|was kannst du(?: alles)?)[?.!]?$/i.test(text)) return antworte(text, HILFE);
  wissen(text);
}

/* ---------- Essen planen: aus Gerichten wird eine Einkaufsliste (Rezepte stehen in rezepte.js) ---------- */
const GERICHT = {};                             // kleingeschriebener Name -> {name, zutaten}
for (const [namen, zutaten] of Object.entries(REZEPTE)) namen.split("|").map(x => x.trim()).forEach((n, i, l) => { GERICHT[n.toLowerCase()] = {name: i && (l[0].toLowerCase().includes(n.toLowerCase()) || n.toLowerCase().startsWith(l[0].toLowerCase())) ? l[0] : n, zutaten}; });
// Eigene Rezepte liegen als Notiz "Rezept Name: Zutat, Zutat" und gelten damit für alle
const eigeneRezepte = () => Object.fromEntries(alleEintraege().filter(e => e.liste === "notizen").map(e => e.text.match(/^Rezept (?:für )?(.+?)\s*:\s*(.+)$/i)).filter(Boolean).map(m => [m[1].toLowerCase(), {name: m[1], zutaten: m[2]}]));
const alleGerichte = () => ({...GERICHT, ...eigeneRezepte()});
const findeGericht = n => alleGerichte()[n.toLowerCase().trim()];
const MEHRZAHL = {Zwiebel:"Zwiebeln",Möhre:"Möhren",Ei:"Eier",Tomate:"Tomaten",Zitrone:"Zitronen",Aubergine:"Auberginen",Brötchen:"Brötchen",Apfel:"Äpfel",Orange:"Orangen",Baguette:"Baguettes",Gurke:"Gurken",Kopfsalat:"Kopfsalate",Römersalat:"Römersalate",Fladenbrot:"Fladenbrote",Lachsfilet:"Lachsfilets",Rindersteak:"Rindersteaks",Bratwurst:"Bratwürste",Rinderroulade:"Rinderrouladen",Entenbrust:"Entenbrüste",Hähnchenschenkel:"Hähnchenschenkel",Backfischfilet:"Backfischfilets",Suppenhuhn:"Suppenhühner",Krautsalat:"Krautsalate",Weißkohl:"Weißkohl",
  Dose:"Dosen",Packung:"Packungen",Glas:"Gläser",Tube:"Tuben",Flasche:"Flaschen",Stange:"Stangen",Scheibe:"Scheiben",Becher:"Becher",Bund:"Bund"};
const EINZAHL = Object.fromEntries(Object.entries(MEHRZAHL).map(([a, b]) => [b, a]));
const GEBINDE = "Dosen?|Packung(?:en)?|Glas|Gläser|Tuben?|Flaschen?|Stangen?|Scheiben?|Becher|Bund";
function zutatLesen(x){
  x = x.trim(); const vorrat = x[0] === "*"; if (vorrat) x = x.slice(1);
  const m = x.match(new RegExp(`^(\\d+(?:[.,]\\d+)?)\\s*(?:(kg|g|ml|l)(?=\\s)|(${GEBINDE})(?=\\s))?\\s*(.+)$`));
  if (!m) return {name: x, vorrat, menge: 0, einheit: ""};
  let menge = +m[1].replace(",", "."), einheit = m[2] || (m[3] ? EINZAHL[m[3]] || m[3] : ""), name = m[4];
  if (einheit === "kg"){ menge *= 1000; einheit = "g"; } if (einheit === "l"){ menge *= 1000; einheit = "ml"; }
  if (!einheit) name = EINZAHL[name] || name;
  return {name, vorrat, menge, einheit};
}
function zutatText(z){
  if (!z.menge) return z.name;
  const zahl = x => String(+x.toFixed(2)).replace(".", ",");
  if (z.einheit === "g" || z.einheit === "ml"){
    const s = z.menge < 100 ? 10 : 50, v = Math.ceil(z.menge/s - 1e-9)*s; return (v >= 1000 ? `${zahl(v/1000)} ${z.einheit === "g" ? "kg" : "l"}` : `${v} ${z.einheit}`) + " " + z.name;
  }
  const v = Math.ceil(z.menge - 1e-9);
  return z.einheit ? `${v} ${v > 1 ? MEHRZAHL[z.einheit] || z.einheit : z.einheit} ${z.name}` : `${v} ${v > 1 ? MEHRZAHL[z.name] || z.name : z.name}`;
}
const schluesselZ = z => z.name.toLowerCase();
function zutatenSumme(gerichte, personen){
  const alle = new Map();
  gerichte.forEach(g => (findeGericht(g.name)?.zutaten || "").split(",").map(x => x.trim()).filter(Boolean).map(zutatLesen).forEach(z => {
    z.menge *= personen/4; const k = schluesselZ(z) + "|" + z.einheit, a = alle.get(k);
    if (a){ a.menge += z.menge; a.vorrat = a.vorrat && z.vorrat; } else alle.set(k, z);
  }));
  const l = [...alle.values()];
  return l.filter(z => z.menge || !l.some(y => y !== z && y.menge && schluesselZ(y) === schluesselZ(z)));   // "Parmesan" und "80 g Parmesan": nur einmal
}
// Tag aus "morgen", "am Freitag", "am 24.12."; für Gerichte zählt der heutige Wochentag als heute
const TAGWORT = `(?:(?:am|für|den|nächsten|kommenden) )*(?:heute|morgen|übermorgen|(?:${WTAGE.join("|")}|sonnabend)|\\d{1,2}\\. ?(?:\\d{1,2}\\.?|${MONATE.join("|")}))(?:abend|mittag)?(?: (?:abend|mittag|früh))?`;
function essensTag(x){
  const d = new Date(); d.setHours(12, 0, 0, 0); x = x.toLowerCase(); const plus = n => { const y = new Date(d); y.setDate(y.getDate() + n); return iso(y); };
  if (x.includes("übermorgen")) return plus(2); if (x.includes("heute")) return plus(0); if (/(^| )morgen/.test(x)) return plus(1);
  const w = WTAGE.findIndex(t => x.replace("sonnabend", "samstag").includes(t)); if (w >= 0) return plus((w - d.getDay() + 7) % 7);
  const m = x.match(/(\d{1,2})\. ?(\d{1,2}|[a-zäöü]+)/); if (!m) return null;
  const M = MONATE.includes(m[2]) ? MONATE.indexOf(m[2]) : m[2] - 1; let y = new Date(d.getFullYear(), M, +m[1], 12); if (y < d) y = new Date(d.getFullYear() + 1, M, +m[1], 12);
  return y.getMonth() === M ? iso(y) : null;
}
function gerichteLesen(text){
  let t = " " + text.toLowerCase().replace(/(\d)\.(?=\s*\d|\s)/g, "$1\u0003").replace(/[.!?;:\n]+/g, " , ").replace(/\u0003/g, ".").replace(/,/g, " , ").replace(/\s+/g, " ") + " ", m, personen = null;
  const zahl = Object.keys(ZAHL).join("|");
  if (m = t.match(new RegExp(` (?:für|zu|mit|wir sind) (\\d{1,2}|${zahl}) ?(?:personen|person|leute|mann|portionen|erwachsene)?(?= )`)) || t.match(new RegExp(` (\\d{1,2}|${zahl}) (?:personen|leute|portionen)(?= )`)))
    if (!/ (?:mit|zu) \S+ $/.test(m[0] + " ") || /person|leute|mann|portion/.test(m[0])){ personen = Math.max(1, Math.min(30, ZAHL[m[1]] || +m[1])); t = t.replace(m[0], " "); }
  const marken = [], bekannt = alleGerichte(), nimm = (re, art) => { t = t.replace(re, x => { marken.push({art, wert: x.trim()}); return ` \u0001${marken.length - 1}\u0002 `; }); };
  const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[- ]/g, "[- ]");
  nimm(new RegExp(` ${TAGWORT}(?= )`, "g"), "tag");
  nimm(new RegExp(` (?:${Object.keys(bekannt).sort((a, b) => b.length - a.length).map(esc).join("|")})(?= )`, "g"), "gericht");
  const fuell = /^(?:ich|wir|möchte|möchten|will|wollen|würde|würden|gern|gerne|mag|mal|koche|kochen|gekocht|esse|essen|mache|machen|plane|planen|gibt|gibt's|es|soll|sollen|geben|zu|zum|die|der|das|den|dem|ein|eine|einen|noch|bitte|dann|danach|nächsten|nächste|tage|tagen|woche|in|und|oder|auch|als|abendessen|mittagessen|mittag|abend|gericht|gerichte|essensplan|speiseplan|folgendes|folgende|zutaten|alles|was|brauche|brauchen|brauch|für|auf|einkaufsliste|einkaufszettel|erstelle|erstell|mach|mir|uns|setz|setze|schreib|schreibe|eintragen|setzen|schreiben|packen|pack|packe|welche|kaufen|einkaufen|muss|müssen|an|am|diese|dieser|heute|kannst|du|haben|hätte|hätten|ist|sind|plan|erst|zuerst|einmal|mit|dazu)$/;
  const liste = []; let puffer = [];
  const leeren = () => { while (puffer.length && fuell.test(puffer[0])) puffer.shift(); while (puffer.length && fuell.test(puffer[puffer.length-1])) puffer.pop(); if (puffer.length) liste.push({art: "fremd", wert: puffer.join(" ")}); puffer = []; };
  t.trim().split(/\s+/).forEach(w => { const k = w.match(/^\u0001(\d+)\u0002$/); if (k){ leeren(); liste.push(marken[+k[1]]); } else if (w === "," || w === "und" || w === "dann" || w === "danach") leeren(); else puffer.push(w); }); leeren();
  const gerichte = [], ersterTag = liste.findIndex(x => x.art === "tag"), erstes = liste.findIndex(x => x.art !== "tag"), vorne = ersterTag >= 0 && ersterTag < erstes; let tag = null, ohne = [];
  liste.forEach(x => {
    if (x.art === "tag"){ tag = essensTag(x.wert); if (!vorne){ ohne.forEach(g => { g.datum = tag; }); ohne = []; } return; }
    const g = x.art === "gericht" ? {name: bekannt[x.wert.replace(/-/g, "-")]?.name || Object.values(bekannt).find(y => y.name.toLowerCase().replace(/-/g, " ") === x.wert.replace(/-/g, " "))?.name || x.wert} : {name: gross(x.wert).replace(/ ([a-zäöü])(\S{3,})/g, (y, a, b) => " " + a.toUpperCase() + b), fremd: true};
    if (vorne) g.datum = tag; else ohne.push(g); gerichte.push(g);
  });
  return {gerichte, personen};
}
function essensbefehl(text, sicher){
  let m; const t = text.trim();
  if (m = t.match(/^rezept (?:für )?(.+?)\s*:\s*(.+)$/i)) return {rezept: m[1], zutaten: m[2]};
  if (!sicher){
    if (/(?:^|\s)(?:termin|kalender|aufgabe|notiz|notiere|rezept|übersetze)|(?:gegessen|gekocht|gemacht)[.!]?$/i.test(t)) return;
    if (m = t.match(/^was (?:gibt es|gibt's|essen wir|esse ich|kochen wir|koche ich)(?= )(.*)$/i)){
      const d = m[1].match(new RegExp(TAGWORT, "i"))?.[0], tag = d && essensTag(d), alle = /woche|nächsten tage|demnächst/i.test(m[1]);
      if (!/essen|koche|mittag|abend/i.test(t) || /\bneues\b/i.test(t)) return;
      const da = geplant().filter(e => alle || e.datum === (tag || iso(new Date())));
      return da.length || alle || tag && tag !== iso(new Date()) ? {frage: da, tag: alle ? null : tag || iso(new Date())} : undefined;
    }
    const nur = /^(?:was|welche zutaten|was alles) (?:brauche|brauchen|muss|müssen|benötige).* für /i.test(t);
    if (/\?$/.test(t) && !nur && !/^kannst du/i.test(t) || /^(?:wer|wie|wo|wann|warum|was|welche)\s/i.test(t) && !nur) return;
    if (/einkaufsliste|einkaufszettel/i.test(t) && !/zutaten|alles|für /i.test(t)) return;
    const wunsch = /\b(?:koch\w*|essen|esse|zutaten|essensplan|speiseplan)\b|\bes gibt\b|\balles für\b|\beinkaufsliste für\b|^einkaufen für\b/i.test(t) || nur;
    const g = gerichteLesen(t); if (!g.gerichte.length) return;
    if (!wunsch && !(g.gerichte.some(x => !x.fremd) && g.gerichte.some(x => x.datum))) return;
    if (!wunsch && /^(?:setze?|lösche?|hake?|wir brauchen|kaufe?)\s/i.test(t)) return;
    if (g.gerichte.every(x => x.fremd) && !/\b(?:koch\w*|zutaten|essensplan|speiseplan)\b|(?:möchte|will|wollen|möchten).*\bessen\b/i.test(t)) return;
    return {...g, nur};
  }
  const g = gerichteLesen(t); return g.gerichte.length ? g : undefined;
}
const geplant = () => termine().filter(e => /^Essen: /.test(e.text) && e.datum >= iso(new Date()));
// Trägt die Zutaten ein. Gleiche Zutaten werden zusammengezählt, vorhandene Einträge ergänzt. Gibt zurück, was sich geändert hat.
function zutatenEintragen(zutaten){
  const aenderungen = [], schon = []; let i = 0;
  zutaten.forEach(z => {
    const da = alleEintraege().filter(e => e.liste === "einkauf" && !e.ok).map(e => ({e, z: zutatLesen(e.text)})).filter(x => schluesselZ(x.z) === schluesselZ(z));
    const gleich = da.find(x => x.z.einheit === z.einheit && x.z.menge && z.menge);
    if (gleich){
      const {id, ...alt} = gleich.e, neu = {...alt, text: zutatText({...z, menge: gleich.z.menge + z.menge})}; aenderungen.push({id, alt, neu}); aendern(id, neu);
    } else if (da.length && (!z.menge || da.some(x => !x.z.menge))) schon.push(z.name);
    else { const id = neueId(), neu = {liste: "einkauf", text: zutatText(z).slice(0, TEXTLAENGE), ok: false, zeit: Date.now() + i++}; aenderungen.push({id, alt: null, neu}); aendern(id, neu); }
  });
  return {aenderungen, schon};
}
function zuruecknehmen(l){ l.forEach(c => { const e = alleEintraege().find(x => x.id === c.id); if (e && e.text === c.neu.text && !e.ok) aendern(c.id, c.alt); }); }
function essensAntwort(frage, p){
  if (p.rezept){ rezeptMerken(p.rezept, p.zutaten); return antworte(frage, `Rezept für ${p.rezept} gemerkt. Es steht bei den Notizen.`, knopf("Zutaten eintragen", () => essensAntwort(p.rezept, {gerichte: [{name: p.rezept}]}))); }
  if (p.frage) return antworte(frage, p.frage.length ? p.frage.map(e => `${gross(tagname(e.datum))}: ${e.text.replace(/^Essen: /, "")}.`).join("\n") : `${p.tag ? gross(tagname(p.tag)) + ": " : ""}Es ist noch kein Essen geplant.`, knopf("Essen planen", zeigeEssen));
  const bekannt = p.gerichte.filter(g => findeGericht(g.name)), fremd = p.gerichte.filter(g => !findeGericht(g.name));
  let personen = p.personen || lager.lies("personen", 2), stand1 = null; const kalender = [];
  if (p.personen) lager.merke("personen", personen);
  const f = fenster("antwort", "ESSEN"), kopf = el("p", "antwort"), leiste = el("div", "personen"), box = el("div"), g = el("div", "gitter"), zahl = el("b");
  f.append(el("p", "frage", frage), kopf);
  if (bekannt.length){
    const setze = n => { personen = Math.max(1, Math.min(30, n)); lager.merke("personen", personen); if (stand1) zuruecknehmen(stand1.aenderungen); if (!p.nur || stand1) eintragenJetzt(); zeichnen(); };
    const minus = knopf("−", () => setze(personen - 1)), mehr = knopf("+", () => setze(personen + 1)); minus.setAttribute("aria-label", "Eine Person weniger"); mehr.setAttribute("aria-label", "Eine Person mehr");
    leiste.append(minus, zahl, mehr); f.append(leiste, box, g);
  }
  const eintragenJetzt = () => { stand1 = zutatenEintragen(zutatenSumme(bekannt, personen).filter(z => !z.vorrat)); };
  const zeichnen = () => {
    if (!bekannt.length) return;
    const alle = zutatenSumme(bekannt, personen); zahl.textContent = `${personen} ${personen === 1 ? "Person" : "Personen"}`; box.textContent = "";
    const ul = el("ul", "zutaten"); alle.filter(z => !z.vorrat).forEach(z => ul.append(el("li", "", zutatText(z)))); box.append(ul);
    if (stand1?.schon.length) box.append(el("p", "leise", `Stand schon auf der Liste: ${stand1.schon.join(", ")}.`));
    const vor = alle.filter(z => z.vorrat); if (vor.length){
      box.append(el("p", "leise", "Hast du das noch da? Antippen, wenn es fehlt:")); const v = el("div", "chips");
      vor.forEach(z => { const b = knopf(z.name, () => { zutatenEintragen([{...z, menge: 0}]); b.disabled = true; b.textContent = z.name + " ✓"; }); v.append(b); }); box.append(v);
    }
  };
  if (bekannt.length && !p.nur){
    eintragenJetzt();
    bekannt.concat(fremd).filter(x => x.datum).forEach(x => {
      const text = "Essen: " + x.name; if (termine().some(e => e.datum === x.datum && e.text === text)) return;
      const id = neueId(), neu = {liste: "kalender", text, ok: false, zeit: Date.now(), datum: x.datum}; kalender.push({id, alt: null, neu}); aendern(id, neu);
    });
  }
  const liste = l => l.map(x => x.name + (x.datum ? ` (${tagname(x.datum).split(",")[0]})` : "")).join(", ");
  let satz = "";
  if (bekannt.length) satz = p.nur ? `Für ${liste(bekannt)} brauchst du für ${personen === 1 ? "eine Person" : personen + " Personen"}:` : `Die Zutaten für ${liste(bekannt)} stehen jetzt auf der Einkaufsliste, gerechnet für ${personen === 1 ? "eine Person" : personen + " Personen"}.`;
  if (fremd.length) satz += `${satz ? "\n" : ""}Für ${liste(fremd)} kenne ich die Zutaten noch nicht. Du kannst sie unten eintragen.`;
  kopf.textContent = satz; zeichnen();
  if (bekannt.length){
    if (p.nur){ const b = knopf("Auf die Einkaufsliste", () => { eintragenJetzt(); zeichnen(); b.disabled = true; b.textContent = "Eingetragen ✓"; }); g.append(b); }
    else { const b = knopf("Rückgängig", () => { zuruecknehmen(stand1.aenderungen); zuruecknehmen(kalender); leiste.remove(); box.remove(); b.remove(); kopf.textContent = "Alles wieder zurückgenommen."; }); g.append(b); }
    g.append(knopf("Einkauf öffnen", () => zeigeListe("einkauf")));
  }
  fremd.forEach(x => {
    const z = el("form", "neu rezeptneu"), i = el("input"), b = el("button", "hbtn", "Merken"), s = verweis(`Rezept für ${x.name} suchen`, "https://duckduckgo.com/?kl=de-de&q=" + encodeURIComponent("Rezept " + x.name + " Zutaten 4 Personen"));
    i.placeholder = "500 g Mehl, 3 Eier, Milch"; i.setAttribute("aria-label", `Zutaten für ${x.name}`); i.maxLength = 250; z.append(el("label", "leise", `Zutaten für ${x.name}, 4 Personen, mit Komma getrennt:`), i, b); f.append(z, s);
    z.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return i.focus(); rezeptMerken(x.name, t); essensAntwort(x.name, {gerichte: [x], personen}); };
  });
  const alleZ = bekannt.length ? zutatenSumme(bekannt, personen).filter(z => !z.vorrat).map(zutatText).join(", ") : "";
  merken(frage, satz + (alleZ ? "\n" + alleZ : "")); sprechen(p.nur ? satz + "\n" + alleZ : satz);
}
function rezeptMerken(name, zutaten){
  const alt = alleEintraege().find(e => e.liste === "notizen" && e.text.toLowerCase().startsWith(`rezept ${name.toLowerCase()}:`));
  aendern(alt ? alt.id : neueId(), {liste: "notizen", text: `Rezept ${name}: ${zutaten}`.slice(0, TEXTLAENGE), ok: false, zeit: Date.now()});
}
function zeigeEssen(){
  const f = fenster("essen", "ESSEN"), z = el("form", "neu"), i = el("input"), b = el("button", "hbtn", "Planen"), plan = el("div"), alle = el("details"), ch = el("div", "chips");
  i.id = "gericht"; i.placeholder = "morgen Lasagne, Freitag Chili"; i.setAttribute("aria-label", "Was möchtest du kochen?"); plan.id = "essensplan";
  z.append(i, b); f.append(el("p", "leise", "Was möchtest du kochen? Die Zutaten kommen auf die Einkaufsliste."), z, plan, alle);
  const namen = [...new Set([...Object.values(eigeneRezepte()).map(x => x.name), ...Object.keys(REZEPTE).map(x => x.split("|")[0].trim())])].sort((a, c) => a.localeCompare(c, "de"));
  alle.append(el("summary", "", `Gerichte, die ich kenne (${namen.length})`), ch);
  namen.forEach(n => ch.append(knopf(n, () => { i.value += (i.value.trim() ? ", " : "") + n; $("inhalt").scrollTop = 0; })));
  z.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return i.focus(); i.blur(); const p = essensbefehl(t, true); if (p) essensAntwort(t, p); };
  essenZeichnen();
}
function essenZeichnen(){
  const box = $("essensplan"); if (!box) return; box.textContent = "";
  const l = geplant(); box.append(el("h3", "", "Geplant")); if (!l.length) box.append(el("p", "leise", "Noch nichts geplant."));
  l.forEach(e => { const p = el("div", "punkt termin"), w = el("button", "", "×"), n = e.text.replace(/^Essen: /, ""); w.type = "button"; w.setAttribute("aria-label", "Löschen: " + n); w.onclick = () => aendern(e.id, null);
    p.append(el("b", "", vonIso(e.datum).toLocaleDateString("de-DE", {weekday:"short", day:"2-digit", month:"2-digit"})), el("span", "", n), w); box.append(p); });
}

/* ---------- Antworten ohne Konto ---------- */
const HILFE = "Das kannst du zum Beispiel sagen:\nSetz Milch und Eier auf die Einkaufsliste.\nWas steht auf der Einkaufsliste?\nHake Milch ab.\nIch möchte morgen Lasagne und Freitag Chili kochen.\nTermin morgen 15 Uhr Zahnarzt.\nWas steht heute an?\nWie wird das Wetter morgen?\nÜbersetze ins Englische: Guten Morgen.\nWer war Marie Curie?\nWas ist 15 mal 7?";
const WITZE = ["Was ist orange und läuft durch den Wald? Eine Wanderine.","Was macht ein Pirat am Computer? Er drückt die Enter-Taste.","Was ist grün und steht vor der Tür? Ein Klopfsalat.","Treffen sich zwei Magneten. Sagt der eine: Was soll ich heute bloß anziehen?","Was liegt am Strand und spricht undeutlich? Eine Nuschel.","Warum können Geister so schlecht lügen? Weil man durch sie hindurchsieht.","Wie nennt man einen Bumerang, der nicht zurückkommt? Stock.","Was sagt ein großer Stift zum kleinen Stift? Wachs mal, Stift.","Was ist braun, klebrig und läuft durch die Wüste? Ein Karamel.","Geht ein Cowboy zum Friseur. Kommt er wieder raus, ist sein Pony weg.","Was ist weiß und stört beim Essen? Eine Lawine.","Was macht eine Wolke, wenn es juckt? Sie sucht einen Wolkenkratzer."];
const FAKTEN = ["Kraken haben drei Herzen und blaues Blut. Zwei Herzen versorgen die Kiemen, eins den restlichen Körper.","Honig verdirbt bei guter Lagerung praktisch nicht, weil er so wenig Wasser enthält, dass Bakterien darin nicht wachsen.","Ein Tag auf der Venus dauert länger als ein Jahr auf der Venus: 243 Erdtage für eine Drehung, 225 für eine Runde um die Sonne.","Botanisch gesehen sind Bananen Beeren, Erdbeeren aber nicht.","Der Eiffelturm wird im Sommer einige Zentimeter höher, weil sich das Metall bei Wärme ausdehnt.","Wombats machen würfelförmigen Kot. So rollt er nicht weg, wenn sie ihr Revier markieren.","Am Kölner Dom wurde mit langer Pause gut 600 Jahre gebaut, von 1248 bis 1880.","Das Licht der Sonne braucht gut acht Minuten bis zur Erde.","Das Herz eines Blauwals wiegt etwa so viel wie ein kleines Klavier, rund 180 Kilogramm.","Giraffen haben genauso viele Halswirbel wie Menschen, nämlich sieben.","Seepferdchen werden vom Männchen ausgetragen.","Schall ist im Wasser mehr als viermal so schnell wie in der Luft."];
const GERICHTE = ["Nudeln mit Tomaten und Feta:\nNudeln kochen. Kirschtomaten mit Knoblauch in Öl anbraten, bis sie platzen. Feta hineinbröseln, Nudeln unterheben, mit Pfeffer abschmecken.","Kartoffelpfanne mit Spiegelei:\nGekochte Kartoffeln in Scheiben mit Zwiebeln knusprig braten, salzen. Spiegeleier braten und darauflegen.","Gebratener Reis:\nGekochten Reis vom Vortag mit Gemüse kräftig anbraten. Verquirltes Ei dazugeben, stocken lassen, mit Sojasoße würzen.","Linsensuppe:\nZwiebel, Möhre und Kartoffel würfeln, anbraten. Rote Linsen und Brühe dazu, 20 Minuten kochen. Mit einem Spritzer Essig abschmecken.","Wraps:\nFladen kurz erwärmen, mit Frischkäse bestreichen, mit Salat, Paprika, Mais und Käse füllen und einrollen.","Ofengemüse mit Kräuterquark:\nKartoffeln, Möhren und Paprika klein schneiden, mit Öl und Salz mischen, 35 Minuten bei 200 Grad backen. Dazu Quark mit Kräutern und Salz.","Pfannkuchen:\n250 g Mehl, 500 ml Milch, 3 Eier und eine Prise Salz verrühren, 10 Minuten ruhen lassen, dünn in der Pfanne ausbacken. Herzhaft oder süß füllen.","Chili sin Carne:\nZwiebel, Knoblauch und Paprika anbraten. Kidneybohnen, Mais und stückige Tomaten dazu, mit Chili und Kreuzkümmel 20 Minuten köcheln.","Spinat-Gnocchi:\nGnocchi in Butter goldbraun braten. Rahmspinat erwärmen, mit Muskat würzen, Gnocchi unterheben, Käse darüber.","Flammkuchen:\nFertigen Teig mit Schmand bestreichen, Zwiebelringe und Speck oder Lauch darauf, 12 Minuten bei 220 Grad backen."];
const zuletzt = {};
function zufall(art, l){ let i; do i = Math.floor(Math.random()*l.length); while (i === zuletzt[art]); zuletzt[art] = i; return l[i]; }
// "Was ist 15 mal 7?", "20 Prozent von 80", "(3 + 4) * 2"
function rechnen(text){
  let t = " " + text.toLowerCase().replace(/[?=!]|\.$/g, " ") + " ";
  t = t.replace(/ (?:was|wie ?viel|ist|sind|ergibt|ergeben|macht|gibt|rechne|berechne|aus|bitte)(?= )/g, " ").replace(/ mal /g, "*").replace(/ plus /g, "+").replace(/ minus /g, "-").replace(/ (?:geteilt )?durch /g, "/").replace(/ hoch /g, "^").replace(/(\d)\s*[x×·]\s*(?=\d)/g, "$1*").replace(/[÷:]/g, "/").replace(/(?:%| prozent) von /g, "*0.01*").replace(/(\d)\.(?=\d{3}(?!\d))/g, "$1").replace(/(\d),(?=\d)/g, "$1.").replace(/\s+/g, "");
  if (!/^[\d.+\-*/^()]+$/.test(t) || !/\d\)*[+\-*/^]\(*-?\d/.test(t)) return null;
  let i = 0;
  const wert = () => { if (t[i] === "-"){ i++; return -wert(); } if (t[i] === "("){ i++; const v = summe(); if (t[i++] !== ")") throw 0; return v; } const m = t.slice(i).match(/^\d+(?:\.\d+)?/); if (!m) throw 0; i += m[0].length; return +m[0]; };
  const hoch = () => { const a = wert(); if (t[i] === "^"){ i++; return a ** hoch(); } return a; };
  const produkt = () => { let a = hoch(); while (t[i] === "*" || t[i] === "/"){ const o = t[i++], b = hoch(); a = o === "*" ? a*b : a/b; } return a; };
  const summe = () => { let a = produkt(); while (t[i] === "+" || t[i] === "-"){ const o = t[i++], b = produkt(); a = o === "+" ? a+b : a-b; } return a; };
  try { const v = summe(); if (i < t.length) return null; return Number.isFinite(v) ? `Das ergibt ${(+v.toPrecision(12)).toLocaleString("de-DE", {maximumFractionDigits: 6})}.` : "Durch null kann man nicht teilen."; } catch(e){ return null; }
}
// Übersetzen über MyMemory (kostenlos, ohne Konto)
const SPRACHEN = {englisch:"en",türkisch:"tr",spanisch:"es",französisch:"fr",italienisch:"it",deutsch:"de",polnisch:"pl",russisch:"ru",ukrainisch:"uk",niederländisch:"nl",holländisch:"nl",portugiesisch:"pt",griechisch:"el",arabisch:"ar",kroatisch:"hr",rumänisch:"ro"};
function uebersetzbefehl(text){
  const S = `(${Object.keys(SPRACHEN).join("|")})(?:e|en)?`; let m;
  if (m = text.match(new RegExp(`^(?:bitte\\s+)?übersetze?\\s+(?:mir\\s+)?(?:bitte\\s+)?(?:ins|in|auf)\\s+(?:das\\s+)?${S}\\s*[:,]?\\s+(.+)$`, "i"))) return {ziel: SPRACHEN[m[1].toLowerCase()], was: m[2]};
  if (m = text.match(new RegExp(`^(?:bitte\\s+)?(?:übersetze?|was (?:heißt|bedeutet)|wie (?:heißt|sagt man))\\s+(?:mir\\s+)?(.+?)\\s+(?:ins|in|auf)\\s+(?:das\\s+)?${S}[?.!]*$`, "i"))) return {ziel: SPRACHEN[m[2].toLowerCase()], was: m[1]};
}
const verweis = (text, url) => { const a = el("a", "hbtn", text); a.href = url; a.target = "_blank"; a.rel = "noopener"; return a; };
async function uebersetzen(frage, u){
  const f = fenster("antwort", "ÜBERSETZEN"), g = el("div", "gitter"), a = el("p", "antwort", "Einen Moment …"); f.append(el("p", "frage", frage), a, g);
  g.append(verweis("Google Übersetzer", `https://translate.google.com/?sl=auto&tl=${u.ziel}&op=translate&text=${encodeURIComponent(u.was)}`));
  try {
    if (new TextEncoder().encode(u.was).length > 480) throw 0;
    const d = await hole(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(u.was)}&langpair=${u.ziel === "de" ? "Autodetect" : "de"}|${u.ziel}`), t = d.responseData?.translatedText;
    if (+d.responseStatus !== 200 || !t || d.quotaFinished) throw 0;
    if (!a.isConnected) return;
    a.textContent = t; f.append(el("p", "leise", "Automatische Übersetzung von MyMemory, bitte kurz prüfen.")); merken(frage, t); sprechen(t, false, u.ziel);
    if (kannSprechen) g.prepend(knopf("Vorlesen", () => sprechen(t, true, u.ziel)));
  } catch(e){ if (a.isConnected) a.textContent = "Das klappt hier gerade nicht. Tippe auf Google Übersetzer, dort geht es ohne Konto."; }
}
// Wissensfragen beantwortet Wikipedia. Wer ein Claude-Konto hat, kann den Knopf dafür einschalten.
let mitClaude = lager.lies("claude", lager.lies("verlauf", []).some(v => /^An Claude/.test(v.a)));
const thema = t => t.replace(/[?!.]+$/, "").replace(/^(?:kannst du mir sagen|weißt du|sag mir|erkläre? mir|erkläre?|erzähle? mir (?:etwas |was )?(?:über|von)|was weißt du über)[ ,]+/i, "")
  .replace(/^(?:wer|was|wie|wo|wann|warum|wieso|weshalb|woher|wohin|welche[rsnm]?|wieviel|wieviele)\s+/i, "").replace(/^(?:viele?|bedeutet|heißt|ist|sind|war|waren|wurden?|liegt|hat|haben|gibt es|macht)\s+/i, "").replace(/^(?:ein|eine|einen|der|die|das|den|dem)\s+/i, "").trim();
async function wissen(text){
  const f = fenster("antwort", "SCHWIMMBUTZ"), a = el("p", "antwort", "Ich schaue nach …"), g = el("div", "gitter"), frageForm = /\?$/.test(text) || /^(?:wer|was|wie|wo|wann|warum|wieso|weshalb|woher|welche\S*|ist|sind|erklär\S*|erzähl\S*|kannst du mir sagen|weißt du|sag mir)\s/i.test(text);
  f.append(el("p", "frage", text), a, g);
  let antwort = "Das habe ich nicht verstanden. Sag „Hilfe“, dann zeige ich dir, was ich kann.";
  if (frageForm){
    antwort = "Dazu habe ich nichts gefunden. Tippe auf „Im Web suchen“, das geht ohne Konto.";
    try {
      const d = await hole("https://de.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&generator=search&gsrlimit=1&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exsentences=3&gsrsearch=" + encodeURIComponent(thema(text) || text));
      const s = d.query?.pages?.[0]; if (!a.isConnected) return;
      if (s?.extract){ antwort = s.extract.replace(/\s*\n+\s*/g, " ").replace(/,?\s*\[[^\]]*\]\s*(?=[,;)]|)/g, " ").replace(/\s+([,;.)])/g, "$1").replace(/\s{2,}/g, " ").trim(); g.append(verweis("Mehr bei Wikipedia", s.fullurl)); f.insertBefore(el("p", "leise", `Dazu steht bei Wikipedia unter „${s.title}“:`), a); }
    } catch(e){ antwort = "Das kann ich gerade nicht nachschauen. Hast du Internet?"; }
    if (!a.isConnected) return;
  }
  a.textContent = antwort; merken(text, antwort); const laut = antwort.replace(/\s*\([^()]*\)/g, ""); sprechen(laut);   // ohne Klammern vorlesen
  g.append(verweis("Im Web suchen", "https://duckduckgo.com/?kl=de-de&q=" + encodeURIComponent(text)));
  if (kannSprechen) g.append(knopf("Vorlesen", () => sprechen(laut, true)));
  if (mitClaude) g.append(verweis("Claude fragen", "https://claude.ai/new?q=" + encodeURIComponent(text)));
  const u = el("button", "umschalter", mitClaude ? "Claude-Knopf ausblenden" : "Ich habe ein Claude-Konto"); u.type = "button";
  u.onclick = () => { mitClaude = !mitClaude; lager.merke("claude", mitClaude); u.remove(); if (mitClaude) g.append(verweis("Claude fragen", "https://claude.ai/new?q=" + encodeURIComponent(text))); else [...g.children].find(x => x.textContent === "Claude fragen")?.remove(); };
  f.append(u);
}

/* ---------- Sprechen (wo der Browser es erlaubt, sonst über die Tastatur) ---------- */
const Erkennung = window.SpeechRecognition || window.webkitSpeechRecognition;
let ohr = null, ohrGeht = !!Erkennung;
function hoeren(){
  const r = ohr = new Erkennung(); let text = "", fehler = "";
  r.lang = "de-DE"; r.interimResults = true; r.maxAlternatives = 1;
  r.onresult = e => { text = [...e.results].map(x => x[0].transcript).join(""); $("statustext").textContent = text; };
  r.onerror = e => { fehler = e.error; };
  r.onend = () => {
    if (ohr !== r) return; ohr = null; setZustand("bereit");
    if (text.trim()) return fragen(text);
    if (["not-allowed","service-not-allowed","audio-capture","language-not-supported"].includes(fehler)) ohrGeht = false;
    if (fehler !== "aborted") $("statustext").textContent = ohrGeht ? "NICHTS GEHÖRT – TIPPE NOCHMAL" : "NUTZE DAS MIKROFON AUF DER TASTATUR";
  };
  setZustand("hoert");
  try { r.start(); } catch(e){ ohr = null; ohrGeht = false; setZustand("bereit"); tippen(); }
}
$("kern").onclick = () => {
  if (zustand === "spricht"){ speechSynthesis.cancel(); return setZustand("bereit"); }
  if (ohr) return ohr.stop();
  schliessen(); if (ohrGeht) hoeren(); else tippen();
};
$("eingabe").onsubmit = e => { e.preventDefault(); const t = $("feld").value; if (!t.trim()) return; $("feld").value = ""; $("feld").placeholder = "Frag mich etwas …"; $("feld").blur(); fragen(t); };
$("neu").onclick = () => { ohr?.abort(); if (kannSprechen) speechSynthesis.cancel(); schliessen(); $("feld").value = ""; setZustand("bereit"); };

/* ---------- Start ---------- */
let letzte = performance.now(), bgLetzte = letzte;
function schleife(t){
  requestAnimationFrame(schleife);
  const dt = Math.max(0, Math.min(.05, (t - letzte)/1000)); letzte = t;
  ringZeichnen(dt);
  // Handy: Hintergrund mit 30 Bildern/s; beim Drehen und bei offenem Menü ruht er
  const mobil = MOBIL();
  if (mobil && (ziehen || ziel !== null || Math.abs(tempo) > .3 || $("untermenue").classList.contains("offen"))){ bgLetzte = t; return; }
  if (mobil && t - bgLetzte < 30) return;
  bgZeichnen(t, Math.max(0, Math.min(6, (t - bgLetzte)/16.67))); bgLetzte = t;
}
let altB = innerWidth, altH = innerHeight;
function neuAufbauen(){
  if (innerWidth === altB && innerHeight === altH) return;
  altB = innerWidth; altH = innerHeight; bgAufbau(); layout();  }
addEventListener("resize", () => { clearTimeout(neuAufbauen.t); neuAufbauen.t = setTimeout(neuAufbauen, 120); });


bgAufbau(); ringBauen(); setZustand("bereit");
if (new URLSearchParams(location.search).has("einrichten") && !schluessel) schlossZeigen(true);
else if (gesperrt){ schlossZeigen(false); pruefen(); }
else { verbinden(); pruefen(); }
requestAnimationFrame(schleife);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
navigator.storage?.persist?.().catch?.(() => {});
}
