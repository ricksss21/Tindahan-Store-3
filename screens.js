// ==========================================================================
//  SCREENS  -  every page outside the store:
//  Menu, Options, Hub (Items / Customers / Shops / Missions), Day Setup, Receipt
// ==========================================================================

// which hub page is open (null = hub menu), shop category, item/promo category tabs
let tab = null;
let sub = null;
let icat = "junk";
let pcat = "junk";

// Switch to another screen:  show("menu")  show("hub")  show("setup")  show("summary") ...
function show(name) {
  document.body.classList.remove("ingame");
  $("#app").innerHTML = "";
  ({ menu, options, about, hub, setup, summary })[name]();
}

/* ===================== MAIN MENU ===================== */

function menu() {
  music("menu");
  $("#app").innerHTML = `<section class="screen menu mhome">
    <div class="mleft"><div class="sign big">${CONFIG.title}</div><p class="tag">${CONFIG.tagline}</p>
      <button class="btn" id="go">Start Game</button>
      <button class="btn alt" id="op">Options</button>
      <button class="btn alt" id="ex">Exit</button></div>
    <div class="mright">${storeHTML(`<div class="actor"><div class="cust">${cico(CONFIG.customers[0])}</div></div>`, "mini")}</div>
  </section>`;
  $("#go").onclick = () => {
    goFullscreen();
    tab = null;
    show("hub");
  };
  $("#ex").onclick = askExit;
  $("#op").onclick = () => show("options");
}

const menuBar = (id, title) =>
  `<header class="bar"><button class="btn sm" id="${id}">Back</button><b>${title}</b><span></span></header>`;

function askExit() {
  const box = document.createElement("div");
  box.id = "exitbox";
  box.innerHTML = `<div class="hang" role="dialog" aria-label="Exit game"><div class="board"><b>Sarado na?</b><p>Do you want to exit the game?</p>
    <div class="tags"><button class="tag-y">Yes</button><button class="tag-n">No</button></div></div></div>`;
  document.body.append(box);
  box.querySelector(".tag-n").onclick = () => box.remove();
  box.querySelector(".tag-y").onclick = () => {
    save();
    if (bgm) bgm.pause();
    window.close();
    // browsers may refuse to close the page, so show a goodbye screen
    box.innerHTML = `<div class="hang"><div class="board"><b>Salamat!</b><p>Your game is saved. You can close the app now.</p>
      <div class="tags"><button class="tag-n">Reopen</button></div></div></div>`;
    box.querySelector("button").onclick = () => {
      box.remove();
      music("menu");
    };
  };
}

/* ===================== OPTIONS ===================== */

const trackSelect = (id, screenName) => {
  const chosen = S.opts.track[screenName] !== undefined ? S.opts.track[screenName] : CONFIG.music[screenName];
  const list = [{ id: "", title: "No music" }, ...CONFIG.music.tracks];
  return `<div class="songs" id="${id}">${list
    .map((t) => `<button type="button" class="song ${(chosen || "") === t.id ? "on" : ""}" data-id="${t.id}"><i>${t.id ? "♪" : "✕"}</i>${t.title}</button>`)
    .join("")}</div>`;
};

function optForm(withReset) {
  return `<div class="opt">
    <div class="field">Change Store Name<div class="namerow"><input type="text" id="osn" maxlength="24" value="${escHTML(S.opts.storeName || "")}" placeholder="${CONFIG.storeName}"><button type="button" class="btn sm" id="osb">Change</button></div></div>
    <label>Music volume <input type="range" id="om" min="0" max="1" step=".05" value="${S.opts.music}" style="--v:${S.opts.music * 100}%"></label>
    <div class="field">Menu song ${trackSelect("otm", "menu")}</div>
    <div class="field">Store song ${trackSelect("otg", "game")}</div>
    <div class="np" id="np">${nowPlayingHTML()}</div>
    <label>Sound effects <input type="range" id="os" min="0" max="1" step=".05" value="${S.opts.sfx}" style="--v:${S.opts.sfx * 100}%"></label>
    <div class="field">Game Mode<div class="songs" id="modes">
      <button type="button" class="song ${S.opts.hint ? "on" : ""}" data-easy="1"><i>★</i>Easy Mode</button>
      <button type="button" class="song ${S.opts.hint ? "" : "on"}" data-easy=""><i>✎</i>Normal Mode</button></div>
      <small>Easy shows the change. Normal: compute it yourself and type it.</small></div>
    ${withReset ? '<button class="btn sm alt" id="rs">Reset progress</button>' : ""}
  </div>`;
}

