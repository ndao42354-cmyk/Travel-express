const register = document.querySelector("#sign-up-form")

if (register) register.addEventListener("submit", function (event) {
    event.preventDefault()

    const name = document.getElementById("name").value.trim()
    const email = document.getElementById("email").value.trim()
    const password = document.getElementById("password").value.trim()

    if (!name || !email || !password) {
        alert("Vui lòng nhập đầy đủ thông tin!")
        return
    }

    const users = JSON.parse(localStorage.getItem("users")) || []

    if (users.some(user => user.name.toLowerCase() === name.toLowerCase())) {
        alert("Tên đăng nhập đã tồn tại!")
        return
    }

    if (users.some(user => user.email.toLowerCase() === email.toLowerCase())) {
        alert("Email đã được đăng ký!")
        return
    }

    users.push({ name, email, password })
    localStorage.setItem("users", JSON.stringify(users))
    alert("Đăng ký thành công!")
    location.href = "./sign-in.html"
})

// Chức năng dùng chung cho các trang
const isInWebpages = window.location.pathname.includes("/webpages/")
const basePath = isInWebpages ? "../" : "./"
const signUpPath = basePath + "webpages/sign-up.html"
const signInPath = basePath + "webpages/sign-in.html"

function getCart() {
    return JSON.parse(localStorage.getItem("cart")) || []
}

function saveCart(cart) {
    localStorage.setItem("cart", JSON.stringify(cart))
    updateCartCount()
    renderCart()
}

function formatPrice(price) {
    return new Intl.NumberFormat("vi-VN").format(price) + " VND"
}

function updateCartCount() {
    const badge = document.querySelector("#cart-count")
    if (badge) {
        const count = getCart().reduce((total, item) => total + item.quantity, 0)
        badge.textContent = count
    }
}

function addToCart(name, price, image) {
    const cart = getCart()
    const item = cart.find(tour => tour.name === name)

    if (item) {
        item.quantity += 1
    } else {
        cart.push({ name: name, price: price, image: image, quantity: 1 })
    }

    saveCart(cart)
    alert('Đã thêm "' + name + '" vào giỏ hàng')
}

function renderCart() {
    const cartItems = document.querySelector("#cart-items")
    const cartTotal = document.querySelector("#cart-total")
    if (!cartItems || !cartTotal) return

    const cart = getCart()
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty">Giỏ hàng đang trống.</p>'
        cartTotal.textContent = "0 VND"
        return
    }

    let html = ""
    let total = 0

    for (let i = 0; i < cart.length; i++) {
        const item = cart[i]
        total += item.price * item.quantity
        html +=
            '<div class="cart-item">' +
                '<img src="' + item.image + '" alt="' + item.name + '">' +
                '<div class="cart-item-info">' +
                    '<strong>' + item.name + '</strong>' +
                    '<span>' + formatPrice(item.price) + '</span>' +
                    '<div class="cart-actions">' +
                        '<button type="button" data-cart-action="decrease" data-index="' + i + '">-</button>' +
                        '<input type="number" min="1" value="' + item.quantity + '" data-cart-index="' + i + '">' +
                        '<button type="button" data-cart-action="increase" data-index="' + i + '">+</button>' +
                        '<button type="button" data-cart-action="remove" data-index="' + i + '">Xóa</button>' +
                    '</div>' +
                '</div>' +
            '</div>'
    }

    cartItems.innerHTML = html
    cartTotal.textContent = formatPrice(total)
}

