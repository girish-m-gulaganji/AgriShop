// ==========================================
// FERTIBOT - AGRONOMIC EXPERT DECISION & CROP ADVISORY ENGINE
// ==========================================

const expertDecisionRules = [
    {
        tags: ['yellow', 'yellowing', 'pale', 'chlorosis', 'nitrogen', 'leaf'],
        disease: "Nitrogen Deficiency (Vegetative Stage)",
        prescription: "🔬 **Agronomic Diagnosis**: Yellowing from lower leaves upwards indicates **Nitrogen Chlorosis**.\n🌾 **Recommended Action**: Apply **Liquid Nitro Boost** or **NPK 19-19-19** at **5 kg / Acre** via drip or foliar spray (2.5 g/L). Greening will occur within 4-5 days.",
        productId: 3,
        productName: "Liquid Nitro Boost (1 L)",
        productPrice: 480,
        productImg: "https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?auto=format&fit=crop&w=600&q=80"
    },
    {
        tags: ['pest', 'insects', 'bugs', 'aphids', 'mites', 'thrips', 'caterpillar', 'worm', 'neem'],
        disease: "Insect & Mite Pest Infestation",
        prescription: "🔬 **Agronomic Diagnosis**: Sap-sucking insects or leaf-chewing caterpillars detected.\n🌾 **Recommended Action**: Spray **Pure Neem Oil Bio-Insecticide** at **2 ml / Litre of water** during early morning or evening. Repeat spray after 7 days.",
        productId: 5,
        productName: "Neem Oil Bio-Insecticide (500 ml)",
        productPrice: 350,
        productImg: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80"
    },
    {
        tags: ['blast', 'blight', 'fungus', 'spots', 'mildew', 'rust'],
        disease: "Fungal Blast / Leaf Blight / Downy Mildew",
        prescription: "🔬 **Agronomic Diagnosis**: Brown lesions or powdery fungal spots on leaves.\n🌾 **Recommended Action**: Spray **Bio-Mildew Shield Fungicide** at **2.5 g / Litre of water** to stop spore multiplication immediately.",
        productId: 8,
        productName: "Bio-Mildew Shield Fungicide",
        productPrice: 550,
        productImg: "https://images.unsplash.com/photo-1592417817098-8f3d6ef23a81?auto=format&fit=crop&w=600&q=80"
    },
    {
        tags: ['sugarcane', 'cane', 'brix', 'juice', 'weight'],
        disease: "Sugarcane Cane Elongation & Sugar Brix Maximization",
        prescription: "🔬 **Agronomic Diagnosis**: Sugarcane requires high Potassium for sucrose conversion.\n🌾 **Recommended Action**: Apply **Sulphate of Potash 0-0-50** at **25 kg / Acre** during 90-120 days of crop cycle to boost cane girth and sugar content by 15-20%.",
        productId: 4,
        productName: "Sulphate of Potash 0-0-50 (25 kg)",
        productPrice: 890,
        productImg: "https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80"
    },
    {
        tags: ['cotton', 'boll', 'shedding', 'square', 'zinc', 'boron'],
        disease: "Cotton Square Drop & Micronutrient Deficiency",
        prescription: "🔬 **Agronomic Diagnosis**: Cotton flower/boll drop is triggered by Zinc & Boron deficiency.\n🌾 **Recommended Action**: Foliar spray **Micronutrient Zinc & Boron Mix** at **1.5 g / Litre** at 45 and 75 days after sowing to retain maximum bolls.",
        productId: 6,
        productName: "Micronutrient Zinc & Boron Mix",
        productPrice: 420,
        productImg: "https://images.unsplash.com/photo-1592417817098-8f3d6ef23a81?auto=format&fit=crop&w=600&q=80"
    },
    {
        tags: ['tomato', 'chilli', 'rot', 'cracking', 'blossom', 'calcium'],
        disease: "Blossom End Rot & Fruit Cracking (Calcium Deficiency)",
        prescription: "🔬 **Agronomic Diagnosis**: Black blossom end rot in Tomatoes and Fruit Cracking in Chillies.\n🌾 **Recommended Action**: Foliar spray **Water Soluble Calcium Nitrate** at **5 g / Litre of water** weekly during fruit set.",
        productId: 7,
        productName: "Water Soluble Calcium Nitrate",
        productPrice: 520,
        productImg: "https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80"
    },
    {
        tags: ['paddy', 'rice', 'tiller', 'grain', 'dap', 'npk'],
        disease: "Paddy Tillering & Heavy Grain Filling Stage",
        prescription: "🔬 **Agronomic Diagnosis**: Paddy requires balanced NPK during panicle initiation.\n🌾 **Recommended Action**: Apply **Soluble NPK 19-19-19** at **5 kg / Acre** with 100 kg Organic Compost to ensure 40+ tillers per hill.",
        productId: 1,
        productName: "Soluble NPK 19-19-19 (5 kg)",
        productPrice: 650,
        productImg: "https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=600&q=80"
    },
    {
        tags: ['compost', 'organic', 'soil', 'vermicompost', 'humus'],
        disease: "Low Soil Organic Carbon & Microbial Depletion",
        prescription: "🔬 **Agronomic Diagnosis**: Low organic carbon reduces fertilizer absorption.\n🌾 **Recommended Action**: Apply **Organic Bio-Compost** at **100-200 kg / Acre** before sowing to increase moisture retention by 35%.",
        productId: 2,
        productName: "Organic Bio-Compost (25 kg)",
        productPrice: 1200,
        productImg: "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80"
    }
];

