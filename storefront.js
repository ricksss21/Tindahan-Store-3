// ==========================================================================
//  STOREFRONT  -  how the store looks: sign, awning, window, slanted counter,
//  square clock, coolers and shop decorations.
//  Used by the real game AND by the small preview in Shops.
// ==========================================================================

const SH = CONFIG.shop;
const SI = (id) => SH.items.find((i) => i.id === id); // shop item by id

/* ---------- Shop items: what is installed / owned ---------- */

const equipped = (type) => SI(S.equip[type]);
const counterItems = () => S.equip.counter.map(SI).filter(Boolean);
const colorOf = (it) => it.options.find((c) => c.id === S.colors[it.id]) || it.options[0];

function isOn(it) {
  if (it.type === "cooler") return !!S.owned[it.id];
  if (it.type === "counter") return S.equip.counter.includes(it.id);
  return S.equip[it.type] === it.id;
}

// put a bought item in the store (returns false if there is no room)
function install(it) {
  if (it.type === "cooler") return true; // coolers are always in the store once bought
  if (it.type === "counter") {
    if (S.equip.counter.includes(it.id)) return true;
    if (counterItems().length >= SH.maxCounter) {
      toast(`Counter is full (${SH.maxCounter}). Remove one first.`);
      return false;
    }
    S.equip.counter.push(it.id);
  } else {
    S.equip[it.type] = it.id;
  }
  return true;
}
function uninstall(it) {
  if (it.type === "counter") S.equip.counter = S.equip.counter.filter((i) => i !== it.id);
  else S.equip[it.type] = null;
}

/* ---------- Coolers and drink rules ---------- */

const coolers = () => SH.items.filter((i) => i.type === "cooler" && S.owned[i.id]); // coolers you own
const coolerFor = (p) => SH.items.find((i) => i.type === "cooler" && i.sells.includes(p.dcat));
const dtLabel = (id) => (CONFIG.drinkTypes.find((d) => d.id === id) || {}).label || id;

// Can this product be sold right now? (drinks need the matching cooler)
const sellable = (p) => p.cat !== "drink" || coolers().some((c) => c.sells.includes(p.dcat));
// Can this customer buy it? (beer is for adults only)
const canBuy = (c, p) => p.dcat !== "beer" || c.age >= CONFIG.beerMinAge;

/* ---------- Promos ---------- */

const promoOf = (id) => CONFIG.promos.find((x) => x.id === S.promo[id]);
// Free items a customer gets when buying q of this product (never more than what is left)
function freeOf(id, q) {
  const pr = promoOf(id);
  if (!pr) return 0;
  return Math.min(Math.floor(q / pr.buy) * pr.free, Math.max(0, (S.stock[id] || 0) - q));
}

/* ---------- Decorations drawn on the store ---------- */

function bannerHTML() {
  const b = equipped("banner");
  if (!b) return "";
  if (b.flags) {
    const flags = Array.from({ length: 16 }, (_, k) => `<i style="--c:${b.flags[k % b.flags.length]}"></i>`).join("");
    return `<div class="banner flags">${flags}</div>`;
  }
  return `<div class="banner text" style="background:${b.bg};color:${b.fg}">${b.text}</div>`;
}

function lightsHTML() {
  const l = equipped("lights");
  if (!l) return "";
  const bulbs = Array.from(
    { length: 18 },
    (_, k) => `<i style="--c:${l.colors[k % l.colors.length]};animation-delay:${(k % 5) * 0.35}s"></i>`,
  ).join("");
  return `<div class="lights">${bulbs}</div>`;
}

function glassHTML() {
  const g = equipped("glass");
  if (!g) return "";
  return `<div class="glassfx" style="${g.css || ""}">${g.board ? `<div class="board">${g.board}</div>` : ""}</div>`;
}

function screenHTML() {
  const w = equipped("screen");
  if (!w) return "";
  const c = colorOf(w);
  return `<div class="screenwire" style="--sw:${c.line};--swf:${c.main}"></div>`;
}

function decorHTML() {
  const d = equipped("decor");
  return d ? `<span class="wd l">${ico("shop", d)}</span><span class="wd r">${ico("shop", d)}</span>` : "";
}

/* ---------- Square desk clock (stands on the counter) ---------- */