function bindOpt() {
  const saveName = () => {
    S.opts.storeName = $("#osn").value.trim();
    $$(".sname").forEach((n) => (n.textContent = storeName()));
    save();
    toast("Store name saved!");
  };
  $("#osb").onclick = saveName;
  $("#osn").onkeydown = (e) => {
    if (e.key === "Enter") saveName();
  };
  $("#om").oninput = (e) => {
    S.opts.music = +e.target.value;
    e.target.style.setProperty("--v", S.opts.music * 100 + "%");
    if (bgm) bgm.volume = S.opts.music;
    save();
  };
  $("#os").oninput = (e) => {
    S.opts.sfx = +e.target.value;
    e.target.style.setProperty("--v", S.opts.sfx * 100 + "%");
    save();
  };
  $$("#modes .song").forEach(
    (b) =>
      (b.onclick = () => {
        S.opts.hint = !!b.dataset.easy;
        $$("#modes .song").forEach((o) => o.classList.toggle("on", o === b));
        save();
        if (typeof D !== "undefined" && D && D.phase === "pay") {
          D.given = 0;
          D.payNote = "";
          drawRegister();
        }
      }),
  );
  [["otm", "menu"], ["otg", "game"]].forEach(([id, scr]) =>
    $$(`#${id} .song`).forEach(
      (b) =>
        (b.onclick = () => {
          S.opts.track[scr] = b.dataset.id;
          $$(`#${id} .song`).forEach((o) => o.classList.toggle("on", o === b));
          save();
          music(musicScreen);
          refreshNowPlaying();
        }),
    ),
  );
  if ($("#rs")) {
    $("#rs").onclick = () => {
      if (confirm("Erase all progress and start at Day 1?")) {
        resetGame();
        show("menu");
      }
    };
  }
}

function options() {
  $("#app").innerHTML = `<section class="screen menu">
    ${menuBar("ob", "Options")}<div class="panel">${optForm(true)}</div><button class="btn alt" id="ab">About us</button></section>`;
  $("#ab").onclick = () => show("about");
  bindOpt();
  $("#ob").onclick = () => show("menu");
}

function about() {
  const a = CONFIG.about;
  $("#app").innerHTML = `<section class="screen menu">
    ${menuBar("bk", "About us")}
    <div class="panel about"><p><b>Developer:</b> ${a.developer}</p>
      <p><b>Contact:</b> <a href="mailto:${a.contact}">${a.contact}</a></p>
      ${a.lines.map((l) => `<p>${l}</p>`).join("")}</div></section>`;
  $("#bk").onclick = () => show("options");
}

/* ===================== HUB: the page between days ===================== */

const heartsHTML = (id) => {
  const h = S.hearts[id] || 0;
  const full = Math.floor(h);
  const half = h > full ? 1 : 0;
  const { heartFull: f, heartEmpty: e } = CONFIG.icons;
  return f.repeat(full) + (half ? `<span class="half">${e}<i>${f}</i></span>` : "") + e.repeat(CONFIG.heartsToSuki - full - half);
};
const missionProgress = (m) =>
  m.type === "suki" ? Object.values(S.hearts).filter((h) => h >= CONFIG.heartsToSuki).length : S.stats[m.type];

function checkMissions() {
  CONFIG.missions.forEach((m) => {
    if (!S.claimed[m.id] && missionProgress(m) >= m.target) {
      S.claimed[m.id] = 1;
      S.money += m.reward;
      toast(`Mission done: ${m.text}  +${peso(m.reward)}`);
      sfx("coin");
    }
  });
}

