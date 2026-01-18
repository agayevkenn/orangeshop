const $ = (s) => document.querySelector(s);

const STORAGE_KEY = "orangeshop_cart_v2";
const THEME_KEY = "orangeshop_theme_v2";

const PRODUCTS = [
  { id: "p1",  name: "Wireless Headphones", price: 79.99,  category: "Technology", emoji: "🎧" },
  { id: "p2",  name: "Smartwatch Pro",      price: 99.50,  category: "Technology", emoji: "⌚" },
  { id: "p3",  name: "Bluetooth Speaker",   price: 34.90,  category: "Technology", emoji: "🔊" },
  { id: "p4",  name: "Mechanical Keyboard", price: 59.00,  category: "Technology", emoji: "⌨️" },

  { id: "p5",  name: "Minimal Desk Lamp",   price: 22.49,  category: "Home Accessories", emoji: "💡" },
  { id: "p6",  name: "Cozy Blanket",        price: 28.75,  category: "Home Accessories", emoji: "🧣" },
  { id: "p7",  name: "Ceramic Mug Set",     price: 14.99,  category: "Home Accessories", emoji: "☕" },
  { id: "p8",  name: "Aroma Diffuser",      price: 19.95,  category: "Home Accessories", emoji: "🌿" },

  { id: "p9",  name: "Everyday Backpack",   price: 39.99,  category: "Clothes", emoji: "🎒" },
  { id: "p10", name: "Classic Hoodie",      price: 32.00,  category: "Clothes", emoji: "🧥" },
  { id: "p11", name: "Everyday Sneakers",   price: 54.99,  category: "Clothes", emoji: "👟" },
  { id: "p12", name: "Cotton T-Shirt Pack", price: 18.50,  category: "Clothes", emoji: "👕" },

  { id: "p13", name: "Daily Essentials Soap", price: 6.25, category: "Daily Products", emoji: "🧼" },
  { id: "p14", name: "Organic Shampoo",       price: 9.90, category: "Daily Products", emoji: "🧴" },
  { id: "p15", name: "Steel Water Bottle",    price: 12.80, category: "Daily Products", emoji: "🥤" },
];

const CATEGORY_INFO = [
  { name: "All", desc: "See everything." },
  { name: "Technology", desc: "Gadgets and devices." },
  { name: "Daily Products", desc: "Essentials for everyday." },
  { name: "Home Accessories", desc: "Comfort and home vibes." },
  { name: "Clothes", desc: "Wearables and style." },
];

let state = {
  category: "All",
  search: "",
  sort: "featured",
  cart: loadCart(),
  theme: loadTheme(),
};

function money(n){ return `$${Number(n).toFixed(2)}`; }

function loadCart(){
  try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
  catch{ return {}; }
}
function saveCart(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart)); }

function loadTheme(){ return localStorage.getItem(THEME_KEY) || "dark"; }
function saveTheme(){ localStorage.setItem(THEME_KEY, state.theme); }
function setTheme(theme){
  state.theme = theme;
  document.documentElement.dataset.theme = theme === "light" ? "light" : "dark";
  $("#themeBtn").textContent = theme === "light" ? "☀" : "☾";
  saveTheme();
}

function toast(msg){
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(()=> el.classList.remove("show"), 2200);
}

function cartCount(){
  return Object.values(state.cart).reduce((a,it)=>a+it.qty,0);
}

function setCounts(){
  $("#cartCount").textContent = String(cartCount());
  $("#heroCartCount").textContent = String(cartCount());
}

function totals(){
  const items = Object.values(state.cart);
  const subtotal = items.reduce((a,it)=>a + it.price*it.qty, 0);
  const shipping = subtotal > 0 ? 6.50 : 0;
  const tax = subtotal > 0 ? subtotal * 0.07 : 0;
  const total = subtotal + shipping + tax;
  return { subtotal, shipping, tax, total };
}

function addToCart(id){
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p) return;

  if(!state.cart[id]) state.cart[id] = { ...p, qty: 1 };
  else state.cart[id].qty += 1;

  saveCart();
  setCounts();
  renderCart();
  toast(`Added: ${p.name}`);
}

