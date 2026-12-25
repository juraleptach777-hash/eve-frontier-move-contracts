export function initMarketHD() {
  const m = document.getElementById("marketModal");
  if (!m || m.dataset.hdInit) return;
  m.dataset.hdInit = "1";
  m.style.background = "radial-gradient(circle at top, #0a192f 0%, #030712 100%)";
  m.style.width = "min(94vw, 880px)";
  m.style.boxShadow = "0 0 45px rgba(56, 189, 248, 0.25)";

  const hdBox = document.createElement("div");
  hdBox.style.cssText = "display:flex;flex-direction:column;gap:8px;margin-bottom:8px;padding-top:4px;";
  hdBox.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;padding-right:34px;">
      <b style="color:#38bdf8;font-size:14px;letter-spacing:0.5px;">📊 ГАЛАКТИЧНИЙ БІРЖОВИЙ ТЕРМІНАЛ HD (SUI | 3%)</b>
      <button id="hdMktFull" title="На весь екран" style="background:#0f294a;color:#38bdf8;border:1px solid #38bdf8;border-radius:4px;padding:2px 9px;cursor:pointer;font-weight:bold;">⛶</button>
    </div>
    <div style="display:grid;grid-template-columns:1.65fr 1fr;gap:8px;">
      <div style="background:#020617;border:1px solid #1e3a8a;border-radius:8px;padding:6px;">
        <canvas id="hdMktCanvas" width="920" height="310" style="width:100%;height:auto;display:block;border-radius:4px;"></canvas>
      </div>
      <div style="background:#020617;border:1px solid #1e3a8a;border-radius:8px;padding:8px;font-family:monospace;font-size:11px;display:flex;flex-direction:column;justify-content:space-between;">
        <div style="color:#38bdf8;font-weight:bold;border-bottom:1px solid #1e293b;padding-bottom:4px;">ЖИВІ КОТИРУВАННЯ (LIVE)</div>
        <div style="display:flex;justify-content:space-between;color:#4ade80;"><span>РУДА (ПРОМ)</span><span>148.40</span><span>+12.4%</span></div>
        <div style="display:flex;justify-content:space-between;color:#38bdf8;"><span>ТИТАН СПЛАВ</span><span>312.80</span><span>+6.8%</span></div>
        <div style="display:flex;justify-content:space-between;color:#e879f9;"><span>ГЕЛІЙ-3</span><span>895.00</span><span>+9.1%</span></div>
        <div style="display:flex;justify-content:space-between;color:#f87171;"><span>ПАЛИВО</span><span>98.20</span><span>-2.2%</span></div>
        <div style="display:flex;justify-content:space-between;color:#facc15;"><span>АКЦІЇ ЛОГІСТИКИ</span><span>137.50</span><span>+15.3%</span></div>
        <div style="background:#0f172a;padding:5px;border-radius:4px;color:#94a3b8;font-size:10px;text-align:center;">ІНДЕКС ГАЛАКТИКИ: <b style="color:#4ade80;">18 420.5 ▲</b></div>
      </div>
    </div>
  `;
  m.prepend(hdBox);

  const draw = () => {
    const cv = document.getElementById("hdMktCanvas");
    if (!cv) return;
    const cx = cv.getContext("2d");
    cx.fillStyle = "#020617"; cx.fillRect(0, 0, 920, 310);
    cx.strokeStyle = "rgba(56,189,248,0.14)"; cx.lineWidth = 1;
    for (let x = 0; x < 920; x += 46) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, 310); cx.stroke(); }
    for (let y = 0; y < 310; y += 31) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(920, y); cx.stroke(); }
    const p1 = [], p2 = []; let p = 165;
    for (let i = 0; i < 44; i++) {
      const x = 18 + i * 20;
      const vol = 15 + Math.abs(Math.sin(i * 0.9 + Date.now() * 0.001)) * 68;
      cx.fillStyle = i % 3 === 0 ? "rgba(250,204,21,0.75)" : "rgba(234,179,8,0.42)";
      cx.fillRect(x, 306 - vol, 9, vol);
      const d = (Math.sin(i * 0.75 + Date.now() * 0.0012) + Math.cos(i * 1.35)) * 16;
      const o = p, c = Math.max(40, Math.min(235, p + d)); p = c;
      p1.push({ x: x + 5, y: 280 - c }); p2.push({ x: x + 5, y: 268 - c * 0.85 });
      const up = c >= o;
      cx.strokeStyle = up ? "#38bdf8" : "#e879f9"; cx.fillStyle = up ? "#38bdf8" : "#e879f9";
      cx.beginPath(); cx.moveTo(x + 5, 280 - Math.max(o, c) - 9); cx.lineTo(x + 5, 280 - Math.min(o, c) + 9); cx.stroke();
      cx.fillRect(x, 280 - Math.max(o, c), 10, Math.max(4, Math.abs(c - o)));
    }
    cx.strokeStyle = "#facc15"; cx.lineWidth = 2; cx.beginPath();
    p1.forEach((pt, idx) => idx ? cx.lineTo(pt.x, pt.y) : cx.moveTo(pt.x, pt.y)); cx.stroke();
    cx.strokeStyle = "#c084fc"; cx.lineWidth = 2; cx.beginPath();
    p2.forEach((pt, idx) => idx ? cx.lineTo(pt.x, pt.y) : cx.moveTo(pt.x, pt.y)); cx.stroke();
  };

  draw();
  setInterval(() => { if (m.style.display !== "none") draw(); }, 1500);
  document.getElementById("hdMktFull").onclick = () => {
    window._mktHdFull = !window._mktHdFull;
    m.style.width = window._mktHdFull ? "96vw" : "min(94vw, 880px)";
    m.style.height = window._mktHdFull ? "92vh" : "auto";
    draw();
  };
}