const initWindowManager = () => {
  setTimeout(() => {
    const allDivs = Array.from(document.querySelectorAll("body > div"));
    const windows = [];

    allDivs.forEach((el) => {
      const txt = el.innerText || "";
      let title = "";
      if (txt.includes("ОРБІТА:") || txt.includes("ПЛАНЕТА:") || txt.includes("СИСТЕМА #")) title = "Навігатор";
      else if (txt.includes("ЕКОНОМІКА")) title = "Економіка";
      else if (txt.includes("Зоряний") || txt.includes("Скафандр")) title = "Системи";
      else if (el.id === "log" || txt.includes("Модульний рушій")) title = "Журнал";

      if (title) {
        el.dataset.winTitle = title;
        windows.push(el);
      }
    });

    if (windows.length === 0) return;

    const bar = document.createElement("div");
    bar.style.cssText = "position:fixed;top:12px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.94);border:1px solid #475569;border-radius:8px;padding:4px 8px;display:flex;gap:5px;align-items:center;z-index:1000;font-family:sans-serif;font-size:11px;";
    document.body.appendChild(bar);

    let activeIdx = -1;

    const showWindow = (idx) => {
      activeIdx = idx;
      windows.forEach((w, j) => {
        if (idx === -1) w.style.display = "flex";
        else if (idx === -2) w.style.display = "none";
        else w.style.display = (j === idx) ? "flex" : "none";
      });
      renderTabs();
    };

    const renderTabs = () => {
      bar.innerHTML = '<span style="color:#94a3b8;font-weight:bold;margin-right:4px;">[Tab] Вікна:</span>';

      const makeBtn = (label, idx, activeColor) => {
        const b = document.createElement("button");
        b.textContent = label;
        const isAct = activeIdx === idx;
        b.style.cssText = "border:0;padding:4px 9px;border-radius:4px;cursor:pointer;font-weight:bold;color:#fff;background:" + (isAct ? activeColor : "#1e293b");
        b.onclick = () => showWindow(idx);
        bar.appendChild(b);
      };

      makeBtn("Усі", -1, "#0284c7");
      windows.forEach((w, i) => makeBtn(w.dataset.winTitle, i, "#0369a1"));
      makeBtn("Сховати", -2, "#475569");
    };

    renderTabs();

    window.addEventListener("keydown", (e) => {
      if (e.key === "Tab" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "SELECT") {
        e.preventDefault();
        let next = activeIdx + 1;
        if (next >= windows.length) next = -1;
        showWindow(next);
      }
    });
  }, 500);
};

initWindowManager();