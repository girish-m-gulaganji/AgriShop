document.addEventListener('DOMContentLoaded', () => {
    // UI Elements
    const form = document.getElementById('smart-advisor-form');
    const inputArea = document.getElementById('input-area');
    const inputBorewell = document.getElementById('input-borewell');
    const inputPumping = document.getElementById('input-pumping');
    const inputMoisture = document.getElementById('input-moisture');
    const moistureVal = document.getElementById('moisture-val');
    const waterCalcDisplay = document.getElementById('water-calc-display');
    const inputSeason = document.getElementById('input-season');
    
    const profileToggle = document.getElementById('profile-toggle');
    const profileContent = document.getElementById('profile-content');
    const profileIcon = document.getElementById('profile-icon');
    
    const loadingState = document.getElementById('advisor-loading');
    const resultsContainer = document.getElementById('advisor-results');
    const recommendationsContainer = document.getElementById('recommendations-container');
    const seasonSummary = document.getElementById('season-summary');

    const fbForm = document.getElementById('feedback-form');
    const runBacktestBtn = document.getElementById('run-backtest-btn');

    // Auto-detect season based on current month
    function detectSeason() {
        const month = new Date().getMonth(); // 0-11
        if (month >= 5 && month <= 9) return 'Kharif'; // Jun-Oct
        if (month >= 10 || month <= 2) return 'Rabi'; // Nov-Mar
        return 'Zaid'; // Apr-May
    }
    
    // Set initial season
    if(inputSeason) {
        inputSeason.value = detectSeason();
    }

    // Load saved profile
    function loadProfile() {
        const saved = localStorage.getItem('smart_farm_profile');
        if (saved) {
            try {
                const p = JSON.parse(saved);
                if (p.area) inputArea.value = p.area;
                if (p.soil) document.getElementById('input-soil').value = p.soil;
                if (p.borewell) inputBorewell.value = p.borewell;
                if (p.pumping) inputPumping.value = p.pumping;
                if (p.season) inputSeason.value = p.season;
                if (p.moisture !== undefined) {
                    inputMoisture.value = p.moisture;
                    moistureVal.textContent = p.moisture + '%';
                }
            } catch(e) {}
        }
        updateWaterCalc();
    }

    function saveProfile() {
        const p = {
            area: inputArea.value,
            soil: document.getElementById('input-soil').value,
            borewell: inputBorewell.value,
            pumping: inputPumping.value,
            moisture: inputMoisture.value,
            season: inputSeason.value
        };
        localStorage.setItem('smart_farm_profile', JSON.stringify(p));
    }

    // Calculate water supply
    function updateWaterCalc() {
        const lph = parseFloat(inputBorewell.value) || 0;
        const hrs = parseFloat(inputPumping.value) || 0;
        const acres = parseFloat(inputArea.value) || 1;
        
        // liters per day
        const lpd = lph * hrs;
        // liters per season (approx 120 days)
        const litersSeason = lpd * 120;
        
        // 1 acre = 4046.86 sq meters
        // 1 mm of water over 1 sq meter = 1 liter
        // 1 mm over 1 acre = 4046.86 liters
        const mmSeason = (litersSeason / (acres * 4046.86)).toFixed(1);
        
        waterCalcDisplay.innerHTML = `Your borewell can supply <strong>~${mmSeason} mm</strong> of water over <strong>${acres} acres</strong> this season.`;
    }

    inputArea.addEventListener('input', updateWaterCalc);
    inputBorewell.addEventListener('input', updateWaterCalc);
    inputPumping.addEventListener('input', updateWaterCalc);
    
    inputMoisture.addEventListener('input', (e) => {
        moistureVal.textContent = e.target.value + '%';
    });

    // Profile Accordion Toggle
    profileToggle.addEventListener('click', () => {
        const isHidden = profileContent.classList.contains('hidden');
        if (isHidden) {
            profileContent.classList.remove('hidden');
            profileIcon.textContent = 'expand_less';
        } else {
            profileContent.classList.add('hidden');
            profileIcon.textContent = 'expand_more';
        }
    });

    // Initialize
    loadProfile();

    // Form submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        saveProfile();
        
        // Hide form contents, show loading
        profileContent.classList.add('hidden');
        profileIcon.textContent = 'expand_more';
        resultsContainer.classList.add('hidden');
        loadingState.classList.remove('hidden');

        try {
            // Mocking API call for demo since backend might not have this endpoint yet
            // const res = await fetch('/api/advisor/recommend', {...});
            
            // Simulating API delay
            await new Promise(r => setTimeout(r, 1500));
            
            // Mock response
            const data = getMockRecommendations();
            
            renderRecommendations(data);
            
            loadingState.classList.add('hidden');
            resultsContainer.classList.remove('hidden');
            
            // Smooth scroll to results
            resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            
            // Animate confidence meters after a small delay
            setTimeout(() => {
                document.querySelectorAll('.confidence-fill').forEach(el => {
                    const width = el.getAttribute('data-width');
                    el.style.width = width;
                });
            }, 100);

        } catch (err) {
            console.error('Error fetching recommendations:', err);
            loadingState.classList.add('hidden');
            showToast('❌ Error generating recommendations. Please try again.');
        }
    });

    // Backtest feature
    runBacktestBtn.addEventListener('click', async () => {
        const loading = document.getElementById('backtest-loading');
        const results = document.getElementById('backtest-results');
        const empty = document.getElementById('backtest-empty');
        
        empty.classList.add('hidden');
        results.classList.add('hidden');
        loading.classList.remove('hidden');
        
        try {
            // Simulated API call to /api/advisor/backtest
            await new Promise(r => setTimeout(r, 1200));
            const mockData = getMockBacktest();
            
            document.getElementById('backtest-accuracy').textContent = mockData.accuracy + '%';
            
            const tbody = document.getElementById('backtest-tbody');
            tbody.innerHTML = mockData.records.map(r => `
                <tr class="hover:bg-slate-50 transition-colors">
                    <td class="px-4 py-2 font-medium">${r.year}</td>
                    <td class="px-4 py-2">${r.season}</td>
                    <td class="px-4 py-2">${r.predicted}</td>
                    <td class="px-4 py-2">${r.actual}</td>
                    <td class="px-4 py-2 text-center">
                        ${r.match ? '<span class="text-emerald-500 font-bold">✅</span>' : '<span class="text-red-500 font-bold">❌</span>'}
                    </td>
                </tr>
            `).join('');
            
            loading.classList.add('hidden');
            results.classList.remove('hidden');
            
        } catch(e) {
            loading.classList.add('hidden');
            empty.classList.remove('hidden');
            showToast('Failed to run back-test');
        }
    });

    // Feedback Form
    fbForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Simulating POST to /api/advisor/feedback
        const btn = fbForm.querySelector('button[type="submit"]');
        const ogText = btn.innerHTML;
        btn.innerHTML = '<span class="material-symbols-outlined animate-spin">refresh</span> Submitting...';
        
        await new Promise(r => setTimeout(r, 800));
        
        btn.innerHTML = ogText;
        fbForm.reset();
        
        // Show success toast
        showToast('Thanks! Your harvest data helps improve local AI models.', 'success');
    });
    
    // --- Helper Functions ---

    function getMockRecommendations() {
        return {
            season: inputSeason.value,
            weather: "Normal to slightly deficient rainfall expected",
            water_capacity: document.getElementById('water-calc-display').innerText,
            crops: [
                {
                    name: "Ragi", emoji: "🌾", rank: 1,
                    yield: 1250, water_needed: 350, water_avail: 400, water_status: "Sufficient",
                    profit: 18500, confidence: 92, window: "June 2nd Week - July 1st Week",
                    years: "2018, 2021",
                    explanation: "Ragi is highly resilient to dry spells. Your borewell capacity perfectly matches its critical growth stages (tillering & flowering). Local market rates are currently favorable.",
                    chartData: [900, 1250, 1100], chartLabels: ["Jun", "Jul", "Aug"]
                },
                {
                    name: "Groundnut", emoji: "🥜", rank: 2,
                    yield: 850, water_needed: 450, water_avail: 400, water_status: "Tight",
                    profit: 22000, confidence: 78, window: "July 1st Week",
                    years: "2019",
                    explanation: "Higher profit potential but carries slight water stress risk during pod formation. Maintain soil moisture carefully if opting for this.",
                    chartData: [600, 850, 750], chartLabels: ["Jun", "Jul", "Aug"]
                },
                {
                    name: "Maize", emoji: "🌽", rank: 3,
                    yield: 2100, water_needed: 500, water_avail: 400, water_status: "Insufficient",
                    profit: 15000, confidence: 45, window: "June 3rd Week",
                    years: "2020",
                    explanation: "Not recommended this season. Maize requires significant water during tasseling. Your borewell capacity falls short of the optimal requirement.",
                    chartData: [1800, 2100, 1500], chartLabels: ["Jun", "Jul", "Aug"]
                }
            ]
        };
    }

    function renderRecommendations(data) {
        seasonSummary.innerHTML = `
            <div>
                <h3 class="text-sm font-bold text-emerald-900">Current Outlook: ${data.season} Season</h3>
                <p class="text-xs text-emerald-700 mt-1">Weather: ${data.weather}</p>
            </div>
            <div class="bg-white/60 px-3 py-2 rounded-lg border border-emerald-200">
                <span class="text-xs text-emerald-800 font-medium">${data.water_capacity.replace(/<[^>]*>?/gm, '')}</span>
            </div>
        `;

        recommendationsContainer.innerHTML = data.crops.map((crop, idx) => {
            const rankClass = crop.rank === 1 ? 'rank-1-card' : '';
            const badgeClass = crop.rank === 1 ? 'rank-gold' : (crop.rank === 2 ? 'rank-silver' : (crop.rank === 3 ? 'rank-bronze' : 'rank-gray'));
            
            const waterColor = crop.water_status === 'Sufficient' ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 
                               (crop.water_status === 'Tight' ? 'text-amber-700 bg-amber-50 border-amber-200' : 'text-red-700 bg-red-50 border-red-200');
            const waterIcon = crop.water_status === 'Sufficient' ? '✅' : (crop.water_status === 'Tight' ? '⚠️' : '❌');

            return `
                <div class="recommendation-card bg-white rounded-3xl shadow-sm border border-slate-200 p-6 flex flex-col relative ${rankClass}">
                    <div class="absolute top-6 right-6">
                        <div class="rank-badge ${badgeClass}">#${crop.rank}</div>
                    </div>
                    
                    <h3 class="text-xl font-bold text-slate-900 mb-4">${crop.emoji} ${crop.name}</h3>
                    
                    <div class="grid grid-cols-3 gap-2 mb-4 text-center divide-x divide-slate-100 border border-slate-100 rounded-xl p-2 bg-slate-50">
                        <div>
                            <p class="text-[10px] text-slate-500 uppercase font-bold">Est. Yield</p>
                            <p class="text-sm font-extrabold text-slate-800">${crop.yield} <span class="text-[10px] font-normal">kg/ac</span></p>
                        </div>
                        <div>
                            <p class="text-[10px] text-slate-500 uppercase font-bold">Water</p>
                            <p class="text-sm font-extrabold text-slate-800" title="Needed: ${crop.water_needed}mm">${crop.water_needed} <span class="text-[10px] font-normal">mm</span></p>
                        </div>
                        <div>
                            <p class="text-[10px] text-slate-500 uppercase font-bold">Profit</p>
                            <p class="text-sm font-extrabold text-emerald-600">₹${(crop.profit/1000).toFixed(1)}k</p>
                        </div>
                    </div>
                    
                    <div class="mb-4">
                        <span class="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold border ${waterColor}">
                            ${waterIcon} Water ${crop.water_status}
                        </span>
                        <span class="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold border border-slate-200 bg-slate-50 text-slate-600 ml-2">
                            🗓️ Best: ${crop.window}
                        </span>
                    </div>

                    <div class="mb-4">
                        <div class="flex justify-between text-xs mb-1">
                            <span class="font-bold text-slate-700">AI Confidence</span>
                            <span class="font-bold text-slate-900">${crop.confidence}%</span>
                        </div>
                        <div class="confidence-track">
                            <div class="confidence-fill" data-width="${crop.confidence}%"></div>
                        </div>
                    </div>

                    <div class="mt-auto pt-4 border-t border-slate-100">
                        <button class="text-xs font-bold text-emerald-600 hover:text-emerald-800 flex items-center gap-1 cursor-pointer" onclick="this.nextElementSibling.classList.toggle('hidden')">
                            <span class="material-symbols-outlined text-[16px]">info</span> View Explanation
                        </button>
                        <p class="hidden text-xs text-slate-600 mt-2 bg-slate-50 p-3 rounded-lg leading-relaxed">
                            ${crop.explanation}<br><br>
                            <span class="text-[10px] text-slate-400">Based on similar weather years: ${crop.years}</span>
                        </p>
                    </div>

                    <div class="mt-3">
                        <button class="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer" onclick="toggleChart(${idx}, '${crop.name}', ${JSON.stringify(crop.chartData)}, ${JSON.stringify(crop.chartLabels)})">
                            📊 View Yield Chart
                        </button>
                        <div id="chart-container-${idx}" class="chart-container relative">
                            <canvas id="canvas-${idx}"></canvas>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    window.toggleChart = function(idx, cropName, data, labels) {
        const container = document.getElementById(`chart-container-${idx}`);
        const canvas = document.getElementById(`canvas-${idx}`);
        
        if (container.classList.contains('expanded')) {
            container.classList.remove('expanded');
            return;
        }
        
        container.classList.add('expanded');
        
        // Draw chart using Canvas 2D
        setTimeout(() => drawChart(canvas, cropName, data, labels), 300); // Wait for expand animation
    };

    function drawChart(canvas, title, data, labels) {
        const ctx = canvas.getContext('2d');
        
        // Handle DPI for sharp text
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
        
        const width = rect.width;
        const height = rect.height;
        const padding = { top: 30, right: 20, bottom: 30, left: 40 };
        
        ctx.clearRect(0, 0, width, height);
        
        const maxVal = Math.max(...data) * 1.2;
        const chartW = width - padding.left - padding.right;
        const chartH = height - padding.top - padding.bottom;
        
        // Draw Y axis lines
        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for(let i=0; i<=4; i++) {
            const y = padding.top + chartH - (i/4)*chartH;
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            
            // Y labels
            ctx.fillStyle = '#94a3b8';
            ctx.font = '10px sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText(Math.round((i/4)*maxVal), padding.left - 5, y + 3);
        }
        ctx.stroke();

        // Draw bars
        const barW = chartW / data.length * 0.6;
        const gap = chartW / data.length;
        
        // Find best month index
        const bestIndex = data.indexOf(Math.max(...data));
        
        data.forEach((val, i) => {
            const barH = (val / maxVal) * chartH;
            const x = padding.left + (i * gap) + (gap - barW) / 2;
            const y = padding.top + chartH - barH;
            
            // Bar color
            ctx.fillStyle = i === bestIndex ? '#10b981' : '#d1d5db';
            
            // Draw bar with rounded top
            ctx.beginPath();
            ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
            ctx.fill();
            
            // X label
            ctx.fillStyle = '#64748b';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(labels[i], x + barW/2, height - 10);
            
            // Value label
            ctx.fillStyle = '#1e293b';
            ctx.font = 'bold 10px sans-serif';
            ctx.fillText(val, x + barW/2, y - 5);
        });
        
        // Title
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Est. Yield by Planting Month`, padding.left, 15);
    }

    function getMockBacktest() {
        return {
            accuracy: 88,
            records: [
                { year: 2023, season: 'Kharif', predicted: 'Ragi', actual: 'Ragi', match: true },
                { year: 2022, season: 'Kharif', predicted: 'Groundnut', actual: 'Maize', match: false },
                { year: 2021, season: 'Rabi', predicted: 'Bengal Gram', actual: 'Bengal Gram', match: true },
                { year: 2020, season: 'Kharif', predicted: 'Maize', actual: 'Maize', match: true },
                { year: 2019, season: 'Rabi', predicted: 'Sorghum', actual: 'Sorghum', match: true }
            ]
        };
    }

    function showToast(msg, type = 'success') {
        const toast = document.getElementById('toast-notification');
        const msgEl = document.getElementById('toast-msg');
        const iconEl = toast.querySelector('.material-symbols-outlined');
        
        msgEl.textContent = msg;
        if(type === 'success') {
            iconEl.textContent = 'check_circle';
            iconEl.className = 'material-symbols-outlined text-emerald-400';
        } else {
            iconEl.textContent = 'error';
            iconEl.className = 'material-symbols-outlined text-red-400';
        }
        
        toast.classList.remove('opacity-0', 'translate-y-20');
        
        setTimeout(() => {
            toast.classList.add('opacity-0', 'translate-y-20');
        }, 3000);
    }
});
