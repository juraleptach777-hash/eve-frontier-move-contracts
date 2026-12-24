import { ECONOMY_CONFIG } from "../economy_config.js";

const RPC = "https://fullnode.testnet.sui.io:443";
const DEV_WALLET = "0xfa8862c49e083f965341b66c3186d25a94c5b250133407b201650780b4f8f34b";
const SUI_DECIMALS = 1e9;

const div = document.createElement("div");
div.style.cssText = "position:fixed;right:12px;top:60px;width:240px;background:rgba(10,16,28,0.9);border:1px solid #2b4c7e;border-radius:8px;padding:10px;color:#e0f0ff;font-family:sans-serif;font-size:12px;z-index:999;display:flex;flex-direction:column;gap:5px;";

const saved = localStorage.getItem("my_ship_id") || "";
div.innerHTML = `
  <b style="color:#4da6ff;text-align:center;">🏪 РИНОК ТА P2P-БІРЖА АКЦІЙ</b>
  <div style="display:flex;gap:4px;"><input id="ecoShipId" placeholder="ID корабля (0x...)" style="flex:1;background:#070d17;border:1px solid #36598a;color:#fff;padding:4px;border-radius:4px;font-size:11px;"/><input id="ecoQty" type="number" min="1" value="1" title="Кількість (шт.)" style="width:46px;background:#070d17;border:1px solid #4da6ff;color:#ffd166;padding:4px;border-radius:4px;font-size:11px;text-align:center;"/></div>
  <button id="btnMintShip">1. Створити Легкий корабль</button>
  
  <button id="btnJumpGate">3. Планетарна брама (50 кр)</button>
  <button id="btnBuyCollector">Купити Авто-Колектор (250 кр)</button><button id="btnBuyParts">4. Купити запчастини (Рудна)</button>
  <button id="btnSellOre">5. Продати руду 200% (Пром)</button>
  
  <hr style="border:0;border-top:1px solid #2b4c7e;margin:3px 0;"/>
  <b style="color:#ffd166;text-align:center;">P2P-БІРЖА АКЦІЙ (SUI | 3%)</b>
  <input id="ecoShareObj" placeholder="ID Акції або Лота (0x...)" style="background:#070d17;border:1px solid #6b5b2b;color:#fff;padding:4px;border-radius:4px;font-size:11px;"/>
  <input id="ecoShareSui" type="number" step="0.1" value="0.1" style="background:#070d17;border:1px solid #6b5b2b;color:#fff;padding:4px;border-radius:4px;font-size:11px;"/>
  <button id="btnListShare">7. Продати акцію за SUI</button>
  <button id="btnBuyShare">8. Купити акцію за SUI</button>
  <div id="ecoStatus" style="color:#ffd166;font-size:11px;text-align:center;">Готово до роботи</div>
`;
document.body.appendChild(div);

const getShip = () => {
  const v = document.getElementById("ecoShipId").value.trim();
  if (v) localStorage.setItem("my_ship_id", v);
  return v;
};

const run = fn => {
  document.getElementById("ecoStatus").textContent = window.eco ? "Відправка в Slush..." : "Підключіть гаманець!";
  if (window.eco) fn();
};