function clockSVG(minutes) {
  const h24 = Math.floor(minutes / 60) % 24;
  const time = `${h24 % 12 || 12}:${String(minutes % 60).padStart(2, "0")}`;
  const ap = h24 < 12 ? "AM" : "PM";
  return `<svg viewBox="0 0 160 66" class="sqclock" role="img" aria-label="${time} ${ap}">
    <rect x="3" y="3" width="154" height="60" rx="10" fill="#a8703f" stroke="#4a2c2a" stroke-width="5"/>
    <path d="M10 12 Q50 7 90 12 T150 11 M10 55 Q60 60 100 54 T150 55" fill="none" stroke="#7d4d28" stroke-width="2"/>
    <rect x="13" y="16" width="134" height="35" rx="6" fill="#f3d9a4" stroke="#4a2c2a" stroke-width="3"/>
    <text x="80" y="43" text-anchor="middle" font-family="Oswald,Impact,sans-serif" font-weight="700" font-size="27" fill="#4a2c2a">${time} ${ap}</text></svg>`;
}

/* ---------- Small coolers that stand on the counter (tap = open the Drinks tab) ---------- */

function coolerProp(cl) {
  const color = { cooler1: "#8fd3f4" }[cl.id] || (cl.id.endsWith("2") ? "#ffb3a7" : "#b8e0a0");
  const bottles = [0, 1, 2, 3, 4, 5]
    .map((k) => `<rect x="${19 + (k % 3) * 15}" y="${k < 3 ? 27 : 57}" width="9" height="19" rx="4" fill="${["#ff8a65", "#ffd54f", "#4fc3f7"][k % 3]}" stroke-width="2"/>`)
    .join("");
  return `<button class="mcool" data-cooler="${cl.id}" aria-label="${cl.name}"><svg viewBox="0 0 80 110">
    <g stroke="#4a2c2a" stroke-width="4" stroke-linejoin="round">
      <path d="M14 100 v7 h10 v-7 M56 100 v7 h10 v-7" fill="#4a2c2a"/>
      <rect x="4" y="4" width="72" height="98" rx="12" fill="${color}"/>
      <rect x="12" y="18" width="52" height="64" rx="6" fill="#eefaff"/>${bottles}
      <path d="M13 49 H63 M70 32 V60" fill="none"/>
    </g>
    <path d="M18 24 L30 24 L18 44Z" fill="#fff" opacity=".8"/>
    <text x="40" y="97" text-anchor="middle" font-size="13" font-weight="700" fill="#4a2c2a">${cl.name.replace("Cooler Type ", "T")}</text></svg></button>`;
}

/* ---------- The slanted counter ---------- */

function counterHTML(minutes) {
  const deco = counterItems()
    .map((i) => `<span>${ico("shop", i)}</span>`)
    .join("");
  return `<div class="counter">
    <div class="cplane"><div class="ctop"></div></div>
    <div class="cfront"></div>
    <div class="props">
      <div class="cdeco">${deco}</div>
      <div class="clockwrap" id="clk">${clockSVG(minutes)}</div>
      <div class="cools" id="cools">${coolers().map(coolerProp).join("")}</div>
    </div>
    <div class="endwrap" id="endwrap"></div>
  </div>`;
}

/* ---------- Street behind the customer: sky, houses, trees, traffic ---------- */

