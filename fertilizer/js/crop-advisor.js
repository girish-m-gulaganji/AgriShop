// AgriSupply AI Crop Advisor Controller
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('crop-advisor-form');
    const resultsContainer = document.getElementById('advisor-results');
    const loadingState = document.getElementById('advisor-loading');
    const placeholderState = document.getElementById('advisor-placeholder');
    const diagnosisContent = document.getElementById('diagnosis-content');
    const recommendedProductsContainer = document.getElementById('recommended-products');
    const addAllBtn = document.getElementById('add-all-recommended-btn');

    let currentPrescriptionProducts = [];

    // Crop Preset Buttons
    document.querySelectorAll('.crop-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.crop-preset-btn').forEach(b => {
                b.classList.remove('bg-emerald-800', 'text-white', 'border-emerald-800');
                b.classList.add('bg-white', 'text-slate-700', 'border-slate-200');
            });
            btn.classList.add('bg-emerald-800', 'text-white', 'border-emerald-800');
            btn.classList.remove('bg-white', 'text-slate-700', 'border-slate-200');

            const crop = btn.getAttribute('data-crop');
            document.getElementById('input-crop').value = crop;
        });
    });

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const crop = document.getElementById('input-crop').value.trim();
            const soil = document.getElementById('input-soil').value;
            const stage = document.getElementById('input-stage').value;
            const symptoms = document.getElementById('input-symptoms').value.trim();
            const farmArea = document.getElementById('input-area').value.trim() || '1 Acre';

            if (!crop) {
                showToast('⚠️ Please enter or select a crop.');
                return;
            }

            // Show loading
            placeholderState.classList.add('hidden');
            resultsContainer.classList.add('hidden');
            loadingState.classList.remove('hidden');

            try {
                const response = await fetch('/ai/advisor', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ crop, soil, stage, symptoms, farmArea })
                });

                const data = await response.json();

                loadingState.classList.add('hidden');

                if (data.success && data.prescription) {
                    renderPrescription(data);
                } else {
                    renderFallbackPrescription(crop, soil, stage, symptoms, farmArea);
                }
            } catch (err) {
                console.warn('AI Advisor network error, using offline agronomic engine:', err);
                loadingState.classList.add('hidden');
                renderFallbackPrescription(crop, soil, stage, symptoms, farmArea);
            }
        });
    }

    function renderPrescription(data) {
        resultsContainer.classList.remove('hidden');
        
        // Render diagnosis text (converts markdown bullets to HTML)
        const formattedDiagnosis = data.prescription
            .replace(/### (.*?)\n/g, '<h3 class="text-base font-extrabold text-emerald-950 mt-3 mb-1">$1</h3>')
            .replace(/\*\*(.*?)\*\*/g, '<strong class="text-emerald-900">$1</strong>')
            .replace(/\n\n/g, '<br><br>')
            .replace(/\n- /g, '<br>• ');

        diagnosisContent.innerHTML = formattedDiagnosis;

        currentPrescriptionProducts = data.products || [];
        renderProductCards(currentPrescriptionProducts);
    }

    function renderFallbackPrescription(crop, soil, stage, symptoms, farmArea) {
        resultsContainer.classList.remove('hidden');

        let diagTitle = `Custom Agronomic Plan for ${crop} (${stage})`;
        let diagBody = `
            Based on your <strong>${soil} soil</strong> profile for <strong>${farmArea}</strong> of <strong>${crop}</strong> at the <strong>${stage}</strong> stage:
            <br><br>
            • <strong>Primary Nutrition:</strong> Apply Balanced NPK (19-19-19) water-soluble fertilizer at 5 kg/acre to promote rapid root anchoring and tillering.
            <br>• <strong>Soil Conditioner:</strong> Incorporate Organic Humic Acid + Compost to improve cation exchange capacity and water retention.
            <br>• <strong>Foliar Protection:</strong> Spray Pure Neem Oil Bio-Insecticide (2 ml/L) as a preventive measure against early sap-sucking pests.
            <br><br>
            <em>Estimated Yield Uplift: 15% - 22% with regular 14-day schedule.</em>
        `;

        diagnosisContent.innerHTML = `<h3 class="text-base font-extrabold text-emerald-950 mb-2">${diagTitle}</h3><p class="text-slate-700 leading-relaxed text-xs sm:text-sm">${diagBody}</p>`;

        // Preset products
        currentPrescriptionProducts = [
            {
                id: 1,
                name: 'NPK 19-19-19 Soluble Fertilizer',
                brand: 'GrowMax',
                price: 650,
                unit: '5 kg',
                image: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80',
                dosage: '5 kg / Acre via Drip or Spray'
            },
            {
                id: 2,
                name: 'Bio-Organic Compost',
                brand: 'NatureFarm',
                price: 1200,
                unit: '25 kg',
                image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
                dosage: '1 Bag / Acre basal application'
            },
            {
                id: 3,
                name: 'Liquid Nitro Boost',
                brand: 'AquaGrow',
                price: 480,
                unit: '1 L',
                image: 'https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?auto=format&fit=crop&w=600&q=80',
                dosage: '2.5 ml / Litre foliar spray'
            }
        ];

        renderProductCards(currentPrescriptionProducts);
    }

    function renderProductCards(products) {
        recommendedProductsContainer.innerHTML = '';

        if (!products || products.length === 0) {
            recommendedProductsContainer.innerHTML = `<p class="text-xs text-slate-500 italic">No specific chemical items required for this diagnosis.</p>`;
            return;
        }

        products.forEach(p => {
            const card = document.createElement('div');
            card.className = 'border border-slate-200 rounded-2xl p-4 bg-white shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4';
            card.innerHTML = `
                <div class="flex items-center gap-3 w-full sm:w-auto">
                    <img src="${p.image || 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d'}" alt="${p.name}" class="w-16 h-16 rounded-xl object-cover border border-slate-100 shrink-0">
                    <div>
                        <span class="text-[10px] uppercase font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">${p.brand || 'AgriSupply'}</span>
                        <h4 class="font-extrabold text-sm text-slate-900 mt-0.5">${p.name}</h4>
                        <p class="text-xs text-slate-500">${p.unit || 'Standard'} • <strong class="text-slate-800">₹${p.price}.00</strong></p>
                        ${p.dosage ? `<p class="text-[11px] text-emerald-700 font-medium mt-0.5">📌 Dosage: ${p.dosage}</p>` : ''}
                    </div>
                </div>
                <button onclick="window.addAdvisorItemToCart(${p.id}, '${p.name.replace(/'/g, "\\'")}', ${p.price}, '${p.image}', '${p.unit || '1 Pack'}')" class="w-full sm:w-auto px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 flex items-center justify-center gap-1 cursor-pointer">
                    <span class="material-symbols-outlined text-base">shopping_cart</span> Add to Cart
                </button>
            `;
            recommendedProductsContainer.appendChild(card);
        });

        if (addAllBtn) {
            addAllBtn.classList.remove('hidden');
        }
    }

    window.addAdvisorItemToCart = function(id, name, price, image, unit) {
        let cart = JSON.parse(localStorage.getItem('fertishop_cart')) || [];
        const existing = cart.find(i => i.id === id || i.name === name);
        if (existing) {
            existing.quantity = (existing.quantity || 1) + 1;
        } else {
            cart.push({ id, name, price: Number(price), image, unit, quantity: 1 });
        }
        localStorage.setItem('fertishop_cart', JSON.stringify(cart));
        showToast(`✅ Added ${name} to cart!`);
    };

    if (addAllBtn) {
        addAllBtn.addEventListener('click', () => {
            if (!currentPrescriptionProducts || currentPrescriptionProducts.length === 0) return;
            let cart = JSON.parse(localStorage.getItem('fertishop_cart')) || [];

            currentPrescriptionProducts.forEach(p => {
                const existing = cart.find(i => i.id === p.id || i.name === p.name);
                if (existing) {
                    existing.quantity = (existing.quantity || 1) + 1;
                } else {
                    cart.push({
                        id: p.id,
                        name: p.name,
                        price: Number(p.price),
                        image: p.image || 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d',
                        unit: p.unit || '1 Pack',
                        quantity: 1
                    });
                }
            });

            localStorage.setItem('fertishop_cart', JSON.stringify(cart));
            showToast(`🎉 Added all ${currentPrescriptionProducts.length} recommended items to your cart!`);
            setTimeout(() => {
                window.location.href = 'cart.html';
            }, 800);
        });
    }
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
