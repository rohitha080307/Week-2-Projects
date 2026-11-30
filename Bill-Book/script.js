
// ==========================================
// BILL BOOK - COMPLETE JAVASCRIPT
// ==========================================

// DATA STORAGE

let products = JSON.parse(localStorage.getItem("billProducts")) || [];
let bills = JSON.parse(localStorage.getItem("billHistory")) || [];

let shop = JSON.parse(localStorage.getItem("billShop")) || {
    name: "",
    phone: "",
    address: "",
    upiId: ""
};

let currentItems = [];
let latestBillId = null;

function saveData() {
    localStorage.setItem("billProducts", JSON.stringify(products));
    localStorage.setItem("billHistory", JSON.stringify(bills));
    localStorage.setItem("billShop", JSON.stringify(shop));
}

// HELPERS

function formatMoney(amount) {
    return "₹" + Number(amount).toFixed(2);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function getToday() {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
}

function showMessage(message) {
    alert(message);
}

// NAVIGATION

const navigationButtons = document.querySelectorAll(".nav-btn");
const sections = document.querySelectorAll(".app-section");

function showSection(sectionId) {
    sections.forEach(section => {
        section.classList.toggle("active", section.id === sectionId);
    });

    navigationButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.section === sectionId
        );
    });
}

navigationButtons.forEach(button => {
    button.addEventListener("click", () => {
        showSection(button.dataset.section);
    });
});

// SHOP PROFILE

function loadShopProfile() {
    document.getElementById("shopName").value = shop.name;
    document.getElementById("shopPhone").value = shop.phone;
    document.getElementById("shopAddress").value = shop.address;
    document.getElementById("upiId").value = shop.upiId;
}

document.getElementById("saveShopBtn").addEventListener("click", () => {
    shop = {
        name: document.getElementById("shopName").value.trim(),
        phone: document.getElementById("shopPhone").value.trim(),
        address: document.getElementById("shopAddress").value.trim(),
        upiId: document.getElementById("upiId").value.trim()
    };

    saveData();
    showMessage("Shop profile saved successfully!");
});

// PRODUCTS

function addProduct() {
    const name = document.getElementById("productName").value.trim();
    const price = Number(document.getElementById("productPrice").value);

    if (!name || !Number.isFinite(price) || price <= 0) {
        showMessage("Enter a valid product name and price.");
        return;
    }

    if (products.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        showMessage("This product already exists.");
        return;
    }

    products.push({
        id: Date.now().toString(),
        name,
        price
    });

    saveData();

    document.getElementById("productName").value = "";
    document.getElementById("productPrice").value = "";

    renderProducts();
    updateProductDropdown();
    updateDashboard();

    showMessage("Product added successfully!");
}

document.getElementById("addProductBtn").addEventListener("click", addProduct);

function renderProducts() {
    const list = document.getElementById("productList");

    if (products.length === 0) {
        list.innerHTML = '<p class="empty-message">No products added yet.</p>';
        return;
    }

    list.innerHTML = products.map(product => `
        <div class="product-card">
            <div>
                <strong>${escapeHTML(product.name)}</strong>
                <p>${formatMoney(product.price)}</p>
            </div>

            <button class="danger-btn delete-product"
                data-id="${escapeHTML(product.id)}">Delete</button>
        </div>
    `).join("");
}

document.getElementById("productList").addEventListener("click", event => {
    const button = event.target.closest(".delete-product");

    if (!button) return;

    const id = button.dataset.id;

    if (currentItems.some(item => item.productId === id)) {
        showMessage("Remove this product from the current bill first.");
        return;
    }

    products = products.filter(product => product.id !== id);

    saveData();
    renderProducts();
    updateProductDropdown();
    updateDashboard();
});

function updateProductDropdown() {
    const select = document.getElementById("productSelect");

    select.innerHTML = '<option value="">Choose a product</option>';

    products.forEach(product => {
        const option = document.createElement("option");
        option.value = product.id;
        option.textContent = `${product.name} - ${formatMoney(product.price)}`;
        select.appendChild(option);
    });
}

// BILL ITEMS

document.getElementById("addItemBtn").addEventListener("click", () => {
    const productId = document.getElementById("productSelect").value;
    const quantity = Number(document.getElementById("quantity").value);

    if (!productId || !Number.isSafeInteger(quantity) || quantity <= 0) {
        showMessage("Select a product and enter a valid quantity.");
        return;
    }

    const product = products.find(p => p.id === productId);

    if (!product) {
        showMessage("Product not found.");
        return;
    }

    const existing = currentItems.find(item => item.productId === productId);

    if (existing) {
        existing.quantity += quantity;
    } else {
        currentItems.push({
            productId,
            name: product.name,
            price: product.price,
            quantity
        });
    }

    document.getElementById("quantity").value = 1;

    renderBillItems();
    calculateBill();
});

