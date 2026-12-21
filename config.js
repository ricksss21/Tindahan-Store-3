// ==========================================================================
//  CONFIG  -  EVERYTHING YOU CAN EDIT LIVES IN THIS FILE
//  (products, prices, customers, coolers, promos, shop items, music, clock...)
// ==========================================================================
const CONFIG = {
  title: "TINDAHAN STORE",
  tagline: "Buksan ang tindahan. Magbenta. Kumita.",
  storeName: "SARI-SARI STORE",
  labels: { items: "Items", customers: "Customers", shops: "Shops", missions: "Missions", hours: "Store Hours", storem: "Store Mission" },
  // STORE MISSION page. lock: "auto" = opens on unlockDay, "open" = always open, "closed" = always locked
  storeMission: { lock: "auto", unlockDay: 15, serveTarget: 5, sellTarget: 50, money: 1000, decor: ["parol", "flowers"] },
  // MARITES: how often she visits, her heart chances and her fake news
  marites: {
    visitChance: 0.09, halfHeart: 0.05, fullHeart: 0.02,
    news: [
      "Si Aling Rosa pala ay dating prostitute, kaya pala matandang dalaga.",
      "Si Mang Tonyo ay isang Ex-Convict. Talamak na Magnanakaw daw yan, Sana nga nagbago na.",
    ],
  },

  // CLOCK
  //   dayMs        = how long a whole store day lasts in real milliseconds (240000 = 4 minutes of pure waiting)
  //   tickMin      = the in-game clock jumps this many minutes at a time
  //   servingSpeed = the clock runs slower while you are serving a customer (0.35 = 35% speed) so busy days are not rushed
  clock: { tickMs: 2000, tickMin: 10, servingSpeed: 1 }, // every 2 seconds = 10 game minutes

  // CUSTOMERS PER DAY: a random number between min and max every day
  // seconds before the next customer appears: 60% chance of 4-5s, 40% chance of 6-7s
  arrival: { fastChance: 0.6, fast: [4, 5], slow: [6, 7] },
  hearts: { giveChance: 0.4, fullChance: 0.4 }, // 40% a served customer gives a heart; then 40% = 1, 60% = half
  rainChance: 0.1, // 10% rainy day, 90% sunny
  // "About us" page: edit the text between the quotes. Add more lines to "lines" if you like.
  about: { developer: "Ricks Franco", contact: "franco.ricks03@gmail.com", lines: [] },

  // STORE HOURS (chosen on the Day Setup page before opening the store)
  shifts: [
    { id: "morning", label: "Day Shift 6:00 AM - 2:00 PM", start: 6, end: 14, note: "8 hours." },
    { id: "evening", label: "Night Shift 3:00 PM - 10:00 PM", start: 15, end: 22, note: "7 hours." },
  ],

  // WHAT CUSTOMERS SAY: a greeting (by shift id) + sometimes a gossip. Add as many lines as you like.
  talk: {
    morning: ["Good day po!", "Magandang umaga po!", "Good morning po, pabili po!"],
    evening: ["Good evening po!", "Magandang gabi po!", "Pabili po, bago kayo magsara!"],
    gossip: [
      "Alam mo ba, buntis na daw ang anak ni Rosita",
      "Narinig mo na? Nag-away daw sina Mareng Linda at Aling Tessie.",
      "Grabe ang traffic kanina sa kanto!",
      "Tumaas na naman daw ang presyo ng bigas.",
      "May bagong lipat sa kabilang kanto, ang ganda daw ng bahay.",
      "Uulan daw mamaya, magdala kayo ng payong.",
      "Ang init today, ano po?",
      "May fiesta na naman daw sa susunod na buwan.",
    ],
  },
  icons: { peso: "₱", heartFull: "❤️", heartEmpty: "🤍" },
  startMoney: 300,
  startStock: 4,
  heartsToSuki: 5, // hearts needed to become Suki
  sukiTip: 5, // extra pesos a Suki pays
  bills: [20, 50, 100, 200, 500, 1000], // what customers pay with
  denominations: [1, 5, 10, 20, 50, 100, 200, 500], // buttons for giving change

  // ------------------------------------------------------------------
  // MUSIC  (put your MP3 files in  assets/audio/  and list them here)
  //   tracks : every song you can play. id = short name, title = what the player sees, file = path to the MP3
  //   menu   : id of the song played in the menus
  //   game   : id of the song played while the store is open   ("" = silence)
  // To add a song: copy the MP3 into assets/audio/, add one line to "tracks".
  // The player can also change the songs in Options.
  // ------------------------------------------------------------------
  music: {
    tracks: [
      { id: "carefree", title: "Carefree", file: "assets/audio/carefree.mp3" },
      // { id: "mysong", title: "My Song", file: "assets/audio/my-song.mp3" },
    ],
    menu: "carefree",
    game: "carefree",
  },
  // Sound effects (short files in assets/audio/, leave "" for silence)
  sfx: { coin: "assets/audio/coin.mp3", bell: "assets/audio/bell.mp3", tap: "assets/audio/tap.mp3" },

  // ITEM CATEGORIES (shown as tabs on the Items page and the promo page)
  categories: [
    { id: "junk", label: "Junkfoods", emoji: "🍟" },
    { id: "candy", label: "Candy", emoji: "🍬" },
    { id: "biscuit", label: "Biscuit", emoji: "🍪" },
    { id: "grocery", label: "Grocery", emoji: "🛒" },
    { id: "drink", label: "Drinks", emoji: "🥤" },
  ],
  // DRINK TYPES: each cooler (see shop.items type "cooler") can only sell the drink types in its "sells" list
  drinkTypes: [
    { id: "water", label: "Water" },
    { id: "soda", label: "Soda" },
    { id: "sparkling", label: "Sparkling Water" },
    { id: "beer", label: "Beer (18+ only)" },
  ],
  beerMinAge: 18, // customers younger than this never ask for beer
  soldOutSwapChance: 0.75, // item sold out: 75% the customer picks another item you have, 25% they leave
  overChangeReturnChance: 0.5, // you gave too much change: 50% the customer gives the extra back

  // PROMOS you can put on any item before opening the store (Day Setup page)
  // buy = how many they pay for, free = how many extra they get for free (per "buy" group)
  promos: [
    { id: "b1t1", label: "Buy 1 Take 1", short: "B1T1", buy: 1, free: 1 },
    { id: "b3g2", label: "Buy 3 Get 2 Free", short: "B3G2", buy: 3, free: 2 },
  ],

  // PRODUCTS: pixel art goes in assets/images/products/<id>.png (emoji shows until it exists)
  // cat = category id. Drinks also have dcat (drink type) and can only be sold if you own a cooler that sells that type.
  products: [
    // Junkfoods
    { id: "chips", cat: "junk", name: "Piattos", emoji: "🥔", cost: 13, price: 18 },
    { id: "corn", cat: "junk", name: "Boy Bawang", emoji: "🌽", cost: 8, price: 12 },
    { id: "puffs", cat: "junk", name: "Chippy", emoji: "🍿", cost: 7, price: 10 },
    { id: "nova", cat: "junk", name: "Nova", emoji: "🥨", cost: 9, price: 13 },
    { id: "prawn", cat: "junk", name: "Prawn Crackers", emoji: "🍤", cost: 6, price: 9 },
    // Candy
    { id: "candy", cat: "candy", name: "Candy", emoji: "🍬", cost: 1, price: 2 },
    { id: "icecandy", cat: "candy", name: "Ice Candy", emoji: "🧊", cost: 3, price: 5 },
    { id: "chocnut", cat: "candy", name: "Choc Nut", emoji: "🍫", cost: 2, price: 3 },
    { id: "lollipop", cat: "candy", name: "Lollipop", emoji: "🍭", cost: 4, price: 6 },
    // Biscuit
    { id: "crackers", cat: "biscuit", name: "SkyFlakes", emoji: "🍘", cost: 6, price: 9 },
    { id: "fita", cat: "biscuit", name: "Fita", emoji: "🍪", cost: 7, price: 10 },
    { id: "hansel", cat: "biscuit", name: "Hansel", emoji: "🥠", cost: 6, price: 9 },
    { id: "creamo", cat: "biscuit", name: "Cream-O", emoji: "🧁", cost: 8, price: 12 },
    // Grocery
    { id: "noodles", cat: "grocery", name: "Pancit Canton", emoji: "🍜", cost: 10, price: 14 },
    { id: "coffee", cat: "grocery", name: "Kopiko 3-in-1", emoji: "☕", cost: 5, price: 8 },
    { id: "egg", cat: "grocery", name: "Itlog", emoji: "🥚", cost: 7, price: 10 },
    { id: "sardines", cat: "grocery", name: "Sardinas", emoji: "🐟", cost: 18, price: 24 },
    { id: "soap", cat: "grocery", name: "Sabon", emoji: "🧼", cost: 18, price: 25 },
    // Drinks (need a cooler)
    { id: "water", cat: "drink", dcat: "water", name: "Mineral Water", emoji: "💧", cost: 8, price: 12 },
    { id: "coke", cat: "drink", dcat: "soda", name: "Coke Mismo", emoji: "🥤", cost: 14, price: 20 },
    { id: "sprite", cat: "drink", dcat: "soda", name: "Sprite Mismo", emoji: "🥤", cost: 14, price: 20 },
    { id: "royal", cat: "drink", dcat: "soda", name: "Royal Mismo", emoji: "🍊", cost: 14, price: 20 },
    { id: "spark", cat: "drink", dcat: "sparkling", name: "Sparkling Water", emoji: "🫧", cost: 20, price: 30 },
    { id: "sparklem", cat: "drink", dcat: "sparkling", name: "Sparkling Lemon", emoji: "🍋", cost: 22, price: 32 },
    { id: "pilsen", cat: "drink", dcat: "beer", name: "Pale Pilsen", emoji: "🍺", cost: 38, price: 50 },
    { id: "redhorse", cat: "drink", dcat: "beer", name: "Red Horse", emoji: "🍻", cost: 45, price: 60 },
  ],

  // CUSTOMERS: "wants" = product ids they usually buy, "age" decides who can buy beer. Drawn head-to-waist from "look".
  // To use your own art instead, put assets/images/customers/<id>.png (it replaces the drawing).
  customers: [
    {
      id: "rosa",
      name: "Aling Rosa",
      emoji: "👵",
      age: 64,
      wants: ["noodles", "coffee", "egg", "sardines", "water", "fita"],
      look: { style: "bun", skin: "#c58b60", hair: "#b9b4ad", shirt: "#8c3b4b", age: "old" },
    },
    {
      id: "jun",
      name: "Kuya Jun",
      emoji: "👷",
      age: 32,
      wants: ["coke", "puffs", "noodles", "crackers", "pilsen", "sprite", "water"],
      look: { style: "hardhat", skin: "#b27650", hair: "#1b1411", shirt: "#5d646d", vest: "#e8650f", hat: "#f0c02c" },
    },
    {
      id: "mika",
      name: "Ate Mika",
      emoji: "👩‍🎓",
      age: 17,
      wants: ["chips", "coke", "candy", "soap", "spark", "lollipop", "creamo"],
      look: { style: "long", skin: "#d6a67c", hair: "#1a1210", shirt: "#f3f1ec", accent: "#1d2d52", strap: "#7a2230", lip: "#a24a4a" },
    },
    {
      id: "berto",
      name: "Tatay Berto",
      emoji: "👴",
      age: 68,
      wants: ["coffee", "crackers", "sardines", "egg", "redhorse", "hansel", "water"],
      look: { style: "balding", skin: "#bd885d", hair: "#e6e3dd", shirt: "#6b97b2", glasses: true, mustache: true, age: "old" },
    },
    {
      id: "bata",
      name: "Bunso",
      emoji: "🧒",
      age: 9,
      wants: ["puffs", "candy", "icecandy", "corn", "chocnut", "lollipop", "prawn", "water"],
      look: { style: "kid", skin: "#cf9b70", hair: "#1c1511", shirt: "#e9b02a", stripe: "#c4382d", kid: true },
    },
    {
      id: "tonyo",
      name: "Mang Tonyo",
      emoji: "🧔",
      age: 41,
      wants: ["coke", "corn", "noodles", "soap", "pilsen", "redhorse", "royal", "nova"],
      look: { style: "cap", skin: "#a66a44", hair: "#1d1410", shirt: "#1f3b73", hat: "#a8262d", beard: true, jersey: "8" },
    },
    {
      id: "Marites",
      name: "Marites",
      emoji: "👱‍♀️",
      age: 41,
      wants: ["coke", "corn", "noodles", "soap", "pilsen", "redhorse", "royal", "nova"],
      look: { style: "long", skin: "#a66a44", hair: "#5a0000c2", shirt: "#1f3b73", beard: false, jersey: "21" },
    },
  ],

  // SHOPS: spend pesos on decorations. Bought items are installed on your store automatically.
  // Pixel art (optional): assets/images/shop/<id>.png  (emoji shows until it exists)
  // type: banner | lights | decor | glass  (one installed at a time each)  or  counter (up to maxCounter at once)
  shop: {
    maxCounter: 3,
    categories: [
      {
        id: "designs",
        label: "Store Designs",
        emoji: "🏪",
        note: "Banners, lights, decorations, glass designs and screen wire for your store",
        types: [
          { id: "banner", label: "Banners" },
          { id: "lights", label: "Lights" },
          { id: "decor", label: "Decorations" },
          { id: "glass", label: "Glass Designs" },
          { id: "screen", label: "Screen Wire" },
        ],
      },
      {
        id: "counter",
        label: "Counter Decorations",
        emoji: "🐱",
        note: "Lucky cat, small indoor plants and more for your counter",
        types: [{ id: "counter", label: "Counter Decorations" }],
      },
      {
        id: "store",
        label: "Store",
        emoji: "🧊",
        note: "Coolers! Buy more cooler types to sell soda, sparkling water and beer",
        types: [{ id: "cooler", label: "Coolers" }],
      },
    ],
    items: [
      // BANNERS: flags = row of colored flags, or text/bg/fg = a printed banner
      {
        id: "banderitas",
        type: "banner",
        name: "Fiesta Banderitas",
        emoji: "🎏",
        price: 80,
        desc: "Colorful paper flags for fiesta vibes.",
        flags: ["#d6342c", "#f5c518", "#2f8f6b", "#2a7fd6", "#ff8fb3"],
      },
      {
        id: "bandila",
        type: "banner",
        name: "Bandila Buntings",
        emoji: "🚩",
        price: 120,
        desc: "Blue, red and gold flags.",
        flags: ["#0038a8", "#ce1126", "#fcd116", "#ffffff"],
      },
      {
        id: "sale",
        type: "banner",
        name: "SALE Banner",
        emoji: "🏷️",
        price: 150,
        desc: "Tarpaulin that screams sale.",
        text: "★ SALE! SALE! SALE! ★",
        bg: "#d6342c",
        fg: "#ffffff",
      },
      {
        id: "opening",
        type: "banner",
        name: "Grand Opening",
        emoji: "🎉",
        price: 220,
        desc: "Big golden opening banner.",
        text: "GRAND OPENING",
        bg: "#f5c518",
        fg: "#2a1a12",
      },
      // LIGHTS: colors of the twinkling bulbs hung over the window
      {
        id: "fairy",
        type: "lights",
        name: "Fairy Lights",
        emoji: "💡",
        price: 100,
        desc: "Warm little bulbs.",
        colors: ["#fff2b0", "#ffe08a"],
      },
      {
        id: "pasko",
        type: "lights",
        name: "Pasko Lights",
        emoji: "🎄",
        price: 160,
        desc: "Christmas lights all year round.",
        colors: ["#ff4d4d", "#ffd84d", "#4dff88", "#4da6ff"],
      },
      {
        id: "lantern",
        type: "lights",
        name: "Red Lanterns",
        emoji: "🏮",
        price: 180,
        desc: "Glowing red and orange bulbs.",
        colors: ["#ff3b2f", "#ff9a2f"],
      },
      {
        id: "neon",
        type: "lights",
        name: "Neon Glow",
        emoji: "✨",
        price: 240,
        desc: "Pink and blue neon.",
        colors: ["#ff4dd2", "#4de1ff"],
      },
      // DECORATIONS: hang on both sides of the store sign
      { id: "parol", type: "decor", name: "Parol", emoji: "⭐", price: 90, desc: "Star lanterns beside your sign." },
      { id: "hanging", type: "decor", name: "Hanging Plants", emoji: "🌿", price: 70, desc: "Fresh greens on both sides." },
      { id: "sampaguita", type: "decor", name: "Sampaguita Garland", emoji: "🌼", price: 60, desc: "Sweet-smelling flowers." },
      { id: "bells", type: "decor", name: "Wind Bells", emoji: "🔔", price: 110, desc: "Jingle when the breeze comes." },
      // GLASS DESIGNS: drawn over the store window (css is the style of the overlay)
      {
        id: "frost",
        type: "glass",
        name: "Frosted Corners",
        emoji: "🪟",
        price: 150,
        desc: "Cool frosty corners.",
        css: "background:radial-gradient(circle at 0 0,rgba(255,255,255,.85),transparent 38%),radial-gradient(circle at 100% 0,rgba(255,255,255,.85),transparent 38%),radial-gradient(circle at 0 100%,rgba(255,255,255,.8),transparent 34%),radial-gradient(circle at 100% 100%,rgba(255,255,255,.8),transparent 34%)",
      },
      {
        id: "stained",
        type: "glass",
        name: "Stained Border",
        emoji: "🎨",
        price: 260,
        desc: "Colorful church-style border.",
        css: "border:12px solid;border-image:repeating-linear-gradient(45deg,#d6342c 0 14px,#f5c518 14px 28px,#2f8f6b 28px 42px,#2a7fd6 42px 56px) 12",
      },
      {
        id: "bukas",
        type: "glass",
        name: "BUKAS Board",
        emoji: "🪧",
        price: 120,
        desc: "Small signboard hung inside the glass.",
        board: "BUKAS",
      },
      {
        id: "sunrays",
        type: "glass",
        name: "Sunray Film",
        emoji: "🌅",
        price: 200,
        desc: "Golden light rays on the glass.",
        css: "background:repeating-conic-gradient(from 0deg at 50% 125%,rgba(255,240,170,.38) 0 8deg,transparent 8deg 16deg)",
      },
      // SCREEN WIRE: buy once, then switch the color any time (Black / Green)
      {
        id: "screenwire",
        type: "screen",
        name: "Screen Wire",
        emoji: "🔲",
        price: 180,
        desc: "Mesh screen on your window. Choose Black or Green.",
        options: [
          { id: "black", label: "Black", main: "#1d1d1d", line: "rgba(18,18,18,.38)" },
          { id: "green", label: "Green", main: "#2f6e45", line: "rgba(44,112,66,.42)" },
        ],
      },
      // COOLERS: each one sells only the drink types in "sells". Cooler Type 1 is free. They sit where the cash register is and
      // the register only pops up when a customer is about to pay.
      {
        id: "cooler1",
        type: "cooler",
        name: "Cooler Type 1",
        emoji: "🧊",
        price: 0,
        sells: ["water"],
        desc: "Free starter cooler. Sells water only.",
      },
      {
        id: "cooler2",
        type: "cooler",
        name: "Cooler Type 2",
        emoji: "🥤",
        price: 350,
        sells: ["soda"],
        desc: "Soda cooler: Coke, Sprite, Royal.",
      },
      {
        id: "cooler3",
        type: "cooler",
        name: "Cooler Type 3",
        emoji: "🫧",
        price: 500,
        sells: ["sparkling"],
        desc: "Sparkling water cooler.",
      },
      {
        id: "cooler4",
        type: "cooler",
        name: "Cooler Type 4",
        emoji: "🍺",
        price: 700,
        sells: ["beer"],
        desc: "Beer cooler. Beer is only sold to adults (18+).",
      },
      // COUNTER DECORATIONS
      {
        id: "luckycat",
        type: "counter",
        name: "Lucky Cat",
        emoji: "🐱",
        img: "assets/images/shop/luckycat.svg",
        price: 250,
        desc: "Waves in good luck and customers.",
      },
      { id: "plant", type: "counter", name: "Potted Plant", emoji: "🪴", price: 60, desc: "Small indoor plant." },
      { id: "cactus", type: "counter", name: "Mini Cactus", emoji: "🌵", price: 40, desc: "Tough and cute." },
      { id: "flowers", type: "counter", name: "Flower Vase", emoji: "🌷", price: 50, desc: "Fresh tulips." },
      { id: "piggy", type: "counter", name: "Piggy Bank", emoji: "🐷", price: 90, desc: "For the barya." },
      { id: "radio", type: "counter", name: "Mini Radio", emoji: "📻", price: 120, desc: "Plays OPM all day." },
    ],
  },

  // MISSIONS: type = sold (items sold) | served (customers served) | earned (pesos) | suki (Suki count)
  missions: [
    { id: "m1", text: "Sell 20 items", type: "sold", target: 20, reward: 50 },
    { id: "m2", text: "Serve 10 customers", type: "served", target: 10, reward: 50 },
    { id: "m3", text: "Earn ₱500", type: "earned", target: 500, reward: 100 },
    { id: "m4", text: "Get your first Suki", type: "suki", target: 1, reward: 100 },
    { id: "m5", text: "Sell 100 items", type: "sold", target: 100, reward: 200 },
    { id: "m6", text: "Serve 40 customers", type: "served", target: 40, reward: 150 },
  ],
};