// category tabs (Junkfoods / Candy / Biscuit / Grocery / Drinks)
const pillsHTML = (current, attr) =>
  `<div class="pills">${CONFIG.categories.map((c) => `<button class="pill ${current === c.id ? "on" : ""}" data-${attr}="${c.id}">${c.emoji} ${c.label}</button>`).join("")}</div>`;

/* ----- Items tab: add to cart, then buy ----- */

const cart = {}; // product id -> quantity
const cartTotal = () => Object.entries(cart).reduce((s, [id, q]) => s + P(id).cost * q, 0);

function cartHTML() {
  const rows = Object.entries(cart)
    .map(([id, q]) => `<button class="tchip" data-uncart="${id}">${P(id).name} x${q} ${peso(P(id).cost * q)} ✕</button>`)
    .join("");
  return `<div class="cartbar"><div class="cartlist">${rows || "Your cart is empty. Add items first."}</div>
    <div class="cartact"><b>🛒 Total ${peso(cartTotal())}</b><button class="btn sm" id="checkout" ${rows ? "" : "disabled"}>Buy</button></div></div>`;
}

function productCard(p) {
  const locked = !sellable(p);
  return `<div class="card ${locked ? "locked" : ""}">${ico("products", p)}<h3>${p.name}</h3>
    <small>Buy ${peso(p.cost)} / Sell ${peso(p.price)}</small><div>In stock: <b>${S.stock[p.id] || 0}</b>${cart[p.id] ? ` · In cart: <b>${cart[p.id]}</b>` : ""}</div>
    ${locked ? `<small class="need">🔒 Needs ${coolerFor(p).name} (Shops &gt; Store)</small>` : ""}
    <div class="row">
      <button class="btn sm" ${locked ? "disabled" : ""} data-add="${p.id}" data-n="1">+1 (${peso(p.cost)})</button>
      <button class="btn sm" ${locked ? "disabled" : ""} data-add="${p.id}" data-n="5">+5 (${peso(p.cost * 5)})</button>
    </div></div>`;
}

function itemsTab() {
  const list = CONFIG.products.filter((p) => p.cat === icat);
  let body;
  if (icat === "drink") {
    body = CONFIG.drinkTypes
      .map((d) => {
        const ps = list.filter((p) => p.dcat === d.id);
        const cl = coolerFor(ps[0]);
        return `<h3 class="typehead">${d.label} <small>${S.owned[cl.id] ? "✔ " : "🔒 "}${cl.name}</small></h3>
          <div class="grid">${ps.map(productCard).join("")}</div>`;
      })
      .join("");
  } else {
    body = `<div class="grid">${list.map(productCard).join("")}</div>`;
  }
  return pillsHTML(icat, "icat") + body + cartHTML();
}

/* ----- Customers tab ----- */

function customersTab() {
  return `<div class="grid">${CONFIG.customers
    .map((c) => {
      const suki = (S.hearts[c.id] || 0) >= CONFIG.heartsToSuki;
      const wants = c.wants.map((id) => `<span title="${P(id).name}">${ico("products", P(id))}</span>`).join("");
      return `<div class="card">${cico(c)}<h3>${c.name} ${suki ? '<span class="suki">SUKI</span>' : ""}</h3>
        <div class="hearts">${heartsHTML(c.id)}</div><small>Usually buys</small><div class="wants">${wants}</div></div>`;
    })
    .join("")}</div>`;
}

/* ----- Store Mission ----- */

const storeOpen = () => {
  const m = CONFIG.storeMission;
  return m.lock === "open" || (m.lock !== "closed" && S.day >= m.unlockDay);
};

// the random item and reward are rolled once, then saved
function storeData() {
  if (!S.sm) {
    const cfg = CONFIG.storeMission;
    S.sm = {
      item: pick(CONFIG.products.filter(sellable)).id,
      reward: pick(["money", ...cfg.decor.filter((id) => !S.owned[id])]),
      m1: 0,
      m2: 0,
    };
    save();
  }
  return S.sm;
}