function renderBillItems() {
    const body = document.getElementById("billItems");

    if (!currentItems.length) {
        body.innerHTML = '<tr><td colspan="5">No items added yet</td></tr>';
        return;
    }

    body.innerHTML = currentItems.map((item, index) => `
        <tr>
            <td>${escapeHTML(item.name)}</td>
            <td>${item.quantity}</td>
            <td>${formatMoney(item.price)}</td>
            <td>${formatMoney(item.price * item.quantity)}</td>
            <td>
                <button class="remove-item" data-index="${index}">Remove</button>
            </td>
        </tr>
    `).join("");
}

document.getElementById("billItems").addEventListener("click", event => {
    const button = event.target.closest(".remove-item");

    if (!button) return;

    const index = Number(button.dataset.index);

    if (!Number.isInteger(index) || index < 0 || index >= currentItems.length) {
        return;
    }

    currentItems.splice(index, 1);
    renderBillItems();
    calculateBill();
});

// BILL CALCULATION

function calculateBill() {
    const subtotal = currentItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const discountPercent = Math.min(
        100,
        Math.max(0, Number(document.getElementById("discount").value) || 0)
    );

    const taxPercent = Math.min(
        100,
        Math.max(0, Number(document.getElementById("tax").value) || 0)
    );

    const discountAmount = Number((subtotal * discountPercent / 100).toFixed(2));
    const taxableAmount = Number((subtotal - discountAmount).toFixed(2));
    const taxAmount = Number((taxableAmount * taxPercent / 100).toFixed(2));
    const grandTotal = Number((taxableAmount + taxAmount).toFixed(2));

    const totals = {
        subtotal: Number(subtotal.toFixed(2)),
        discountPercent,
        discountAmount,
        taxPercent,
        taxAmount,
        grandTotal
    };

    document.getElementById("subtotal").textContent = formatMoney(totals.subtotal);
    document.getElementById("discountAmount").textContent = formatMoney(discountAmount);
    document.getElementById("taxAmount").textContent = formatMoney(taxAmount);
    document.getElementById("grandTotal").textContent = formatMoney(grandTotal);

    return totals;
}

document.getElementById("discount").addEventListener("input", calculateBill);
document.getElementById("tax").addEventListener("input", calculateBill);

// SAVE BILL

document.getElementById("saveBillBtn").addEventListener("click", saveBill);

function saveBill() {
    if (!currentItems.length) {
        showMessage("Please add at least one item.");
        return;
    }

    if (!shop.name.trim()) {
        showMessage("Save your shop profile first.");
        showSection("shopSection");
        return;
    }

    const totals = calculateBill();

    const bill = {
        id: Date.now(),
        billNumber: bills.length + 1,
        customerName: document.getElementById("customerName").value.trim() || "Walk-in Customer",
        items: currentItems.map(item => ({ ...item })),
        ...totals,
        date: new Date().toISOString(),
        day: getToday(),
        shop: { ...shop }
    };

    bills.unshift(bill);
    latestBillId = bill.id;

    saveData();
    renderHistory();
    updateDashboard();
    renderBillPreview(bill);
    generateUPIQRCode(bill);

    currentItems = [];

    document.getElementById("customerName").value = "";
    document.getElementById("discount").value = 0;
    document.getElementById("tax").value = 0;

    renderBillItems();
    calculateBill();

    showSection("billPreviewSection");
    showMessage("Bill saved successfully!");
}

// BILL PREVIEW

function renderBillPreview(bill) {
    const preview = document.getElementById("billPreview");

    preview.innerHTML = `
        <div class="invoice">
            <h2>${escapeHTML(bill.shop.name)}</h2>
            <p>${escapeHTML(bill.shop.address)}</p>
            <p>Phone: ${escapeHTML(bill.shop.phone)}</p>

            <hr>

            <h3>Bill #${bill.billNumber}</h3>
            <p>Customer: ${escapeHTML(bill.customerName)}</p>
            <p>Date: ${new Date(bill.date).toLocaleString()}</p>

            <hr>

            ${bill.items.map(item => `
                <p>${escapeHTML(item.name)} × ${item.quantity}
                — ${formatMoney(item.price * item.quantity)}</p>
            `).join("")}

            <hr>

            <p>Subtotal: ${formatMoney(bill.subtotal)}</p>
            <p>Discount: ${formatMoney(bill.discountAmount)}</p>
            <p>Tax: ${formatMoney(bill.taxAmount)}</p>

            <h2>Grand Total: ${formatMoney(bill.grandTotal)}</h2>
            <p>Thank you for shopping with us!</p>
        </div>
    `;
}

// UPI QR CODE

function generateUPIQRCode(bill) {
    const qrContainer = document.getElementById("qrCode");
    const message = document.getElementById("qrMessage");

    qrContainer.innerHTML = "";
    message.textContent = "";

    if (!bill.shop.upiId || bill.grandTotal <= 0) {
        message.textContent = "Add a valid shop UPI ID and a positive bill total to generate a QR code.";
        return;
    }

    if (typeof QRCode === "undefined") {
        message.textContent = "QR library is unavailable. Connect to the internet and reload the app.";
        return;
    }

    const paymentLink = new URL("upi://pay");

    paymentLink.searchParams.set("pa", bill.shop.upiId);
    paymentLink.searchParams.set("pn", bill.shop.name);
    paymentLink.searchParams.set("am", bill.grandTotal.toFixed(2));
    paymentLink.searchParams.set("cu", "INR");
    paymentLink.searchParams.set("tn", `Bill ${bill.billNumber}`);

    new QRCode(qrContainer, {
        text: paymentLink.toString(),
        width: 220,
        height: 220,
        correctLevel: QRCode.CorrectLevel.M
    });

    message.textContent =
        `Payment amount: ${formatMoney(bill.grandTotal)}. Scan with a compatible UPI app and verify the recipient and amount before proceeding.`;
}

