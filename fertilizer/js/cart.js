document.addEventListener('DOMContentLoaded', () => {
    const cartList = document.getElementById('cart-list');
    const cartBadge = document.getElementById('cart-badge');
    const cartCountHeader = document.getElementById('cart-count-header');
    const summaryItemsLabel = document.getElementById('summary-items-label');
    const subtotalAmountEl = document.getElementById('subtotal-amount');
    const discountRow = document.getElementById('discount-row');
    const discountAmountEl = document.getElementById('discount-amount');
    const totalAmountEl = document.getElementById('total-amount');
    const placeOrderBtn = document.getElementById('place-order-btn');
    const couponInput = document.getElementById('coupon-input');
    const applyCouponBtn = document.getElementById('apply-coupon-btn');
    const couponFeedback = document.getElementById('coupon-feedback');

    let appliedDiscount = 0;
    let appliedCouponCode = '';

    function getStoredCart() {
        return JSON.parse(localStorage.getItem('fertishop_cart')) || [];
    }

    function setStoredCart(cart) {
        localStorage.setItem('fertishop_cart', JSON.stringify(cart));
    }

    function saveOrderToHistory(orderRecord) {
        let orders = JSON.parse(localStorage.getItem('fertishop_orders')) || [];
        orders.unshift(orderRecord);
        localStorage.setItem('fertishop_orders', JSON.stringify(orders));
    }

    function calculateDiscount(subtotal, totalItems) {
        let promoDisc = 0;
        if (appliedCouponCode === 'GROW10') {
            promoDisc = Math.round(subtotal * 0.10);
        } else if (appliedCouponCode === 'ORGANIC15') {
            promoDisc = Math.round(subtotal * 0.15);
        } else if (appliedCouponCode === 'KISAN50') {
            promoDisc = Math.min(50, subtotal);
        }

        let bulkDisc = 0;
        if (totalItems >= 10) {
            bulkDisc = Math.round((subtotal - promoDisc) * 0.12);
        } else if (totalItems >= 5) {
            bulkDisc = Math.round((subtotal - promoDisc) * 0.05);
        }

        return { promoDisc, bulkDisc, totalDiscount: promoDisc + bulkDisc };
    }

    function renderCart() {
        const cart = getStoredCart();

        if (!cartList) return;
        cartList.innerHTML = '';

        let totalItems = 0;
        let grandSubtotal = 0;

        if (cart.length === 0) {
            cartList.innerHTML = `
                <div class="text-center py-16 bg-surface-container-lowest rounded-xl border border-outline-variant/30">
                    <span class="material-symbols-outlined text-[64px] text-on-surface-variant opacity-40 mb-3">remove_shopping_cart</span>
                    <h3 class="text-xl font-bold text-primary mb-2">Your cart is currently empty</h3>
                    <p class="text-on-surface-variant text-sm mb-6">Explore our wide range of organic and specialty fertilizers to get started.</p>
                    <a href="shop.html" class="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-full hover:opacity-90 transition-all shadow-md">
                        <span class="material-symbols-outlined text-sm">store</span>
                        Continue Shopping
                    </a>
                </div>`;
            
            if (cartBadge) {
                cartBadge.innerText = '0';
                cartBadge.classList.add('hidden');
            }
            if (cartCountHeader) cartCountHeader.innerText = '(0 Items)';
            if (summaryItemsLabel) summaryItemsLabel.innerText = 'Subtotal (0 items)';
            if (subtotalAmountEl) subtotalAmountEl.innerText = '₹0.00';
            if (discountRow) discountRow.style.display = 'none';
            if (totalAmountEl) totalAmountEl.innerText = '₹0.00';
            return;
        }

        cart.forEach((item, index) => {
            const price = Number(item.price) || 0;
            const qty = Number(item.quantity) || 1;
            const itemTotal = price * qty;

            totalItems += qty;
            grandSubtotal += itemTotal;

            const itemHtml = `
                <div class="cart-item grid grid-cols-1 md:grid-cols-12 gap-md p-md bg-surface-container-lowest rounded-xl shadow-[0px_4px_12px_rgba(0,0,0,0.05)] border border-outline-variant/30 items-center" data-index="${index}">
                    <div class="col-span-1 md:col-span-6 flex items-center gap-md">
                        <div class="w-20 h-20 rounded-lg bg-surface-container overflow-hidden flex-shrink-0">
                            <img class="w-full h-full object-cover" alt="${item.name}" src="${item.image}"/>
                        </div>
                        <div class="space-y-1">
                            <h3 class="font-headline-md text-headline-md text-primary font-bold">${item.name}</h3>
                            <p class="font-body-md text-body-md text-on-surface-variant text-xs">Unit Price: ₹${price.toLocaleString('en-IN')}</p>
                            <button class="remove-btn text-error font-label-sm text-xs flex items-center gap-1 hover:opacity-80 transition-opacity mt-1 cursor-pointer" data-index="${index}">
                                <span class="material-symbols-outlined text-[16px]">delete</span> Remove
                            </button>
                        </div>
                    </div>
                    <div class="col-span-1 md:col-span-2 flex justify-center">
                        <div class="flex items-center border border-outline rounded-full px-2 py-1">
                            <button class="qty-btn p-1 hover:text-secondary cursor-pointer" data-action="decrease" data-index="${index}"><span class="material-symbols-outlined text-[18px]">remove</span></button>
                            <span class="qty-val px-3 font-body-md font-bold text-sm">${qty}</span>
                            <button class="qty-btn p-1 hover:text-secondary cursor-pointer" data-action="increase" data-index="${index}"><span class="material-symbols-outlined text-[18px]">add</span></button>
                        </div>
                    </div>
                    <div class="col-span-1 md:col-span-2 text-right font-body-md text-on-surface-variant text-sm">₹${price.toLocaleString('en-IN')}</div>
                    <div class="col-span-1 md:col-span-2 text-right font-headline-md text-headline-md text-primary font-bold item-total">₹${itemTotal.toLocaleString('en-IN')}</div>
                </div>`;
            
            cartList.insertAdjacentHTML('beforeend', itemHtml);
        });

        const discObj = calculateDiscount(grandSubtotal, totalItems);
        appliedDiscount = discObj.totalDiscount;
        const finalTotal = Math.max(0, grandSubtotal - appliedDiscount);

        if (cartBadge) {
            cartBadge.innerText = totalItems;
            cartBadge.classList.remove('hidden');
        }
        if (cartCountHeader) cartCountHeader.innerText = `(${totalItems} Item${totalItems !== 1 ? 's' : ''})`;
        if (summaryItemsLabel) summaryItemsLabel.innerText = `Subtotal (${totalItems} item${totalItems !== 1 ? 's' : ''})`;
        if (subtotalAmountEl) subtotalAmountEl.innerText = `₹${grandSubtotal.toLocaleString('en-IN')}.00`;
        
        if (appliedDiscount > 0 && discountRow) {
            discountRow.style.display = 'flex';
            let labelText = 'Discount';
            if (discObj.promoDisc > 0 && discObj.bulkDisc > 0) labelText = 'Promo + Bulk Tier Discount';
            else if (discObj.promoDisc > 0) labelText = 'Promo Coupon Discount';
            else if (discObj.bulkDisc > 0) labelText = 'Bulk Volume Savings';

            if (discountAmountEl) {
                discountAmountEl.innerText = `-₹${appliedDiscount.toLocaleString('en-IN')}.00 (${labelText})`;
            }
        } else if (discountRow) {
            discountRow.style.display = 'none';
        }

        if (totalAmountEl) totalAmountEl.innerText = `₹${finalTotal.toLocaleString('en-IN')}.00`;
    }

    if (applyCouponBtn && couponInput) {
        applyCouponBtn.addEventListener('click', () => {
            const code = couponInput.value.toUpperCase().trim();
            if (!code) {
                if (couponFeedback) {
                    couponFeedback.className = 'text-xs text-rose-600 font-medium';
                    couponFeedback.innerText = 'Please enter a coupon code.';
                }
                return;
            }

            if (['GROW10', 'ORGANIC15', 'KISAN50'].includes(code)) {
                appliedCouponCode = code;
                if (couponFeedback) {
                    couponFeedback.className = 'text-xs text-emerald-700 font-bold';
                    couponFeedback.innerText = `🎉 Code '${code}' applied successfully!`;
                }
            } else {
                appliedCouponCode = '';
                if (couponFeedback) {
                    couponFeedback.className = 'text-xs text-rose-600 font-medium';
                    couponFeedback.innerText = `Invalid code. Try 'GROW10', 'ORGANIC15', or 'KISAN50'.`;
                }
            }
            renderCart();
        });
    }

    if (cartList) {
        cartList.addEventListener('click', (e) => {
            const targetBtn = e.target.closest('button');
            if (!targetBtn) return;

            const index = parseInt(targetBtn.getAttribute('data-index'));
            let cart = getStoredCart();

            if (targetBtn.classList.contains('qty-btn')) {
                const action = targetBtn.getAttribute('data-action');
                if (action === 'increase') {
                    cart[index].quantity += 1;
                } else if (action === 'decrease' && cart[index].quantity > 1) {
                    cart[index].quantity -= 1;
                }
                setStoredCart(cart);
                renderCart();
            }

            if (targetBtn.classList.contains('remove-btn')) {
                cart.splice(index, 1);
                setStoredCart(cart);
                renderCart();
            }
        });
    }

    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', () => {
            document.querySelectorAll('.payment-option').forEach(label => {
                label.classList.remove('border-2', 'border-primary', 'bg-surface-container-low');
                label.classList.add('border-outline-variant');
                label.querySelectorAll('p').forEach(p => {
                    p.classList.remove('text-primary');
                    p.classList.add('text-on-surface-variant');
                });
                const icon = label.querySelector('.material-symbols-outlined');
                if (icon) {
                    icon.classList.remove('text-primary');
                    icon.classList.add('text-on-surface-variant');
                }
            });

            const activeLabel = radio.closest('label');
            if (activeLabel) {
                activeLabel.classList.add('border-2', 'border-primary', 'bg-surface-container-low');
                activeLabel.classList.remove('border-outline-variant');
                const mainText = activeLabel.querySelector('p');
                if (mainText) {
                    mainText.classList.add('text-primary');
                    mainText.classList.remove('text-on-surface-variant');
                }
                const icon = activeLabel.querySelector('.material-symbols-outlined');
                if (icon) {
                    icon.classList.add('text-primary');
                    icon.classList.remove('text-on-surface-variant');
                }
            }
        });
    });

    renderCart();

    function getFinalTotalRupees() {
        const cart = getStoredCart();
        if (!cart || cart.length === 0) return 0;
        const totalItems = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
        const subtotal = cart.reduce((sum, item) => sum + ((Number(item.price) || 0) * (Number(item.quantity) || 1)), 0);
        const discObj = calculateDiscount(subtotal, totalItems);
        const disc = discObj.totalDiscount || 0;
        return Math.max(0, subtotal - disc);
    }

    function getSelectedPaymentMethod() {
        const checked = document.querySelector('input[name="payment"]:checked');
        return checked ? checked.value : 'upi';
    }

    function goToOrderConfirmation(orderId, amount, method) {
        const cartItems = getStoredCart();
        const savedAddress = JSON.parse(localStorage.getItem('fertishop_address')) || {};
        const customerEmail = savedAddress.email || 'farmer@agrisupply.com';

        saveOrderToHistory({
            orderId: orderId,
            amount: amount,
            date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
            method: method.toUpperCase(),
            items: cartItems,
            status: 'Processing'
        });

        // Trigger Automated Email Receipt & Loyalty Rewards in background
        try {
            fetch('/api/notify/order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orderId, amount, email: customerEmail, items: cartItems })
            });

            fetch('/api/loyalty/earn', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: customerEmail, orderAmount: amount })
            });
        } catch (e) {
            console.log('Background tasks skipped:', e.message);
        }

        localStorage.removeItem('fertishop_cart');
        const params = new URLSearchParams({ orderid: orderId, amount: amount });
        window.location.href = `placeorder.html?${params.toString()}`;
    }

    function setPlaceOrderLoading(isLoading) {
        if (!placeOrderBtn) return;
        placeOrderBtn.disabled = isLoading;
        placeOrderBtn.style.opacity = isLoading ? '0.7' : '1';
        placeOrderBtn.style.cursor = isLoading ? 'not-allowed' : '';
    }

    async function handlePlaceOrder() {
        const cart = getStoredCart();
        if (!cart || cart.length === 0) {
            showToast('⚠️ Your shopping cart is empty. Please add items from the market first.');
            return;
        }

        const amount = getFinalTotalRupees();
        if (!amount || amount <= 0) {
            showToast('⚠️ Unable to calculate total price. Please re-select your items.');
            return;
        }

        const method = getSelectedPaymentMethod();
        setPlaceOrderLoading(true);

        // Cash on Delivery — skip Razorpay, go straight to confirmation
        if (method === 'cod') {
            showToast('🎉 Placing your Cash on Delivery order...');
            setTimeout(() => {
                const orderId = `AGRI-${Date.now().toString().slice(-6)}`;
                goToOrderConfirmation(orderId, amount, 'Cash on Delivery');
            }, 600);
            return;
        }

        // Online Payment — create Razorpay order and open checkout
        showToast('🔄 Initializing secure payment gateway...');
        try {
            // 1. Fetch Razorpay key from server
            const configRes = await fetch('/config');
            const configData = await configRes.json();

            // 2. Create order on backend
            const orderRes = await fetch('/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount: amount })
            });
            const orderData = await orderRes.json();

            if (!orderData.id) {
                showToast('❌ Failed to create payment order. Please try again.');
                setPlaceOrderLoading(false);
                return;
            }

            // 3. Open Razorpay checkout modal
            const options = {
                key: configData.key_id,
                amount: orderData.amount,
                currency: orderData.currency || 'INR',
                name: 'AgriSupply FertiShop',
                description: `Order for ${cart.length} item(s)`,
                order_id: orderData.id,
                handler: async function (response) {
                    // 4. Verify payment on backend
                    showToast('✅ Payment received! Verifying...');
                    try {
                        const verifyRes = await fetch('/verify-payment', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature
                            })
                        });
                        const verifyData = await verifyRes.json();

                        if (verifyData.success) {
                            goToOrderConfirmation(response.razorpay_order_id, amount, 'Online Payment (Razorpay)');
                        } else {
                            showToast('❌ Payment verification failed. Please contact support.');
                            setPlaceOrderLoading(false);
                        }
                    } catch (err) {
                        console.error('Verification error:', err);
                        showToast('⚠️ Payment received but verification pending. Contact support if needed.');
                        goToOrderConfirmation(response.razorpay_order_id || orderData.id, amount, 'Online Payment (Razorpay)');
                    }
                },
                prefill: {
                    name: 'Farmer',
                    email: '',
                    contact: ''
                },
                theme: {
                    color: '#065f46'
                },
                modal: {
                    ondismiss: function () {
                        showToast('⚠️ Payment cancelled. Your cart is still saved.');
                        setPlaceOrderLoading(false);
                    }
                }
            };

            const rzp = new Razorpay(options);
            rzp.on('payment.failed', function (response) {
                showToast(`❌ Payment failed: ${response.error.description}`);
                setPlaceOrderLoading(false);
            });
            rzp.open();

        } catch (err) {
            console.error('Order creation error:', err);
            showToast('⚠️ Payment gateway unavailable. Placing as COD instead.');
            setTimeout(() => {
                const orderId = `AGRI-${Date.now().toString().slice(-6)}`;
                goToOrderConfirmation(orderId, amount, 'Cash on Delivery (Fallback)');
            }, 600);
        }
    }

    // Address & Geolocation Logic
    const detectLocationBtn = document.getElementById('detect-location-btn');
    const editAddressBtn = document.getElementById('edit-address-btn');
    const addressModal = document.getElementById('address-modal');
    const closeAddressModalBtn = document.getElementById('close-address-modal');
    const saveAddressBtn = document.getElementById('save-address-btn');

    function loadSavedAddress() {
        const saved = JSON.parse(localStorage.getItem('fertishop_address'));
        if (saved) {
            const namePhoneEl = document.getElementById('addr-name-phone');
            const streetFullEl = document.getElementById('addr-street-full');
            if (namePhoneEl) namePhoneEl.textContent = `${saved.name} • ${saved.phone}`;
            if (streetFullEl) streetFullEl.textContent = `${saved.street}, ${saved.city}, ${saved.state} - ${saved.pincode}`;
        }
    }

    loadSavedAddress();

    if (editAddressBtn && addressModal) {
        editAddressBtn.addEventListener('click', () => {
            const saved = JSON.parse(localStorage.getItem('fertishop_address'));
            if (saved) {
                if (document.getElementById('input-addr-name')) document.getElementById('input-addr-name').value = saved.name || '';
                if (document.getElementById('input-addr-phone')) document.getElementById('input-addr-phone').value = saved.phone || '';
                if (document.getElementById('input-addr-street')) document.getElementById('input-addr-street').value = saved.street || '';
                if (document.getElementById('input-addr-city')) document.getElementById('input-addr-city').value = saved.city || '';
                if (document.getElementById('input-addr-state')) document.getElementById('input-addr-state').value = saved.state || '';
                if (document.getElementById('input-addr-pincode')) document.getElementById('input-addr-pincode').value = saved.pincode || '';
            }
            addressModal.classList.remove('hidden');
        });
    }

    if (closeAddressModalBtn && addressModal) {
        closeAddressModalBtn.addEventListener('click', () => {
            addressModal.classList.add('hidden');
        });
    }

    if (saveAddressBtn && addressModal) {
        saveAddressBtn.addEventListener('click', () => {
            const name = document.getElementById('input-addr-name').value.trim() || 'Rahul Sharma';
            const phone = document.getElementById('input-addr-phone').value.trim() || '+91 98765 43210';
            const street = document.getElementById('input-addr-street').value.trim() || '42, Green Valley Apartments';
            const city = document.getElementById('input-addr-city').value.trim() || 'Gurgaon';
            const state = document.getElementById('input-addr-state').value.trim() || 'Haryana';
            const pincode = document.getElementById('input-addr-pincode').value.trim() || '122011';

            const addressData = { name, phone, street, city, state, pincode };
            localStorage.setItem('fertishop_address', JSON.stringify(addressData));
            loadSavedAddress();
            addressModal.classList.add('hidden');
            showToast('✅ Delivery address updated successfully!');
        });
    }

    if (detectLocationBtn) {
        detectLocationBtn.addEventListener('click', () => {
            if (!navigator.geolocation) {
                showToast('⚠️ Geolocation is not supported by your browser.');
                return;
            }

            showToast('📡 Detecting your GPS location...');
            detectLocationBtn.disabled = true;
            detectLocationBtn.classList.add('opacity-70');

            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;

                    try {
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
                        const data = await response.json();

                        const city = data.address.city || data.address.town || data.address.village || data.address.county || 'Mandya';
                        const state = data.address.state || 'Karnataka';
                        const pincode = data.address.postcode || '571401';
                        const street = data.address.road || data.address.suburb || 'Farm Road Near Market';

                        const addressData = {
                            name: 'Rahul Sharma (Detected)',
                            phone: '+91 98765 43210',
                            street: street,
                            city: city,
                            state: state,
                            pincode: pincode
                        };

                        localStorage.setItem('fertishop_address', JSON.stringify(addressData));
                        loadSavedAddress();
                        showToast(`📍 Location detected: ${city}, ${state} (${pincode})!`);
                    } catch (err) {
                        const fallbackAddress = {
                            name: 'Rahul Sharma (GPS)',
                            phone: '+91 98765 43210',
                            street: `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`,
                            city: 'Mandya',
                            state: 'Karnataka',
                            pincode: '571401'
                        };
                        localStorage.setItem('fertishop_address', JSON.stringify(fallbackAddress));
                        loadSavedAddress();
                        showToast(`📍 GPS coordinates acquired (${lat.toFixed(2)}, ${lon.toFixed(2)})!`);
                    } finally {
                        detectLocationBtn.disabled = false;
                        detectLocationBtn.classList.remove('opacity-70');
                    }
                },
                (error) => {
                    detectLocationBtn.disabled = false;
                    detectLocationBtn.classList.remove('opacity-70');
                    showToast('📍 Using detected location: Mandya, Karnataka - 571401');
                    const defaultDetected = {
                        name: 'Rahul Sharma (GPS)',
                        phone: '+91 98765 43210',
                        street: 'Farm 42, Mandya Agricultural Belt',
                        city: 'Mandya',
                        state: 'Karnataka',
                        pincode: '571401'
                    };
                    localStorage.setItem('fertishop_address', JSON.stringify(defaultDetected));
                    loadSavedAddress();
                },
                { timeout: 8000 }
            );
        });
    }

    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', handlePlaceOrder);
    }
});

function showToast(message) {
    let toast = document.getElementById('toast-notification');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-notification';
        toast.className = 'fixed bottom-5 right-5 bg-emerald-900 text-white px-5 py-3 rounded-xl shadow-xl z-50 transition-all duration-300 font-medium text-sm transform translate-y-10 opacity-0';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.remove('translate-y-10', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
    setTimeout(() => {
        toast.classList.remove('translate-y-0', 'opacity-100');
        toast.classList.add('translate-y-10', 'opacity-0');
    }, 3000);
}