function storeProgress(customer, sold) {
  if (!storeOpen()) return;
  const cfg = CONFIG.storeMission;
  const d = storeData();
  if (customer === "Marites") d.m1 = Math.min(cfg.serveTarget, d.m1 + 1);
  sold.forEach(([id, q, f]) => {
    if (id === d.item) d.m2 = Math.min(cfg.sellTarget, d.m2 + q + f);
  });
  if (d.m1 >= cfg.serveTarget && !d.done1) {
    d.done1 = 1;
    S.money += cfg.money;
    toast(`Store Mission 1 done! +${peso(cfg.money)}`);
  }
  if (d.m2 >= cfg.sellTarget && !d.done2) {
    d.done2 = 1;
    const it = d.reward !== "money" && !S.owned[d.reward] ? SI(d.reward) : null;
    if (it) {
      S.owned[it.id] = 1;
      install(it);
    } else S.money += cfg.money;
    toast(`Store Mission 2 done! +${it ? it.name : peso(cfg.money)}`);
  }
}

function storemTab() {
  const cfg = CONFIG.storeMission;
  const d = storeData();
  const money = `<span class="coin">₱</span><b>${cfg.money} money</b>`;
  const box = (n, text, have, need, reward, done) => `<div class="smbox ${done ? "done" : ""}">
    <div class="sminfo"><h3>Mission ${n}</h3><p>${text}</p><progress max="${need}" value="${have}"></progress><small>${done ? "✔ Completed" : `${have} / ${need}`}</small></div>
    <div class="smreward"><small>Rewards:</small>${reward}</div></div>`;
  const it = d.reward === "money" ? null : SI(d.reward);
  return `<div class="smlist">${box(1, `Serve Marites ${cfg.serveTarget}x`, d.m1, cfg.serveTarget, money, d.done1)}
    ${box(2, `Sell ${P(d.item).name} ${cfg.sellTarget}x`, d.m2, cfg.sellTarget, it ? `${ico("shop", it)}<b>${it.name}</b>` : money, d.done2)}</div>`;
}

const chain = () =>
  `<svg class="chain" viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 L200 46 M0 46 L200 4" fill="none" stroke="#4a2c2a" stroke-width="7" stroke-linecap="round" stroke-dasharray="11 9"/></svg>
  <svg class="lock" viewBox="0 0 30 34" aria-hidden="true"><path d="M7 16 V10 a8 8 0 0 1 16 0 V16" fill="none" stroke="#4a2c2a" stroke-width="4"/><rect x="3" y="15" width="24" height="17" rx="4" fill="#ffd54f" stroke="#4a2c2a" stroke-width="3"/><circle cx="15" cy="23" r="3" fill="#4a2c2a"/></svg>`;

/* ----- Missions tab ----- */

function missionsTab() {
  return CONFIG.missions
    .map((m) => {
      const v = Math.min(missionProgress(m), m.target);
      return `<div class="mission ${S.claimed[m.id] ? "done" : ""}"><b>${m.text}</b>
        <span>${v}/${m.target} | Reward ${peso(m.reward)}</span><div class="meter"><i style="width:${(v / m.target) * 100}%"></i></div></div>`;
    })
    .join("");
}

/* ----- Shops tab ----- */

function coolerCard(it) {
  const drinks = CONFIG.products
    .filter((p) => it.sells.includes(p.dcat))
    .map((p) => `<span title="${p.name}">${ico("products", p)}</span>`)
    .join("");
  return `<div class="card ${S.owned[it.id] ? "on" : ""}">${ico("shop", it)}<h3>${it.name}</h3><small>${it.desc}</small><div class="wants">${drinks}</div>
    ${S.owned[it.id] ? '<span class="suki">IN STORE</span>' : `<div class="row"><button class="btn sm" data-shopbuy="${it.id}">Buy ${peso(it.price)}</button></div>`}</div>`;
}

