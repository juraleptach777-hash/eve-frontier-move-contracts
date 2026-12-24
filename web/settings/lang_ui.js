import { GAME_LANGUAGES } from './languages.js';

export function initLanguageSettings() {
  let currentCode = localStorage.getItem('game_lang') || 'uk';
  const isFirstVisit = !localStorage.getItem('game_lang_confirmed');

  const applyLanguage = (code) => {
    const lang = GAME_LANGUAGES.find(l => l.code === code) || GAME_LANGUAGES[0];
    localStorage.setItem('game_lang', lang.code);
    document.documentElement.lang = lang.code;
    document.documentElement.dir = lang.rtl ? 'rtl' : 'ltr';
    const cornerBtn = document.getElementById('Hud-lang-btn') || document.getElementById('hud-lang-btn');
    if (cornerBtn) cornerBtn.textContent = `⚙️ ${lang.code.toUpperCase()}`;
    window.dispatchEvent(new CustomEvent('gameLangChanged', { detail: lang }));
  };

  const cornerBtn = document.createElement('button');
  cornerBtn.id = 'hud-lang-btn';
  cornerBtn.textContent = `⚙️ ${currentCode.toUpperCase()}`;
  Object.assign(cornerBtn.style, {
    position: 'fixed', top: '12px', right: '12px', zIndex: '9998',
    background: '#111827', color: '#38bdf8', border: '1px solid #38bdf8',
    padding: '8px 14px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 0 10px rgba(56, 189, 248, 0.25)', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'
  });
  document.body.appendChild(cornerBtn);

  const showLanguageModal = () => {
    if (document.getElementById('lang-modal-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'lang-modal-overlay';
    Object.assign(overlay.style, {
      position: 'fixed', inset: '0', background: 'rgba(0, 0, 0, 0.75)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: '9999'
    });

    const modal = document.createElement('div');
    Object.assign(modal.style, {
      background: '#0f172a', border: '1px solid #38bdf8', borderRadius: '10px',
      padding: '24px', width: '320px', color: '#f8fafc', textAlign: 'center',
      fontFamily: 'sans-serif', boxShadow: '0 0 20px rgba(56, 189, 248, 0.3)'
    });

    modal.innerHTML = `<h3 style="margin: 0 0 8px 0; color: #38bdf8;">⚙️ Налаштування / Settings</h3><p style="margin: 0 0 16px 0; font-size: 13px; color: #94a3b8;">Оберіть мову інтерфейсу та автоперекладу чату:<br><span style="color:#38bdf8;font-size:11px;">Керування кораблем: WASD / Стрілки + Миша</span></p>`;

    const select = document.createElement('select');
    Object.assign(select.style, {
      width: '100%', padding: '10px', marginBottom: '16px', borderRadius: '6px',
      background: '#1e293b', color: '#fff', border: '1px solid #475569', fontSize: '14px'
    });

    GAME_LANGUAGES.forEach(lang => {
      const opt = document.createElement('option');
      opt.value = lang.code;
      opt.textContent = `${lang.native} (${lang.name})`;
      if (lang.code === currentCode) opt.selected = true;
      select.appendChild(opt);
    });

    select.onchange = (e) => { currentCode = e.target.value; applyLanguage(currentCode); };

    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = 'Продовжити / Confirm';
    Object.assign(confirmBtn.style, {
      width: '100%', padding: '10px', background: '#0284c7', color: '#fff',
      border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold'
    });

    confirmBtn.onclick = () => {
      localStorage.setItem('game_lang_confirmed', 'true');
      applyLanguage(select.value);
      overlay.remove();
    };

    modal.appendChild(select);
    modal.appendChild(confirmBtn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
  };

  cornerBtn.onclick = showLanguageModal;
  applyLanguage(currentCode);
  if (isFirstVisit) showLanguageModal();
}
