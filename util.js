// ==========================================================================
//  UTIL  -  small helpers used everywhere
// ==========================================================================

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const P = (id) => CONFIG.products.find((p) => p.id === id); // find a product by id
const C = (id) => CONFIG.customers.find((c) => c.id === id); // find a customer by id
const peso = (n) => CONFIG.icons.peso + n.toLocaleString("en-PH");

const rnd = (n) => Math.floor(Math.random() * n); // random whole number 0 .. n-1
const pick = (list) => list[rnd(list.length)]; // random item of a list
const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

// Shows assets/images/<kind>/<id>.png and falls back to the emoji if the picture is missing.
function ico(kind, o) {
  const src = o.img || `assets/images/${kind}/${o.id}.png`;
  return `<img class="px" src="${src}" alt="" onerror="this.outerHTML='<span class=emo>${o.emoji}</span>'">`;
}

// 570 minutes -> "9:30 AM"
function fmt(minutes) {
  let h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, "0")} ${ampm}`;
}

// small message at the bottom of the screen
function toast(text) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  document.body.append(el);
  setTimeout(() => el.remove(), 2600);
}

// On phones/tablets: go fullscreen and lock to landscape (ignored where the browser does not allow it)
function goFullscreen() {
  const el = document.documentElement;
  if (!matchMedia("(pointer:coarse)").matches || document.fullscreenElement || !el.requestFullscreen) return;
  el.requestFullscreen()
    .then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape"))
    .catch(() => {});
}