function shopCard(it) {
  if (it.type === "cooler") return coolerCard(it);
  const swatches = it.options
    ? `<div class="swatches">${it.options
        .map(
          (c) =>
            `<button class="swbtn ${colorOf(it).id === c.id ? "on" : ""}" data-color="${it.id}:${c.id}"><i style="background:${c.main}"></i>${c.label}</button>`,
        )
        .join("")}</div>`
    : "";
  let action;
  if (!S.owned[it.id]) action = `<button class="btn sm" data-shopbuy="${it.id}">Buy ${peso(it.price)}</button>`;
  else if (isOn(it)) action = `<button class="btn sm alt" data-uninstall="${it.id}">Remove</button>`;
  else action = `<button class="btn sm" data-install="${it.id}">Install</button>`;
  return `<div class="card ${isOn(it) ? "on" : ""}">${ico("shop", it)}<h3>${it.name}</h3><small>${it.desc}</small>
    ${isOn(it) ? '<span class="suki">INSTALLED</span>' : ""}${swatches}<div class="row">${action}</div></div>`;
}

function shopsTab() {
  const cat = SH.categories.find((c) => c.id === sub);
  if (!cat) {
    // list of shop categories
    return `<div class="grid">${SH.categories
      .map((c) => {
        const inCat = SH.items.filter((i) => c.types.some((t) => t.id === i.type));
        return `<button class="card cat" data-sub="${c.id}">${ico("shop", { id: "cat-" + c.id, emoji: c.emoji })}<h3>${c.label}</h3><small>${c.note}</small>
          <b>Owned ${inCat.filter((i) => S.owned[i.id]).length} / ${inCat.length}</b></button>`;
      })
      .join("")}</div>`;
  }
  return cat.types
    .map(
      (t) =>
        `<h3 class="typehead">${t.label}</h3><div class="grid">${SH.items
          .filter((i) => i.type === t.id)
          .map(shopCard)
          .join("")}</div>`,
    )
    .join("");
}

/* ----- The hub itself ----- */

