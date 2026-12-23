export function initAlienRaces({ THREE }) {
  const races = [
    {
      id: 'xeno', name: '👽 Зоряний Ксеноморф', role: 'Розвідник (+50% швидкість, +35% стрибок)',
      bodyCol: 0x06b6d4, headCol: 0x22d3ee, packCol: 0x38bdf8, sx: 0.9, sy: 1.2,
      speedMult: 1.5, jumpMult: 1.35, mineMult: 1, dmgMult: 1, foodMult: 1
    },
    {
      id: 'golem', name: '🪨 Кремнієвий Голем', role: 'Шахтар (×2 видобуток ресурсів)',
      bodyCol: 0xd97706, headCol: 0xf59e0b, packCol: 0xfbbf24, sx: 1.35, sy: 1.25,
      speedMult: 0.85, jumpMult: 0.85, mineMult: 2, dmgMult: 1, foodMult: 1
    },
    {
      id: 'psionic', name: '🔮 Псіонік-Кристалоїд', role: 'Мисливець (×2 шкода зброєю)',
      bodyCol: 0x7e22ce, headCol: 0xd946ef, packCol: 0xa855f7, sx: 0.95, sy: 1.12,
      speedMult: 1.15, jumpMult: 1.15, mineMult: 1, dmgMult: 2, foodMult: 1
    },
    {
      id: 'symbiont', name: '🌿 Біо-Симбіонт', role: 'Виживальник (×3 збір біо-їжі)',
      bodyCol: 0x15803d, headCol: 0x4ade80, packCol: 0x22c55e, sx: 1.05, sy: 1.05,
      speedMult: 1.1, jumpMult: 1.25, mineMult: 1, dmgMult: 1, foodMult: 3
    },
    {
      id: 'ifrit', name: '🔥 Плазмовий Іфрит', role: 'Штурмовик (×3 шкода +30% швидкість)',
      bodyCol: 0xb91c1c, headCol: 0xf97316, packCol: 0xef4444, sx: 1.15, sy: 1.1,
      speedMult: 1.3, jumpMult: 1.1, mineMult: 1, dmgMult: 3, foodMult: 1
    },
    {
      id: 'archon', name: '❄️ Кріо-Архонт', role: 'Інженер (×2 видобуток +20% швидкість)',
      bodyCol: 0x0284c7, headCol: 0xe0f2fe, packCol: 0x38bdf8, sx: 1.0, sy: 1.15,
      speedMult: 1.2, jumpMult: 1.1, mineMult: 2, dmgMult: 1, foodMult: 1
    },
    {
      id: 'volt', name: '⚡ Ефірний Вольт', role: 'Пілот-ас (+70% максимальна швидкість)',
      bodyCol: 0xca8a04, headCol: 0xfef08a, packCol: 0xfacc15, sx: 0.85, sy: 1.15,
      speedMult: 1.7, jumpMult: 1.4, mineMult: 1, dmgMult: 1, foodMult: 1
    },
    {
      id: 'spectre', name: '🌑 Тіньовий Спектр', role: 'Універсал (×2 видобуток, ×2 шкода, ×2 їжа)',
      bodyCol: 0x0f172a, headCol: 0xf43f5e, packCol: 0x475569, sx: 1.0, sy: 1.08,
      speedMult: 1.15, jumpMult: 1.15, mineMult: 2, dmgMult: 2, foodMult: 2
    }
  ];

  let idx = 0;

  return {
    getCurrent: () => races[idx],
    nextRace(onSwitch) {
      idx = (idx + 1) % races.length;
      const r = races[idx];
      if (onSwitch) onSwitch(r);
      const logEl = document.getElementById("log");
      if (logEl) {
        logEl.textContent += `\n🧬 [${idx + 1}/8] ${r.name} — ${r.role}`;
        logEl.scrollTop = logEl.scrollHeight;
      }
      return r;
    }
  };
}