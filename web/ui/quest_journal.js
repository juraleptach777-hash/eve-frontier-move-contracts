export function initQuestJournal() {
  const getAllItems = () => {
    const res = { ...JSON.parse(localStorage.getItem("ship_cargo") || "{}") };
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith("planet_store_") || k.startsWith("station_store_")) {
        const obj = JSON.parse(localStorage.getItem(k) || "{}");
        Object.entries(obj).forEach(([n, v]) => { res[n] = (res[n] || 0) + v; });
      }
    });
    return res;
  };

  const POOL = {
    cmd: [
      { t: "Оборона сектору", item: "Оборонна турель", base: 1, rew: { "Гелій-3": 25, "Запчастини": 15 }, cr: 500 },
      { t: "Розширення флоту", item: "Середній крейсер", base: 1, rew: { "Плазма-ізотоп": 40, "Титанова руда": 60 }, cr: 1500 },
      { t: "Важка броня", item: "Важкий ТИТАН", base: 1, rew: { "Плазма-ізотоп": 80, "Гелій-3": 60 }, cr: 3000 }
    ],
    trd: [
      { t: "Постачання заліза", item: "Залізна руда", base: 50, rew: { "Запчастини": 30, "Паливо": 20 }, cr: 350 },
      { t: "Кріо-контракт", item: "Кріо-лід", base: 60, rew: { "Титанова руда": 45, "Енергія для брам": 20 }, cr: 600 },
      { t: "Паливний резерв", item: "Гелій-3", base: 40, rew: { "Плазма-ізотоп": 30, "Запчастини": 40 }, cr: 950 }
    ],
    eng: [
      { t: "Синтез палива", item: "Паливо", base: 20, rew: { "Титанова руда": 40, "Кріо-лід": 30 }, cr: 450 },
      { t: "Партія запчастин", item: "Запчастини", base: 30, rew: { "Гелій-3": 35, "Біомаса": 40 }, cr: 700 },
      { t: "Енергоблоки для брам", item: "Енергія для брам", base: 20, rew: { "Плазма-ізотоп": 45, "Титанова руда": 50 }, cr: 1100 }
    ]
  };

  const NPCS = [
    { key: "cmd", name: "🛡️ Командир Вектор", loc: "Оглядовий місток станції" },
    { key: "trd", name: "💰 Торговець Кай", loc: "Торговий зал станції" },
    { key: "eng", name: "🔧 Інженер Нова", loc: "Інженерний відсік станції" }
  ];

  const getState = () => JSON.parse(localStorage.getItem("dyn_quests_v2") || '{"cmd":{"lvl":1,"idx":0,"accepted":false,"baseHave":0},"trd":{"lvl":1,"idx":0,"accepted":false,"baseHave":0},"eng":{"lvl":1,"idx":0,"accepted":false,"baseHave":0}}');
  const setState = (s) => localStorage.setItem("dyn_quests_v2", JSON.stringify(s));

  const box = document.createElement("div");
  box.id = "questModal";
  box.style.cssText = "display:none;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(94vw,660px);max-height:86vh;overflow-y:auto;background:rgba(6,12,24,0.98);border:2px solid #f59e0b;border-radius:12px;padding:14px;z-index:2720;color:#e0f0ff;font-family:sans-serif;font-size:12px;box-shadow:0 0 40px rgba(0,0,0,0.95);";
  document.body.appendChild(box);

  window.acceptNpcQuest = (npcKey) => {
    const items = getAllItems();
    const st = getState();
    const cur = st[npcKey];
    const tpl = POOL[npcKey][cur.idx % POOL[npcKey].length];
    cur.accepted = true;
    cur.baseHave = items[tpl.item] || 0;
    setState(st);
    const lg = document.getElementById("log");
    if (lg) lg.textContent += `\n[КОНТРАКТ] Прийнято завдання "${tpl.t}" (Ранг ${cur.lvl})!`;
    render();
  };

  window.claimDynQuest = (npcKey) => {
    const items = getAllItems();
    const st = getState();
    const cur = st[npcKey];
    if (!cur.accepted) return;
    const tpl = POOL[npcKey][cur.idx % POOL[npcKey].length];
    const need = tpl.base * cur.lvl;
    const progress = Math.max(0, (items[tpl.item] || 0) - (cur.baseHave || 0));
    if (progress < need) return;

    const sh = JSON.parse(localStorage.getItem("ship_cargo") || "{}");
    const rList = [];
    Object.entries(tpl.rew).forEach(([k, v]) => {
      const bonus = v * cur.lvl;
      sh[k] = (sh[k] || 0) + bonus;
      rList.push(`${k}: +${bonus}`);
    });
    localStorage.setItem("ship_cargo", JSON.stringify(sh));
    const crAdd = tpl.cr * cur.lvl;
    localStorage.setItem("player_credits", String(Number(localStorage.getItem("player_credits") || 1000) + crAdd));

    const nextIdx = (cur.idx + 1) % POOL[npcKey].length;
    st[npcKey] = { lvl: cur.lvl + 1, idx: nextIdx, accepted: false, baseHave: 0 };
    setState(st);

    const lg = document.getElementById("log");
    if (lg) lg.textContent += `\n[КВЕСТ] Здано "${tpl.t}"! Нагорода: +${crAdd} кр, ${rList.join(", ")}. Поверніться на станцію за новим завданням!`;
    render();
  };

  const render = () => {
    const items = getAllItems();
    const st = getState();
    const rows = NPCS.map(n => {
      const cur = st[n.key];
      const tpl = POOL[n.key][cur.idx % POOL[n.key].length];
      const need = tpl.base * cur.lvl;
      const crAdd = tpl.cr * cur.lvl;
      const rewStr = `+${crAdd} кр, ` + Object.entries(tpl.rew).map(([k, v]) => `${k}: +${v * cur.lvl}`).join(", ");

      if (!cur.accepted) {
        return `<div style="background:#0a1120;border:1px dashed #475569;border-radius:8px;padding:10px 12px;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;gap:10px;"><div><span style="color:#fbbf24;font-size:11px;font-weight:bold;">${n.name}</span> <span style="color:#64748b;font-size:10px;">(${n.loc})</span><div style="color:#94a3b8;font-size:12px;margin-top:3px;">🔒 Контракт Рангу ${cur.lvl} очікує на станції. Пристикуйтесь [F] та поговоріть з NPC [E].</div></div><span style="color:#64748b;font-size:11px;white-space:nowrap;">Не взято</span></div>`;
      }

      const prog = Math.min(need, Math.max(0, (items[tpl.item] || 0) - (cur.baseHave || 0)));
      const ready = prog >= need;
      const pct = Math.round((prog / need) * 100);
      const actBtn = ready
        ? `<button onclick="window.claimDynQuest('${n.key}')" style="background:#16a34a;color:#fff;border:none;border-radius:5px;padding:6px 11px;cursor:pointer;font-weight:bold;font-size:11px;">🎁 Забрати</button>`
        : `<span style="color:#38bdf8;font-size:11px;font-weight:bold;">${prog} / ${need}</span>`;
      return `<div style="background:#0f172a;border:1px solid ${ready ? "#22c55e" : "#1e293b"};border-radius:8px;padding:9px 11px;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;gap:10px;"><div style="flex:1;"><div style="display:flex;justify-content:space-between;"><span style="color:#fbbf24;font-size:11px;font-weight:bold;">${n.name}</span><span style="color:#38bdf8;font-size:10px;font-weight:bold;">РАНГ: ${cur.lvl}</span></div><b style="color:#f8fafc;font-size:13px;">${tpl.t}</b><div style="color:#cbd5e1;font-size:11px;margin-top:2px;">Ціль: <b>${tpl.item} (+${need} од.)</b></div><div style="color:#38bdf8;font-size:10px;margin-top:3px;">Нагорода: ${rewStr}</div><div style="height:4px;background:#050a14;border-radius:2px;margin-top:5px;overflow:hidden;"><div style="width:${pct}%;height:100%;background:${ready ? "#22c55e" : "#38bdf8"};"></div></div></div><div>${actBtn}</div></div>`;
    }).join("");

    box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><b style="color:#fbbf24;font-size:14px;">📜 ЖУРНАЛ КОНТРАКТІВ (ПРИЙМАЮТЬСЯ У NPC НА СТАНЦІЇ)</b><button id="closeQuestBtn" style="background:#1e293b;color:#f87171;border:1px solid #f87171;border-radius:4px;padding:2px 9px;cursor:pointer;font-weight:bold;">✕</button></div><div>${rows}</div>`;
    box.querySelector("#closeQuestBtn").onclick = () => { box.style.display = "none"; };
  };

  setInterval(() => {
    const accBtn = document.getElementById("accNpcBtn");
    if (accBtn && !accBtn.dataset.wired) {
      accBtn.dataset.wired = "1";
      const modal = accBtn.parentElement;
      const titleTxt = modal?.querySelector("b")?.textContent || "";
      const key = titleTxt.includes("Вектор") ? "cmd" : titleTxt.includes("Кай") ? "trd" : "eng";
      const st = getState(), cur = st[key];
      const tpl = POOL[key][cur.idx % POOL[key].length];
      const reqDiv = modal.querySelector("div[style*='border:1px solid #1e3a5f']");
      if (reqDiv) reqDiv.innerHTML = `📜 <b>Контракт (Ранг ${cur.lvl}):</b> ${tpl.t} — здобути/скрафтити <b>${tpl.item} (${tpl.base * cur.lvl} од.)</b>`;
      accBtn.style.background = cur.accepted ? "#15803d" : "#0284c7";
      accBtn.textContent = cur.accepted ? "✅ Контракт активний у журналі [J]" : "🤝 Прийняти контракт у NPC";
      accBtn.onclick = () => {
        if (!cur.accepted) {
          window.acceptNpcQuest(key);
          accBtn.style.background = "#15803d";
          accBtn.textContent = "✅ Контракт активний у журналі [J]";
        }
      };
    }
  }, 250);

  window.toggleQuests = () => { box.style.display = box.style.display === "none" ? "block" : "none"; if (box.style.display === "block") render(); };
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && box.style.display === "block") box.style.display = "none";
    if ((e.key === "j" || e.key === "J" || e.key === "о" || e.key === "О") && document.activeElement?.tagName !== "INPUT") window.toggleQuests();
  });

  setInterval(() => {
    const corpBtn = document.getElementById("tabCorpBtn") || document.getElementById("tabMarketBtn");
    if (corpBtn && !document.getElementById("tabQuestBtn")) {
      const qb = corpBtn.cloneNode(true); qb.id = "tabQuestBtn"; qb.textContent = "Квести";
      corpBtn.after(qb); qb.onclick = window.toggleQuests;
    }
  }, 400);
}