window.addEventListener("DOMContentLoaded", () => {
    const navMain = document.getElementById("navMain");
    const cartContainer = document.getElementById("cartContainer");
    const cartTotalElem = document.getElementById("cartTotal");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const favoritesContainer = document.getElementById("favoritesContainer");
    const cartMessage = document.getElementById("cartMessage");

    // ===== حالة المستخدم + البيانات =====
    let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    if (!currentUser) {
        alert("⚠️ Please login first!");
        window.location.href = "login.html";
        return;
    }

    // ===== حفظ تلقائي =====
    function saveData() {
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
        localStorage.setItem("cart", JSON.stringify(cart));
        localStorage.setItem("favorites", JSON.stringify(favorites));
    }

    // ===== Navbar ديناميكي =====
    function renderNavbar() {
        if (!navMain) return;
        navMain.innerHTML = `
            <ul class="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center">
                <li class="nav-item"><span class="nav-link">Hello, ${currentUser.name}</span></li>
                <li class="nav-item dropdown">
                    <a class="nav-link dropdown-toggle" href="#" id="cartDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                        🛒 Cart (<span id="cartCount">0</span>)
                    </a>
                    <ul class="dropdown-menu dropdown-menu-end p-3" style="min-width:300px; max-height:400px; overflow-y:auto;">
                        <div id="cartDropdownItems"></div>
                        <hr>
                        <div class="d-flex justify-content-between align-items-center">
                            <strong>Total: $<span id="cartDropdownTotal">0</span></strong>
                            <a href="cart.html" class="btn btn-primary btn-sm">View All</a>
                        </div>
                    </ul>
                </li>
                <li class="nav-item">
                    <a class="nav-link" href="#">
                        <i class="fa fa-heart"></i> Favorites (<span id="favCount">${favorites.length}</span>)
                    </a>
                </li>
                <li class="nav-item"><button class="btn btn-outline-danger btn-sm" id="logoutBtn">Logout</button></li>
            </ul>
        `;
        document.getElementById("logoutBtn").addEventListener("click", () => {
            localStorage.clear();
            window.location.href = "login.html";
        });
        const cartDropdownMenu = document.querySelector("#cartDropdown + .dropdown-menu");
        if (cartDropdownMenu) {
            cartDropdownMenu.addEventListener("click", e => e.stopPropagation());
        }
        updateCartDropdown();
        updateFavCount();
    }

    // ===== تحديث Dropdown Cart =====
    function updateCartDropdown() {
        const cartDropdownItems = document.getElementById("cartDropdownItems");
        const cartDropdownTotal = document.getElementById("cartDropdownTotal");
        const cartCountElem = document.getElementById("cartCount");
        if (!cartDropdownItems || !cartDropdownTotal || !cartCountElem) return;

        cartDropdownItems.innerHTML = "";
        let total = 0;
        if (cart.length === 0) {
            cartDropdownItems.innerHTML = `<p class="text-muted text-center m-0">Cart is empty.</p>`;
        } else {
            cart.forEach(item => {
                total += item.price * (item.quantity || 1);
                const div = document.createElement("div");
                div.classList.add("d-flex", "justify-content-between", "align-items-center", "mb-2");
                div.innerHTML = `
                    <div class="d-flex align-items-center gap-3">
                        <img src="${item.image}" width="80" height="80" alt="${item.name}" class="rounded">
                        <small>${item.name}</small>
                    </div>
                    <div class="d-flex align-items-center gap-1">
                        <button class="btn btn-sm btn-secondary decreaseQtyBtn rounded-pill" data-id="${item.id}">-</button>
                        <span>${item.quantity || 1}</span>
                        <button class="btn btn-sm btn-secondary increaseQtyBtn rounded-pill" data-id="${item.id}">+</button>
                        <span>$${(item.price * (item.quantity || 1)).toFixed(2)}</span>
                        <button class="btn btn-sm btn-danger ms-1 removeItemBtn" data-id="${item.id}">x</button>
                    </div>
                `;
                cartDropdownItems.appendChild(div);
            });
        }
        cartDropdownTotal.textContent = total.toFixed(2);
        cartCountElem.textContent = cart.reduce((s, it) => s + (it.quantity || 1), 0);
        saveData();

        // أزرار التحكم
        document.querySelectorAll(".removeItemBtn").forEach(btn => {
            btn.addEventListener("click", e => {
                const id = parseInt(e.target.dataset.id);
                cart = cart.filter(it => it.id !== id);
                renderCart(); updateCartDropdown();
            });
        });
        document.querySelectorAll(".increaseQtyBtn").forEach(btn => {
            btn.addEventListener("click", e => {
                const id = parseInt(e.target.dataset.id);
                cart = cart.map(it => it.id === id ? { ...it, quantity: (it.quantity || 1) + 1 } : it);
                renderCart(); updateCartDropdown();
            });
        });
        document.querySelectorAll(".decreaseQtyBtn").forEach(btn => {
            btn.addEventListener("click", e => {
                const id = parseInt(e.target.dataset.id);
                cart = cart.map(it => it.id === id ? { ...it, quantity: (it.quantity || 1) - 1 } : it).filter(it => (it.quantity || 1) > 0);
                renderCart(); updateCartDropdown();
            });
        });
    }

    // ===== Cart Page =====
    function renderCart() {
        cartContainer.innerHTML = "";
        let total = 0;
        if (cart.length === 0) {
            cartMessage.style.display = "block";
            cartMessage.textContent = "🛒 Your cart is empty!";
        } else {
            cartMessage.style.display = "none";
        }
        cart.forEach((item, index) => {
            total += item.price * (item.quantity || 1);
            const div = document.createElement("div");
            div.classList.add("col-md-4", "mb-3");
            div.innerHTML = `
                <div class="card shadow-sm">
                    <img src="${item.image}" class="card-img-top" alt="${item.name}" style="height:300px;">
                    <div class="card-body text-center">
                        <h5 class="card-title">${item.name}</h5>
                        <p class="card-text">$${item.price.toFixed(2)}</p>
                        <div class="d-flex justify-content-center gap-3 align-items-center">
                            <button class="btn btn-sm btn-secondary decreaseQtyMain rounded-pill" data-index="${index}">-</button>
                            <span>${item.quantity || 1}</span>
                            <button class="btn btn-sm btn-secondary increaseQtyMain rounded-pill" data-index="${index}">+</button>
                            <button class="btn btn-sm btn-danger removeMain" data-index="${index}">Remove Cart</button>
                        </div>
                    </div>
                </div>
            `;
            cartContainer.appendChild(div);
        });
        cartTotalElem.textContent = total.toFixed(2);
        saveData(); updateCartDropdown();

        document.querySelectorAll(".increaseQtyMain").forEach(btn => {
            btn.addEventListener("click", e => {
                const i = parseInt(e.target.dataset.index);
                cart[i].quantity = (cart[i].quantity || 1) + 1;
                renderCart();
            });
        });
        document.querySelectorAll(".decreaseQtyMain").forEach(btn => {
            btn.addEventListener("click", e => {
                const i = parseInt(e.target.dataset.index);
                cart[i].quantity = (cart[i].quantity || 1) - 1;
                if (cart[i].quantity <= 0) cart.splice(i, 1);
                renderCart();
            });
        });
        document.querySelectorAll(".removeMain").forEach(btn => {
            btn.addEventListener("click", e => {
                const i = parseInt(e.target.dataset.index);
                cart.splice(i, 1);
                renderCart();
            });
        });
    }

    // ===== Favorites =====
   function renderFavorites() {
    favoritesContainer.innerHTML = "";
    if (favorites.length === 0) {
        favoritesContainer.innerHTML = `<p class="text-center text-muted">No favorites yet.</p>`;
        updateFavCount();
        return;
    }

    favorites.forEach((item, i) => {
        const div = document.createElement("div");
        div.classList.add("col-md-4", "mb-3");

        // زر ❤️ ثابت لأن المنتج موجود بالفعل في favorites
        div.innerHTML = `
            <div class="card shadow-sm">
                <img src="${item.image}" class="card-img-top" alt="${item.name}" style="height:300px;">
                <div class="card-body text-center">
                    <h5 class="card-title">${item.name}</h5>
                    <p class="card-text">$${item.price}</p>
                    <button class="btn btn-light favBtn" data-index="${i}">❤️</button>
                </div>
            </div>
        `;
        favoritesContainer.appendChild(div);
    });

    // الأحداث على زر favBtn
    document.querySelectorAll(".favBtn").forEach(btn => {
        btn.addEventListener("click", e => {
            const i = parseInt(e.target.dataset.index);
            favorites.splice(i, 1); // نشيل المنتج
            saveData();
            renderFavorites(); // نعيد الرسم
        });
    });

    updateFavCount();
}

    function updateFavCount() {
        const favCount = document.getElementById("favCount");
        if (favCount) favCount.textContent = favorites.length;
    }

    // ===== Checkout =====
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            if (cart.length === 0) {
                alert("Your cart is empty!");
                return;
            }
            alert("✅ Order placed successfully!");
            cart = [];
            saveData();
            renderCart();
        });
    }

    // ===== Start =====
    renderNavbar();
    renderCart();
    renderFavorites();
});