function initFertiBot() {
    if (document.getElementById('fertibot-container')) return;

    const widgetHtml = `
        <div id="fertibot-container" class="fixed bottom-5 left-5 z-50">
            <!-- Chat Toggle Button -->
            <button id="fertibot-toggle" onclick="toggleFertiBotChat()" class="bg-emerald-800 text-white p-3.5 rounded-full shadow-2xl hover:bg-emerald-900 transition-all flex items-center gap-2 font-bold text-sm cursor-pointer group border-2 border-emerald-400">
                <span class="material-symbols-outlined text-[24px] group-hover:rotate-12 transition-transform">smart_toy</span>
                <span class="hidden sm:inline" data-i18n="Ask FertiBot Advisor">Ask FertiBot Advisor</span>
            </button>

            <!-- Chat Window Modal -->
            <div id="fertibot-window" class="hidden absolute bottom-16 left-0 w-80 sm:w-96 bg-surface-container-lowest rounded-2xl shadow-2xl border border-outline-variant/40 overflow-hidden flex flex-col h-[540px]">
                <div class="bg-emerald-900 text-white p-4 flex justify-between items-center">
                    <div class="flex items-center gap-2">
                        <div class="w-8 h-8 rounded-full bg-emerald-700 flex items-center justify-center font-bold">
                            <span class="material-symbols-outlined text-sm">smart_toy</span>
                        </div>
                        <div>
                            <h4 class="font-bold text-sm">FertiBot Expert Agronomist</h4>
                            <span class="text-[10px] text-emerald-200 block">AI Agronomic Decision Engine • Live</span>
                        </div>
                    </div>
                    <button onclick="toggleFertiBotChat()" class="text-white hover:bg-emerald-800 p-1 rounded-full cursor-pointer">
                        <span class="material-symbols-outlined text-sm">close</span>
                    </button>
                </div>

                <!-- Guided Expert Decision Prescriber -->
                <div class="bg-emerald-950 p-2.5 border-b border-emerald-800 space-y-1.5 text-xs">
                    <div class="flex items-center justify-between">
                        <span class="text-emerald-300 font-bold text-[11px]">🎯 Exact Crop Decision Prescriber:</span>
                    </div>
                    <div class="grid grid-cols-2 gap-1.5">
                        <select id="expert-crop-select" onchange="runExpertDecision()" class="bg-emerald-900 text-white font-bold text-[11px] rounded px-2 py-1 border border-emerald-700 focus:outline-none">
                            <option value="">1. Select Crop...</option>
                            <option value="paddy">Paddy / Rice</option>
                            <option value="sugarcane">Sugarcane</option>
                            <option value="cotton">Cotton</option>
                            <option value="tomato">Tomato / Chilli</option>
                        </select>
                        <select id="expert-symptom-select" onchange="runExpertDecision()" class="bg-emerald-900 text-white font-bold text-[11px] rounded px-2 py-1 border border-emerald-700 focus:outline-none">
                            <option value="">2. Select Symptom...</option>
                            <option value="yellow">Yellow Leaves</option>
                            <option value="pest">Insect Pest Attack</option>
                            <option value="blast">Fungal Spot / Blast</option>
                            <option value="rot">Fruit Rot / Drop</option>
                        </select>
                    </div>
                </div>

                <!-- Messages Container -->
                <div id="fertibot-messages" class="flex-grow p-4 overflow-y-auto space-y-3 text-xs bg-slate-50">
                    <div class="bg-emerald-100 text-emerald-950 p-3 rounded-2xl rounded-tl-none max-w-[90%] font-medium leading-relaxed">
                        👋 Namaste Farmer! I am **FertiBot AI Agronomist**. Select your **Crop & Symptom** above, or type your crop issue below to receive an exact agronomic prescription & dosage calculation!
                    </div>
                </div>

                <!-- Quick Action Chips -->
                <div class="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto text-[11px] whitespace-nowrap custom-scrollbar">
                    <button onclick="sendQuickPrompt('Yellow leaves on paddy crop?')" class="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200 hover:bg-emerald-100 cursor-pointer">Paddy Yellowing?</button>
                    <button onclick="sendQuickPrompt('Sugarcane brix booster?')" class="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200 hover:bg-emerald-100 cursor-pointer">Sugarcane Brix?</button>
                    <button onclick="sendQuickPrompt('Cotton boll drop remedy?')" class="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200 hover:bg-emerald-100 cursor-pointer">Cotton Boll Drop?</button>
                </div>

                <!-- Input Area -->
                <div class="p-3 bg-white border-t border-slate-200 flex gap-2">
                    <input id="fertibot-input" type="text" placeholder="Describe crop disease or symptom..." class="flex-grow bg-slate-100 text-xs px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-700" onkeypress="if(event.key==='Enter') sendFertiBotMessage()"/>
                    <button onclick="sendFertiBotMessage()" class="bg-emerald-800 text-white p-2 rounded-xl hover:bg-emerald-900 cursor-pointer">
                        <span class="material-symbols-outlined text-sm">send</span>
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', widgetHtml);
}

function toggleFertiBotChat() {
    const win = document.getElementById('fertibot-window');
    if (win) win.classList.toggle('hidden');
}

function sendQuickPrompt(promptText) {
    const input = document.getElementById('fertibot-input');
    if (input) {
        input.value = promptText;
        sendFertiBotMessage();
    }
}

function runExpertDecision() {
    const cropSelect = document.getElementById('expert-crop-select');
    const symptomSelect = document.getElementById('expert-symptom-select');

    if (!cropSelect || !symptomSelect) return;
    const crop = cropSelect.value;
    const symptom = symptomSelect.value;

    if (crop || symptom) {
        const queryText = `${crop} ${symptom}`.trim();
        sendQuickPrompt(`Agronomic decision for ${queryText}`);
    }
}

function sendFertiBotMessage() {
    const input = document.getElementById('fertibot-input');
    const messagesContainer = document.getElementById('fertibot-messages');
    if (!input || !messagesContainer) return;

    const query = input.value.trim();
    if (!query) return;

    const userMsgHtml = `
        <div class="flex justify-end">
            <div class="bg-emerald-800 text-white p-3 rounded-2xl rounded-tr-none max-w-[85%] font-medium">
                ${escapeHtml(query)}
            </div>
        </div>
    messagesContainer.insertAdjacentHTML('beforeend', userMsgHtml);
    input.value = '';
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Typing indicator
    const typingId = 'typing-' + Date.now();
    const typingHtml = `
        <div id="${typingId}" class="bg-emerald-50 text-emerald-800 p-2.5 rounded-2xl rounded-tl-none max-w-[70%] font-bold text-xs flex items-center gap-1.5 border border-emerald-200">
            <span class="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce"></span>
            <span class="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
            <span class="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            <span class="text-[11px] text-emerald-900 font-semibold ml-1">FertiBot is analyzing...</span>
        </div>
    `;
    messagesContainer.insertAdjacentHTML('beforeend', typingHtml);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    try {
        const res = await fetch('/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: query })
        });

        const data = await res.json();
        const typingEl = document.getElementById(typingId);
        if (typingEl) typingEl.remove();

        if (data.success && data.reply) {
            // Format Gemini markdown text
            const formatted = data.reply
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\n\n/g, '<br><br>')
                .replace(/\n- /g, '<br>• ');

            // Check if catalog products should be attached
            const decision = findExpertDecision(query);
            let productSnippet = '';
            if (decision) {
                productSnippet = `
                    <div class="p-2.5 bg-white rounded-xl border border-emerald-300 flex items-center justify-between gap-2 mt-2 shadow-xs">
                        <div class="flex items-center gap-2 min-w-0">
                            <img src="${decision.productImg}" class="w-10 h-10 rounded object-cover flex-shrink-0 border border-slate-200"/>
                            <div class="truncate">
                                <span class="font-bold text-xs text-emerald-900 block truncate">${decision.productName}</span>
                                <span class="text-[11px] text-emerald-700 font-bold">₹${decision.productPrice}</span>
                            </div>
                        </div>
                        <button onclick="addBotItemToCart(${decision.productId}, '${decision.productName}', ${decision.productPrice}, '${decision.productImg}')" 
                                class="bg-emerald-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-900 cursor-pointer flex-shrink-0 shadow-sm flex items-center gap-1">
                            <span class="material-symbols-outlined text-[14px]">add_shopping_cart</span> Add
                        </button>
                    </div>
                `;
            }

            const aiMsgHtml = `
                <div class="bg-emerald-100 text-emerald-950 p-3.5 rounded-2xl rounded-tl-none max-w-[90%] space-y-2 font-medium">
                    <div class="text-[10px] font-extrabold uppercase tracking-wider text-emerald-900 border-b border-emerald-300/60 pb-1 flex items-center justify-between">
                        <span>🤖 FertiBot AI Agronomist</span>
                        <span class="text-[9px] bg-emerald-200 text-emerald-800 px-1.5 py-0.2 rounded font-bold">Gemini Live</span>
                    </div>
                    <div class="text-xs leading-relaxed text-slate-800">${formatted}</div>
                    ${productSnippet}
                </div>
            `;
            messagesContainer.insertAdjacentHTML('beforeend', aiMsgHtml);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
            return;
        }
    } catch (err) {
        console.warn('AI chat error, using decision engine fallback:', err);
    }

    // Fallback handling
    const typingEl = document.getElementById(typingId);
    if (typingEl) typingEl.remove();

    const decision = findExpertDecision(query);
    let botMsgHtml = '';

    if (decision) {
        botMsgHtml = `
            <div class="bg-emerald-100 text-emerald-950 p-3.5 rounded-2xl rounded-tl-none max-w-[90%] space-y-2 font-medium">
                <div class="text-[11px] font-extrabold uppercase tracking-wider text-emerald-900 border-b border-emerald-300/60 pb-1">
                    🎯 Agronomic Decision: ${decision.disease}
                </div>
                <div class="whitespace-pre-line text-xs leading-relaxed text-slate-800">${decision.prescription}</div>
                <div class="p-2.5 bg-white rounded-xl border border-emerald-300 flex items-center justify-between gap-2 mt-2 shadow-xs">
                    <div class="flex items-center gap-2 min-w-0">
                        <img src="${decision.productImg}" class="w-10 h-10 rounded object-cover flex-shrink-0 border border-slate-200"/>
                        <div class="truncate">
                            <span class="font-bold text-xs text-emerald-900 block truncate">${decision.productName}</span>
                            <span class="text-[11px] text-emerald-700 font-bold">₹${decision.productPrice}</span>
                        </div>
                    </div>
                    <button onclick="addBotItemToCart(${decision.productId}, '${decision.productName}', ${decision.productPrice}, '${decision.productImg}')" 
                            class="bg-emerald-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-900 cursor-pointer flex-shrink-0 shadow-sm flex items-center gap-1">
                        <span class="material-symbols-outlined text-[14px]">add_shopping_cart</span> Add
                    </button>
                </div>
            </div>
        `;
    } else {
        botMsgHtml = `
            <div class="bg-emerald-100 text-emerald-950 p-3 rounded-2xl rounded-tl-none max-w-[90%] font-medium">
                🌾 For general soil rejuvenation and balanced root nutrition, apply **Soluble NPK 19-19-19 (5 kg)** along with **Organic Bio-Compost (25 kg)**.
            </div>
        `;
    }

    messagesContainer.insertAdjacentHTML('beforeend', botMsgHtml);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function findExpertDecision(query) {
    const lowerQuery = query.toLowerCase();
    for (const rule of expertDecisionRules) {
        if (rule.tags.some(t => lowerQuery.includes(t))) {
            return rule;
        }
    }
    return null;
}

function addBotItemToCart(id, name, price, image) {
    let cart = JSON.parse(localStorage.getItem('fertishop_cart')) || [];
    const existingIndex = cart.findIndex(i => i.id === id || i.name === name);

    if (existingIndex > -1) {
        cart[existingIndex].quantity += 1;
    } else {
        cart.push({ id, name, price, quantity: 1, image });
    }

    localStorage.setItem('fertishop_cart', JSON.stringify(cart));

    let toast = document.getElementById('toast-notification');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-notification';
        toast.className = 'fixed bottom-5 right-5 bg-emerald-900 text-white px-5 py-3 rounded-xl shadow-xl z-50 transition-all duration-300 font-medium text-sm transform translate-y-10 opacity-0';
        document.body.appendChild(toast);
    }
    toast.textContent = `🛒 Added '${name}' to your cart!`;
    toast.classList.remove('translate-y-10', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
    setTimeout(() => {
        toast.classList.remove('translate-y-0', 'opacity-100');
        toast.classList.add('translate-y-10', 'opacity-0');
    }, 3000);
}

function escapeHtml(text) {
    return text.replace(/[&<>"']/g, function(m) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
}

document.addEventListener('DOMContentLoaded', initFertiBot);
