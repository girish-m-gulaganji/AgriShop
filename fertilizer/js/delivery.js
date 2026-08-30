// AgriSupply Delivery Agent Fleet Controller
document.addEventListener('DOMContentLoaded', () => {
    const agentId = 3; // Default delivery agent ID (Vikram Singh)
    const deliveriesContainer = document.getElementById('deliveries-container');
    const activeCountEl = document.getElementById('stat-active-count');
    const completedCountEl = document.getElementById('stat-completed-count');
    const filterTabs = document.querySelectorAll('.delivery-filter-btn');
    const searchInput = document.getElementById('delivery-search');

    let allDeliveries = [];
    let currentFilter = 'ALL';

    const defaultMockDeliveries = [
        {
            id: 1,
            orderNumber: 'AGRI-20260820-4264',
            farmerName: 'Suresh Patel',
            farmerPhone: '+91 98765 43210',
            destination: 'Farm 101, Green Highway, Hassan, Karnataka - 573201',
            items: 'Neem Oil Bio-Insecticide (4 Bottles), NPK 19-19-19 (2 Bags)',
            totalAmount: 1400.00,
            paymentMethod: 'COD',
            status: 'OUT_FOR_DELIVERY',
            podOtp: '9821',
            notes: 'Leave near primary pump house if farmer is in field'
        },
        {
            id: 2,
            orderNumber: 'AGRI-20260822-8190',
            farmerName: 'Ramesh Gowda',
            farmerPhone: '+91 94481 22334',
            destination: 'Plot 4, Mandya Sugarcane Belt, Mandya, Karnataka - 571401',
            items: 'Organic Compost (5 Bags), Liquid Nitro Boost (3 L)',
            totalAmount: 7440.00,
            paymentMethod: 'PAID (ONLINE)',
            status: 'IN_TRANSIT',
            podOtp: '4512',
            notes: 'Call 15 mins before arrival'
        },
        {
            id: 3,
            orderNumber: 'AGRI-20260818-1102',
            farmerName: 'Basavaraj Patil',
            farmerPhone: '+91 97410 99887',
            destination: 'Krishi Kendra Cross, Davanagere, Karnataka - 577002',
            items: 'Calcium Nitrate + Boron (2 Bags)',
            totalAmount: 1900.00,
            paymentMethod: 'PAID (ONLINE)',
            status: 'DELIVERED',
            podOtp: '7734',
            notes: 'Delivered directly to farmer'
        }
    ];

    function getLocalDeliveries() {
        const raw = localStorage.getItem('fertishop_deliveries');
        if (raw) {
            try {
                return JSON.parse(raw);
            } catch (e) {
                console.warn('Could not parse local deliveries, using default mock');
            }
        }
        
        // Sync any placed orders from user cart/history into deliveries
        const storedOrders = JSON.parse(localStorage.getItem('fertishop_orders')) || [];
        const synced = [...defaultMockDeliveries];
        
        storedOrders.forEach((order, idx) => {
            const exists = synced.some(d => d.orderNumber === order.orderId);
            if (!exists) {
                const total = Number(order.amount) || 500;
                const itemsSummary = order.items && order.items.length 
                    ? order.items.map(i => `${i.name} (${i.quantity || 1})`).join(', ')
                    : 'Agricultural Supplies';
                
                const addressObj = JSON.parse(localStorage.getItem('fertishop_address')) || {
                    name: 'Farmer Customer',
                    phone: '+91 98765 43210',
                    street: 'Mandya Agricultural Belt',
                    city: 'Mandya',
                    state: 'Karnataka',
                    pincode: '571401'
                };

                synced.unshift({
                    id: 100 + idx,
                    orderNumber: order.orderId,
                    farmerName: addressObj.name || 'Farmer Customer',
                    farmerPhone: addressObj.phone || '+91 98765 43210',
                    destination: `${addressObj.street}, ${addressObj.city}, ${addressObj.state} - ${addressObj.pincode}`,
                    items: itemsSummary,
                    totalAmount: total,
                    paymentMethod: order.method && order.method.includes('CASH') ? 'COD' : 'PAID (ONLINE)',
                    status: 'OUT_FOR_DELIVERY',
                    podOtp: String(Math.floor(1000 + Math.random() * 9000)),
                    notes: 'Handle agricultural materials with care'
                });
            }
        });

        localStorage.setItem('fertishop_deliveries', JSON.stringify(synced));
        return synced;
    }

    function saveLocalDeliveries(list) {
        localStorage.setItem('fertishop_deliveries', JSON.stringify(list));
    }

    async function loadDeliveries() {
        try {
            const res = await fetch(`/api/deliveries/agent/${agentId}`);
            if (res.ok) {
                const data = await res.json();
                if (data.success && data.data && data.data.content) {
                    allDeliveries = data.data.content.map(d => ({
                        id: d.id,
                        orderNumber: d.order ? d.order.orderNumber : `AGRI-${d.id}`,
                        farmerName: d.order && d.order.shippingAddress ? d.order.shippingAddress.fullName : 'Registered Farmer',
                        farmerPhone: d.order && d.order.shippingAddress ? d.order.shippingAddress.phone : '+91 98765 43210',
                        destination: d.order && d.order.shippingAddress 
                            ? `${d.order.shippingAddress.streetAddress}, ${d.order.shippingAddress.city}, ${d.order.shippingAddress.state} - ${d.order.shippingAddress.pinCode}`
                            : 'Mandya Agricultural Belt, Karnataka',
                        items: d.order && d.order.orderItems 
                            ? d.order.orderItems.map(i => `${i.productName} (x${i.quantity})`).join(', ')
                            : 'Agricultural Products',
                        totalAmount: d.order ? Number(d.order.totalAmount) : 1000,
                        paymentMethod: d.order && d.order.paymentMethod === 'COD' ? 'COD' : 'PAID (ONLINE)',
                        status: d.status || 'OUT_FOR_DELIVERY',
                        podOtp: d.proofOfDelivery || '1234',
                        notes: d.deliveryNotes || ''
                    }));
                }
            } else {
                allDeliveries = getLocalDeliveries();
            }
        } catch (err) {
            console.log('Using local deliveries store:', err.message);
            allDeliveries = getLocalDeliveries();
        }
        renderDeliveries();
    }

    function renderDeliveries() {
        if (!deliveriesContainer) return;
        deliveriesContainer.innerHTML = '';

        const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

        const filtered = allDeliveries.filter(d => {
            const matchesFilter = currentFilter === 'ALL' || d.status === currentFilter;
            const matchesSearch = !query || 
                d.orderNumber.toLowerCase().includes(query) || 
                d.farmerName.toLowerCase().includes(query) ||
                d.destination.toLowerCase().includes(query);
            return matchesFilter && matchesSearch;
        });

        // Update stats
        const activeCount = allDeliveries.filter(d => d.status !== 'DELIVERED' && d.status !== 'CANCELLED').length;
        const completedCount = allDeliveries.filter(d => d.status === 'DELIVERED').length;
        if (activeCountEl) activeCountEl.textContent = `${activeCount} Pending`;
        if (completedCountEl) completedCountEl.textContent = `${completedCount} Delivered`;

        if (filtered.length === 0) {
            deliveriesContainer.innerHTML = `
                <div class="text-center py-12 bg-slate-50 rounded-2xl border border-slate-200">
                    <span class="material-symbols-outlined text-4xl text-slate-400 mb-2">inbox</span>
                    <p class="text-sm font-bold text-slate-700">No shipments found in this category.</p>
                    <p class="text-xs text-slate-500 mt-1">Check other filter tabs or search query.</p>
                </div>
            `;
            return;
        }

        filtered.forEach(d => {
            let statusBadge = '';
            let actionButtons = '';

            if (d.status === 'DELIVERED') {
                statusBadge = `<span class="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1"><span class="material-symbols-outlined text-sm">check_circle</span> DELIVERED</span>`;
                actionButtons = `<span class="text-xs font-bold text-emerald-700 flex items-center gap-1"><span class="material-symbols-outlined text-base">verified</span> Proof of Delivery Verified</span>`;
            } else if (d.status === 'OUT_FOR_DELIVERY') {
                statusBadge = `<span class="bg-amber-100 text-amber-900 text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1"><span class="material-symbols-outlined text-sm animate-pulse">local_shipping</span> OUT FOR DELIVERY</span>`;
                actionButtons = `
                    <button onclick="window.openDeliveryModal(${d.id})" class="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer">
                        <span class="material-symbols-outlined text-sm">key</span> Verify POD OTP & Complete
                    </button>
                `;
            } else {
                statusBadge = `<span class="bg-blue-100 text-blue-900 text-xs font-extrabold px-3 py-1 rounded-full flex items-center gap-1"><span class="material-symbols-outlined text-sm">route</span> IN TRANSIT</span>`;
                actionButtons = `
                    <button onclick="window.updateStatus(${d.id}, 'OUT_FOR_DELIVERY')" class="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer">
                        <span class="material-symbols-outlined text-sm">local_shipping</span> Mark Out for Delivery
                    </button>
                `;
            }

            const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.destination)}`;

            const card = document.createElement('div');
            card.className = 'border border-slate-200 rounded-2xl p-5 bg-white shadow-xs space-y-4 hover:border-slate-300 transition-colors';
            card.innerHTML = `
                <div class="flex flex-col sm:flex-row justify-between sm:items-start gap-2">
                    <div>
                        <div class="flex items-center gap-2">
                            <span class="text-xs bg-slate-100 text-slate-800 font-extrabold px-2.5 py-0.5 rounded-md uppercase tracking-wider">${d.orderNumber}</span>
                            <span class="text-xs font-bold ${d.paymentMethod === 'COD' ? 'text-amber-700 bg-amber-50 border border-amber-200' : 'text-emerald-700 bg-emerald-50 border border-emerald-200'} px-2 py-0.5 rounded-md">${d.paymentMethod}</span>
                        </div>
                        <h3 class="font-extrabold text-base text-slate-900 mt-2 flex items-center gap-1.5">
                            <span class="material-symbols-outlined text-slate-500 text-lg">person</span>
                            Farmer: ${d.farmerName}
                        </h3>
                        <p class="text-xs text-slate-600 mt-1 flex items-center gap-1">
                            <span class="material-symbols-outlined text-slate-400 text-sm">location_on</span>
                            ${d.destination}
                        </p>
                        <p class="text-xs text-slate-600 mt-0.5 flex items-center gap-1">
                            <span class="material-symbols-outlined text-slate-400 text-sm">call</span>
                            <a href="tel:${d.farmerPhone}" class="text-blue-700 font-semibold hover:underline">${d.farmerPhone}</a>
                        </p>
                    </div>
                    <div>
                        ${statusBadge}
                    </div>
                </div>

                <div class="text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                        <p class="font-medium"><strong>Items:</strong> ${d.items}</p>
                        <p class="font-medium mt-1"><strong>Notes:</strong> ${d.notes || 'Handle with standard precautions.'}</p>
                    </div>
                    <div class="sm:text-right flex flex-col justify-between">
                        <div>
                            <span class="text-slate-500 text-[11px] uppercase tracking-wider font-bold">Total Amount</span>
                            <p class="text-base font-black text-slate-900">₹${Number(d.totalAmount).toLocaleString('en-IN')}.00</p>
                        </div>
                        ${d.status !== 'DELIVERED' ? `<p class="text-[11px] text-amber-700 font-bold mt-1">Expected POD OTP: <code class="bg-amber-100 px-1 py-0.5 rounded text-amber-900">${d.podOtp}</code></p>` : ''}
                    </div>
                </div>

                <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <a href="${mapUrl}" target="_blank" rel="noopener noreferrer" class="text-xs text-slate-600 hover:text-blue-700 font-bold flex items-center gap-1 py-1">
                        <span class="material-symbols-outlined text-base text-blue-600">navigation</span> Open GPS Route
                    </a>
                    <div class="flex items-center gap-2">
                        ${actionButtons}
                    </div>
                </div>
            `;
            deliveriesContainer.appendChild(card);
        });
    }

    // Filter Buttons
    filterTabs.forEach(btn => {
        btn.addEventListener('click', () => {
            filterTabs.forEach(b => {
                b.classList.remove('bg-slate-900', 'text-white');
                b.classList.add('bg-white', 'text-slate-700');
            });
            btn.classList.add('bg-slate-900', 'text-white');
            btn.classList.remove('bg-white', 'text-slate-700');
            currentFilter = btn.getAttribute('data-status');
            renderDeliveries();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', renderDeliveries);
    }

    // Modal & Action handlers on window
    window.openDeliveryModal = function(id) {
        const item = allDeliveries.find(d => d.id === id);
        if (!item) return;
        document.getElementById('modal-assignment-id').value = id;
        document.getElementById('modal-order-number').textContent = item.orderNumber;
        document.getElementById('modal-farmer-name').textContent = item.farmerName;
        document.getElementById('modal-cod-amount').textContent = `₹${Number(item.totalAmount).toLocaleString('en-IN')}.00`;
        document.getElementById('modal-otp-input').value = '';
        document.getElementById('pod-modal').classList.remove('hidden');
        document.getElementById('pod-modal').classList.add('flex');
    };

    window.closeDeliveryModal = function() {
        const modal = document.getElementById('pod-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    };

    window.confirmPOD = async function(event) {
        event.preventDefault();
        const id = parseInt(document.getElementById('modal-assignment-id').value);
        const enteredOtp = document.getElementById('modal-otp-input').value.trim();
        const item = allDeliveries.find(d => d.id === id);

        if (!item) return;

        if (enteredOtp !== item.podOtp) {
            showToast('❌ Invalid OTP! Please ask the farmer for the correct 4-digit code.');
            return;
        }

        // Try API PATCH
        try {
            await fetch(`/api/deliveries/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'DELIVERED',
                    proofOfDeliveryOtp: enteredOtp,
                    notes: 'Delivered successfully and OTP verified'
                })
            });
        } catch (e) {
            console.log('Local update only');
        }

        item.status = 'DELIVERED';
        saveLocalDeliveries(allDeliveries);
        renderDeliveries();
        window.closeDeliveryModal();
        showToast(`✅ Shipment ${item.orderNumber} successfully marked as DELIVERED!`);
    };

    window.updateStatus = async function(id, newStatus) {
        const item = allDeliveries.find(d => d.id === id);
        if (!item) return;

        try {
            await fetch(`/api/deliveries/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
        } catch (e) {
            console.log('Local update only');
        }

        item.status = newStatus;
        saveLocalDeliveries(allDeliveries);
        renderDeliveries();
        showToast(`🚚 Shipment ${item.orderNumber} status updated to ${newStatus}!`);
    };

    loadDeliveries();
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
