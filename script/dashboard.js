// 1. Ma'lumotlar klasteri
const products = [
    { id: 101, name: "Amoksitsillin", cat: "Antibiotik", stock: 42, price: "12,000" },
    { id: 102, name: "Sitramon P", cat: "Og'riq qoldiruvchi", stock: 5, price: "2,500" },
    { id: 103, name: "S-Vitamin", cat: "Vitamin", stock: 150, price: "8,000" }
];

// 2. Sahifalarni almashtirish (Routing)
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    
    document.getElementById(tabName + '-tab').classList.add('active');
    event.currentTarget.classList.add('active');
}

// 3. Grafikni chizish (Chart.js)
const ctx = document.getElementById('salesChart').getContext('2d');
new Chart(ctx, {
    type: 'line',
    data: {
        labels: ['Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan', 'Yak'],
        datasets: [{
            label: 'Sotuvlar (UZS)',
            data: [2500000, 3200000, 2800000, 4500000, 3900000, 5100000, 4200000],
            borderColor: '#2563eb',
            backgroundColor: 'rgba(37, 99, 235, 0.1)',
            fill: true,
            tension: 0.4
        }]
    },
    options: { responsive: true, plugins: { legend: { display: false } } }
});

// 4. Jadvalni to'ldirish
function loadInventory() {
    const table = document.getElementById('inventoryTable');
    table.innerHTML = products.map(p => `
        <tr>
            <td>#${p.id}</td>
            <td><strong>${p.name}</strong></td>
            <td>${p.cat}</td>
            <td><b style="color: ${p.stock < 10 ? 'red' : 'green'}">${p.stock} ta</b></td>
            <td>${p.price} UZS</td>
            <td><button onclick="alert('Tahrirlash: ${p.id}')">✏️</button></td>
        </tr>
    `).join('');
}

// 5. Soatni yangilab turish
setInterval(() => {
    document.getElementById('liveClock').innerText = new Date().toLocaleString('uz-UZ');
}, 1000);

// Boshlang'ich yuklash
window.onload = loadInventory;

// Dorilar bazasi (Siz bergan ro'yxat asosida)
const pharmacyProducts = [
    { id: 1, name: "Azitrom", cat: "Antibiotik", price: "100 000", stock: 45, img: "./image/nim.jpg" },
    { id: 2, name: "Noshpa", cat: "Og'riq qoldiruvchi", price: "89 000", stock: 12, img: "./image/nosh.jpg" },
    { id: 3, name: "Kupen", cat: "Og'riq qoldiruvchi", price: "70 000", stock: 8, img: "./image/kku.jpg" },
    { id: 4, name: "Parastamol", cat: "Isitma tushiruvchi", price: "10 000", stock: 150, img: "./image/nnn.jpg" },
    { id: 5, name: "Amaferon", cat: "Immunitet", price: "79 000", stock: 25, img: "./image/ama.jpg" },
    { id: 6, name: "Siteramol", cat: "Isitma tushiruvchi", price: "20 000", stock: 60, img: "./image/si.jpg" },
    { id: 7, name: "Laringit", cat: "Tomoq og'rig'i", price: "19 000", stock: 5, img: "./image/la.jpg" },
    { id: 8, name: "Ass", cat: "Yo'talga qarshi", price: "39 000", stock: 33, img: "./image/ass.jpg" },
    { id: 9, name: "Teraflyu (Limon) №10", cat: "Grippga qarshi", price: "79 000", stock: 18, img: "./image/Teraflyu.jfif" },
    { id: 10, name: "Aler-G №20", cat: "Allergiya", price: "40 200", stock: 22, img: "./image/Aler-G.jfif" },
    { id: 11, name: "Loratal №10", cat: "Allergiya", price: "27 100", stock: 9, img: "./image/Lorataltab.jfif" },
    { id: 12, name: "Nurofen (Qulpnay) 150ml", cat: "Bolalar uchun", price: "51 400", stock: 14, img: "./image/Nurofen.jfif" }
];

// Omborxonani jadvalga chiqarish funksiyasi
function renderInventory() {
    const tableBody = document.getElementById('inventoryTable');
    if(!tableBody) return;

    tableBody.innerHTML = pharmacyProducts.map(product => {
        // Monitoring qoidasi: qoldiq 10 tadan kam bo'lsa xavfli (qizil)
        const stockStatus = product.stock < 10 ? 'status-danger' : 'status-safe';
        
        return `
            <tr>
                <td>
                    <div class="product-cell">
                        <img src="${product.img}" alt="${product.name}" class="mini-img">
                        <span>#PH-${product.id.toString().padStart(3, '0')}</span>
                    </div>
                </td>
                <td><strong>${product.name}</strong></td>
                <td><span class="category-tag">${product.cat}</span></td>
                <td>
                    <div class="stock-badge ${stockStatus}">
                        ${product.stock} dona
                        ${product.stock < 10 ? '<i class="fas fa-exclamation-triangle"></i>' : ''}
                    </div>
                </td>
                <td><b class="price-text">${product.price} UZS</b></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon edit" title="Tahrirlash"><i class="fas fa-edit"></i></button>
                        <button class="btn-icon delete" title="O'chirish"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// Sahifa yuklanganda ishga tushadi
document.addEventListener('DOMContentLoaded', () => {
    renderInventory();
    // Boshqa dashboard funksiyalari...
});

// Dashboard ko'rsatkichlarini yangilash
function updateDashboardStats() {
    const lowStockItems = pharmacyProducts.filter(p => p.stock < 10).length;
    const totalStock = pharmacyProducts.reduce((sum, p) => sum + p.stock, 0);

    // HTML dagi mos elementlarni yangilash
    document.querySelector('.card.bg-orange h3').innerText = lowStockItems + " tur";
    // Agar xohlasangiz jami dorilar sonini ham chiqarish mumkin
}

// Buni ham window.onload ga qo'shing
updateDashboardStats();