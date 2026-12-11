const products = [
  {
    id: "astro",
    name: "ASTRO BOT",
    category: "action",
    categoryLabel: "منصات ومغامرات",
    description: "انطلق في مغامرة فضائية مرحة مع Astro وأصدقائه.",
    price: 59.99,
    rating: "★ 4.9",
    symbol: "A",
    colors: ["#147fbc", "#381e76"],
  },
  {
    id: "spider",
    name: "Marvel's Spider-Man 2",
    category: "action",
    categoryLabel: "أكشن ومغامرات",
    description: "تأرجح عبر نيويورك في قصة بطلين لا تُنسى.",
    price: 69.99,
    rating: "★ 4.8",
    symbol: "Ⅱ",
    colors: ["#c52b36", "#4e142c"],
  },
  {
    id: "horizon",
    name: "Horizon Forbidden West",
    category: "rpg",
    categoryLabel: "أكشن RPG",
    description: "استكشف حدوداً جديدة في عالم بريّ مذهل.",
    price: 49.99,
    rating: "★ 4.7",
    symbol: "H",
    colors: ["#117a89", "#253b69"],
  },
  {
    id: "gow",
    name: "God of War Ragnarök",
    category: "action",
    categoryLabel: "أكشن ومغامرات",
    description: "رافق Kratos وAtreus في رحلة عبر العوالم.",
    price: 59.99,
    rating: "★ 4.9",
    symbol: "Ω",
    colors: ["#42607a", "#742f40"],
  },
  {
    id: "gt7",
    name: "Gran Turismo 7",
    category: "sports",
    categoryLabel: "سباقات",
    description: "عِش شغف القيادة مع سيارات ومسارات مذهلة.",
    price: 69.99,
    rating: "★ 4.6",
    symbol: "GT",
    colors: ["#2f5990", "#151d30"],
  },
  {
    id: "ff",
    name: "Final Fantasy XVI",
    category: "rpg",
    categoryLabel: "RPG",
    description: "ملحمة خيالية تنبض بالمعارك والقصص.",
    price: 49.99,
    rating: "★ 4.8",
    symbol: "XVI",
    colors: ["#5e3b83", "#201b35"],
  },
  {
    id: "nba",
    name: "NBA 2K25",
    category: "sports",
    categoryLabel: "رياضة",
    description: "اصنع لحظتك ونافس في تجربة كرة سلة غامرة.",
    price: 69.99,
    rating: "★ 4.5",
    symbol: "25",
    colors: ["#b85523", "#432344"],
  },
  {
    id: "returnal",
    name: "Returnal",
    category: "action",
    categoryLabel: "خيال علمي",
    description: "واجه حلقة زمنية غامضة على كوكب متغيّر.",
    price: 39.99,
    rating: "★ 4.6",
    symbol: "R",
    colors: ["#ae512e", "#292148"],
  },
];

const hardware = [
  { id: "dualsense", name: "DualSense™ Controller", price: 74.99 },
  { id: "vr2", name: "PlayStation VR2", price: 549.99 },
  { id: "pulse", name: "PULSE Elite™ Headset", price: 149.99 },
];

const memberships = [
  { id: "plus-essential", name: "PlayStation Plus Essential", price: 9.99 },
  { id: "plus-extra", name: "PlayStation Plus Extra", price: 14.99 },
  { id: "plus-premium", name: "PlayStation Plus Premium", price: 17.99 },
];

const allProducts = [...products, ...hardware, ...memberships];
const productById = new Map(allProducts.map((product) => [product.id, product]));
const cart = new Map();
const gamesList = document.querySelector("#gamesList");
const searchBox = document.querySelector("#searchBox");
const tabs = document.querySelector("#tabs");
const emptyState = document.querySelector("#emptyState");
const cartDialog = document.querySelector("#cartDialog");
const cartList = document.querySelector("#cartList");
const cartEmpty = document.querySelector("#cartEmpty");
const cartCount = document.querySelector("#cartCount");
const cartTotal = document.querySelector("#cartTotal");
const checkoutButton = document.querySelector("#checkoutButton");
const toast = document.querySelector("#toast");
let activeCategory = "all";
let toastTimeout;

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderGames() {
  const query = searchBox.value.trim().toLocaleLowerCase();
  const filtered = products.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const matchesQuery = `${product.name} ${product.categoryLabel} ${product.description}`
      .toLocaleLowerCase()
      .includes(query);
    return matchesCategory && matchesQuery;
  });

  gamesList.replaceChildren(...filtered.map(createGameCard));
  emptyState.hidden = filtered.length !== 0;
}

