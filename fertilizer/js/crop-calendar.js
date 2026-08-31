// AgriSupply Crop Calendar & Fertilizer Timeline Controller
document.addEventListener('DOMContentLoaded', () => {
    const cropSelector = document.getElementById('calendar-crop-select');
    const timelineContainer = document.getElementById('calendar-timeline');
    const seasonTabs = document.querySelectorAll('.season-tab-btn');

    let currentSeason = 'ALL';

    const cropCalendars = {
        'rice': {
            name: 'Paddy / Rice (Oryza sativa)',
            duration: '120 - 145 Days',
            season: 'Kharif / Rabi',
            stages: [
                {
                    phase: 'Nursery & Pre-Transplanting',
                    timing: 'Days 1 - 25',
                    action: 'Basal Soil Conditioning & Seed Treatment',
                    recommendation: 'Incorporate Bio-Organic Compost (25 kg/acre) + DAP Fertilizer (25 kg) during final puddling.',
                    product: { id: 2, name: 'Bio-Organic Compost', price: 1200, unit: '25 kg' }
                },
                {
                    phase: 'Early Tillering Stage',
                    timing: 'Days 25 - 40',
                    action: 'Root Anchoring & Nitrogen Push',
                    recommendation: 'Apply Soluble NPK 19-19-19 (5 kg/acre) + Liquid Nitro Boost (1 L) for rapid canopy expansion.',
                    product: { id: 1, name: 'NPK 19-19-19', price: 650, unit: '5 kg' }
                },
                {
                    phase: 'Panicle Initiation & Flowering',
                    timing: 'Days 60 - 80',
                    action: 'Potash & Micronutrient Foliar',
                    recommendation: 'Spray Sulphate of Potash 0-0-50 (5 g/L) + Zinc-Boron mix to prevent spikelet sterility.',
                    product: { id: 4, name: 'Granular Potash', price: 890, unit: '10 kg' }
                },
                {
                    phase: 'Grain Filling & Maturity',
                    timing: 'Days 90 - 120',
                    action: 'Grain Weight & Pest Defense',
                    recommendation: 'Preventive spray of Neem Oil Bio-Insecticide against brown plant hoppers (BPH).',
                    product: { id: 3, name: 'Liquid Nitro Boost', price: 480, unit: '1 L' }
                }
            ]
        },
        'sugarcane': {
            name: 'Sugarcane (Saccharum officinarum)',
            duration: '10 - 12 Months',
            season: 'Perennial / Spring',
            stages: [
                {
                    phase: 'Planting & Germination',
                    timing: 'Month 1 - 2',
                    action: 'Sett Treatment & Basal Dressing',
                    recommendation: 'Apply 50 kg DAP + 50 kg MOP + 100 kg Organic Compost per acre in planting furrows.',
                    product: { id: 6, name: 'DAP Fertilizer', price: 1650, unit: '50 kg' }
                },
                {
                    phase: 'Formative & Tillering',
                    timing: 'Month 3 - 4',
                    action: 'Tillering Stimulation & Earthing Up',
                    recommendation: 'Top dress Urea + NPK 19-19-19. Apply Humic Acid soil conditioner to boost root volume.',
                    product: { id: 1, name: 'NPK 19-19-19', price: 650, unit: '5 kg' }
                },
                {
                    phase: 'Grand Growth Stage',
                    timing: 'Month 5 - 8',
                    action: 'Cane Elongation & Girth Expansion',
                    recommendation: 'Apply Sulphate of Potash (25 kg/acre) via fertigation every 20 days.',
                    product: { id: 4, name: 'Granular Potash', price: 890, unit: '10 kg' }
                },
                {
                    phase: 'Ripening & Sucrose Accumulation',
                    timing: 'Month 9 - 11',
                    action: 'Sugar Brix Maximization',
                    recommendation: 'Foliar spray Potassium Schoenite (0.5%) to enhance sugar recovery by 1.5 - 2%.',
                    product: { id: 4, name: 'Granular Potash', price: 890, unit: '10 kg' }
                }
            ]
        },
        'cotton': {
            name: 'Cotton (Gossypium)',
            duration: '150 - 180 Days',
            season: 'Kharif',
            stages: [
                {
                    phase: 'Basal Soil Dressing',
                    timing: 'Days 1 - 15',
                    action: 'Deep Soil Nutrition',
                    recommendation: 'Apply 50 kg NPK complex + 5 kg Zinc Sulphate per acre before dibbling.',
                    product: { id: 1, name: 'NPK 19-19-19', price: 650, unit: '5 kg' }
                },
                {
                    phase: 'Square Formation & Branching',
                    timing: 'Days 35 - 55',
                    action: 'Vegetative Balance & Square Retention',
                    recommendation: 'Spray Liquid Nitro Boost + Planofix to prevent square dropping.',
                    product: { id: 3, name: 'Liquid Nitro Boost', price: 480, unit: '1 L' }
                },
                {
                    phase: 'Peak Flowering & Boll Development',
                    timing: 'Days 70 - 100',
                    action: 'Boll Girth & Potassium Infusion',
                    recommendation: 'Foliar spray 13-0-45 (Potassium Nitrate) @ 10 g/L twice at 15 days interval.',
                    product: { id: 4, name: 'Granular Potash', price: 890, unit: '10 kg' }
                }
            ]
        },
        'tomato': {
            name: 'Tomato & Chilli Vegetables',
            duration: '90 - 120 Days',
            season: 'Year-Round / Kharif / Rabi',
            stages: [
                {
                    phase: 'Transplanting & Root Establishment',
                    timing: 'Days 1 - 20',
                    action: 'Root Stimulation & Compost Dressing',
                    recommendation: 'Drench 19-19-19 (3 g/L) + Humic Acid (2 ml/L) on 7th and 14th day after planting.',
                    product: { id: 1, name: 'NPK 19-19-19', price: 650, unit: '5 kg' }
                },
                {
                    phase: 'Vegetative Growth & Flowering',
                    timing: 'Days 25 - 45',
                    action: 'Canopy Density & Blossom Protection',
                    recommendation: 'Apply Micronutrient Boron + Calcium Nitrate to prevent blossom end rot.',
                    product: { id: 3, name: 'Liquid Nitro Boost', price: 480, unit: '1 L' }
                },
                {
                    phase: 'Fruiting & Multiple Pickings',
                    timing: 'Days 50 - 100',
                    action: 'Fruit Size, Gloss & Shelf Life',
                    recommendation: 'Drip application of 0-0-50 Potash (5 kg/acre/week) throughout harvest.',
                    product: { id: 4, name: 'Granular Potash', price: 890, unit: '10 kg' }
                }
            ]
        }
    };

    function renderTimeline(cropKey) {
        const data = cropCalendars[cropKey] || cropCalendars['rice'];
        if (!timelineContainer) return;
        timelineContainer.innerHTML = '';

        document.getElementById('crop-banner-name').textContent = data.name;
        document.getElementById('crop-banner-duration').textContent = data.duration;
        document.getElementById('crop-banner-season').textContent = data.season;

        data.stages.forEach((stage, idx) => {
            const stageCard = document.createElement('div');
            stageCard.className = 'relative pl-8 pb-8 border-l-2 border-emerald-300 last:border-l-0 last:pb-0';
            stageCard.innerHTML = `
                <div class="absolute -left-[17px] top-0 w-8 h-8 rounded-full bg-emerald-800 text-white font-extrabold text-xs flex items-center justify-center border-4 border-slate-50 shadow-xs">
                    ${idx + 1}
                </div>
                <div class="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 hover:border-emerald-400 transition-all space-y-3">
                    <div class="flex flex-col sm:flex-row justify-between sm:items-center gap-1">
                        <div>
                            <span class="text-[11px] font-extrabold bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-full uppercase tracking-wider">${stage.timing}</span>
                            <h4 class="text-base font-extrabold text-slate-900 mt-1">${stage.phase}</h4>
                        </div>
                        <span class="text-xs font-bold text-slate-500">${stage.action}</span>
                    </div>
                    <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">${stage.recommendation}</p>
                    
                    <div class="pt-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-t border-slate-100">
                        <div class="flex items-center gap-2">
                            <span class="material-symbols-outlined text-emerald-700 text-lg">science</span>
                            <span class="text-xs font-bold text-slate-900">${stage.product.name} (${stage.product.unit})</span>
                            <span class="text-xs font-black text-emerald-800">₹${stage.product.price}</span>
                        </div>
                        <button onclick="window.addCalendarItemToCart(${stage.product.id}, '${stage.product.name.replace(/'/g, "\\'")}', ${stage.product.price}, '${stage.product.unit}')" class="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer">
                            <span class="material-symbols-outlined text-sm">add_shopping_cart</span> Add Item
                        </button>
                    </div>
                </div>
            `;
            timelineContainer.appendChild(stageCard);
        });
    }

    if (cropSelector) {
        cropSelector.addEventListener('change', (e) => {
            renderTimeline(e.target.value);
        });
    }

    window.addCalendarItemToCart = function(id, name, price, unit) {
        let cart = JSON.parse(localStorage.getItem('fertishop_cart')) || [];
        const existing = cart.find(i => i.id === id || i.name === name);
        if (existing) {
            existing.quantity = (existing.quantity || 1) + 1;
        } else {
            cart.push({ id, name, price: Number(price), unit, quantity: 1, image: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80' });
        }
        localStorage.setItem('fertishop_cart', JSON.stringify(cart));
        showToast(`✅ Added ${name} to your cart!`);
    };

    renderTimeline('rice');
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
