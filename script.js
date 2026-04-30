/**
 * E-Apteka Professional Script
 * Barcha bo'limlar integratsiyasi
 */

// Global selectorlar
const cartCountElement = document.querySelector('.cart-count');
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const productsGrid = document.querySelector(".products-grid-container");

// ==========================================
// 1. SAVATCHA LOGIKASI (LOCALSTORAGE)
// ==========================================

const getCart = () => JSON.parse(localStorage.getItem('eaptek_cart')) || [];
const saveCart = (cart) => localStorage.setItem('eaptek_cart', JSON.stringify(cart));

// Headerdagi sonni yangilash
function updateCartCount() {
    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountElement) cartCountElement.textContent = total;
}

// Savatga qo'shish funksiyasi
function addToCart(product) {
    let cart = getCart();
    const existingIndex = cart.findIndex(item => item.name === product.name);

    if (existingIndex > -1) {
        cart[existingIndex].quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart(cart);
    updateCartCount();
    
    // Vizual feedback (Tugmani vaqtinchalik o'zgartirish)
    return true;
}

// ==========================================
// 2. QIDIRUV VA TUGMALARNI BOSHQARISH
// ==========================================

// Bu funksiya sahifadagi barcha "Savatga qo'shish" tugmalarini ishga tushiradi
function initProductButtons() {
    const allAddBtns = document.querySelectorAll('.add-to-cart-btn');
    
    allAddBtns.forEach(button => {
        // Avvalgi eventlarni tozalash (takrorlanmasligi uchun)
        button.onclick = (e) => {
            const card = e.target.closest('.product-card');
            const name = card.querySelector('.product-description').textContent.trim();
            const priceText = card.querySelector('.product-price').textContent;
            const image = card.querySelector('.product-image').src;

            // Narxdan faqat raqamlarni ajratib olish
            const price = parseInt(priceText.replace(/\D/g, '')) || 0;

            const product = { name, price, image };
            
            if (addToCart(product)) {
                const originalText = button.textContent;
                button.textContent = "Qo'shildi!";
                button.style.background = "#059669";
                setTimeout(() => {
                    button.textContent = originalText;
                    button.style.background = "";
                }, 1000);
            }
        };
    });
}

// Qidiruv funksiyasi
function searchProducts() {
    const query = searchInput.value.toLowerCase().trim();
    const products = document.querySelectorAll(".product-card");

    products.forEach(product => {
        const text = product.querySelector(".product-description").textContent.toLowerCase();
        product.style.display = text.includes(query) ? "block" : "none";
    });
}

// ==========================================
// 3. TO'LOV VA CHEK (SHOP.HTML UCHUN)
// ==========================================

function renderCartItems() {
    const cart = getCart();
    const container = document.getElementById('cart-items-container');
    const summary = document.getElementById('cart-summary');
    const totalEl = document.getElementById('cart-total-price');

    if (!container) return; // Agar shop.html bo'lmasa to'xtatish

    if (cart.length === 0) {
        container.innerHTML = '<div class="empty-cart">Savat bo\'sh</div>';
        summary.style.display = 'none';
        return;
    }

    summary.style.display = 'block';
    container.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" width="50">
            <div class="item-info">
                <h4>${item.name}</h4>
                <p>${item.quantity} dona x ${item.price.toLocaleString()} so'm</p>
            </div>
            <div class="item-total">
                ${(item.price * item.quantity).toLocaleString()} so'm
            </div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalEl.textContent = total.toLocaleString() + " so'm";
}

// To'lov bosqichlari
function goToPayment() {
    document.getElementById('cart-section').classList.add('hidden');
    document.getElementById('payment-section').classList.remove('hidden');
}

function showCardInput() {
    document.getElementById('card-input-box').classList.remove('hidden');
}

function goToSms() {
    const cardNum = document.getElementById('card-num').value;
    if (cardNum.length < 19) { alert("Kartani to'liq kiriting!"); return; }
    document.getElementById('payment-section').classList.add('hidden');
    document.getElementById('sms-section').classList.remove('hidden');
}

function processPayment() {
    const sms = document.getElementById('sms-code').value;
    if (sms.length < 4) { alert("SMS kod noto'g'ri!"); return; }

    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Chekni to'ldirish
    document.getElementById('receipt-date').innerText = new Date().toLocaleString();
    document.getElementById('receipt-total-amount').innerText = total.toLocaleString() + " so'm";
    document.getElementById('receipt-items-list').innerHTML = cart.map(item => `
        <div class="receipt-row">
            <span>${item.name} (x${item.quantity})</span>
            <span>${(item.price * item.quantity).toLocaleString()}</span>
        </div>
    `).join('');

    // QR Kod
    const qr = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=E-APTEKA-${Date.now()}`;
    document.getElementById('qr-code-img').src = qr;

    // Bosqichlarni almashtirish
    document.getElementById('sms-section').classList.add('hidden');
    document.getElementById('receipt-section').classList.remove('hidden');

    // !!! SAVATNI TOZALASH !!!
    localStorage.removeItem('eaptek_cart');
    updateCartCount();
}

// ==========================================
// 4. SAHIFA YUKLANGANDA ISHGA TUSHIRISH
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Tugmalarni faollashtirish
    initProductButtons();
    
    // 2. Savat sonini yangilash
    updateCartCount();

    // 3. Qidiruvni bog'lash
    if (searchInput) {
        searchInput.addEventListener('input', searchProducts);
    }

    // 4. Agar shop.html bo'lsa savatni chiqarish
    if (window.location.pathname.includes('shop')) {
        renderCartItems();
    }

    // 5. Karta raqamini formatlash (8600 0000...)
    const cardInput = document.getElementById('card-num');
    if (cardInput) {
        cardInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
        });
    }
});
// --- To'lovga o'tish tugmasi ---
function goToPayment() {
    const cart = JSON.parse(localStorage.getItem('eaptek_cart')) || [];
    if (cart.length === 0) {
        alert("Savat bo'sh!");
        return;
    }
    // Savat qismini yashirib, to'lov qismini ko'rsatamiz
    document.getElementById('cart-section').classList.add('hidden');
    document.getElementById('payment-section').classList.remove('hidden');
}

// --- Karta bo'limini ko'rsatish ---
function showCardInput() {
    document.getElementById('card-input-box').classList.remove('hidden');
}

// --- SMS bo'limiga o'tish ---
function goToSms() {
    const card = document.getElementById('card-num').value;
    if (card.length < 19) {
        alert("Karta raqami xato!");
        return;
    }
    document.getElementById('payment-section').classList.add('hidden');
    document.getElementById('sms-section').classList.remove('hidden');
}

// --- To'lovni yakunlash va Chek chiqarish ---
function processPayment() {
    const sms = document.getElementById('sms-code').value;
    if (sms.length < 4) {
        alert("SMS kodni kiriting!");
        return;
    }

    const cart = JSON.parse(localStorage.getItem('eaptek_cart')) || [];
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Chekni to'ldirish
    document.getElementById('receipt-date').innerText = new Date().toLocaleString();
    document.getElementById('receipt-total-amount').innerText = total.toLocaleString() + " so'm";
    
    const itemsHtml = cart.map(item => `
        <div style="display:flex; justify-content:space-between; margin-bottom:5px; font-family:monospace;">
            <span>${item.name} x ${item.quantity}</span>
            <span>${(item.price * item.quantity).toLocaleString()}</span>
        </div>
    `).join('');
    
    document.getElementById('receipt-items-list').innerHTML = itemsHtml;
    
    // QR kod
    const qrData = `E-APTEKA-CHEK-${Date.now()}`;
    document.getElementById('qr-code-img').src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${qrData}`;

    // Ekranlarni almashtirish
    document.getElementById('sms-section').classList.add('hidden');
    document.getElementById('receipt-section').classList.remove('hidden');

    // Savatni tozalash
    localStorage.removeItem('eaptek_cart');
    updateCartCount();
}
function removeItemFromCart(button) {
    // 1. Mahsulot elementini topish
    const itemElement = button.closest('.cart-item');
    const productName = itemElement.querySelector('.product-name').innerText;

    // 2. LocalStorage dan o'chirish
    let cart = JSON.parse(localStorage.getItem('eaptek_cart')) || [];
    cart = cart.filter(item => item.name !== productName);
    localStorage.setItem('eaptek_cart', JSON.stringify(cart));

    // 3. Animatsiya bilan o'chirish
    itemElement.style.opacity = '0';
    itemElement.style.transform = 'translateX(20px)';
    
    setTimeout(() => {
        itemElement.remove();
        
        // 4. Umumiy narxni qayta hisoblash
        calculateTotal();
        
        // 5. Savat bo'shligini tekshirish
        if (cart.length === 0) {
            location.reload(); // Bo'sh savat xabarini chiqarish uchun
        }
    }, 300);
}

// Narxni qayta hisoblash funksiyasi
function calculateTotal() {
    let cart = JSON.parse(localStorage.getItem('eaptek_cart')) || [];
    let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Tepada turgan summani yangilash
    const totalDisplay = document.getElementById('cart-total-price');
    if (totalDisplay) {
        totalDisplay.innerText = total.toLocaleString() + " soʻm";
    }
}
// 1. Savatni yuklash
function loadCart() {
    const container = document.getElementById('cart-items-container');
    let cart = JSON.parse(localStorage.getItem('eaptek_cart')) || [];
    
    if (cart.length === 0) {
        document.getElementById('cart-section').classList.add('hidden');
        document.getElementById('empty-cart-message').style.display = 'block';
        return;
    }

    container.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price * item.quantity;
        container.innerHTML += `
            <div class="cart-item">
                <img src="${item.image || 'https://via.placeholder.com/60'}" alt="${item.name}">
                <div class="product-info">
                    <div class="product-name" style="font-weight:bold">${item.name}</div>
                    <div>${item.quantity} dona x ${item.price.toLocaleString()} so'm</div>
                </div>
                <button class="delete-item-btn" onclick="removeItemFromCart('${item.name}')">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;
    });

    document.getElementById('cart-total-price').innerText = total.toLocaleString() + " soʻm";
}

// 2. Mahsulotni o'chirish
function removeItemFromCart(name) {
    let cart = JSON.parse(localStorage.getItem('eaptek_cart')) || [];
    cart = cart.filter(item => item.name !== name);
    localStorage.setItem('eaptek_cart', JSON.stringify(cart));
    loadCart(); // Savatni qayta yuklash
}

// 3. To'lov qismiga o'tish
function goToPayment() {
    document.getElementById('cart-section').classList.add('hidden');
    document.getElementById('payment-section').classList.remove('hidden');
}

function showCardInput() {
    document.getElementById('card-input-box').classList.remove('hidden');
}

function goToSms() {
    document.getElementById('payment-section').classList.add('hidden');
    document.getElementById('sms-section').classList.remove('hidden');
}

function processPayment() {
    document.getElementById('sms-section').classList.add('hidden');
    document.getElementById('receipt-section').classList.remove('hidden');
    
    // Chek ma'lumotlarini to'ldirish
    document.getElementById('receipt-date').innerText = new Date().toLocaleString();
    document.getElementById('receipt-total-amount').innerText = document.getElementById('cart-total-price').innerText;
    
    // Savatni tozalash
    localStorage.removeItem('eaptek_cart');
}

// Sahifa yuklanganda ishga tushirish
window.onload = loadCart;

