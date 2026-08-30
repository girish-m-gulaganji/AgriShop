let qty = 1;

function getCart() {
    return JSON.parse(localStorage.getItem('fertishop_cart')) || [];
}

function setCart(cart) {
    localStorage.setItem('fertishop_cart', JSON.stringify(cart));
}

function updateCartBadge() {
    const cartCountSpan = document.getElementById('cart-count');
    if (cartCountSpan) {
        const cart = getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountSpan.textContent = totalItems;
        cartCountSpan.style.display = totalItems > 0 ? 'inline-block' : 'none';
    }
}

function increment() {
    qty++;
    const qtyElement = document.getElementById('quantity');
    if (qtyElement) qtyElement.innerText = qty;
}

function decrement() {
    if (qty > 1) {
        qty--;
        const qtyElement = document.getElementById('quantity');
        if (qtyElement) qtyElement.innerText = qty;
    }
}

function switchGalleryImage(thumbnailElement, imageUrl, altText) {
    const mainImg = document.getElementById('main-product-image');
    if (mainImg) {
        mainImg.src = imageUrl;
        mainImg.alt = altText;
    }

    const thumbnails = document.querySelectorAll('.thumbnail');
    thumbnails.forEach(thumb => {
        thumb.classList.remove('border-primary', 'border-2');
        thumb.classList.add('border-outline-variant', 'border');
    });

    if (thumbnailElement) {
        thumbnailElement.classList.remove('border-outline-variant', 'border');
        thumbnailElement.classList.add('border-primary', 'border-2');
    }
}

function switchTab(activeBtn, tabId) {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.classList.remove('border-b-2', 'border-primary', 'text-primary', 'font-bold');
        tab.classList.add('text-on-surface-variant', 'font-medium');
    });

    if (activeBtn) {
        activeBtn.classList.remove('text-on-surface-variant', 'font-medium');
        activeBtn.classList.add('border-b-2', 'border-primary', 'text-primary', 'font-bold');
    }

    const contentPanes = document.querySelectorAll('.tab-content');
    contentPanes.forEach(pane => {
        pane.classList.add('hidden');
        pane.classList.remove('block');
    });

    const activePane = document.getElementById(tabId);
    if (activePane) {
        activePane.classList.remove('hidden');
        activePane.classList.add('block');
    }
}

let currentProduct = null;

document.addEventListener('DOMContentLoaded', async () => {
    updateCartBadge();

    const urlParams = new URLSearchParams(window.location.search);
    const productIdStr = urlParams.get('id');
    const productId = parseInt(productIdStr) || 1;

    try {
        const res = await fetch('/api/products');
        if (res.ok) {
            const products = await res.json();
            currentProduct = products.find(p => p.product_id === productId) || products[0];
            if (currentProduct) {
                populateProductDetails(currentProduct);
            }
        }
    } catch (err) {
        console.error('Error fetching product detail:', err);
    }

    const addToCartBtn = document.getElementById('add-to-cart-btn');
    if (addToCartBtn) {
        addToCartBtn.addEventListener('click', () => {
            if (!currentProduct) return;
            addToCartHandler(currentProduct, qty);
        });
    }

    const buyNowBtn = document.getElementById('buy-now-btn');
    if (buyNowBtn) {
        buyNowBtn.addEventListener('click', () => {
            if (!currentProduct) return;
            addToCartHandler(currentProduct, qty);
            window.location.href = 'cart.html';
        });
    }
});

function populateProductDetails(product) {
    const titleEl = document.getElementById('product-title');
    const priceEl = document.getElementById('product-price');
    const origPriceEl = document.getElementById('product-original-price');
    const mainImgEl = document.getElementById('main-product-image');
    const brandEl = document.getElementById('product-brand');
    const weightEl = document.getElementById('product-weight');
    const breadcrumbName = document.getElementById('breadcrumb-product-name');

    if (titleEl) titleEl.innerText = product.product_name;
    if (breadcrumbName) breadcrumbName.innerText = product.product_name;

    const price = Number(product.price);
    const origPrice = product.original_price ? Number(product.original_price) : null;

    if (priceEl) priceEl.innerText = `₹${price.toLocaleString('en-IN')}`;
    if (origPriceEl) {
        if (origPrice) {
            origPriceEl.innerText = `₹${origPrice.toLocaleString('en-IN')}`;
            origPriceEl.style.display = 'inline';
        } else {
            origPriceEl.style.display = 'none';
        }
    }

    if (brandEl) brandEl.innerText = product.brand || 'FertiShop';
    if (weightEl) weightEl.innerText = product.weight_size || 'N/A';

    const imageUrl = product.image_url || 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80';
    if (mainImgEl) {
        mainImgEl.src = imageUrl;
        mainImgEl.alt = product.product_name;
    }
}

function addToCartHandler(product, quantity) {
    let cart = getCart();
    const existing = cart.find(item => item.id === product.product_id);
    const price = Number(product.price);
    const image = product.image_url || 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80';

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            id: product.product_id,
            name: product.product_name,
            price: price,
            image: image,
            quantity: quantity
        });
    }

    setCart(cart);
    updateCartBadge();
    showToast(`🎉 Added ${quantity} x ${product.product_name} to cart!`);
}

function showToast(message) {
    let toast = document.getElementById('toast-notification');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-notification';
        toast.className = 'fixed bottom-5 right-5 bg-emerald-800 text-white px-5 py-3 rounded-xl shadow-xl z-50 transition-all duration-300 font-medium text-sm transform translate-y-10 opacity-0';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.remove('translate-y-10', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
    setTimeout(() => {
        toast.classList.remove('translate-y-0', 'opacity-100');
        toast.classList.add('translate-y-10', 'opacity-0');
    }, 2500);
}
