export function initAlienRaces({ THREE }) {
  const races = [
    {
      id: "xeno",
      raceNum: 1,
      name: "Ксено-розвідник",
      role: "T-2 Розвідка (+50% швидкість, +35% стрибок)",
      stationBonus: "-25% вартість стрибка через браму",
      bodyCol: 0x06b6d4, headCol: 0x22d3ee, packCol: 0x38bdf8, sx: 0.9, sy: 1.2,
      speedMult: 1.5, jumpMult: 1.35, mineMult: 1, dmgMult: 1, foodMult: 1
    },
    {
      id: "golem",
      raceNum: 2,
      name: "Голем-рудокоп",
      role: "T-2 Промисловий бурильник (x2 видобуток руди)",
      stationBonus: "+30% місткість складу руди (6500 т)",
      bodyCol: 0xd97706, headCol: 0xf59e0b, packCol: 0xfbbf24, sx: 1.35, sy: 1.25,
      speedMult: 0.85, jumpMult: 0.85, mineMult: 2, dmgMult: 1, foodMult: 1
    },
    {
      id: "psionic",
      raceNum: 3,
      name: "Псіонік-архітектор",
      role: "T-2 Ментальний навігатор (x2 регенерація)",
      stationBonus: "+20% дохід від торгових угод станції",
      bodyCol: 0x7e22ce, headCol: 0xd946ef, packCol: 0xa855f7, sx: 0.95, sy: 1.12,
      speedMult: 1.15, jumpMult: 1.15, mineMult: 1, dmgMult: 1, foodMult: 2
    },
    {
      id: "symbiont",
      raceNum: 4,
      name: "Симбіонт-біолог",
      role: "T-3 Жива біосфера (x3 синтез кисню та їжі)",
      stationBonus: "-30% витрат кисню та води в секторі",
      bodyCol: 0x15803d, headCol: 0x4ade80, packCol: 0x22c55e, sx: 1.05, sy: 1.05,
      speedMult: 1.1, jumpMult: 1.25, mineMult: 1, dmgMult: 1, foodMult: 3
    },
    {
      id: "ifrit",
      raceNum: 5,
      name: "Іфріт-штурмовик",
      role: "T-3 Бойовий авангард (x3 вогнева міць, +30% швидкість)",
      stationBonus: "+50% броні станції та посилені турелі",
      bodyCol: 0xb91c1c, headCol: 0xf97316, packCol: 0xef4444, sx: 1.15, sy: 1.1,
      speedMult: 1.3, jumpMult: 1.1, mineMult: 1, dmgMult: 3, foodMult: 1
    },
    {
      id: "archon",
      raceNum: 6,
      name: "Архонт-інженер",
      role: "T-2 Технократ (x2 видобуток, +20% швидкість)",
      stationBonus: "-25% витрат руди на крафт запчастин",
      bodyCol: 0x0284c7, headCol: 0xe0f2fe, packCol: 0x38bdf8, sx: 1.0, sy: 1.15,
      speedMult: 1.2, jumpMult: 1.1, mineMult: 2, dmgMult: 1, foodMult: 1
    },
    {
      id: "volt",
      raceNum: 7,
      name: "Вольт-енергетик",
      role: "Гіпер-реактор (+70% швидкість, +40% стрибок)",
      stationBonus: "+25% виходу палива при переробці руди",
      bodyCol: 0xca8a04, headCol: 0xfef08a, packCol: 0xfacc15, sx: 0.85, sy: 1.15,
      speedMult: 1.7, jumpMult: 1.4, mineMult: 1, dmgMult: 1, foodMult: 1
    },
    {
      id: "spectre",
      raceNum: 8,
      name: "Спектр-диверсант",
      role: "T-2 Універсальний фантом (x2 видобуток, x2 атака)",
      stationBonus: "Стелс-маскування станції + 10% знижка на ринку",
      bodyCol: 0x0f172a, headCol: 0xf43f5e, packCol: 0x475569, sx: 1.0, sy: 1.08,
      speedMult: 1.15, jumpMult: 1.15, mineMult: 2, dmgMult: 2, foodMult: 2
    }
  ];

  let idx = 0;

  return {
    getCurrent: () => races[idx],
    getAll: () => races,
    nextRace(onSwitch) {
      idx = (idx + 1) % races.length;
      const r = races[idx];
      if (onSwitch) onSwitch(r);
      const logEl = document.getElementById("log");
      if (logEl) {
        logEl.textContent += `\nРаса [${idx + 1}/8] ${r.name}: ${r.role} | Станція: ${r.stationBonus}`;
        logEl.scrollTop = logEl.scrollHeight;
      }
      return r;
    }
  };
}