const menuData = [
    {
        id: 1,
        name: '香辣鸡腿堡',
        price: 28.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=delicious%20spicy%20chicken%20burger%20with%20fresh%20lettuce%20and%20tomatoes%20on%20a%20plate%20food%20photography&image_size=square_hd'
    },
    {
        id: 2,
        name: '经典牛肉汉堡',
        price: 32.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=juicy%20beef%20hamburger%20with%20cheese%20lettuce%20and%20sauce%20on%20wooden%20table%20food%20photography&image_size=square_hd'
    },
    {
        id: 3,
        name: '芝士薯条',
        price: 18.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=crispy%20french%20fries%20with%20melted%20cheese%20sauce%20on%20white%20plate%20food%20photography&image_size=square_hd'
    },
    {
        id: 4,
        name: '冰爽可乐',
        price: 8.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=glass%20of%20iced%20cola%20with%20ice%20cubes%20and%20lemon%20slice%20refreshing%20drink%20photography&image_size=square_hd'
    },
    {
        id: 5,
        name: '奥尔良烤翅',
        price: 22.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=grilled%20chicken%20wings%20with%20spicy%20orleans%20sauce%20golden%20brown%20on%20plate%20food%20photography&image_size=square_hd'
    },
    {
        id: 6,
        name: '巧克力圣代',
        price: 15.00,
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=chocolate%20sundae%20ice%20cream%20with%20chocolate%20syrup%20and%20whipped%20cream%20dessert%20photography&image_size=square_hd'
    }
];

let cart = [];

const menuListEl = document.getElementById('menu-list');
const cartBtnEl = document.getElementById('cart-btn');
const cartModalEl = document.getElementById('cart-modal');
const closeCartBtnEl = document.getElementById('close-cart');
const cartItemsEl = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const totalPriceEl = document.getElementById('total-price');
const checkoutBtnEl = document.getElementById('checkout-btn');
const toastEl = document.getElementById('toast');

function init() {
    renderMenu();
    bindEvents();
}

function renderMenu() {
    menuListEl.innerHTML = menuData.map(item => `
        <div class="menu-card" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="menu-card-img">
            <div class="menu-card-content">
                <div class="menu-card-name">${item.name}</div>
                <div class="menu-card-footer">
                    <span class="menu-card-price">${item.price.toFixed(2)}</span>
                    <button class="add-to-cart-btn" data-id="${item.id}">加入购物车</button>
                </div>
            </div>
        </div>
    `).join('');
}

function bindEvents() {
    menuListEl.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart-btn')) {
            const itemId = parseInt(e.target.dataset.id);
            addToCart(itemId);
        }
    });

    cartBtnEl.addEventListener('click', openCart);
    closeCartBtnEl.addEventListener('click', closeCart);
    cartModalEl.addEventListener('click', (e) => {
        if (e.target === cartModalEl) {
            closeCart();
        }
    });

    cartItemsEl.addEventListener('click', (e) => {
        const itemEl = e.target.closest('.cart-item');
        if (!itemEl) return;

        const itemId = parseInt(itemEl.dataset.id);
        
        if (e.target.classList.contains('quantity-btn-minus')) {
            updateQuantity(itemId, -1);
        } else if (e.target.classList.contains('quantity-btn-plus')) {
            updateQuantity(itemId, 1);
        }
    });

    checkoutBtnEl.addEventListener('click', checkout);
}

function addToCart(itemId) {
    const menuItem = menuData.find(item => item.id === itemId);
    if (!menuItem) return;

    const cartItem = cart.find(item => item.id === itemId);
    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({
            id: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            image: menuItem.image,
            quantity: 1
        });
    }

    updateCartUI();
    showToast(`已添加 ${menuItem.name}`);
}

function updateQuantity(itemId, delta) {
    const cartItem = cart.find(item => item.id === itemId);
    if (!cartItem) return;

    const newQuantity = cartItem.quantity + delta;
    
    if (newQuantity <= 0) {
        cart = cart.filter(item => item.id !== itemId);
    } else {
        cartItem.quantity = newQuantity;
    }

    updateCartUI();
}

function openCart() {
    renderCartItems();
    cartModalEl.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    cartModalEl.classList.add('hidden');
    document.body.style.overflow = '';
}

function renderCartItems() {
    if (cart.length === 0) {
        cartItemsEl.innerHTML = `
            <div class="empty-cart">
                <span>🛒</span>
                <p>购物车是空的，快去添加商品吧~</p>
            </div>
        `;
        return;
    }

    cartItemsEl.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.name}" class="cart-item-img">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-bottom">
                    <span class="cart-item-price">${item.price.toFixed(2)}</span>
                    <div class="quantity-control">
                        <button class="quantity-btn quantity-btn-minus" ${item.quantity <= 1 ? 'disabled' : ''}>-</button>
                        <span class="quantity-number">${item.quantity}</span>
                        <button class="quantity-btn quantity-btn-plus">+</button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    cartCountEl.textContent = totalCount;
    cartCountEl.style.display = totalCount > 0 ? 'flex' : 'none';

    totalPriceEl.textContent = `¥${totalPrice.toFixed(2)}`;

    if (!cartModalEl.classList.contains('hidden')) {
        renderCartItems();
    }
}

function checkout() {
    if (cart.length === 0) {
        showToast('购物车是空的哦~');
        return;
    }

    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    showToast(`结算成功！共支付 ¥${totalPrice.toFixed(2)}`);
    
    cart = [];
    updateCartUI();
    closeCart();
}

function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');

    setTimeout(() => {
        toastEl.classList.add('hidden');
    }, 2000);
}

init();
