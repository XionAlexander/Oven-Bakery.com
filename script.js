// Datos de ejemplo
const PRODUCTS = [
  {
    id: "h1",
    category: "hornos",
    title: "Horno Industrial Premium",
    desc: "Capacidad máxima, control digital y acero inoxidable.",
    price: 35000,
    img: "https://via.placeholder.com/800x500?text=Horno+Industrial"
  },
  {
    id: "e1",
    category: "espigueros",
    title: "Espiguero de Acero",
    desc: "Perfecto para fermentación controlada.",
    price: 12500,
    img: "https://via.placeholder.com/800x500?text=Espiguero"
  },
  {
    id: "a1",
    category: "amasadoras",
    title: "Amasadora 20L",
    desc: "Motor reforzado y sistema silencioso.",
    price: 9800,
    img: "https://via.placeholder.com/800x500?text=Amasadora"
  },
  {
    id: "b1",
    category: "batidoras",
    title: "Batidora Industrial",
    desc: "Ideal para masas pesadas y producción continua.",
    price: 15600,
    img: "https://via.placeholder.com/800x500?text=Batidora"
  }
];

// Referencias DOM
const productGrid = document.getElementById("productGrid");
const filterChips = document.getElementById("filterChips");
const searchInput = document.getElementById("searchInput");
const navLinks = document.querySelectorAll(".nav-link");
const navToggle = document.getElementById("navToggle");
const mainNav = document.getElementById("mainNav");

const productModal = document.getElementById("productModal");
const modalClose = document.getElementById("modalClose");
const modalImage = document.getElementById("modalImage");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalPrice = document.getElementById("modalPrice");
const addCartBtn = document.getElementById("addCart");

const cartBtn = document.getElementById("cartBtn");
const cartPanel = document.getElementById("cartPanel");
const closeCart = document.getElementById("closeCart");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const yearEl = document.getElementById("year");

// Estado carrito
let CART = JSON.parse(localStorage.getItem("cart_v1") || "[]");
let currentProduct = null;

// Inicializar
document.addEventListener("DOMContentLoaded", () => {
  renderProducts(PRODUCTS);
  renderFilterChips();
  updateCartUI();
  yearEl.textContent = new Date().getFullYear();
});

