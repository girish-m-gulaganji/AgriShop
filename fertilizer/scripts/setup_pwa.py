import os

def update_file(filename):
    path = os.path.join(os.path.dirname(__file__), '..', filename)
    if not os.path.exists(path):
        return
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    pwa_head = """    <!-- PWA & Android App Tags -->
    <link rel="manifest" href="manifest.json">
    <meta name="theme-color" content="#064e3b">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <link rel="apple-touch-icon" href="https://cdn-icons-png.flaticon.com/512/628/628283.png">
</head>"""

    pwa_banner = """<!-- Floating Android Install App Prompt -->
<div id="pwa-install-banner" class="hidden fixed bottom-20 sm:bottom-6 left-4 right-4 sm:left-auto sm:right-6 max-w-sm bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-3.5 rounded-2xl shadow-2xl z-50 border border-emerald-400/40 flex items-center justify-between gap-3">
    <div class="flex items-center gap-2.5">
        <img src="https://cdn-icons-png.flaticon.com/512/628/628283.png" class="w-9 h-9 rounded-xl shadow-xs" alt="App Icon"/>
        <div>
            <span class="font-black text-xs block">Install AgriSupply App</span>
            <span class="text-[10px] text-emerald-200 block leading-tight">Add to Android Home Screen</span>
        </div>
    </div>
    <div class="flex items-center gap-1.5 shrink-0">
        <button id="pwa-install-btn" class="bg-amber-400 hover:bg-amber-300 text-emerald-950 px-3 py-1.5 rounded-xl text-xs font-black shadow-xs cursor-pointer transition-all">
            Install
        </button>
        <button onclick="document.getElementById('pwa-install-banner').classList.add('hidden')" class="text-emerald-300 hover:text-white p-1">
            <span class="material-symbols-outlined text-sm">close</span>
        </button>
    </div>
</div>
"""

    pwa_script = """<script>
    // Service Worker & Android PWA Installation
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('/sw.js').catch(err => console.log('SW error:', err));
        });
    }
    let deferredPrompt;
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        const banner = document.getElementById('pwa-install-banner');
        if (banner) banner.classList.remove('hidden');
    });
    document.getElementById('pwa-install-btn')?.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                document.getElementById('pwa-install-banner')?.classList.add('hidden');
            }
            deferredPrompt = null;
        }
    });
</script>
"""

    if '</head>' in content and 'manifest.json' not in content:
        content = content.replace('</head>', pwa_head, 1)

    if 'id="pwa-install-banner"' not in content:
        content = content.replace('</body>', pwa_banner + '\n' + pwa_script + '\n</body>', 1)

    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f'Updated {filename} successfully')

update_file('shop.html')
update_file('smart-advisor.html')
