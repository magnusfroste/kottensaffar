// THE CONTENT OF THE APP: the shop's things, the three games and their recorded lines
// (ljud/<id>.mp3, texts in ljud/lines.json). app.js is the engine.
//
// Every thing has a picture in bilder/<id>.svg, a Swedish name for the adult (the child never needs to
// read it), its shelf (frukt, gronsak, brod; milk only in the shop) and a price of 1–5 coins.

export const APP = {
  title: 'Kottens affär',
  storageKey: 'kottensaffar',
};

export const THINGS = {
  apple: { name: 'äpple', shelf: 'frukt', price: 2 },
  banan: { name: 'banan', shelf: 'frukt', price: 1 },
  paron: { name: 'päron', shelf: 'frukt', price: 2 },
  apelsin: { name: 'apelsin', shelf: 'frukt', price: 3 },
  morot: { name: 'morot', shelf: 'gronsak', price: 1 },
  tomat: { name: 'tomat', shelf: 'gronsak', price: 2 },
  gurka: { name: 'gurka', shelf: 'gronsak', price: 3 },
  bulle: { name: 'bulle', shelf: 'brod', price: 2 },
  mjolk: { name: 'mjölk', shelf: 'brod', price: 4 },
  brod: { name: 'bröd', shelf: 'brod', price: 5 },
};

// The shelves, top to bottom. The sign is two pictures, so the child never needs the word.
export const SHELVES = {
  frukt: { name: 'Frukt', sign: ['apple', 'banan'], hint: 'hint-frukt' },
  gronsak: { name: 'Grönsaker', sign: ['morot', 'tomat'], hint: 'hint-gronsak' },
  brod: { name: 'Bröd', sign: ['brod', 'bulle'], hint: 'hint-brod' },
};

export const GAMES = [
  { id: 'handla', name: 'Handla med Kotten', intro: 'handla-intro' },
  { id: 'expedit', name: 'Jobba i affären', intro: 'expedit-intro' },
  { id: 'hylla', name: 'Fyll på hyllorna', intro: 'sort-intro' },
];

// ---- game 1: Kotten's shopping list, then paying one thing at a time ----
// One round is four trips. Each trip: how many things on the list and the dearest thing allowed.
// The first round is easier; from the second on the lists grow and the prices go up to five.
export const SHOP = {
  trips: [
    [[2, 2], [2, 3], [3, 3], [3, 3]],
    [[2, 3], [3, 4], [3, 5], [4, 5]],
  ],
};

// ---- game 2: the child is the shopkeeper. A customer asks for 1–4 of one thing. ----
export const SERVE = {
  things: ['apple', 'banan', 'morot', 'bulle'],
  // how many the five customers of a round ask for (first round, then later rounds)
  counts: [[1, 2, 2, 3, 3], [2, 3, 3, 4, 4]],
  customers: ['mus', 'nalle', 'kompis-1', 'kompis-2', 'kompis-3', 'kompis-4'],
  ask: (thing, n) => `vill-${thing}-${n}`,
};

// ---- game 3: stock the shelves (free play, no counting): two of each shelf, shuffled ----
export const STOCK = {
  frukt: ['apple', 'banan', 'paron', 'apelsin'],
  gronsak: ['morot', 'tomat', 'gurka'],
  brod: ['brod', 'bulle'],
  perShelf: 2,
};

export const COUNT = ['ett', 'tva', 'tre', 'fyra', 'fem'];
export const PRAISE = ['bra-1', 'bra-2'];