// Render productos
function renderProducts(list) {
  productGrid.innerHTML = "";
  if (!list.length) {
    productGrid.innerHTML = "<p class='text-muted center'>No se encontraron productos.</p>";
    return;
  }
  list.forEach(p => {
    const card = document.createElement("article");
    card.className = "card product-card";
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div class="price">$${formatNumber(p.price)}</div>
        <div style="display:flex;gap:8px">
          <button class="btn small" data-action="view" data-id="${p.id}">Detalles</button>
          <button class="btn outline small" data-action="add" data-id="${p.id}">Agregar</button>
        </div>
      </div>
    `;
    productGrid.appendChild(card);
  });
}

// Formatea números
function formatNumber(n) {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Filtros dinámicos
function renderFilterChips() {
  const cats = ["all", "hornos", "espigueros", "amasadoras", "batidoras"];
  filterChips.innerHTML = "";
  cats.forEach(c => {
    const btn = document.createElement("button");
    btn.className = "chip" + (c === "all" ? " active" : "");
    btn.textContent = c === "all" ? "Todos" : capitalize(c);
    btn.dataset.filter = c;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach(x => x.classList.remove("active"));
      btn.classList.add("active");
      applyFilter(c, searchInput.value);
    });
    filterChips.appendChild(btn);
  });
}

function capitalize(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Filtrar + buscar
function applyFilter(filter, search) {
  let result = PRODUCTS.slice();
  if (filter && filter !== "all") {
    result = result.filter(p => p.category === filter);
  }
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    result = result.filter(p =>
      (p.title + " " + p.desc).toLowerCase().includes(q)
    );
  }
  renderProducts(result);
}

// Buscador
searchInput.addEventListener("input", (e) => {
  const activeChip = document.querySelector(".chip.active");
  const filter = activeChip ? activeChip.dataset.filter : "all";
  applyFilter(filter, e.target.value);
});

// Navegación / filtro desde nav
navLinks.forEach(link => {
  link.addEventListener("click", (ev) => {
    ev.preventDefault();
    navLinks.forEach(l => l.classList.remove("active"));
    link.classList.add("active");

    const filter = link.dataset.filter || "all";

    document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    const targetChip = Array.from(document.querySelectorAll(".chip"))
      .find(c => c.dataset.filter === filter);
    if (targetChip) targetChip.classList.add("active");

    applyFilter(filter, searchInput.value);

    // cerrar nav en móvil
    if (window.innerWidth < 900) toggleNav(false);
  });
});

// Delegación en cards
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (action === "view") openProductModal(id);
  if (action === "add") addToCart(id);
});

// Modal producto
function openProductModal(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  currentProduct = p;
  modalImage.src = p.img;
  modalImage.alt = p.title;
  modalTitle.textContent = p.title;
  modalDesc.textContent = p.desc;
  modalPrice.textContent = `$${formatNumber(p.price)}`;
  productModal.classList.remove("hidden");
}

// Cerrar modal con tache
modalClose.addEventListener("click", () => {
  productModal.classList.add("hidden");
});

// Cerrar modal haciendo clic en el fondo
productModal.addEventListener("click", (e) => {
  if (e.target === productModal) {
    productModal.classList.add("hidden");
  }
});

// Añadir desde modal
addCartBtn.addEventListener("click", () => {
  if (!currentProduct) return;
  addToCart(currentProduct.id);
  productModal.classList.add("hidden");
});

// Carrito
function addToCart(id) {
  const item = CART.find(i => i.id === id);
  if (item) {
    item.qty++;
  } else {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    CART.push({
      id: p.id,
      title: p.title,
      price: p.price,
      img: p.img,
      qty: 1
    });
  }
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem("cart_v1", JSON.stringify(CART));
}

function updateCartUI() {
  cartCountEl.textContent = CART.reduce((s, i) => s + i.qty, 0);
  cartItemsEl.innerHTML = "";

  if (!CART.length) {
    cartItemsEl.innerHTML = "<p class='text-muted center'>El carrito está vacío</p>";
    cartTotalEl.textContent = "$0";
    return;
  }

  CART.forEach(it => {
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <img src="${it.img}" alt="${it.title}">
      <div class="meta">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong style="font-size:14px">${it.title}</strong>
          <span style="color:var(--accent)">$${formatNumber(it.price * it.qty)}</span>
        </div>
        <div style="display:flex;gap:8px;margin-top:6px;align-items:center">
          <button class="btn small" data-action="dec" data-id="${it.id}">-</button>
          <span>${it.qty}</span>
          <button class="btn small" data-action="inc" data-id="${it.id}">+</button>
          <button class="btn outline small" data-action="remove" data-id="${it.id}">Quitar</button>
        </div>
      </div>
    `;
    cartItemsEl.appendChild(div);
  });

  const total = CART.reduce((s, i) => s + i.price * i.qty, 0);
  cartTotalEl.textContent = `$${formatNumber(total)}`;
}

// Delegación dentro del carrito
cartItemsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;
  if (action === "inc") changeQty(id, 1);
  if (action === "dec") changeQty(id, -1);
  if (action === "remove") removeItem(id);
});

function changeQty(id, diff) {
  const item = CART.find(i => i.id === id);
  if (!item) return;
  item.qty += diff;
  if (item.qty <= 0) {
    removeItem(id);
  }
  saveCart();
  updateCartUI();
}

function removeItem(id) {
  CART = CART.filter(i => i.id !== id);
  saveCart();
  updateCartUI();
}

// Panel carrito
cartBtn.addEventListener("click", () => toggleCart(true));
closeCart.addEventListener("click", () => toggleCart(false));

function toggleCart(show) {
  if (!cartPanel) return;
  cartPanel.classList.toggle("hidden", !show);
}

// Nav toggle (móvil)
navToggle.addEventListener("click", () => toggleNav());

function toggleNav(force) {
  if (force === undefined) {
    mainNav.classList.toggle("open");
  } else if (force) {
    mainNav.classList.add("open");
  } else {
    mainNav.classList.remove("open");
  }
}

// Checkout demo
document.getElementById("checkout").addEventListener("click", () => {
  if (!CART.length) {
    alert("El carrito está vacío.");
    return;
  }
  alert("Checkout demo. Implementa tu pasarela de pago o formulario de contacto.");
});

// Cerrar modal / carrito con Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!productModal.classList.contains("hidden")) {
      productModal.classList.add("hidden");
    }
    if (!cartPanel.classList.contains("hidden")) {
      cartPanel.classList.add("hidden");
    }
  }
});
