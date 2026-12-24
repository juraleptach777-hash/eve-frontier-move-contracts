import { ECONOMY_CONFIG } from "../economy_config.js";

const RPC = "https://sui.io";
const DEV_WALLET = "0xfa8862c49e083f965341b66c3186d25a94c5b250133407b201650780b4f8f34b";
const SUI_DECIMALS = 1e9;

const div = document.createElement("div");
div.style.cssText = "position:fixed;right:12px;top:60px;width:240px;background:rgba(10,16,28,0.9);border:1px solid #2b4c7e;border-radius:8px;padding:10px;color:#e0f0ff;font-family:sans-serif;font-size:12px;z-index:999;display:flex;flex-direction:column;gap:5px;";

const saved = localStorage.getItem("my_ship_id") || "";
div.innerHTML = `
  <b style="color:#4da6ff;text-align:center;">ЕКОНОМІКА & ЛОГІСТИКА</b>
  <input id="ecoShipId" value="${saved}" placeholder="ID корабля (0x...)" style="background:#070d17;border:1px solid #36598a;color:#fff;padding:4px;border-radius:4px;font-size:11px;"/>
  <button id="btnMintShip">1. Створити Легкий корабль</button>
  <button id="btnBuyFuel">2. Монопольне паливо (100 кр)</button>
  <button id="btnJumpGate">3. Планетарна брама (50 кр)</button>
  <button id="btnBuyParts">4. Купити запчастини (Рудна)</button>
  <button id="btnSellOre">5. Продати руду 200% (Пром)</button>
  <button id="btnCraftSuit">6. Крафт NFT-скафандра</button>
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

document.getElementById("btnMintShip").onclick = () => run(() => window.eco.mintShip(1, 1));
document.getElementById("btnBuyFuel").onclick = () => run(() => window.eco.buyFuel(getShip(), 1));
document.getElementById("btnJumpGate").onclick = () => run(() => window.eco.jumpGate(ECONOMY_CONFIG.gates[1].objectId, getShip()));
document.getElementById("btnBuyParts").onclick = () => run(() => window.eco.buyParts(ECONOMY_CONFIG.markets.orePlanet, getShip(), 1));
document.getElementById("btnSellOre").onclick = () => run(() => window.eco.sellOre(ECONOMY_CONFIG.markets.industrialStation, getShip(), 1));
document.getElementById("btnCraftSuit").onclick = () => run(() => window.eco.craftSuitSkin(getShip(), "Exo-Suit Alpha", 1));

document.getElementById("btnListShare").onclick = () => run(() => {
  const shareId = document.getElementById("ecoShareObj").value.trim();
  const mist = Math.floor(parseFloat(document.getElementById("ecoShareSui").value || "0.1") * SUI_DECIMALS);
  window.eco.listShare(shareId, mist, DEV_WALLET);
});

document.getElementById("btnBuyShare").onclick = () => run(() => {
  const listingId = document.getElementById("ecoShareObj").value.trim();
  const mist = Math.floor(parseFloat(document.getElementById("ecoShareSui").value || "0.1") * SUI_DECIMALS);
  window.eco.buyShare(listingId, mist);
});