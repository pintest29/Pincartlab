/*
  Pinterest test configuration
  1) Replace PINTEREST_TAG_ID with your tag ID to load the browser tag.
  2) Set CONVERSION_API_PROXY_URL only when you have a secure server-side proxy.
     Never put an API access token in this browser file or in a GitHub Pages repo.
*/
const PINTEREST_TAG_ID = '2613210493636';
const CONVERSION_API_PROXY_URL = '';

const products = [
  {id:'home-001',name:'Arc Vase',category:'Home',price:48,art:'art-1',description:'A playful statement piece in a warm coral finish.'},
  {id:'wear-002',name:'Orbit Cap',category:'Wear',price:32,art:'art-2',description:'A structured everyday cap built for bright days.'},
  {id:'outdoor-003',name:'Sun Trail Bottle',category:'Outdoor',price:28,art:'art-3',description:'An insulated bottle for any route you take.'},
  {id:'home-004',name:'Softline Tray',category:'Home',price:64,art:'art-4',description:'A sculptural tray that keeps the essentials close.'},
  {id:'wear-005',name:'Signal Tote',category:'Wear',price:38,art:'art-5',description:'An easy carry-all with a high-visibility finish.'},
  {id:'outdoor-006',name:'Daylight Chair',category:'Outdoor',price:120,art:'art-6',description:'A lightweight seat made for a slow afternoon.'},
  {id:'home-007',name:'Form Candle',category:'Home',price:24,art:'art-7',description:'A graphic object and a small ritual for the table.'},
  {id:'wear-008',name:'Wave Scarf',category:'Wear',price:44,art:'art-8',description:'A saturated scarf with an easy, oversized drape.'}
];
let cart = JSON.parse(localStorage.getItem('pincart-test-cart') || '[]');
let eventLog = JSON.parse(sessionStorage.getItem('pincart-event-log') || '[]');
let activeFilter = 'All';

const money = value => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(value);
const getProduct = id => products.find(product => product.id === id);
const cartItems = () => cart.map(line => ({...getProduct(line.id),quantity:line.quantity})).filter(Boolean);
const cartValue = () => cartItems().reduce((total,item) => total + item.price * item.quantity, 0);
const cartQuantity = () => cart.reduce((total,item) => total + item.quantity, 0);
const contentItems = lines => lines.map(item => ({product_id:item.id,product_name:item.name,product_price:item.price,product_quantity:item.quantity || 1}));

