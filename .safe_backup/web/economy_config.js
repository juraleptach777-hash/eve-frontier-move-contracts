export const ECONOMY_CONFIG = {
  resources: {
    oxygen: { id: 1, name: "Кисень для життя", basePrice: 15 },
    water: { id: 2, name: "Пити воду", basePrice: 15 },
    waterPure: { id: 3, name: "Вода очищена", basePrice: 20 },
    crystals: { id: 4, name: "Кристали-реактор", basePrice: 35 },
    energyCells: { id: 5, name: "Енергокомірки", basePrice: 45 },
    ore: { id: 6, name: "Руда сира", basePrice: 12 },
    parts: { id: 7, name: "Запчастини", basePrice: 80 },
    fuel: { id: 8, name: "Монопольне паливо", basePrice: 100 }
  },
  gates: {
    1: { name: "Брама Рудна-1", objectId: "0x1f94684510af30a1ad6fa5541e5ca5d15d0632ac254c2c9eb7749f4bce9f5e5e", fee: 50, maxShipClass: 1 },
    2: { name: "Брама Пром-1", objectId: "0x613051013ec383d5cc6233b8455328492d84a293fbfeb9753807fb2ee6047a4d", fee: 250, maxShipClass: 2 },
    3: { name: "Брама Цитадель", objectId: "0x1f94684510af30a1ad6fa5541e5ca5d15d0632ac254c2c9eb7749f4bce9f5e5e", fee: 1000, maxShipClass: 4 }
  },
  shipRecipes: {
    1: { ore: 50, parts: 10 },
    2: { ore: 200, parts: 50 },
    3: { ore: 800, parts: 200 },
    4: { ore: 3000, parts: 1000 }
  },
  suitRecipes: {
    1: { ore: 20, parts: 5 },
    2: { ore: 80, parts: 25 },
    3: { ore: 250, parts: 100 }
  },
  markets: {
    orePlanet: "0x9251fea5d0e5d5dfe528ff68495d88b43469b692dfa2077143a09fd02f40491a",
    industrialStation: "0xdd0a2be26cd3087805d0bddd9bf2e28cd6bc626c3918ce5129dbb711a14f98ae"
  },
  shareExchangeFeePct: 3
};

export function calcDynamicPrice(basePrice, stock) {
  if (stock < 100) return basePrice * 2;
  if (stock > 500) return Math.floor(basePrice / 2);
  return basePrice;
}