function sceneHTML() {
  const rain = S.weather && S.weather.day === S.day && S.weather.rain;
  const s = (cls, box, body) =>
    `<svg class="${cls}" viewBox="${box}"><g stroke="#4a2c2a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
  const cloud = '<path d="M14 34 Q0 30 8 20 Q14 14 22 18 Q26 0 44 6 Q56 6 60 18 Q76 12 80 26 Q80 34 68 34Z" fill="#fff"/>';
  const bird = '<path d="M2 10 Q10 0 16 10 Q22 0 30 10" fill="none"/>';
  const win = (x) => `<path d="M${x} 36 h11 v11 h-11Z" fill="#dff4ff"/><path d="M${x + 5.5} 36 v11 M${x} 41.5 h11" fill="none" stroke-width="1"/>`;
  const house = (c, roof) => `<path d="M48 12 h7 v14 h-7Z" fill="#b5654a"/><path d="M8 30 H56 V62 H8Z" fill="${c}"/><path d="M2 33 Q32 -2 62 33Z" fill="${roof}"/>${win(12)}${win(41)}<path d="M26 62 V48 Q32 40 38 48 V62Z" fill="#a96f45"/><circle cx="35" cy="54" r="1" fill="#ffd54f"/>`;
  const tree = '<path d="M17 40 H25 V62 H17Z" fill="#a96f45"/><path d="M8 40 Q-2 30 8 22 Q6 6 21 6 Q36 6 34 22 Q44 30 34 40 Q21 48 8 40Z" fill="#7ccf5f"/><g fill="#ff7f7f" stroke-width="1"><circle cx="14" cy="24" r="3"/><circle cx="27" cy="18" r="3"/><circle cx="25" cy="34" r="3"/></g>';
  const wheel = (x) => `<circle cx="${x}" cy="40" r="9" fill="#fff" stroke-width="4"/>`;
  return `<div class="scene${rain ? " rain" : ""}" aria-hidden="true">
    ${s("sun", "0 0 60 60", '<path d="M30 2v7M30 51v7M2 30h7M51 30h7M10 10l5 5M45 45l5 5M50 10l-5 5M15 45l-5 5" stroke="#f5a623" stroke-width="4"/><circle cx="30" cy="30" r="17" fill="#ffd54f"/><path d="M23 27v2M37 27v2M23 35q7 7 14 0" fill="none"/>')}
    ${s("hills", "0 0 200 60", '<path d="M-5 62 Q40 -5 95 62Z" fill="#b5e48c"/><path d="M60 62 Q140 -15 210 62Z" fill="#99d98c"/>').replace("<svg", '<svg preserveAspectRatio="none"')}
    ${s("cloud", "0 0 84 40", cloud)}${s("cloud c2", "0 0 84 40", cloud)}
    ${s("bird", "0 0 32 14", bird)}${s("bird b2", "0 0 32 14", bird)}
    <div class="town">${[0, ["#ffe08a", "#e8685c"], 0, ["#a8d8ff", "#8e7cc3"], 0, ["#ffc1cc", "#4db6ac"], 0]
      .map((c) => (c ? s("hs", "0 0 64 62", house(...c)) : s("tr", "0 0 42 62", tree)))
      .join("")}</div>
    <div class="fence"></div><div class="road"></div>
    ${s("car", "0 0 90 52", '<path d="M4 40 V28 L20 24 L32 10 H62 L72 24 L86 28 V40Z" fill="#f2766b"/><path d="M34 15 H47 V24 H27Z M52 15 H60 L66 24 H52Z" fill="#dff4ff"/>' + wheel(22) + wheel(68))}
    ${s("bike", "0 0 70 52", wheel(14) + wheel(56) + '<path d="M14 40 L28 26 H48 L56 40 L36 40 L28 26 M48 26 L44 18 M14 40 L22 18 H30" fill="none" stroke-width="3"/><circle cx="34" cy="8" r="7" fill="#ffd2a8"/><path d="M36 15 L42 28 L34 38 M36 18 L24 20" fill="none" stroke-width="4"/>')}
    ${rain ? '<div class="rainfx"></div><div class="rainfx far"></div>' : ""}
  </div>`;
}

const storeName = () =>
  (S.opts.storeName || "").trim() || CONFIG.storeName;
const escHTML = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/* ---------- The whole storefront ---------- */
// actor   = HTML of the customer (empty = nobody at the window)
// cls     = extra css class: "live" (in the game) or "mini" (preview in Shops)
// minutes = time shown on the clock
function storeHTML(actor, cls = "", minutes = 9 * 60) {
  return `<div class="store ${cls}">
    <div class="sign"><span class="sname">${escHTML(storeName())}</span>${decorHTML()}</div>
    <div class="awning"></div>
    ${bannerHTML()}
    <div class="window ${shift().id} ${actor ? "hasc" : ""}" id="win">
      ${sceneHTML()}${lightsHTML()}${glassHTML()}${screenHTML()}<div class="gapframe"></div>
      <div class="actorbox" id="actorbox">${actor}</div>
    </div>
    ${cls === "live" ? '<div class="wallet"><span>Your Money: <b class="money" id="mny"></b></span></div>' : ""}
    ${counterHTML(minutes)}
  </div>`;
}

// Live preview used on the Shops page
function previewHTML() {
  const c = CONFIG.customers[0];
  const rows = [
    ["banner", "Banner"],
    ["lights", "Lights"],
    ["decor", "Decoration"],
    ["glass", "Glass"],
    ["screen", "Screen Wire"],
  ]
    .map(([t, label]) => {
      const it = equipped(t);
      const name = it ? it.name + (it.options ? ` (${colorOf(it).label})` : "") : "-";
      return `<li><b>${label}</b><span>${name}</span></li>`;
    })
    .join("");
  const names =
    counterItems()
      .map((i) => i.name)
      .join(", ") || "-";
  const totalCoolers = SH.items.filter((i) => i.type === "cooler").length;
  return `<div class="phead">Your Store Layout</div>
    ${storeHTML(`<div class="actor"><div class="cust">${cico(c)}</div></div>`, "mini")}
    <ul class="slots">${rows}
      <li><b>Counter ${counterItems().length}/${SH.maxCounter}</b><span>${names}</span></li>
      <li><b>Coolers</b><span>${coolers().length}/${totalCoolers}</span></li></ul>`;
}