if(document.getElementById("btnMintShip")) document.getElementById("btnMintShip").onclick = () => run(() => window.eco.mintShip(1, 1));
if(document.getElementById("btnMintShip")) document.getElementById("btnMintShip").onclick = () => run(() => window.eco.mintShip(1, 1)); if(document.getElementById("btnCraftParts")) document.getElementById("btnCraftParts").onclick = () => run(() => window.eco.craftParts(getShip(), parseInt(document.getElementById("ecoQty")?.value||"1"))); if(document.getElementById("btnCraftCargo")) document.getElementById("btnCraftCargo").onclick = () => run(() => window.eco.craftNewShip(getShip(), 2)); if(document.getElementById("btnCraftMed")) document.getElementById("btnCraftMed").onclick = () => run(() => window.eco.craftNewShip(getShip(), 3)); if(document.getElementById("btnCraftTitan")) document.getElementById("btnCraftTitan").onclick = () => run(() => window.eco.craftNewShip(getShip(), 4));
if(document.getElementById("btnBuyFuel")) document.getElementById("btnBuyFuel").onclick = () => run(() => window.eco.buyFuel(getShip(), parseInt(document.getElementById("ecoQty")?.value||"1")));
if(document.getElementById("btnWarpGate")) document.getElementById("btnWarpGate").onclick = () => { const st = document.getElementById("ecoStatus"); if (window.IS_ON_SURFACE) { st.textContent = "Спочатку злетіть на орбіту!"; return; } if (window.warpToGate) window.warpToGate(); else if (window.shipCtrl?.mesh) window.shipCtrl.mesh.position.set(0, 15, -180); st.textContent = "Ви біля Системної брами! Тисніть стрибок."; };
if(document.getElementById("btnJumpGate")) document.getElementById("btnJumpGate").onclick = () => run(() => window.eco.jumpGate(ECONOMY_CONFIG.gates[1].objectId, getShip()));
if(document.getElementById("btnBuyParts")) document.getElementById("btnBuyParts").onclick = () => run(() => window.eco.buyParts(ECONOMY_CONFIG.markets.orePlanet, getShip(), parseInt(document.getElementById("ecoQty")?.value||"1")));
if(document.getElementById("btnSellOre")) document.getElementById("btnSellOre").onclick = () => run(() => window.eco.sellOre(ECONOMY_CONFIG.markets.industrialStation, getShip(), parseInt(document.getElementById("ecoQty")?.value||"1")));
if(document.getElementById("btnCraftSuit")) document.getElementById("btnCraftSuit").onclick = () => run(() => window.eco.craftSuitSkin(getShip(), "Exo-Suit Alpha", 1));

if(document.getElementById("btnListShare")) document.getElementById("btnListShare").onclick = () => run(() => {
  const shareId = document.getElementById("ecoShareObj").value.trim();
  const mist = Math.floor(parseFloat(document.getElementById("ecoShareSui").value || "0.1") * SUI_DECIMALS);
  window.eco.listShare(shareId, mist, DEV_WALLET);
});

if(document.getElementById("btnBuyShare")) document.getElementById("btnBuyShare").onclick = () => run(() => {
  const listingId = document.getElementById("ecoShareObj").value.trim();
  const mist = Math.floor(parseFloat(document.getElementById("ecoShareSui").value || "0.1") * SUI_DECIMALS);
  window.eco.buyShare(listingId, mist);
});
const hideOldLog = document.createElement('style'); hideOldLog.textContent = '#log { display: none !important; position: fixed !important; left: -9999px !important; }'; document.head.appendChild(hideOldLog);
const hideDevBox = document.createElement('style'); hideDevBox.textContent = 'div[style*="right: 12px"][style*="top: 12px"], div:has(> div > span:contains("GOD MODE")) { display: none !important; }'; document.head.appendChild(hideDevBox); document.querySelectorAll('div').forEach(d => { if (d.textContent.includes('ARCHITECT DEV')) d.style.display = 'none'; });
setTimeout(() => { document.querySelectorAll('button').forEach(b => { if (b.textContent.includes('Варп у Систему')) { b.textContent = 'Варп до Системної брами'; const inp = b.parentElement?.querySelector('input'); if (inp) inp.style.display = 'none'; const nb = b.cloneNode(true); b.replaceWith(nb); nb.onclick = () => { if (window.IS_ON_SURFACE) { window.IS_ON_SURFACE = false; if (window.exitSurface) window.exitSurface(); } if (window.warpToGate) window.warpToGate(); else if (window.shipCtrl?.mesh) window.shipCtrl.mesh.position.set(0, 15, -180); const lg = document.getElementById('log'); if (lg) lg.textContent += '\n[ВАРП] Локальний варп до Системної брами виконано!'; }; } }); }, 600);

setTimeout(() => { document.querySelectorAll('div').forEach(d => { if (d.children.length > 0 && d.children.length < 6 && d.innerText && d.innerText.startsWith('ARCHITECT DEV')) d.style.display = 'none'; }); }, 300);
setTimeout(() => { document.querySelectorAll('span,div').forEach(el => { if (el.childNodes.length === 1 && el.textContent && el.textContent.includes('ARCHITECT DEV')) { const box = el.closest('div[style]'); if (box && box !== document.body) box.style.display = 'none'; } }); }, 400);
setInterval(() => { document.querySelectorAll('button').forEach(b => { if (b.textContent && b.textContent.includes('Варп до Системної брами')) { const box = b.closest('div[style]'); if (box && box !== document.body) box.style.display = 'none'; } }); }, 300);
setInterval(() => { document.querySelectorAll('button').forEach(b => { if (b.textContent && b.textContent.includes('Миттєва Посадка')) { const p = b.parentElement?.parentElement; if (p && p !== document.body) p.style.display = 'none'; } }); }, 300);
setInterval(() => { document.querySelectorAll('button').forEach(b => { if (b.textContent && b.textContent.includes('Миттєва Посадка')) { const p = b.parentElement?.parentElement; if (p && p !== document.body) p.style.cssText = 'display:none!important;opacity:0!important;pointer-events:none!important;'; } }); }, 100); 


