window.addEventListener("DOMContentLoaded", () => {

    // ===== بيانات المستخدم والسلة والمفضلة =====
    let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

    const navMain = document.getElementById("navMain");
    const productsContainer = document.getElementById("productGrid");
    const searchInput = document.getElementById("searchQuery");
    const searchForm = document.getElementById("searchForm");
    const searchType = document.getElementById("searchType");

    const products = [
        { id: 1, name: "Dior Sauvage", price: 120, image: "IMG/OIP (3).webp", category: "Men Perfume" },
        { id: 2, name: "Chanel Bleu", price: 150, image: "IMG/OIP (1).webp", category: "Men Perfume" },
        { id: 3, name: "Gucci Guilty", price: 110, image: "IMG/49435e2e-4d78-4720-be13-2bfc4c5abe5b.png", category: "Women Perfume" },
        { id: 4, name: "Armani Code", price: 140, image: "IMG/8a4d578e-2047-4a11-9da5-839e6ec0a957.png", category: "Men Perfume" },
        { id: 5, name: "YSL Libre", price: 160, image: "IMG/5bfe9379-eceb-46b3-8b88-0e86e747aa90.png", category: "Women Perfume" },
        { id: 6, name: "Versace Eros", price: 130, image: "IMG/a26987a1-c9f8-4644-ad0a-be94d7a221d3.png", category: "Men Perfume" },
        { id: 7, name: "Tom Ford Noir", price: 170, image: "IMG/5820353a-def6-4eff-9b34-b02acae81315.png", category: "Unisex Perfume" },
        { id: 8, name: "Burberry Her", price: 115, image: "IMG/08861d74-e578-4e55-9e8a-a98763e24831.png", category: "Women Perfume" },
        { id: 9, name: "Calvin Klein Euphoria", price: 125, image: "IMG/abc89574-838d-480a-aa2d-7e20bc55751c.png", category: "Unisex Perfume" }
    ];

    // ===== Navbar ديناميكي =====
    function renderNavbar() {
        if (!navMain) return;

        if (currentUser) {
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
                    <li class="nav-item"><button class="btn btn-outline-danger btn-sm" id="logoutBtn">Logout</button></li>
                </ul>
            `;
            document.getElementById("logoutBtn").addEventListener("click", () => {
                localStorage.removeItem("currentUser");
                window.location.href = "index.html";
            });
            updateCartUI();

            // منع إغلاق dropdown عند النقر داخله
            const cartDropdownMenu = document.querySelector("#cartDropdown + .dropdown-menu");
            if (cartDropdownMenu) {
                cartDropdownMenu.addEventListener("click", e => e.stopPropagation());
            }

        } else {
            navMain.innerHTML = `
                <ul class="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center">
                    <li class="nav-item"><a class="nav-link" href="login.html">Login</a></li>
                    <li class="nav-item"><a class="nav-link" href="register.html">Register</a></li>
                </ul>
            `;
        }
    }

    // ===== تحديث السلة في الـ Navbar =====
    function updateCartUI() {
        const cartCountEl = document.getElementById("cartCount");
        const cartTotalEl = document.getElementById("cartDropdownTotal");
        const cartItemsContainer = document.getElementById("cartDropdownItems");

        if (!cartCountEl || !cartTotalEl || !cartItemsContainer) return;

        cartItemsContainer.innerHTML = "";
        let total = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `<p class="text-center text-muted">Cart is empty</p>`;
        } else {
            cart.forEach(item => {
                total += item.price * item.quantity;
                const div = document.createElement("div");
                div.classList.add("d-flex", "justify-content-between", "align-items-center", "mb-2");
                div.innerHTML = `
                    <div class="d-flex align-items-center gap-3">
                        <img src="${item.image}" width="80" height="80" alt="${item.name}" class="rounded">
                        <small>${item.name}</small>
                    </div>
                    <div class="d-flex align-items-center gap-3">
                        <button class="btn btn-sm btn-secondary decreaseQtyBtn rounded-pill" data-id="${item.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="btn btn-sm btn-secondary increaseQtyBtn rounded-pill" data-id="${item.id}">+</button>
                        <span>$${(item.price * item.quantity).toFixed(2)}</span>
                        <button class="btn btn-sm btn-danger ms-1 removeItemBtn" data-id="${item.id}">x</button>
                    </div>
                `;
                cartItemsContainer.appendChild(div);
            });
        }

        // عدد العناصر الإجمالي (وليس عدد الأصناف فقط)
        cartCountEl.textContent = cart.reduce((s, it) => s + (it.quantity || 1), 0);
        cartTotalEl.textContent = total.toFixed(2);

        // أحداث الأزرار
        document.querySelectorAll(".removeItemBtn").forEach(btn => {
            btn.addEventListener("click", e => {
                const id = parseInt(e.target.dataset.id);
                cart = cart.filter(item => item.id !== id);
                localStorage.setItem("cart", JSON.stringify(cart));
                renderProducts(products);
                updateCartUI();
            });
        });

        document.querySelectorAll(".increaseQtyBtn").forEach(btn => {
            btn.addEventListener("click", e => {
                const id = parseInt(e.target.dataset.id);
                cart = cart.map(item => item.id === id ? { ...item, quantity: (item.quantity || 1) + 1 } : item);
                localStorage.setItem("cart", JSON.stringify(cart));
                renderProducts(products);
                updateCartUI();
            });
        });

        document.querySelectorAll(".decreaseQtyBtn").forEach(btn => {
            btn.addEventListener("click", e => {
                const id = parseInt(e.target.dataset.id);
                cart = cart
                    .map(item => item.id === id ? { ...item, quantity: (item.quantity || 1) - 1 } : item)
                    .filter(item => (item.quantity || 1) > 0);
                localStorage.setItem("cart", JSON.stringify(cart));
                renderProducts(products);
                updateCartUI();
            });
        });
    }

    // ===== عرض المنتجات + أزرار Cart & Favorites =====
    function renderProducts(list) {
        if (!productsContainer) return;
        productsContainer.innerHTML = "";

        list.forEach(product => {
            const inCart = cart.some(item => item.id === product.id);
            const isFav = favorites.some(item => item.id === product.id);

            const card = document.createElement("div");
            card.classList.add("col-md-4", "col-sm-6");
            card.innerHTML = `
                <div class="card perfume-card text-center p-3">
                    <img src="${product.image}" class="card-img-top rounded" alt="${product.name}" style="height:250px;object-fit:cover;">
                    <div class="card-body">
                        <h5 class="brand-name">${product.name}</h5>
                        <p class="category d-none">${product.category}</p>
                        <p class="price">$${product.price}</p>
                        <div class="d-flex justify-content-center align-items-center gap-3">
                            <button class="btn ${inCart ? "btn-danger" : "btn-dark"} btn-sm cartToggleBtn">
                                ${inCart ? "Remove from Cart" : "Add to Cart"}
                            </button>
                            <button class="btn btn-light favBtn">${isFav ? "❤️" : "🤍"}</button>
                        </div>
                    </div>
                </div>
            `;

            // Cart
            card.querySelector(".cartToggleBtn").addEventListener("click", () => {
                if (!currentUser) {
                    alert("⚠️ الرجاء تسجيل الدخول أولاً");
                    window.location.href = "login.html";
                    return;
                }

                const exist = cart.find(item => item.id === product.id);
                if (exist) {
                    cart = cart.filter(item => item.id !== product.id);
                } else {
                    cart.push({ ...product, quantity: 1 });
                }

                localStorage.setItem("cart", JSON.stringify(cart));
                renderProducts(products);
                updateCartUI();
            });

            // Favorites
            card.querySelector(".favBtn").addEventListener("click", () => {
                if (!currentUser) {
                    alert("⚠️ الرجاء تسجيل الدخول أولاً");
                    window.location.href = "login.html";
                    return;
                }

                if (favorites.some(item => item.id === product.id)) {
                    favorites = favorites.filter(item => item.id !== product.id);
                } else {
                    favorites.push(product);
                }

                localStorage.setItem("favorites", JSON.stringify(favorites));
                renderProducts(products);
            });

            productsContainer.appendChild(card);
        });
    }

    // ===== البحث =====
    function applySearch() {
        const keyword = (searchInput?.value || "").trim().toLowerCase();
        const type = searchType?.value;
        const filtered = products.filter(product => {
            if (!keyword) return true;
            if (type === "1") return product.name.toLowerCase().includes(keyword);
            if (type === "2") return product.category.toLowerCase().includes(keyword);
            if (type === "3") return product.category.toLowerCase().includes(keyword);
            return true;
        });
        renderProducts(filtered);
    }

    if (searchInput) searchInput.addEventListener("input", applySearch);
    if (searchForm) searchForm.addEventListener("submit", e => {
        e.preventDefault();
        applySearch();
    });

    // ===== بدء التشغيل =====
    renderNavbar();
    renderProducts(products);
    updateCartUI();

});