function createGameCard(product) {
  const article = makeElement("article", "game-card");
  const cover = makeElement("div", "game-cover");
  cover.style.setProperty("--cover-a", product.colors[0]);
  cover.style.setProperty("--cover-b", product.colors[1]);
  const symbol = makeElement("span", "cover-symbol", product.symbol);
  symbol.setAttribute("aria-hidden", "true");
  cover.append(symbol, makeElement("span", "cover-tag", "متوفر الآن"), makeElement("h3", "", product.name));

  const content = makeElement("div", "game-content");
  const meta = makeElement("div", "game-meta");
  meta.append(makeElement("span", "", product.categoryLabel), makeElement("span", "game-rating", product.rating));
  const description = makeElement("p", "game-description", product.description);
  const buy = makeElement("div", "game-buy");
  buy.append(
    makeElement("span", "game-price", money.format(product.price)),
    makeAddButton(product.id),
  );
  content.append(meta, description, buy);
  article.append(cover, content);
  return article;
}

function makeAddButton(productId) {
  const button = makeElement("button", "button button-small button-outline add-btn", "أضف للسلة");
  button.type = "button";
  button.dataset.product = productId;
  return button;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function addToCart(productId) {
  const product = productById.get(productId);
  if (!product) {
    showToast("تعذر العثور على هذا المنتج.");
    return;
  }
  cart.set(productId, (cart.get(productId) || 0) + 1);
  renderCart();
  showToast(`تمت إضافة ${product.name} إلى السلة.`);
}

function updateQuantity(productId, change) {
  const quantity = (cart.get(productId) || 0) + change;
  if (quantity <= 0) cart.delete(productId);
  else cart.set(productId, quantity);
  renderCart();
}

function renderCart() {
  let itemCount = 0;
  let total = 0;
  const rows = [];

  for (const [productId, quantity] of cart) {
    const product = productById.get(productId);
    if (!product) continue;
    itemCount += quantity;
    total += product.price * quantity;

    const row = makeElement("div", "cart-row");
    const description = makeElement("div");
    description.append(
      makeElement("span", "cart-item-name", product.name),
      makeElement("span", "cart-item-price", `${money.format(product.price)} × ${quantity}`),
    );
    const controls = makeElement("div", "cart-item-controls");
    controls.append(
      makeQuantityButton("−", "تقليل الكمية", productId, -1),
      makeElement("span", "quantity", String(quantity)),
      makeQuantityButton("+", "زيادة الكمية", productId, 1),
    );
    const remove = makeElement("button", "remove-item", "إزالة");
    remove.type = "button";
    remove.dataset.remove = productId;
    controls.append(remove);
    row.append(description, controls);
    rows.push(row);
  }

  cartList.replaceChildren(...rows);
  cartCount.textContent = String(itemCount);
  cartTotal.textContent = money.format(total);
  cartEmpty.hidden = itemCount > 0;
  cartList.hidden = itemCount === 0;
  checkoutButton.disabled = itemCount === 0;
}

function makeQuantityButton(label, accessibleName, productId, change) {
  const button = makeElement("button", "quantity-button", label);
  button.type = "button";
  button.setAttribute("aria-label", accessibleName);
  button.dataset.quantity = productId;
  button.dataset.change = String(change);
  return button;
}

tabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cat]");
  if (!button) return;
  activeCategory = button.dataset.cat;
  tabs.querySelectorAll("[data-cat]").forEach((tab) => {
    const selected = tab === button;
    tab.classList.toggle("active", selected);
    tab.setAttribute("aria-pressed", String(selected));
  });
  renderGames();
});

searchBox.addEventListener("input", renderGames);

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-product]");
  if (addButton) addToCart(addButton.dataset.product);
});

document.querySelector("#openCart").addEventListener("click", () => cartDialog.showModal());
document.querySelector("#closeCart").addEventListener("click", () => cartDialog.close());

const menuTrigger = document.querySelector("#menuTrigger");
const mainNav = document.querySelector("#mainNav");
menuTrigger.addEventListener("click", () => {
  const isExpanded = menuTrigger.getAttribute("aria-expanded") === "true";
  menuTrigger.setAttribute("aria-expanded", String(!isExpanded));
  menuTrigger.setAttribute("aria-label", isExpanded ? "فتح قائمة التنقل" : "إغلاق قائمة التنقل");
  mainNav.classList.toggle("open", !isExpanded);
});

mainNav.addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  menuTrigger.setAttribute("aria-expanded", "false");
  menuTrigger.setAttribute("aria-label", "فتح قائمة التنقل");
  mainNav.classList.remove("open");
});

cartDialog.addEventListener("click", (event) => {
  if (event.target === cartDialog) cartDialog.close();
});

cartList.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  if (quantityButton) {
    updateQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
    return;
  }
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    cart.delete(removeButton.dataset.remove);
    renderCart();
  }
});

checkoutButton.addEventListener("click", () => {
  showToast("هذه صفحة تجريبية، ولا تتوفر معالجة للمدفوعات.");
});

renderGames();
renderCart();
