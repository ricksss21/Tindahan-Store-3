// ==========================================================================
//  STATE  -  the saved game (money, stock, day, owned shop items...)
//  Saved in the browser (localStorage), so progress stays on the phone.
// ==========================================================================

const SAVE_KEY = "tindahan-save-v1";

// A brand new game
function newGame() {
  const stock = {};
  CONFIG.products.forEach((p) => {
    // drinks that need a cooler you do not own yet start at 0
    stock[p.id] = p.cat === "drink" && p.dcat !== "water" ? 0 : CONFIG.startStock;
  });
  return {
    day: 1,
    money: CONFIG.startMoney,
    stock,
    hearts: {}, // customer id -> hearts
    stats: { sold: 0, served: 0, earned: 0 },
    claimed: {}, // finished missions
    owned: { cooler1: 1 }, // shop items you bought (Cooler Type 1 is free)
    promo: {}, // product id -> promo id (Buy 1 Take 1 ...)
    colors: {}, // chosen color of shop items (screen wire)
    equip: { banner: null, lights: null, decor: null, glass: null, screen: null, counter: [] },
    shift: CONFIG.shifts[0].id,
    opts: { music: 0.5, sfx: 0.7, hint: false, track: {} },
  };
}

// Makes older saves compatible with the newest version of the game
function migrate(d) {
  const base = newGame();
  d.stock = Object.assign({}, d.stock);
  d.hearts = d.hearts || {};
  d.stats = Object.assign(base.stats, d.stats);
  d.claimed = d.claimed || {};
  d.owned = Object.assign({}, d.owned, { cooler1: 1 });
  d.promo = d.promo || {};
  d.colors = d.colors || {};
  d.equip = Object.assign(base.equip, d.equip);
  if (!Array.isArray(d.equip.counter)) d.equip.counter = [];
  d.shift = d.shift || base.shift;
  d.opts = Object.assign(base.opts, d.opts);
  d.opts.track = d.opts.track || {};
  return d;
}

let S; // <- the current game
try {
  S = JSON.parse(localStorage.getItem(SAVE_KEY));
} catch (e) {}
S = migrate(S || newGame());

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(S));
  } catch (e) {}
}

function resetGame() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (e) {}
  S = migrate(newGame());
}

// The store hours chosen for today
const shift = () => CONFIG.shifts.find((h) => h.id === S.shift) || CONFIG.shifts[0];
