
function formatCurrency(amount){
  return 'JMD ' + amount.toLocaleString();
}

function loadProducts(){
  const grid = document.getElementById('product-grid');
  if(!grid) return;
  PRODUCTS.forEach(p => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p>${p.description}</p>
      <div class="price">${formatCurrency(p.price)}</div>
      <div style="margin-top:10px">
        <button class="btn" data-id="${p.id}">Add to Cart</button>
        <a href="product-details.html?id=${p.id}" class="btn secondary">Details</a>
      </div>
    `;
    grid.appendChild(card);
  });

  grid.addEventListener('click', e => {
    if(e.target.matches('button[data-id]')){
      const id = e.target.getAttribute('data-id');
      addToCart(id, 1);
      alert('Added to cart: ' + id);
    }
  });
}


function getCart(){ return JSON.parse(localStorage.getItem('cart')||'{}'); }
function saveCart(cart){ localStorage.setItem('cart', JSON.stringify(cart)); }

function addToCart(productId, qty){
  const cart = getCart();
  cart[productId] = (cart[productId]||0) + qty;
  saveCart(cart);
  updateCartBadge();
}

function updateCartBadge(){
  const badge = document.getElementById('cart-count');
  const cart = getCart();
  const total = Object.values(cart).reduce((s,n)=>s+n,0);
  if(badge) badge.textContent = total;
}


function renderCartItems(products){
  const tbody = document.getElementById('cart-items');
  if(!tbody) return;
  tbody.innerHTML = '';
  const cart = getCart();
  let subtotal = 0;
  Object.keys(cart).forEach(pid=>{
    const qty = cart[pid];
    const prod = products.find(p=>p.id===pid);
    const row = document.createElement('tr');
    const line = prod.price * qty;
    subtotal += line;
    row.innerHTML = `
      <td>${prod.name}</td>
      <td>${formatCurrency(prod.price)}</td>
      <td><input type="number" min="1" value="${qty}" data-id="${pid}" class="qty-input" style="width:60px"></td>
      <td>${formatCurrency(line)}</td>
      <td><button class="btn secondary remove-btn" data-id="${pid}">Remove</button></td>
    `;
    tbody.appendChild(row);
  });

  document.getElementById('subtotal').textContent = formatCurrency(subtotal);
  const tax = subtotal * parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tax-rate')||0.125);
  document.getElementById('tax').textContent = formatCurrency(Math.round(tax));
  document.getElementById('total').textContent = formatCurrency(Math.round(subtotal + tax));


  tbody.querySelectorAll('.qty-input').forEach(inp=>{
    inp.addEventListener('change', e=>{
      const id = e.target.getAttribute('data-id');
      const val = parseInt(e.target.value) || 1;
      const cart = getCart();
      cart[id] = val;
      saveCart(cart);
      renderCartItems(products);
    });
  });
  tbody.querySelectorAll('.remove-btn').forEach(btn=>{
    btn.addEventListener('click', e=>{
      const id = e.target.getAttribute('data-id');
      const cart = getCart();
      delete cart[id];
      saveCart(cart);
      renderCartItems(products);
      updateCartBadge();
    });
  });
}


function clearCart(){
  localStorage.removeItem('cart');
  updateCartBadge();
  renderCartItems(PRODUCTS);
}


document.addEventListener('DOMContentLoaded', ()=>{
  updateCartBadge();
  loadProducts();
});