function setupUserNavigation() {
    const nav = document.querySelector(".nav.nav-tabs")
    if (!nav) return

    const navItems = nav.querySelectorAll(".nav-item")
    for (let i = 0; i < navItems.length; i++) {
        if (navItems[i].textContent.includes("Đăng ký") || navItems[i].textContent.includes("Đăng nhập")) {
            navItems[i].remove()
        }
    }

    const currentUser = JSON.parse(localStorage.getItem("current_user"))
    const tools = document.createElement("li")
    tools.className = "nav-item nav-tools ms-auto"

    if (currentUser) {
        tools.innerHTML =
            '<span class="nav-user"><i class="bi bi-person-circle"></i> ' + currentUser.name + '</span>' +
            '<button type="button" id="logout-button" class="nav-action">Đăng xuất</button>' +
            '<button type="button" id="theme-toggle" class="nav-action" aria-label="Đổi chế độ"></button>' +
            '<button type="button" data-cart-open class="nav-action"><i class="bi bi-cart3"></i> <span id="cart-count">0</span></button>'
    } else {
        tools.innerHTML =
            '<a class="nav-action" href="' + signInPath + '">Đăng nhập</a>' +
            '<a class="nav-action" href="' + signUpPath + '">Đăng ký</a>' +
            '<button type="button" id="theme-toggle" class="nav-action" aria-label="Đổi chế độ"></button>' +
            '<button type="button" data-cart-open class="nav-action"><i class="bi bi-cart3"></i> <span id="cart-count">0</span></button>'
    }

    nav.appendChild(tools)

    const logoutButton = document.querySelector("#logout-button")
    if (logoutButton) {
        logoutButton.addEventListener("click", function () {
            localStorage.removeItem("current_user")
            window.location.href = basePath + "index.html"
        })
    }
}

function setupTheme() {
    const savedTheme = localStorage.getItem("theme") || "light"
    document.body.classList.toggle("dark-mode", savedTheme === "dark")

    const button = document.querySelector("#theme-toggle")
    if (button) {
        button.innerHTML = savedTheme === "dark"
            ? '<i class="bi bi-sun-fill"></i>'
            : '<i class="bi bi-moon-fill"></i>'

        button.addEventListener("click", function () {
            const isDark = !document.body.classList.contains("dark-mode")
            document.body.classList.toggle("dark-mode", isDark)
            localStorage.setItem("theme", isDark ? "dark" : "light")
            button.innerHTML = isDark
                ? '<i class="bi bi-sun-fill"></i>'
                : '<i class="bi bi-moon-fill"></i>'
        })
    }
}

function setupCart() {
    const modal = document.createElement("div")
    modal.id = "cart-modal"
    modal.className = "cart-modal"
    modal.innerHTML =
        '<div class="cart-overlay" data-cart-close></div>' +
        '<div class="cart-panel" role="dialog">' +
            '<div class="cart-header"><h2>Giỏ hàng</h2><button type="button" data-cart-close>X</button></div>' +
            '<div id="cart-items"></div>' +
            '<div class="cart-footer"><strong>Tổng cộng: <span id="cart-total">0 VND</span></strong>' +
            '<button type="button" id="checkout-button">Thanh toán</button></div>' +
        '</div>'
    document.body.appendChild(modal)

    document.querySelectorAll("[data-cart-open]").forEach(function (button) {
        button.addEventListener("click", function () {
            modal.classList.add("open")
        })
    })

    modal.querySelectorAll("[data-cart-close]").forEach(function (button) {
        button.addEventListener("click", function () {
            modal.classList.remove("open")
        })
    })

    modal.addEventListener("click", function (event) {
        const button = event.target.closest("[data-cart-action]")
        if (!button) return

        const index = Number(button.dataset.index)
        const cart = getCart()
        const action = button.dataset.cartAction

        if (action === "increase") cart[index].quantity += 1
        if (action === "decrease") cart[index].quantity = Math.max(1, cart[index].quantity - 1)
        if (action === "remove") cart.splice(index, 1)
        saveCart(cart)
    })

    modal.addEventListener("change", function (event) {
        if (!event.target.matches("[data-cart-index]")) return
        const index = Number(event.target.dataset.cartIndex)
        const cart = getCart()
        cart[index].quantity = Math.max(1, Number(event.target.value) || 1)
        saveCart(cart)
    })

    document.querySelector("#checkout-button").addEventListener("click", function () {
        if (getCart().length === 0) {
            alert("Giỏ hàng đang trống.")
            return
        }
        alert("Cảm ơn bạn đã đặt tour!")
        saveCart([])
        modal.classList.remove("open")
    })

    renderCart()
}

document.addEventListener("DOMContentLoaded", function () {
    setupUserNavigation()
    setupTheme()
    setupCart()

    document.querySelectorAll(".add-to-cart").forEach(function (button) {
        button.addEventListener("click", function () {
            addToCart(
                button.dataset.name,
                Number(button.dataset.price),
                basePath + button.dataset.image
            )
        })
    })

    updateCartCount()
})