setInterval(() => { document.querySelectorAll('button').forEach(b => { if (b.textContent && b.textContent.includes('1. Створити Легкий корабель')) b.remove(); }); const navBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.trim() === 'Навігатор'); if (navBtn && !document.getElementById('tabMapBtn')) { const mapBtn = navBtn.cloneNode(true); mapBtn.id = 'tabMapBtn'; mapBtn.textContent = 'Карта'; navBtn.after(mapBtn); mapBtn.onclick = () => { window._mapHidden = !window._mapHidden; const pm = document.getElementById("planetMapBox"); const sm = document.getElementById("spaceMapBox"); if (pm) pm.style.display = (!window._mapHidden && window.IS_ON_SURFACE) ? "block" : "none"; if (sm) sm.style.display = (!window._mapHidden && !window.IS_ON_SURFACE) ? "block" : "none"; }; const hideBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.trim() === 'Сховати'); if (hideBtn) hideBtn.addEventListener('click', () => { const m = document.getElementById('planetMapBox'); if (m) { window._mapHidden = true; m.style.display = 'none'; } }); } }, 400);
window.toggleFullMap = () => {
  window._fullMap = !window._fullMap;
  ["spaceMapBox", "planetMapBox"].forEach(id => {
    const box = document.getElementById(id);
    const cv = box?.querySelector("canvas");
    if (!box || !cv) return;
    if (window._fullMap) {
      box.style.cssText = "position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,780px);background:rgba(5,10,20,0.97);border:2px solid #38bdf8;border-radius:12px;padding:12px;z-index:2500;font-family:sans-serif;color:#e0f0ff;font-size:13px;box-shadow:0 0 40px rgba(0,0,0,0.9);";
      cv.style.width = "100%"; cv.style.height = "auto"; cv.style.maxHeight = "72vh";
    } else {
      box.style.cssText = "position:fixed;left:12px;top:95px;width:185px;background:rgba(7,13,23,0.9);border:1px solid #2b4c7e;border-radius:8px;padding:7px;z-index:990;font-family:sans-serif;color:#e0f0ff;font-size:11px;";
      cv.style.width = "170px"; cv.style.height = "170px"; cv.style.maxHeight = "";
    }
    if ((id === "spaceMapBox" && !window.IS_ON_SURFACE) || (id === "planetMapBox" && window.IS_ON_SURFACE)) box.style.display = "block";
  });
};
document.addEventListener("keydown", e => { if (e.key.toLowerCase() === "m" && document.activeElement?.tagName !== "INPUT") window.toggleFullMap(); });
setInterval(() => {
  ["spaceMapBox", "planetMapBox"].forEach(id => {
    const box = document.getElementById(id);
    if (box && !box.querySelector(".fullMapBtn")) {
      const btn = document.createElement("button");
      btn.className = "fullMapBtn";
      btn.textContent = "⛶";
      btn.title = "На весь екран (M)";
      btn.style.cssText = "position:absolute;right:6px;top:5px;background:#1e3a5f;color:#38bdf8;border:1px solid #38bdf8;border-radius:4px;padding:1px 5px;cursor:pointer;font-size:11px;";
      btn.onclick = window.toggleFullMap;
      box.appendChild(btn);
    }
  });
}, 400);
setTimeout(() => { document.querySelectorAll('button').forEach(b => { if (b.textContent && b.textContent.includes('1. Створити Легкий корабель')) b.remove(); }); }, 200);