function hub() {
  const bar = `<header class="bar"><button class="btn sm alt" id="back">${tab ? "Back" : "Menu"}</button><b>Day ${S.day}</b><b class="money">${peso(S.money)}</b></header>`;

  if (!tab) {
    const buttons = ["items", "customers", "shops", "missions"]
      .map((k) => `<button class="btn big" data-t="${k}">${CONFIG.labels[k]}</button>`)
      .join("");
    const open = storeOpen();
    const store = `<button class="btn big storem ${open ? "" : "locked"}" data-t="storem"><span>${CONFIG.labels.storem}</span>${open ? "" : chain()}</button>`;
    $("#app").innerHTML = `<section class="screen menu hubscreen">${bar}<div class="sign big">Day ${S.day}</div>
      <div class="hubmenu">${buttons}${store}</div><button class="btn go" id="start">Start Day ${S.day}</button></section>`;
  } else if (tab === "shops") {
    const cat = SH.categories.find((c) => c.id === sub);
    $("#app").innerHTML = `<section class="screen">${bar}<h2 class="pagetitle">${cat ? cat.label : CONFIG.labels.shops}</h2>
      <div class="shopwrap"><aside class="previewbox">${previewHTML()}</aside><div class="panel">${shopsTab()}</div></div></section>`;
  } else {
    const page = { items: itemsTab, customers: customersTab, missions: missionsTab, storem: storemTab }[tab]();
    $("#app").innerHTML =
      `<section class="screen">${bar}<h2 class="pagetitle">${CONFIG.labels[tab]}</h2><div class="panel">${page}</div></section>`;
  }

  // redraw the page but keep the scroll position
  const refresh = () => {
    const y = scrollY;
    hub();
    scrollTo(0, y);
  };

  $("#back").onclick = () => {
    if (tab === "shops" && sub) sub = null;
    else if (tab) {
      tab = null;
      sub = null;
    } else return show("menu");
    hub();
  };
  if ($("#start")) $("#start").onclick = () => show("setup");

  $$("[data-t]").forEach(
    (b) =>
      (b.onclick = () => {
        if (b.dataset.t === "storem" && !storeOpen())
          return toast(CONFIG.storeMission.lock === "closed" ? "Store Mission is closed." : `Unlocks on Day ${CONFIG.storeMission.unlockDay}`);
        tab = b.dataset.t;
        sub = null;
        hub();
      }),
  );
  $$("[data-sub]").forEach(
    (b) =>
      (b.onclick = () => {
        sub = b.dataset.sub;
        hub();
      }),
  );
  $$("[data-icat]").forEach(
    (b) =>
      (b.onclick = () => {
        icat = b.dataset.icat;
        refresh();
      }),
  );

  // add to cart
  $$("[data-add]").forEach(
    (b) =>
      (b.onclick = () => {
        const p = P(b.dataset.add);
        const n = +b.dataset.n;
        if (!sellable(p)) return toast(`Buy ${coolerFor(p).name} first (Shops > Store)`);
        if (cartTotal() + p.cost * n > S.money) return toast("Kulang ang pera!");
        cart[p.id] = (cart[p.id] || 0) + n;
        refresh();
      }),
  );
  $$("[data-uncart]").forEach(
    (b) =>
      (b.onclick = () => {
        delete cart[b.dataset.uncart];
        refresh();
      }),
  );
  // buy everything in the cart
  if ($("#checkout"))
    $("#checkout").onclick = () => {
      const cost = cartTotal();
      if (cost > S.money) return toast("Kulang ang pera!");
      S.money -= cost;
      for (const id in cart) {
        S.stock[id] = (S.stock[id] || 0) + cart[id];
        delete cart[id];
      }
      sfx("coin");
      save();
      refresh();
      toast("Added to your stocks!");
    };

  // buy / install / remove shop items
  $$("[data-shopbuy]").forEach(
    (b) =>
      (b.onclick = () => {
        const it = SI(b.dataset.shopbuy);
        if (S.owned[it.id]) return;
        if (S.money < it.price) return toast("Kulang ang pera!");
        S.money -= it.price;
        S.owned[it.id] = 1;
        sfx("coin");
        if (install(it)) toast(`${it.name} installed in your store!`);
        save();
        refresh();
      }),
  );
  $$("[data-install]").forEach(
    (b) =>
      (b.onclick = () => {
        if (install(SI(b.dataset.install))) {
          sfx("tap");
          save();
          refresh();
        }
      }),
  );
  $$("[data-uninstall]").forEach(
    (b) =>
      (b.onclick = () => {
        uninstall(SI(b.dataset.uninstall));
        sfx("tap");
        save();
        refresh();
      }),
  );
  $$("[data-color]").forEach(
    (b) =>
      (b.onclick = () => {
        const [id, color] = b.dataset.color.split(":");
        S.colors[id] = color;
        sfx("tap");
        save();
        refresh();
      }),
  );
}

/* ===================== DAY SETUP: store hours + promos ===================== */

