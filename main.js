const fallbackConfig = {
    1: { emoji: '🍔', color: '#ff6b6b', bgColor: '#fff0f0' },
    2: { emoji: '🍔', color: '#4ecdc4', bgColor: '#f0fffd' },
    3: { emoji: '🍟', color: '#ffd93d', bgColor: '#fffef0' },
    4: { emoji: '🥤', color: '#6bcb77', bgColor: '#f0fff4' },
    5: { emoji: '🍗', color: '#ff9f43', bgColor: '#fff8f0' },
    6: { emoji: '🍦', color: '#a29bfe', bgColor: '#f5f0ff' }
};

const menuData = [
    {
        id: 1,
        name: '香辣鸡腿堡',
        price: 28.00,
        image: 'https://loremflickr.com/400/300/spicy,chicken,burger?lock=1',
        fallbackImage: 'https://picsum.photos/seed/spicy-chicken-burger/400/300.jpg'
    },
    {
        id: 2,
        name: '经典牛肉汉堡',
        price: 32.00,
        image: 'https://loremflickr.com/400/300/beef,hamburger,cheeseburger?lock=2',
        fallbackImage: 'https://picsum.photos/seed/beef-hamburger/400/300.jpg'
    },
    {
        id: 3,
        name: '芝士薯条',
        price: 18.00,
        image: 'https://loremflickr.com/400/300/french,fries,cheese,potato?lock=3',
        fallbackImage: 'https://picsum.photos/seed/french-fries/400/300.jpg'
    },
    {
        id: 4,
        name: '冰爽可乐',
        price: 8.00,
        image: 'https://loremflickr.com/400/300/cola,drink,ice,cold?lock=4',
        fallbackImage: 'https://picsum.photos/seed/cola-drink/400/300.jpg'
    },
    {
        id: 5,
        name: '奥尔良烤翅',
        price: 22.00,
        image: 'https://loremflickr.com/400/300/chicken,wings,grilled,bbq?lock=5',
        fallbackImage: 'https://picsum.photos/seed/chicken-wings/400/300.jpg'
    },
    {
        id: 6,
        name: '巧克力圣代',
        price: 15.00,
        image: 'https://loremflickr.com/400/300/ice,cream,chocolate,sundae,dessert?lock=6',
        fallbackImage: 'https://picsum.photos/seed/ice-cream-sundae/400/300.jpg'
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

function handleImageError(imgElement) {
    const itemId = parseInt(imgElement.dataset.itemId);
    const fallbackImage = imgElement.dataset.fallbackImage;
    
    if (fallbackImage && !imgElement.dataset.fallbackTried) {
        imgElement.dataset.fallbackTried = 'true';
        imgElement.src = fallbackImage;
    } else {
        const config = fallbackConfig[itemId] || { emoji: '🍽️', color: '#666', bgColor: '#f5f5f5' };
        const parent = imgElement.parentElement;
        const placeholder = document.createElement('div');
        placeholder.className = imgElement.className + ' img-placeholder';
        placeholder.style.backgroundColor = config.bgColor;
        placeholder.innerHTML = `
            <span class="placeholder-emoji" style="color: ${config.color}">${config.emoji}</span>
            <span class="placeholder-text">${imgElement.alt}</span>
        `;
        parent.replaceChild(placeholder, imgElement);
    }
}

function setupImageErrorHandlers(container) {
    const images = container.querySelectorAll('img[data-item-id]');
    images.forEach(img => {
        if (img.complete) {
            if (img.naturalWidth === 0) {
                handleImageError(img);
            }
        } else {
            img.addEventListener('error', () => handleImageError(img));
        }
    });
}

function renderMenu() {
    menuListEl.innerHTML = menuData.map(item => `
        <div class="menu-card" data-id="${item.id}">
            <img src="${item.image}" 
                 alt="${item.name}" 
                 class="menu-card-img"
                 data-item-id="${item.id}"
                 data-fallback-image="${item.fallbackImage || ''}">
            <div class="menu-card-content">
                <div class="menu-card-name">${item.name}</div>
                <div class="menu-card-footer">
                    <span class="menu-card-price">${item.price.toFixed(2)}</span>
                    <button class="add-to-cart-btn" data-id="${item.id}">加入购物车</button>
                </div>
            </div>
        </div>
    `).join('');
    
    setupImageErrorHandlers(menuListEl);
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

    cartItemsEl.innerHTML = cart.map(item => {
        const menuItem = menuData.find(m => m.id === item.id);
        const fallbackImage = menuItem ? menuItem.fallbackImage : '';
        return `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" 
                 alt="${item.name}" 
                 class="cart-item-img"
                 data-item-id="${item.id}"
                 data-fallback-image="${fallbackImage || ''}">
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
    `}).join('');
    
    setupImageErrorHandlers(cartItemsEl);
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
