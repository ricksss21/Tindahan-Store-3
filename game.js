// ==========================================================================
//  GAME  -  one store day: customers, orders, change, the clock
//
//  Flow of one customer (D.phase):
//    "wait"   nobody at the window
//    "asking" customer asks for something that is SOLD OUT (they decide to swap or leave)
//    "greet"  customer shows their order -> tap "Okay"
//    "order"  you tap items to give them -> press "Give items"
//    "pay"    the cash register POPS UP -> give the correct change
//    "done"   customer says thanks / leaves -> next customer
// ==========================================================================

let dayId = 0; // changes every day so old timers stop
let paused = false;
let pending = null; // something that was waiting while paused
let D = null; // everything about the current day

// run f after ms (waits while paused, cancelled if the day was quit)
function later(f, ms) {
  const id = dayId;
  setTimeout(() => {
    if (id !== dayId) return;
    if (paused) pending = f;
    else f();
  }, ms);
}

/* ===================== Pause menu ===================== */

function pauseUI(view) {
  let o = $("#pause");
  if (!o) {
    o = document.createElement("div");
    o.id = "pause";
    document.body.append(o);
  }
  if (view === "opt") {
    o.innerHTML = `<div class="panel pbox"><div class="sign">Options</div>${optForm(false)}<button class="btn" id="pb">Back</button></div>`;
    bindOpt();
    $("#pb").onclick = () => pauseUI("main");
  } else {
    o.innerHTML = `<div class="panel pbox"><div class="sign">Paused</div>
      <button class="btn" id="pr">Resume</button><button class="btn alt" id="po">Options</button><button class="btn alt" id="pq">Quit to Menu</button></div>`;
    $("#pr").onclick = resume;
    $("#po").onclick = () => pauseUI("opt");
    $("#pq").onclick = quit;
  }
}
function pause() {
  if (paused) return;
  paused = true;
  document.body.classList.add("paused");
  pauseUI("main");
}
function resume() {
  paused = false;
  document.body.classList.remove("paused");
  const o = $("#pause");
  if (o) o.remove();
  if (pending) {
    const f = pending;
    pending = null;
    f();
  }
}
function quit() {
  document.body.classList.remove("paused");
  dayId++;
  if (D) clearInterval(D.timer);
  paused = false;
  pending = null;
  const o = $("#pause");
  if (o) o.remove();
  music("menu");
  tab = null;
  show("menu");
}

/* ===================== Start of the day ===================== */

// Random arrival times (in game minutes), spread over the day. The last customers can still arrive just before closing.
function arrivalTimes(n, t0, t1) {
  const span = t1 - t0 - 30;
  const times = Array.from({ length: n }, (_, k) => {
    const t = t0 + 10 + (span * k) / (n - 1) + (k ? rnd(17) - 8 : 0);
    return Math.min(t1 - 10, Math.max(t0 + 10, Math.round(t / 10) * 10));
  });
  return times.sort((a, b) => a - b);
}