function inc(id){
  if(!state.cart[id]) return;
  state.cart[id].qty += 1;
  saveCart();
  setCounts();
  renderCart();
}
function dec(id){
  if(!state.cart[id]) return;
  state.cart[id].qty -= 1;
  if(state.cart[id].qty <= 0) delete state.cart[id];
  saveCart();
  setCounts();
  renderCart();
}
function removeItem(id){
  if(!state.cart[id]) return;
  const nm = state.cart[id].name;
  delete state.cart[id];
  saveCart();
  setCounts();
  renderCart();
  toast(`Removed: ${nm}`);
}
function emptyCart(){
  state.cart = {};
  saveCart();
  setCounts();
  renderCart();
  toast("Cart emptied");
}

function applyFilters(list){
  let out = [...list];
  if(state.category!=="All") out = out.filter(p=>p.category===state.category);

  const q = state.search.trim().toLowerCase();
  if(q) out = out.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));

  switch(state.sort){
    case "price-asc": out.sort((a,b)=>a.price-b.price); break;
    case "price-desc": out.sort((a,b)=>b.price-a.price); break;
    case "name-asc": out.sort((a,b)=>a.name.localeCompare(b.name)); break;
    default: break;
  }
  return out;
}

function productCard(p){
  return `
    <article class="card">
      <div class="emoji-img" aria-label="${p.name}">${p.emoji}</div>
      <div class="card-body">
        <div class="card-title">
          <div class="name">${p.name}</div>
          <div class="price">${money(p.price)}</div>
        </div>
        <div class="card-meta">
          <span class="tag">${p.category}</span>
          <span class="tag">In stock</span>
        </div>
        <div class="card-actions">
          <button class="btn primary" data-add="${p.id}" type="button">Add to cart</button>
          <button class="btn ghost" data-open-cart type="button">View cart</button>
        </div>
      </div>
    </article>
  `;
}

function featuredCard(p){
  return `
    <div class="featured">
      <div class="emoji">${p.emoji}</div>
      <div class="name">${p.name}</div>
      <div class="price">${money(p.price)}</div>
    </div>
  `;
}

function renderFeatured(){
  $("#featuredGrid").innerHTML = PRODUCTS.slice(0,4).map(featuredCard).join("");
}

function renderPills(){
  const wrap = $("#categoryPills");
  wrap.innerHTML = CATEGORY_INFO.map(c=>{
    const a = c.name===state.category ? "active":"";
    return `<button class="pill ${a}" data-cat="${c.name}" type="button">${c.name}</button>`;
  }).join("");

  wrap.onclick = (e)=>{
    const b = e.target.closest("[data-cat]");
    if(!b) return;
    state.category = b.dataset.cat;
    renderPills();
    renderProducts();
    toast(`Filter: ${state.category}`);
  };
}

function renderCategoriesGrid(){
  const grid = $("#categoriesGrid");
  grid.innerHTML = CATEGORY_INFO.slice(1).map(c=>`
    <div class="cat" data-catcard="${c.name}">
      <div class="corner"></div>
      <div class="title">${c.name}</div>
      <div class="desc">${c.desc}</div>
    </div>
  `).join("");

  grid.onclick = (e)=>{
    const card = e.target.closest("[data-catcard]");
    if(!card) return;
    state.category = card.dataset.catcard;
    renderPills();
    renderProducts();
    $("#products").scrollIntoView({behavior:"smooth"});
    toast(`Category: ${state.category}`);
  };
}

function renderProducts(){
  const filtered = applyFilters(PRODUCTS);
  $("#productsGrid").innerHTML = filtered.map(productCard).join("");
  $("#resultsNote").textContent = `${filtered.length} result(s)`;
}

function renderCart(){
  const items = Object.values(state.cart);
  const wrap = $("#cartItems");

  if(items.length === 0){
    wrap.innerHTML = `<div class="empty">Your cart is empty. Add products first.</div>`;
  } else {
    wrap.innerHTML = items.map(it => `
      <div class="cart-item">
        <div class="emoji-thumb" aria-label="${it.name}">${it.emoji}</div>
        <div>
          <div class="ci-name">${it.name}</div>
          <div class="ci-meta">${it.category} • ${money(it.price)} each</div>
        </div>
        <div class="qty">
          <button data-dec="${it.id}" type="button">−</button>
          <div class="num">${it.qty}</div>
          <button data-inc="${it.id}" type="button">+</button>
          <button class="remove" data-rem="${it.id}" type="button">Remove</button>
        </div>
      </div>
    `).join("");
  }

  const t = totals();
  $("#subtotal").textContent = money(t.subtotal);
  $("#shipping").textContent = money(t.shipping);
  $("#tax").textContent = money(t.tax);
  $("#total").textContent = money(t.total);
}