div.id='marketModal';const cm=document.createElement('button');cm.textContent='✕';cm.style.cssText='position:absolute;right:10px;top:10px;background:#1e293b;color:#f87171;border:1px solid #f87171;border-radius:4px;padding:2px 8px;cursor:pointer;';cm.onclick=()=>{div.style.display='none';};div.appendChild(cm);window.toggleMarket=()=>{div.style.display=div.style.display==='none'?'flex':'none';};document.addEventListener('keydown',e=>{if((e.key==='b'||e.key==='B'||e.key==='и'||e.key==='И')&&document.activeElement?.tagName!=='INPUT')window.toggleMarket();});setInterval(()=>{document.querySelectorAll('button').forEach(b=>{const t=(b.textContent||'').trim();if(t==='Економіка'||/^(Скафандр|Колектор|Енергія|Ремонт|Фортеця)$/i.test(t.replace(/^[^\wА-Яа-яІіЇїЄє]+/,'')))b.remove();});const cr=document.getElementById('tabCraftBtn');if(cr&&!document.getElementById('tabMarketBtn')){const mb=cr.cloneNode(true);mb.id='tabMarketBtn';mb.textContent='Ринок';cr.after(mb);mb.onclick=window.toggleMarket;}const mB=document.getElementById('tabMarketBtn');const oc=Array.from(document.querySelectorAll('button')).find(b=>b.id!=='tabCorpBtn'&&(b.textContent||'').includes('Корпорація'));if(mB&&oc&&!document.getElementById('tabCorpBtn')){const cb=mB.cloneNode(true);cb.id='tabCorpBtn';cb.textContent='Корпорація';mB.after(cb);cb.onclick=()=>oc.click();oc.style.display='none';}},350);
document.head.insertAdjacentHTML('beforeend',`<style>#market-panel,.market-panel,[id*='market'],[class*='market']{position:fixed!important;inset:20px!important;width:calc(100vw - 40px)!important;height:calc(100vh - 40px)!important;max-width:none!important;max-height:none!important;z-index:9999!important;overflow-y:auto!important;}</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>#market-panel,.market-panel,[id*='market'],[class*='market']{background:radial-gradient(circle at top,#0f1f3d 0%,#060b14 100%)!important;border:1px solid #00f0ff!important;box-shadow:0 0 35px rgba(0,240,255,0.2),inset 0 0 20px rgba(0,240,255,0.05)!important;border-radius:14px!important;padding:24px 32px!important;font-family:'Segoe UI',Roboto,sans-serif!important;color:#e2e8f0!important;display:grid!important;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))!important;gap:14px 20px!important;align-content:start!important;}#market-panel h2,#market-panel h3,.market-panel h2,.market-panel h3,[id*='market'] h3{grid-column:1/-1!important;color:#00f0ff!important;text-transform:uppercase!important;letter-spacing:1.5px!important;border-bottom:1px solid rgba(0,240,255,0.25)!important;padding-bottom:10px!important;margin:0 0 6px 0!important;text-shadow:0 0 10px rgba(0,240,255,0.5)!important;}#market-panel input,[id*='market'] input{background:rgba(4,9,20,0.85)!important;border:1px solid #1e3a5f!important;color:#38bdf8!important;border-radius:8px!important;padding:12px 14px!important;font-family:monospace!important;font-size:14px!important;outline:none!important;}#market-panel input:focus,[id*='market'] input:focus{border-color:#00f0ff!important;box-shadow:0 0 12px rgba(0,240,255,0.35)!important;}#market-panel button:not([style*='255, 0']):not(.close-btn),[id*='market'] button{background:linear-gradient(135deg,#0284c7 0%,#1d4ed8 100%)!important;border:1px solid #38bdf8!important;border-radius:8px!important;color:#fff!important;font-weight:700!important;padding:12px 16px!important;cursor:pointer!important;transition:all 0.2s ease!important;text-transform:uppercase!important;letter-spacing:0.5px!important;box-shadow:0 4px 15px rgba(2,132,199,0.3)!important;}#market-panel button:hover,[id*='market'] button:hover{transform:translateY(-2px)!important;box-shadow:0 0 20px rgba(0,240,255,0.6)!important;filter:brightness(1.15)!important;}</style>`);
document.body.insertAdjacentHTML('beforeend',`<style>#market-panel[style*='display: none'],.market-panel[style*='display: none'],[id*='market'][style*='display: none'],[class*='market'][style*='display: none']{display:none!important;}#market-panel button:first-of-type,[id*='market'] button:has(span),[id*='market'] .close-btn{position:fixed!important;top:32px!important;right:36px!important;width:38px!important;height:38px!important;padding:0!important;background:linear-gradient(135deg,#ef4444,#b91c1c)!important;border:1px solid #fca5a5!important;z-index:10005!important;display:flex!important;align-items:center!important;justify-content:center!important;font-size:18px!important;}</style><script>document.addEventListener('click',e=>{if(e.target.textContent.trim()==='✕'||e.target.textContent.trim()==='X'||e.target.textContent.trim()==='×'){const p=e.target.closest('[id*="market"],[class*="market"]');if(p)p.style.setProperty('display','none','important');}},true);</script>`);