function startDay() {
  const sh = shift();
  const t0 = sh.start * 60;
  const t1 = sh.end * 60;
  // Suki (loyal customers) visit more often
  const pool = [];
  CONFIG.customers.forEach((c) => {
    pool.push(c.id);
    if ((S.hearts[c.id] || 0) >= CONFIG.heartsToSuki) pool.push(c.id);
  });

  if (D) clearInterval(D.timer);
  dayId++;
  paused = false;
  pending = null;

  // one weather roll per day (replaying the same day keeps it)
  if (!S.weather || S.weather.day !== S.day) {
    S.weather = { day: S.day, rain: Math.random() < CONFIG.rainChance };
    save();
  }

  D = {
    queue: [], // customers who came today
    pool,
    due: false, // true when the next customer is ready to appear
    waiting: false, // an arrival timer is running
    tickMs: CONFIG.clock.tickMs, // real ms for one clock jump
    min: t0, // game clock (minutes)
    acc: 0, // real time collected for the next clock jump
    timer: 0,
    closed: false,
    closing: false,
    i: -1, // index of the current customer
    cur: null, // the customer at the window
    phase: "wait",
    seq: 0, // changes for every new customer (redraws the actor)
    tab: "junk", // item tab shown on the right
    tray: {}, // items you picked
    order: {}, // what the customer wants {id: qty}
    out: [], // wanted products that are sold out
    need: 0, // total price
    paid: 0, // money the customer hands over
    given: 0, // change you gave
    payNote: "", // "Kulang po ng..." message
    say: "",
    msg: "Naghihintay ng customer...",
    // numbers for the receipt
    sales: 0,
    items: 0,
    served: 0,
    missed: 0,
    hearts: 0,
    lost: 0,
    sold: {},
  };

  music("game");
  document.body.classList.add("ingame");
  $("#app").innerHTML = `<section class="game">
    <header class="gbar">
      <button class="btn sm alt" id="pz" >Pause</button><b class="gday">Day ${S.day}</b>
    </header>
    <div class="gstage">
      <div class="gleft">${storeHTML("", "live", t0)}</div>
      <aside class="gright"><div class="tabs" id="tabs"></div><div class="gitems" id="items"></div><div class="tray" id="tray"></div></aside>
    </div>
  </section><div id="regpop"></div>`;
  bindGameEvents();

  // the clock: runs slower while you serve a customer
  const d = D;
  const id = dayId;
  d.timer = setInterval(() => {
    if (id !== dayId || d.closed) return clearInterval(d.timer);
    if (paused) return;
    d.acc += 100 * (d.phase === "wait" ? 1 : CONFIG.clock.servingSpeed);
    if (d.acc >= d.tickMs) {
      d.acc -= d.tickMs;
      tick();
    }
  }, 100);

  draw();
  next();
}

/* ===================== Taps / clicks ===================== */

function bindGameEvents() {
  $("#pz").onclick = pause;

  // tap the speech bubble (or its Okay button) to accept what the customer asks
  $("#win").onclick = (e) => {
    if (!e.target.closest("[data-c=ok]") || !D.cur || paused || D.phase !== "greet") return;
    D.phase = "order";
    sfx("tap");
    draw();
  };

  // "End Day" button (appears when everything is sold out)
  $("#endwrap").onclick = (e) => {
    if (e.target.closest("#endday") && !paused) {
      sfx("tap");
      closeShop();
    }
  };

  // tap a cooler on the counter -> open the Drinks tab
  $("#cools").onclick = () => {
    D.tab = "drink";
    $("#items").scrollTop = 0;
    sfx("tap");
    draw();
  };

  // item tabs
  $("#tabs").onclick = (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b) return;
    D.tab = b.dataset.tab;
    $("#items").scrollTop = 0;
    sfx("tap");
    draw();
  };

  // tap an item -> add it to the tray
  $("#items").onclick = (e) => {
    const b = e.target.closest(".slot");
    if (!b || b.disabled || paused || D.phase !== "order") return;
    D.tray[b.dataset.id] = (D.tray[b.dataset.id] || 0) + 1;
    sfx("tap");
    draw();
  };

  // tray: remove one item / clear / give the items
  $("#tray").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || !D.cur || paused || D.phase !== "order") return;
    if (b.dataset.rm) {
      if (--D.tray[b.dataset.rm] < 1) delete D.tray[b.dataset.rm];
    } else if (b.id === "clr2") D.tray = {};
    else if (b.id === "give-items") return giveItems();
    draw();
  };

  // the cash register pop-up
  $("#regpop").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || !D.cur || paused || D.phase !== "pay") return;
    if (b.dataset.n) {
      D.given = b.dataset.n === "⌫" ? Math.floor(D.given / 10) : Math.min(99999, D.given * 10 + +b.dataset.n);
      D.payNote = "";
    } else if (b.dataset.d) {
      D.given += +b.dataset.d;
      D.payNote = "";
    } else if (b.id === "clr") {
      D.given = 0;
      D.payNote = "";
    } else if (b.id === "give") return giveChange();
    draw();
  };
}

/* ===================== The clock ===================== */

function tick() {
  const end = shift().end * 60;
  if (D.closed || D.min >= end) return;
  D.min = Math.min(end, D.min + CONFIG.clock.tickMin);

  // closing time while serving someone: they are still served, the day ends right after
  if (D.min >= end && D.phase !== "wait" && !D.closing) {
    D.closing = true;
    toast("Closing time! Finish this last customer.");
  }
  drawClock();
  if (D.phase !== "wait") return;
  if (D.min >= end) closeShop();
}