function openModal(id){
  const m = $(id);
  m.classList.add("show");
  m.setAttribute("aria-hidden","false");
}
function closeModal(id){
  const m = $(id);
  m.classList.remove("show");
  m.setAttribute("aria-hidden","true");
}

function setup(){
  $("#productsGrid").onclick = (e)=>{
    const add = e.target.closest("[data-add]");
    const open = e.target.closest("[data-open-cart]");
    if(add) return addToCart(add.dataset.add);
    if(open) return openCart();
  };

  $("#searchInput").addEventListener("input",(e)=>{
    state.search = e.target.value;
    renderProducts();
  });

  $("#sortSelect").addEventListener("change",(e)=>{
    state.sort = e.target.value;
    renderProducts();
  });

  $("#clearFiltersBtn").onclick = ()=>{
    state.search = "";
    state.sort = "featured";
    state.category = "All";
    $("#searchInput").value = "";
    $("#sortSelect").value = "featured";
    renderPills();
    renderProducts();
    toast("Filters cleared");
  };

  $("#contactForm").addEventListener("submit",(e)=>{
    e.preventDefault();
    toast("Message submitted (demo).");
    $("#contactForm").reset();
  });

  $("#year").textContent = new Date().getFullYear();

  $("#hamburger").onclick = ()=> $("#navLinks").classList.toggle("show");

  $("#themeBtn").onclick = ()=> setTheme(state.theme === "light" ? "dark" : "light");

  // Cart open buttons
  $("#openCartBtn").onclick = openCart;
  $("#openCartBtn2").onclick = openCart;
  $("#openCartBtn3").onclick = openCart;

  // Cart modal close
  $("#closeCartBtn").onclick = ()=> closeModal("#cartModal");
  $("#cartBackdrop").onclick = ()=> closeModal("#cartModal");

  // Cart actions
  $("#cartItems").onclick = (e)=>{
    const incBtn = e.target.closest("[data-inc]");
    const decBtn = e.target.closest("[data-dec]");
    const remBtn = e.target.closest("[data-rem]");
    if(incBtn) return inc(incBtn.dataset.inc);
    if(decBtn) return dec(decBtn.dataset.dec);
    if(remBtn) return removeItem(remBtn.dataset.rem);
  };

  $("#emptyCartBtn").onclick = emptyCart;

  // Checkout open/close
  $("#goCheckoutBtn").onclick = ()=>{
    if(Object.keys(state.cart).length === 0){
      toast("Your cart is empty. Add products first.");
      return;
    }
    openModal("#checkoutModal");
  };
  $("#closeCheckoutBtn").onclick = ()=> closeModal("#checkoutModal");
  $("#checkoutBackdrop").onclick = ()=> closeModal("#checkoutModal");

  // Checkout formatting
  $("#cardNumber").addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/[^\d]/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
  });
  $("#expDate").addEventListener("input", (e) => {
    let v = e.target.value.replace(/[^\d]/g, "").slice(0, 4);
    if (v.length >= 3) v = `${v.slice(0, 2)}/${v.slice(2)}`;
    e.target.value = v;
  });
  $("#cvv").addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/[^\d]/g, "").slice(0, 4);
  });

  $("#checkoutForm").addEventListener("submit",(e)=>{
    e.preventDefault();

    const cardNumber = $("#cardNumber").value.replace(/\s/g, "");
    const expDate = $("#expDate").value.trim();
    const cvv = $("#cvv").value.trim();

    if(cardNumber.length < 12) return toast("Enter a valid card number.");
    if(!/^\d{2}\/\d{2}$/.test(expDate)) return toast("Expiry must be MM/YY.");
    if(!/^\d{3,4}$/.test(cvv)) return toast("CVV must be 3 or 4 digits.");

    toast("✅ Checkout successful! Thank you for your purchase.");
    state.cart = {};
    saveCart();
    setCounts();
    renderCart();
    $("#checkoutForm").reset();
    closeModal("#checkoutModal");
    closeModal("#cartModal");
  });

  window.addEventListener("keydown",(e)=>{
    if(e.key === "Escape"){
      closeModal("#checkoutModal");
      closeModal("#cartModal");
    }
  });
}

function openCart(){
  renderCart();
  openModal("#cartModal");
}

function init(){
  setTheme(state.theme);
  renderFeatured();
  renderPills();
  renderCategoriesGrid();
  renderProducts();
  setCounts();
  renderCart();
  setup();
}

init();