let promoView = false;
function setup() {
  const hours = CONFIG.shifts
    .map(
      (h) =>
        `<button class="card shift ${S.shift === h.id ? "on" : ""}" data-shift="${h.id}"><h3>${h.label}</h3><small>${h.note}</small><b>${S.shift === h.id ? "Selected" : "Tap to choose"}</b></button>`,
    )
    .join("");

  const promoRow = (p) => {
    const locked = !sellable(p);
    const current = S.promo[p.id] || "";
    const options = CONFIG.promos.map((x) => `<option value="${x.id}" ${current === x.id ? "selected" : ""}>${x.label}</option>`).join("");
    return `<div class="prow ${locked ? "locked" : ""}">${ico("products", p)}
      <div class="pinfo"><b>${p.name}</b><small>${peso(p.price)} | In stock: ${S.stock[p.id] || 0}${locked ? " | 🔒 needs " + coolerFor(p).name : ""}</small></div>
      <select data-promo="${p.id}" ${locked ? "disabled" : ""}><option value="">No promo</option>${options}</select></div>`;
  };
  const onCount = Object.keys(S.promo).filter((k) => S.promo[k]).length;

  $("#app").innerHTML = `<section class="screen">
    <header class="bar"><button class="btn sm alt" id="sb">Back</button><b>Day ${S.day}</b><b class="money">${peso(S.money)}</b></header>
    <h2 class="pagetitle">Day ${S.day} ${promoView ? "Sale / Promo" : "Setup"}</h2>
    ${promoView ? `<div class="panel"><h3 class="typehead">Sale / Promo <small>${onCount} item${onCount === 1 ? "" : "s"} on sale</small></h3>
      <p class="hint">Promo items attract more buyers, but the free items come out of your stock. Check your profit!</p>
      ${pillsHTML(pcat, "pcat")}<div class="plist">${CONFIG.products
        .filter((p) => p.cat === pcat)
        .map(promoRow)
        .join("")}</div></div>` : `<div class="panel"><h3 class="typehead">${CONFIG.labels.hours}</h3><div class="grid hours">${hours}</div></div>
    <button class="btn alt" id="topromo">Sale / Promo (${onCount} on sale)</button>
    <button class="btn go" id="open">Open Store (${shift().label})</button>`}</section>`;

  const refresh = () => {
    const y = scrollY;
    setup();
    scrollTo(0, y);
  };
  if ($("#topromo"))
    $("#topromo").onclick = () => {
      promoView = true;
      setup();
    };
  $("#sb").onclick = () => {
    if (promoView) {
      promoView = false;
      return setup();
    }
    tab = null;
    show("hub");
  };
  if ($("#open")) $("#open").onclick = startDay;
  $$("[data-shift]").forEach(
    (b) =>
      (b.onclick = () => {
        S.shift = b.dataset.shift;
        sfx("tap");
        save();
        refresh();
      }),
  );
  $$("[data-pcat]").forEach(
    (b) =>
      (b.onclick = () => {
        pcat = b.dataset.pcat;
        refresh();
      }),
  );
  $$("[data-promo]").forEach(
    (sel) =>
      (sel.onchange = () => {
        if (sel.value) S.promo[sel.dataset.promo] = sel.value;
        else delete S.promo[sel.dataset.promo];
        sfx("tap");
        save();
        refresh();
      }),
  );
}

/* ===================== END OF DAY RECEIPT (customer count is shown only here) ===================== */

function summary() {
  const rows =
    Object.entries(D.sold)
      .map(
        ([id, r]) => `<div class="rl"><span>${P(id).name} x${r.q}${r.f ? ` (+${r.f} free)` : ""}</span><span>${peso(r.amt)}</span></div>`,
      )
      .join("") || `<div class="rl"><span>No items sold</span><span>-</span></div>`;
  $("#app").innerHTML = `<section class="screen menu"><div class="receipt">
      <h2>${escHTML(storeName())}</h2><div class="rsub">Day ${S.day} | ${shift().label}</div><hr>
      <div class="rl"><span>Customers arrived</span><b>${D.queue.length}</b></div>
      <div class="rl"><span>Customers served</span><b>${D.served}</b></div>
      <div class="rl"><span>Left without buying</span><b>${D.missed}</b></div><hr>
      ${rows}<hr>
      <div class="rl"><span>Items given out</span><b>${D.items}</b></div>
      ${D.lost ? `<div class="rl"><span>Extra change lost</span><b>-${peso(D.lost)}</b></div>` : ""}
      <div class="rl"><span>Hearts earned</span><b>${D.hearts}</b></div>
      <div class="rl big"><span>SALES</span><b>${peso(D.sales)}</b></div>
      <div class="rl"><span>Cash on hand</span><b>${peso(S.money)}</b></div>
      <div class="rsub">Salamat po! Balik kayo!</div></div>
    <button class="btn" id="nd">Restock for Day ${S.day + 1}</button></section>`;
  $("#nd").onclick = () => {
    S.day++;
    save();
    tab = null;
    music("menu");
    show("hub");
  };
}