function closeShop() {
  if (D.closed) return;
  D.closed = true;
  clearInterval(D.timer);
  D.queue = D.queue.slice(0, D.i + 1); // only the customers who really arrived count
  D.cur = null;
  D.phase = "done";
  D.msg = "Sarado na!";
  D.seq++;
  draw();
  later(() => show("summary"), 1300);
}

/* ===================== Customers ===================== */

// What a customer asks for: things they like that you can sell (promo items tempt them too).
// Stock is NOT checked here - sold out items are handled in next() / soldOut().
function wantOrder(c) {
  const ok = (p) => sellable(p) && canBuy(c, p);
  let likes = c.wants.filter((id) => ok(P(id)));
  if (!likes.length) likes = CONFIG.products.filter(ok).map((p) => p.id);

  const kinds = shuffle(likes).slice(0, 1 + rnd(1 + Math.min(2, S.day >> 1)));
  Object.keys(S.promo).forEach((id) => {
    const p = P(id);
    if (p && S.promo[id] && ok(p) && (S.stock[id] || 0) > 0 && !kinds.includes(id) && kinds.length < 4 && Math.random() < 0.3)
      kinds.push(id);
  });

  const order = {};
  kinds.forEach((id) => {
    let q = 1 + (S.day > 1 && Math.random() < 0.3 ? 1 : 0);
    const pr = promoOf(id);
    if (pr && Math.random() < 0.55) q = pr.buy; // buy enough to get the promo
    order[id] = q;
  });
  return order;
}

// The next customer walks up
function next() {
  D.tray = {};
  D.given = 0;
  D.payNote = "";
  const n = D.i + 1;
  const end = shift().end * 60;
  if (D.closed) return;
  if (D.min >= end) return closeShop();

  // nobody yet: start the arrival countdown
  if (!D.due) {
    D.cur = null;
    D.phase = "wait";
    D.msg = "Naghihintay ng customer...";
    D.seq++;
    if (!D.waiting) {
      D.waiting = true;
      const a = CONFIG.arrival;
      const [lo, hi] = Math.random() < a.fastChance ? a.fast : a.slow;
      later(() => {
        D.waiting = false;
        D.due = true;
        next();
      }, (lo + Math.random() * (hi - lo)) * 1000);
    }
    return draw();
  }
  D.due = false;
  const others = D.pool.filter((id) => id !== "Marites");
  D.queue.push(Math.random() < CONFIG.marites.visitChance ? "Marites" : pick(others));

  D.i = n;
  D.seq++;
  const c = (D.cur = C(D.queue[n]));
  D.order = wantOrder(c);
  D.out = Object.entries(D.order)
    .filter(([id, q]) => (S.stock[id] || 0) < q)
    .map(([id]) => id);
  sfx("bell");
  const greeting = pick(CONFIG.talk[shift().id] || CONFIG.talk.morning);

  const rumor = c.id === "Marites" ? ` Uy, alam mo ba?! ${pick(CONFIG.marites.news)}` : "";

  if (!D.out.length) {
    D.need = Object.entries(D.order).reduce((t, [id, q]) => t + P(id).price * q, 0);
    D.say = greeting + (rumor || " " + (Math.random() < 0.5 ? pick(CONFIG.talk.gossip) : ""));
    D.phase = "greet";
    return draw();
  }

  // something they want is sold out -> they ask, then decide
  D.say = `${greeting} Meron po ba kayong ${D.out.map((id) => P(id).name).join(" at ")}?${rumor}`;
  D.phase = "asking";
  draw();
  later(() => {
    soldOut();
    if (rumor && D.cur === c && D.phase !== "done") {
      D.say += rumor;
      draw();
    }
  }, rumor ? 4000 : 2200);
}

