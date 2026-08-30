document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderid');
    const amount = urlParams.get('amount');

    if (orderId) {
        const orderIdEl = document.getElementById('display-order-id');
        if (orderIdEl) orderIdEl.innerText = `#${orderId}`;
    }
    if (amount) {
        const amountEl = document.getElementById('display-total');
        if (amountEl) amountEl.innerText = `₹${parseFloat(amount).toLocaleString('en-IN')}.00`;
    }
});

function toggleOrdersModal() {
    const modal = document.getElementById('orders-modal');
    if (modal) {
        modal.classList.toggle('translate-x-full');
        renderOrdersHistory();
    }
}

function renderOrdersHistory() {
    const container = document.getElementById('orders-list-container');
    if (!container) return;

    const orders = JSON.parse(localStorage.getItem('fertishop_orders')) || [];
    container.innerHTML = '';

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12 text-slate-400">
                <span class="material-symbols-outlined text-4xl mb-2">inbox</span>
                <p class="text-sm font-medium">No past orders found.</p>
            </div>`;
        return;
    }

    orders.forEach(order => {
        const itemsSummary = (order.items || []).map(i => `${i.quantity}x ${i.name}`).join(', ');

        const orderHtml = `
            <div class="p-4 bg-surface-container-low rounded-xl border border-outline-variant/30 space-y-2">
                <div class="flex justify-between items-center text-xs font-bold text-primary">
                    <span>#${order.orderId}</span>
                    <span class="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-semibold">${order.status || 'Processing'}</span>
                </div>
                <div class="text-xs text-on-surface-variant line-clamp-2 font-medium">
                    ${itemsSummary || 'Agricultural Fertilizers'}
                </div>
                <div class="flex justify-between items-center text-xs pt-2 border-t border-outline-variant/30 font-semibold text-slate-700">
                    <span>${order.date || 'Recent'} • ${order.method || 'Online'}</span>
                    <span class="text-emerald-800 font-bold text-sm">₹${Number(order.amount).toLocaleString('en-IN')}.00</span>
                </div>
            </div>`;
        container.insertAdjacentHTML('beforeend', orderHtml);
    });
}