function loadPinterestTag() {
  if (!PINTEREST_TAG_ID || window.pintrk) return;
  !function(e){if(!window.pintrk){window.pintrk=function(){window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var n=window.pintrk;n.queue=[],n.version='3.0';var t=document.createElement('script');t.async=!0,t.src=e;var r=document.getElementsByTagName('script')[0];r.parentNode.insertBefore(t,r)}}('https://s.pinimg.com/ct/core.js');
  window.pintrk('load', PINTEREST_TAG_ID);
}

function track(eventName, payload = {}) {
  const event = {time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'}),name:eventName,payload};
  eventLog.unshift(event); eventLog = eventLog.slice(0,30);
  sessionStorage.setItem('pincart-event-log', JSON.stringify(eventLog));
  renderEventLog();
  if (window.pintrk && PINTEREST_TAG_ID) window.pintrk('track', eventName, payload);
  if (CONVERSION_API_PROXY_URL) {
    fetch(CONVERSION_API_PROXY_URL, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({event_name:eventName,event_time:Math.floor(Date.now()/1000),custom_data:payload})}).catch(error => console.warn('Conversion API proxy request failed:', error));
  }
}

function renderProducts() {
  const target = document.querySelector('#product-grid');
  const visible = activeFilter === 'All' ? products : products.filter(product => product.category === activeFilter);
  target.innerHTML = visible.map(product => `<article class="product-card" data-id="${product.id}"><button type="button" class="product-card" data-view="${product.id}" aria-label="View ${product.name}"><div class="product-image ${product.art}"></div><div class="product-info"><h3>${product.name}</h3><strong>${money(product.price)}</strong><p>${product.category} · ${product.id}</p></div></button><button class="quick-add" type="button" data-add="${product.id}">Quick add</button></article>`).join('');
}
function renderCart() {
  const lines = cartItems();
  document.querySelector('#cart-count').textContent = cartQuantity();
  document.querySelector('#cart-total').textContent = money(cartValue());
  document.querySelector('#cart-items').innerHTML = lines.length ? lines.map(item => `<article class="cart-item"><div class="cart-thumb product-image ${item.art}"></div><div><h3>${item.name}</h3><p>${money(item.price)}</p><div class="quantity"><button type="button" data-change="${item.id}" data-delta="-1" aria-label="Remove one ${item.name}">−</button><span>${item.quantity}</span><button type="button" data-change="${item.id}" data-delta="1" aria-label="Add one ${item.name}">+</button></div></div><button class="remove" data-remove="${item.id}" type="button">Remove</button></article>`).join('') : '<p class="empty-cart">Your test cart is empty. Add an item from the catalog to continue.</p>';
  document.querySelector('#checkout-button').disabled = !lines.length;
}
function renderEventLog() {
  const target = document.querySelector('#event-log-list');
  target.innerHTML = eventLog.length ? eventLog.map(entry => `<div class="event-entry"><span class="event-time">${entry.time}</span><span><b class="event-name">${entry.name}</b> ${escapeHTML(JSON.stringify(entry.payload))}</span></div>`).join('') : '<div class="empty-event">Waiting for a storefront event…</div>';
}
function escapeHTML(value) { const div = document.createElement('div'); div.textContent = value; return div.innerHTML; }
function saveCart() { localStorage.setItem('pincart-test-cart', JSON.stringify(cart)); renderCart(); }
function addToCart(id) { const existing = cart.find(line => line.id === id); if(existing) existing.quantity += 1; else cart.push({id,quantity:1}); saveCart(); const item = getProduct(id); track('addtocart',{value:item.price,order_quantity:1,currency:'USD',contents:[{product_id:item.id,product_name:item.name,product_price:item.price,product_quantity:1}]}); }
function changeQuantity(id, delta) { const item = cart.find(line => line.id === id); if (!item) return; item.quantity += delta; if (item.quantity <= 0) cart = cart.filter(line => line.id !== id); saveCart(); const product = getProduct(id); track(delta > 0 ? 'addtocart' : 'removefromcart',{value:product.price,currency:'USD',contents:[{product_id:product.id,product_name:product.name,product_price:product.price,product_quantity:1}]}); }
function removeItem(id) { const product = getProduct(id); const line = cart.find(item => item.id === id); cart = cart.filter(item => item.id !== id); saveCart(); track('removefromcart',{value:product.price * line.quantity,currency:'USD',contents:[{product_id:product.id,product_name:product.name,product_price:product.price,product_quantity:line.quantity}]}); }
function showProduct(id) { const product = getProduct(id); track('viewitem',{value:product.price,currency:'USD',contents:[{product_id:product.id,product_name:product.name,product_price:product.price,product_quantity:1}]}); document.querySelector('#dialog-content').innerHTML = `<div class="dialog-product"><div class="product-image ${product.art}"></div><div class="dialog-copy"><p class="category">${product.category} · ${product.id}</p><h2>${product.name}</h2><p>${product.description}</p><p class="dialog-price">${money(product.price)}</p><button class="primary-button" type="button" data-dialog-add="${product.id}">Add to cart <span>+</span></button></div></div>`; document.querySelector('#product-dialog').showModal(); }
function openCart() { document.querySelector('#cart-drawer').classList.add('open'); document.querySelector('#cart-drawer').setAttribute('aria-hidden','false'); document.querySelector('#scrim').classList.add('show'); }
function closeCart() { document.querySelector('#cart-drawer').classList.remove('open'); document.querySelector('#cart-drawer').setAttribute('aria-hidden','true'); document.querySelector('#scrim').classList.remove('show'); }
function openCheckout() { const lines=cartItems(); if(!lines.length) return; track('checkout',{value:cartValue(),currency:'USD',order_quantity:cartQuantity(),contents:contentItems(lines)}); closeCart(); document.querySelector('#checkout-content').innerHTML = `<div class="checkout-wrap"><p class="kicker"><i></i> Test checkout</p><h2>Almost there.</h2><div class="checkout-summary">${lines.map(line=>`<div class="checkout-line"><span>${line.name} × ${line.quantity}</span><strong>${money(line.price*line.quantity)}</strong></div>`).join('')}<div class="checkout-line"><strong>Total</strong><strong>${money(cartValue())}</strong></div></div><form class="checkout-form" id="order-form"><label>Email<input type="email" required placeholder="tester@example.com"></label><label>Full name<input type="text" required placeholder="Test User"></label><div class="form-row"><label>City<input type="text" required placeholder="San Francisco"></label><label>Postal code<input type="text" required placeholder="94103"></label></div><button class="primary-button full" type="submit">Place test order <span>→</span></button></form></div>`; document.querySelector('#checkout-dialog').showModal(); }
function placeOrder() { const lines=cartItems(), total=cartValue(), orderId=`TEST-${Date.now().toString().slice(-7)}`; track('checkout',{value:total,currency:'USD',order_id:orderId,order_quantity:cartQuantity(),contents:contentItems(lines)}); cart=[]; saveCart(); document.querySelector('#checkout-content').innerHTML=`<div class="confirmation"><div class="mark">✓</div><p class="kicker"><i></i> Test order complete</p><h2>Signal sent.</h2><p>Order <b>${orderId}</b> was logged for ${money(total)}. No payment was processed.</p><button class="primary-button" type="button" id="continue-shopping">Continue shopping <span>→</span></button></div>`; }

document.addEventListener('click', event => { const add=event.target.closest('[data-add]'); const view=event.target.closest('[data-view]'); const dialogAdd=event.target.closest('[data-dialog-add]'); const change=event.target.closest('[data-change]'); const remove=event.target.closest('[data-remove]'); const filter=event.target.closest('[data-filter]'); if(add) addToCart(add.dataset.add); if(view) showProduct(view.dataset.view); if(dialogAdd){addToCart(dialogAdd.dataset.dialogAdd);document.querySelector('#product-dialog').close();openCart()} if(change) changeQuantity(change.dataset.change,Number(change.dataset.delta)); if(remove) removeItem(remove.dataset.remove); if(filter){activeFilter=filter.dataset.filter;document.querySelectorAll('.filter').forEach(button=>button.classList.toggle('active',button===filter));renderProducts();track('viewcategory',{product_category:activeFilter});} if(event.target.id==='open-cart') openCart(); if(event.target.id==='close-cart'||event.target.id==='scrim') closeCart(); if(event.target.id==='checkout-button') openCheckout(); if(event.target.classList.contains('close-dialog')) document.querySelector('#product-dialog').close(); if(event.target.classList.contains('close-checkout')) document.querySelector('#checkout-dialog').close(); if(event.target.id==='continue-shopping'){document.querySelector('#checkout-dialog').close();document.querySelector('#catalog').scrollIntoView({behavior:'smooth'});} if(event.target.id==='clear-log'){eventLog=[];sessionStorage.removeItem('pincart-event-log');renderEventLog();} });
document.addEventListener('submit', event => {if(event.target.id==='order-form'){event.preventDefault();placeOrder();}});
loadPinterestTag(); renderProducts(); renderCart(); renderEventLog(); track('pagevisit',{page_name:document.title});