// Sold out: 75% the customer picks another item you have, 25% they leave (soldOutSwapChance in config.js)
function soldOut() {
  if (!D.cur || D.phase !== "asking") return;
  const c = D.cur;
  const used = new Set(Object.keys(D.order));
  const order = Object.assign({}, D.order);
  const missing = D.out.slice();

  if (Math.random() >= CONFIG.soldOutSwapChance) {
    D.missed++;
    return leave("Ay wala po? Sige, balik na lang ako.", 1700);
  }

  const available = (id) => (S.stock[id] || 0) > 0 && !used.has(id) && sellable(P(id)) && canBuy(c, P(id));
  const swaps = [];
  missing.forEach((id) => {
    const q = order[id];
    delete order[id];
    const alt = shuffle(c.wants.filter(available))[0] || shuffle(CONFIG.products.filter((p) => available(p.id)).map((p) => p.id))[0];
    if (alt) {
      used.add(alt);
      order[alt] = Math.min(q, S.stock[alt]);
      swaps.push(alt);
    }
  });

  if (!Object.keys(order).length) {
    D.missed++;
    return leave("Ay ubos pala lahat? Balik na lang ako.", 1700);
  }
  D.order = order;
  D.out = [];
  D.need = Object.entries(order).reduce((t, [id, q]) => t + P(id).price * q, 0);
  const names = (ids) => ids.map((id) => P(id).name).join(" at ");
  D.say = `Ubos na po ang ${names(missing)}? ${swaps.length ? names(swaps) + " na lang po." : "Yan na lang po."}`;
  D.phase = "greet";
  draw();
}

function leave(message, ms = 900) {
  D.phase = "done";
  D.msg = message;
  draw();
  later(next, ms);
}

/* ===================== Giving items + change ===================== */

// You pressed "Give items": check the tray, then the customer pays and the REGISTER POPS UP
function giveItems() {
  const same = Object.keys(D.order).length === Object.keys(D.tray).length && Object.entries(D.order).every(([id, q]) => D.tray[id] === q);
  if (!same) return toast("Mali po ang binigay. Check the order above their head.");
  const bills = CONFIG.bills.filter((b) => b >= D.need);
  const second = bills.length > 1 && Math.random() < 0.4 ? 1 : 0;
  D.paid = bills[second] || D.need;
  D.phase = "pay";
  D.given = 0;
  D.payNote = "";
  sfx("tap");
  draw();
}

function giveChange() {
  const change = D.paid - D.need;
  const diff = D.given - change; // negative = too little, positive = too much

  // too little: the customer tells you how much is missing
  if (diff < 0) {
    D.payNote = S.opts.hint
      ? `Kulang po ang sukli ko ng ${peso(-diff)}! (${peso(-diff)} is missing from my change)`
      : "Kulang po ang sukli ko! Please count again.";
    sfx("tap");
    return draw();
  }

  // too much: 50% give the extra back, 50% keep it (overChangeReturnChance in config.js)
  let lost = 0;
  let say = "Salamat po!";
  if (diff > 0) {
    if (Math.random() < CONFIG.overChangeReturnChance)
      say = `Sobra po ang sukli ninyo! Your change is too much, isasauli ko ang ${peso(diff)}. Salamat po!`;
    else lost = diff;
  }

  // take the items off your shelf (free promo items too)
  const sold = Object.entries(D.order).map(([id, q]) => [id, q, freeOf(id, q)]);
  sold.forEach(([id, q, f]) => {
    S.stock[id] -= q + f;
    const r = (D.sold[id] = D.sold[id] || { q: 0, f: 0, amt: 0 });
    r.q += q;
    r.f += f;
    r.amt += P(id).price * q;
  });

  const hearts = S.hearts[D.cur.id] || 0;
  const tip = hearts >= CONFIG.heartsToSuki ? CONFIG.sukiTip : 0;
  const qty = sold.reduce((a, [, q, f]) => a + q + f, 0);
  const got = D.need + tip - lost;

  S.money = Math.max(0, S.money + got);
  S.stats.sold += qty;
  S.stats.served++;
  S.stats.earned += Math.max(0, got);
  D.sales += got;
  D.items += qty;
  D.served++;
  D.lost += lost;
  let heart = 0;
  const roll = Math.random();
  const m = CONFIG.marites;
  if (D.cur.id === "Marites") heart = roll < m.fullHeart ? 1 : roll < m.fullHeart + m.halfHeart ? 0.5 : 0;
  else if (roll < CONFIG.hearts.giveChance) heart = Math.random() < CONFIG.hearts.fullChance ? 1 : 0.5;
  if (hearts < CONFIG.heartsToSuki && heart) {
    const gain = Math.min(CONFIG.heartsToSuki - hearts, heart);
    S.hearts[D.cur.id] = hearts + gain;
    D.hearts += gain;
    toast(hearts + gain >= CONFIG.heartsToSuki ? `${D.cur.name} is now your Suki!` : `${D.cur.name} gave ${gain === 1 ? "a heart" : "half a heart"}!`);
  }
  sfx("coin");
  storeProgress(D.cur.id, sold);
  checkMissions();
  save();
  leave(tip && !diff ? `Salamat po! Tip ${peso(tip)}` : say, diff > 0 && !lost ? 2400 : 900);
}

