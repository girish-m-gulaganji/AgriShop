// AgriSupply Wholesale & Bulk Purchase Calculator
document.addEventListener('DOMContentLoaded', () => {
    const productSelect = document.getElementById('wholesale-product');
    const qtyInput = document.getElementById('wholesale-qty');
    const unitPriceEl = document.getElementById('calc-unit-price');
    const discountTierEl = document.getElementById('calc-discount-tier');
    const discountAmountEl = document.getElementById('calc-discount-val');
    const gstAmountEl = document.getElementById('calc-gst-val');
    const grandTotalEl = document.getElementById('calc-grand-total');
    const orderForm = document.getElementById('wholesale-order-form');

    const wholesaleCatalog = [
        { id: 1, name: 'NPK 19-19-19 Soluble Fertilizer (5 kg)', basePrice: 650, minQty: 10 },
        { id: 2, name: 'Bio-Organic Compost (25 kg Bag)', basePrice: 1200, minQty: 10 },
        { id: 4, name: 'Granular Potash 0-0-50 (10 kg)', basePrice: 890, minQty: 10 },
        { id: 6, name: 'DAP Fertilizer 18-46-0 (50 kg Bag)', basePrice: 1650, minQty: 10 }
    ];

    function calculateWholesale() {
        const selectedId = parseInt(productSelect.value);
        const item = wholesaleCatalog.find(i => i.id === selectedId) || wholesaleCatalog[0];
        const qty = Math.max(10, parseInt(qtyInput.value) || 10);

        // Volume Discount Tiers:
        // 10 - 24 bags: 5% off
        // 25 - 49 bags: 10% off
        // 50+ bags: 15% off
        let discountPercent = 5;
        let tierLabel = 'Bronze Tier (5% Off)';

        if (qty >= 50) {
            discountPercent = 15;
            tierLabel = 'Gold Tier (15% Off)';
        } else if (qty >= 25) {
            discountPercent = 10;
            tierLabel = 'Silver Tier (10% Off)';
        }

        const rawSubtotal = item.basePrice * qty;
        const discountVal = (rawSubtotal * discountPercent) / 100;
        const discountedSubtotal = rawSubtotal - discountVal;
        const gst = discountedSubtotal * 0.05;
        const total = discountedSubtotal + gst;

        unitPriceEl.textContent = `₹${item.basePrice}.00`;
        discountTierEl.textContent = tierLabel;
        discountAmountEl.textContent = `- ₹${discountVal.toLocaleString('en-IN')}.00`;
        gstAmountEl.textContent = `+ ₹${gst.toLocaleString('en-IN')}.00`;
        grandTotalEl.textContent = `₹${total.toLocaleString('en-IN')}.00`;

        return { item, qty, total, discountPercent };
    }

    if (productSelect && qtyInput) {
        productSelect.addEventListener('change', calculateWholesale);
        qtyInput.addEventListener('input', calculateWholesale);
    }

    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const { item, qty, total } = calculateWholesale();
            const farmerName = document.getElementById('wholesale-name').value.trim();
            const farmerPhone = document.getElementById('wholesale-phone').value.trim();
            const farmLocation = document.getElementById('wholesale-location').value.trim();

            let cart = JSON.parse(localStorage.getItem('fertishop_cart')) || [];
            cart.push({
                id: item.id,
                name: `${item.name} [Wholesale Bulk x${qty}]`,
                price: total,
                quantity: 1,
                unit: `${qty} Bags Wholesale`,
                image: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80'
            });

            localStorage.setItem('fertishop_cart', JSON.stringify(cart));
            localStorage.setItem('fertishop_address', JSON.stringify({
                name: farmerName,
                phone: farmerPhone,
                street: farmLocation,
                city: 'Agricultural Hub',
                state: 'Karnataka',
                pincode: '570001'
            }));

            showToast(`🎉 Bulk Quote generated! Forwarding to Cart & Checkout...`);
            setTimeout(() => {
                window.location.href = 'cart.html';
            }, 800);
        });
    }

    calculateWholesale();
});

function showToast(message) {
    let toast = document.getElementById('toast-notification');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-notification';
        toast.className = 'fixed bottom-5 right-5 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl z-50 transition-all duration-300 font-bold text-sm transform translate-y-10 opacity-0 border border-slate-700';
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