// BILL HISTORY

function renderHistory() {
    const list = document.getElementById("historyList");

    if (!bills.length) {
        list.innerHTML = '<p class="empty-message">No bills saved yet.</p>';
        return;
    }

    list.innerHTML = bills.map(bill => `
        <div class="history-card">
            <div>
                <strong>Bill #${bill.billNumber}</strong>
                <p>${escapeHTML(bill.customerName)}</p>
                <p>${new Date(bill.date).toLocaleString()}</p>
            </div>

            <div>
                <strong>${formatMoney(bill.grandTotal)}</strong>
                <br>
                <button class="secondary-btn view-bill" data-id="${bill.id}">View</button>
            </div>
        </div>
    `).join("");
}

document.getElementById("historyList").addEventListener("click", event => {
    const button = event.target.closest(".view-bill");

    if (!button) return;

    const bill = bills.find(item => item.id === Number(button.dataset.id));

    if (!bill) return;

    latestBillId = bill.id;
    renderBillPreview(bill);
    generateUPIQRCode(bill);
    showSection("billPreviewSection");
});

// DASHBOARD

function updateDashboard() {
    const todayBills = bills.filter(bill => bill.day === getToday());

    const sales = todayBills.reduce(
        (sum, bill) => sum + bill.grandTotal,
        0
    );

    document.getElementById("todaySales").textContent = formatMoney(sales);
    document.getElementById("totalBills").textContent = bills.length;
    document.getElementById("totalProducts").textContent = products.length;
}

// CLEAR BILL

document.getElementById("clearBillBtn").addEventListener("click", () => {
    if (!currentItems.length) {
        showMessage("No items to clear.");
        return;
    }

    if (!confirm("Clear this bill?")) return;

    currentItems = [];

    document.getElementById("customerName").value = "";
    document.getElementById("discount").value = 0;
    document.getElementById("tax").value = 0;

    renderBillItems();
    calculateBill();
});

// SHARE BILL AS IMAGE

document.getElementById("shareBillBtn").addEventListener("click", async () => {
    const bill = bills.find(item => item.id === latestBillId);

    if (!bill) {
        showMessage("No saved bill selected.");
        return;
    }

    if (typeof html2canvas === "undefined") {
        showMessage("Image library is unavailable. Connect to the internet and reload.");
        return;
    }

    const invoice = document.querySelector("#billPreview .invoice");

    try {
        const canvas = await html2canvas(invoice, {
            backgroundColor: "#ffffff",
            scale: 2
        });

        const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));

        if (!blob) {
            showMessage("Could not create the bill image.");
            return;
        }

        const file = new File([blob], `bill-${bill.billNumber}.png`, {
            type: "image/png"
        });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
                files: [file],
                title: `Bill ${bill.billNumber}`
            });
        } else {
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = `bill-${bill.billNumber}.png`;
            link.click();

            setTimeout(() => URL.revokeObjectURL(url), 1000);
            showMessage("Bill image downloaded successfully.");
        }
    } catch (error) {
        if (error.name !== "AbortError") {
            showMessage("Could not share the bill image.");
        }
    }
});

// WHATSAPP SHARING

document.getElementById("whatsappBtn").addEventListener("click", () => {
    const bill = bills.find(item => item.id === latestBillId);

    if (!bill) {
        showMessage("No saved bill selected.");
        return;
    }

    const text = [
        `*${bill.shop.name}*`,
        `Bill #${bill.billNumber}`,
        ...bill.items.map(item =>
            `${item.name} x ${item.quantity}: ${formatMoney(item.price * item.quantity)}`
        ),
        `*Grand Total: ${formatMoney(bill.grandTotal)}*`
    ].join("\n");

    window.open(
        "https://wa.me/?text=" + encodeURIComponent(text),
        "_blank",
        "noopener,noreferrer"
    );
});

// CONNECTION STATUS

function updateConnectionStatus() {
    const status = document.getElementById("connectionStatus");

    status.textContent = navigator.onLine ? "Online" : "Offline";
    status.style.background = navigator.onLine ? "#d7f5e6" : "#ffe6e6";
    status.style.color = navigator.onLine ? "#176b47" : "#b42318";
}

window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);

// INITIALIZE

function initializeApp() {
    loadShopProfile();
    renderProducts();
    updateProductDropdown();
    renderBillItems();
    renderHistory();
    calculateBill();
    updateDashboard();
    updateConnectionStatus();
}

initializeApp();

// Register Service Worker for PWA
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./service-worker.js")
      .then((registration) => {
        console.log("Bill Book PWA is ready:", registration.scope);
      })
      .catch((error) => {
        console.error("Service Worker registration failed:", error);
      });
  });
}