/* ===================== Drawing the game screen ===================== */

// the items a customer wants, shown in the speech bubble
function bubbleItems(showSoldOut) {
  return Object.entries(D.order)
    .map(([id, q]) => {
      const out = showSoldOut && D.out.includes(id);
      const free = out ? 0 : freeOf(id, q);
      return `<span class="${out ? "out" : ""}">${ico("products", P(id))} x${q}${free ? ` <i class="fr">+${free} free</i>` : ""}${out ? " <em>Ubos</em>" : ""}</span>`;
    })
    .join("");
}

function bubbleHTML() {
  const c = D.cur;
  if (!c) return `<b>${D.msg}</b>`;
  switch (D.phase) {
    case "asking":
      return `<b>${c.name}</b><div class="say">${D.say}</div><div class="want">${bubbleItems(true)}</div>`;
    case "greet":
      return `<b>${c.name}</b><div class="say">${D.say}</div><div class="want">${bubbleItems(false)}</div><div class="choice"><button class="cb" data-c="ok">Okay</button></div>`;
    case "order":
      return `<b>${c.name}</b><div class="want">${bubbleItems(false)}</div>`;
    case "pay":
      return `<b>${c.name}</b><div class="say">Bayad po: <strong>${peso(D.paid)}</strong></div>${D.payNote ? `<div class="say warn">${D.payNote}</div>` : ""}<div class="want">${bubbleItems(false)}</div>`;
    default:
      return `<b>${c.name}</b><div class="say">${D.msg}</div>`;
  }
}

// icons inside a jar / basket (the fuller the stock, the fuller the container)
const fillIcons = (p, left, max) => Array.from({ length: Math.min(max, left) }, () => ico("products", p)).join("");

// One item on the shelf:  candy = glass jar, junkfood = basket, others = box, drinks = can
function slotHTML(p) {
  const inTray = D.tray[p.id] || 0;
  const left = Math.max(0, (S.stock[p.id] || 0) - inTray - freeOf(p.id, inTray));
  const pr = promoOf(p.id);
  const tag = pr ? `<i class="tagp">${pr.short}</i>` : "";
  const label = `<b>${p.name}</b><small>${peso(p.price)} | ${left} left</small>`;
  const off = left < 1 || D.phase !== "order" ? "disabled" : "";
  const kind = { candy: "jar", junk: "bin", drink: "can" }[p.cat] || "box";
  const open = `<button class="slot ${kind}" data-id="${p.id}" ${off}>${tag}`;

  if (kind === "jar") return `${open}<span class="jlid"></span><span class="jbody">${fillIcons(p, left, 10)}</span>${label}</button>`;
  if (kind === "bin") return `${open}<span class="binfill">${fillIcons(p, left, 5)}</span><span class="binbody"></span>${label}</button>`;
  return `${open}${ico("products", p)}${label}</button>`;
}

function coolerPanel(cl) {
  const drinks = CONFIG.products.filter((p) => p.cat === "drink" && cl.sells.includes(p.dcat));
  return `<div class="cooler"><div class="chead">${cl.emoji} ${cl.name}<small>${cl.sells.map(dtLabel).join(", ")}</small></div>
    <div class="cdoor">${drinks.map(slotHTML).join("")}</div></div>`;
}

function drawClock() {
  $("#clk").innerHTML = clockSVG(D.min);
}

function drawActor() {
  const box = $("#actorbox");
  const c = D.cur;
  $("#win").classList.toggle("hasc", !!c); // glass / screen wire opens a gap while a customer is at the window
  if (box.dataset.s !== String(D.seq)) {
    box.dataset.s = D.seq;
    box.innerHTML = `<div class="actor"><div class="bubble"></div>${c ? `<div class="cust">${cico(c)}</div>` : ""}</div>`;
  }
  const bubble = box.querySelector(".bubble");
  bubble.innerHTML = bubbleHTML();
  if (D.phase === "greet")
    bubble.setAttribute("data-c", "ok"); // the whole bubble is tappable
  else bubble.removeAttribute("data-c");
}

function drawItems() {
  const box = $("#items");
  const y = box.scrollTop; // keep the scroll position
  if (D.tab === "drink") {
    const all = SH.items.filter((i) => i.type === "cooler").length;
    box.innerHTML =
      coolers().map(coolerPanel).join("") +
      (coolers().length < all
        ? `<p class="hint">Want to sell soda, sparkling water or beer? Buy more coolers in Shops &gt; Store.</p>`
        : "");
  } else {
    box.innerHTML = `<div class="igrid">${CONFIG.products
      .filter((p) => p.cat === D.tab)
      .map(slotHTML)
      .join("")}</div>`;
  }
  box.scrollTop = y;
}

function drawTray() {
  const lines = Object.entries(D.tray);
  const total = lines.reduce((s, [id, q]) => s + P(id).price * q, 0);
  const hint =
    { greet: "Tap the bubble: Okay", asking: "Customer is asking...", order: "Tap items to give" }[D.phase] || "Waiting for a customer...";
  const chips = lines
    .map(([id, q]) => {
      const free = freeOf(id, q);
      return `<button class="tchip" data-rm="${id}">${P(id).name} x${q}${free ? ` +${free}` : ""} ${peso(P(id).price * q)} ✕</button>`;
    })
    .join("");
  $("#tray").innerHTML = `<div class="tlines">${chips || `<i>${hint}</i>`}</div>
    <div class="tact"><span class="ttot">TOTAL <b>${peso(total)}</b></span>
    ${D.phase === "order" ? '<button class="btn sm alt" id="clr2">Clear</button><button class="btn sm" id="give-items">Give items</button>' : ""}</div>`;
}

// The cash register is NOT on the counter. It pops up only after you gave the items.
function drawRegister() {
  const el = $("#regpop");
  if (D.phase !== "pay") {
    el.innerHTML = "";
    return;
  }
  const lines = Object.entries(D.order)
    .map(([id, q]) => {
      const free = freeOf(id, q);
      return `<div class="ln"><span>${P(id).name} x${q}${free ? ` (+${free} free)` : ""}</span><span>${peso(P(id).price * q)}</span></div>`;
    })
    .join("");
  const keys = CONFIG.denominations.map((d) => `<button class="key" data-d="${d}">${peso(d)}</button>`).join("");
  el.innerHTML = `<div class="regback"><div class="reg">
    <div class="reghead"><b>${D.cur.name}</b><span>pays <strong>${peso(D.paid)}</strong></span></div>
    <div class="regbody">
      <div class="lcd"><div class="lines">${lines}</div>
        <div class="tot"><span>TOTAL</span><b>${peso(D.need)}</b></div>
        <div class="tot"><span>PAID</span><b>${peso(D.paid)}</b></div>
        <div class="tot"><span>CHANGE</span><b>${S.opts.hint ? peso(D.paid - D.need) : "?"}</b></div>
        <div class="tot"><span>${S.opts.hint ? "GIVEN" : "YOUR CHANGE"}</span><b>${peso(D.given)}</b></div>
        ${D.payNote ? `<div class="paynote">${D.payNote}</div>` : ""}</div>
      <div class="regkeys">${S.opts.hint ? `<div class="keys">${keys}</div>` : `<div class="keys numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0].map((n) => `<button class="key" data-n="${n}">${n}</button>`).join("")}</div>`}
        <div class="row"><button class="btn alt" id="clr">Clear</button><button class="btn" id="give">Give change</button></div></div>
    </div></div></div>`;
}

function draw() {
  $("#mny").textContent = peso(S.money);
  drawClock();
  drawActor();
  $("#tabs").innerHTML = CONFIG.categories
    .map((c) => `<button class="pill ${D.tab === c.id ? "on" : ""}" data-tab="${c.id}">${c.emoji}<span>${c.label}</span></button>`)
    .join("");
  drawItems();
  drawTray();
  drawRegister();
  // every sellable product sold out and there is still time: let the player close early
  const allSold = CONFIG.products.filter(sellable).every((p) => !(S.stock[p.id] || 0));
  $("#endwrap").innerHTML = !D.closed && allSold ? `<button class="btn endbtn" id="endday">End Day ${S.day}</button>` : "";
}
