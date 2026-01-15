export const lifeSyncClickerHTML = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
    <title>LifeSync Tycoon</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');

        :root {
            --primary: #2563EB; /* Azul LifeSync (Estilo Fintech) */
            --primary-dark: #1e40af;
            --accent: #10B981; /* Verde Dinero */
            --bg: #0F172A; /* Azul Oscuro Profundo */
            --card: #1E293B;
            --text: #F8FAFC;
            --text-muted: #94A3B8;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        
        body { 
            background-color: var(--bg);
            color: var(--text);
            font-family: 'Inter', sans-serif;
            height: 100vh;
            width: 100vw;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            user-select: none;
        }

        /* --- HEADER (SAFE AREA) --- */
        header {
            padding-top: max(20px, env(safe-area-inset-top));
            padding-bottom: 20px;
            padding-left: 24px;
            padding-right: 24px;
            background: rgba(15, 23, 42, 0.8);
            backdrop-filter: blur(10px);
            border-bottom: 1px solid rgba(255,255,255,0.05);
            z-index: 20;
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        .subtitle { font-size: 12px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 2px; font-weight: 600; margin-bottom: 4px; }
        .balance { font-size: 42px; font-weight: 800; color: var(--text); letter-spacing: -1px; }
        .cashflow { font-size: 14px; color: var(--accent); font-weight: 600; background: rgba(16, 185, 129, 0.1); padding: 4px 12px; border-radius: 20px; margin-top: 8px; }

        /* --- MAIN INTERACTION --- */
        #main-area {
            flex: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            position: relative;
        }

        /* El Botón de Sincronización */
        #sync-btn {
            width: 220px;
            height: 220px;
            border-radius: 50%;
            background: linear-gradient(145deg, #1e293b, #0f172a);
            border: 8px solid var(--card);
            box-shadow: 
                0 20px 50px rgba(37, 99, 235, 0.2), 
                inset 0 4px 10px rgba(255,255,255,0.05);
            display: flex;
            justify-content: center;
            align-items: center;
            flex-direction: column;
            cursor: pointer;
            transition: transform 0.1s cubic-bezier(0.4, 0, 0.2, 1);
            position: relative;
            z-index: 10;
        }

        #sync-btn:active { transform: scale(0.95); border-color: var(--primary); }
        
        #sync-icon { 
            width: 80px; height: 80px; 
            color: var(--primary); 
            transition: color 0.2s;
        }
        
        #sync-btn:active #sync-icon { color: #fff; }

        .tap-hint { margin-top: 10px; font-size: 12px; color: var(--text-muted); font-weight: 600; }

        /* --- SHOP (BOTTOM SHEET) --- */
        #shop-container {
            background: var(--card);
            border-top-left-radius: 30px;
            border-top-right-radius: 30px;
            padding: 24px;
            padding-bottom: max(30px, env(safe-area-inset-bottom)); /* iOS Safe Area */
            height: 45%; /* Ocupa casi la mitad inferior */
            display: flex;
            flex-direction: column;
            box-shadow: 0 -10px 40px rgba(0,0,0,0.5);
        }

        .shop-title { font-size: 18px; font-weight: 700; margin-bottom: 16px; color: var(--text); display: flex; justify-content: space-between; align-items: center; }
        
        #shop-list {
            overflow-y: auto;
            flex: 1;
            padding-bottom: 20px;
        }

        /* Items de la tienda estilo "Card" */
        .item-card {
            background: rgba(255,255,255,0.03);
            border-radius: 16px;
            padding: 16px;
            margin-bottom: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border: 1px solid transparent;
            transition: all 0.2s;
        }

        .item-card.affordable { border-color: var(--primary); background: rgba(37, 99, 235, 0.1); }
        .item-card.locked { opacity: 0.5; filter: grayscale(1); pointer-events: none; }

        .item-info h3 { font-size: 15px; font-weight: 700; color: #fff; }
        .item-info p { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
        .item-cost { font-size: 13px; font-weight: 700; color: var(--primary); margin-top: 4px; }
        
        .item-count {
            background: var(--bg);
            width: 30px; height: 30px;
            border-radius: 50%;
            display: flex; justify-content: center; align-items: center;
            font-size: 12px; font-weight: 700; color: var(--text-muted);
            border: 1px solid rgba(255,255,255,0.1);
        }

        .item-card.affordable .item-count { color: var(--primary); border-color: var(--primary); }

        /* Animaciones */
        .float-text {
            position: absolute;
            color: var(--accent);
            font-weight: 700;
            font-size: 20px;
            pointer-events: none;
            animation: floatUp 0.8s ease-out forwards;
        }

        @keyframes floatUp {
            0% { transform: translateY(0) scale(1); opacity: 1; }
            100% { transform: translateY(-80px) scale(1.5); opacity: 0; }
        }

        /* SVG Icons */
        svg { display: block; }
    </style>
</head>
<body>

    <header>
        <div class="subtitle">Patrimonio Neto</div>
        <div class="balance" id="balance">$0.00</div>
        <div class="cashflow" id="mps">Flujo: $0.00 / seg</div>
    </header>

    <div id="main-area">
        <div id="sync-btn">
            <svg id="sync-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                <path d="M3 3v5h5"></path>
                <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path>
                <path d="M16 21h5v-5"></path>
            </svg>
            <span class="tap-hint">SYNC</span>
        </div>
    </div>

    <div id="shop-container">
        <div class="shop-title">
            <span>Inversiones</span>
            <span style="font-size: 12px; color: var(--primary)">MEJORAR INGRESOS</span>
        </div>
        <div id="shop-list">
            </div>
    </div>

    <script>
        // --- LÓGICA DEL JUEGO ---
        let netWorth = 0;
        let incomePerSecond = 0;

        // Referencias a LifeSync reales
        const investments = [
            { id: 1, name: "Dejar el Café Diario", desc: "El inicio del ahorro.", baseCost: 15, income: 0.5, count: 0 },
            { id: 2, name: "Hoja de Cálculo", desc: "Organización básica.", baseCost: 100, income: 4, count: 0 },
            { id: 3, name: "Cuenta de Ahorros", desc: "Interés compuesto bajo.", baseCost: 1100, income: 18, count: 0 },
            { id: 4, name: "Freelance Gig", desc: "Ingresos extra nocturnos.", baseCost: 12000, income: 60, count: 0 },
            { id: 5, name: "Portafolio de Acciones", desc: "Renta variable real.", baseCost: 130000, income: 250, count: 0 },
            { id: 6, name: "LifeSync Premium", desc: "Automatización financiera total.", baseCost: 1000000, income: 1500, count: 0 }
        ];

        const balanceEl = document.getElementById('balance');
        const mpsEl = document.getElementById('mps');
        const shopList = document.getElementById('shop-list');
        const syncBtn = document.getElementById('sync-btn');
        const mainArea = document.getElementById('main-area');

        function formatMoney(amount) {
            return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        }

        function updateUI() {
            balanceEl.innerText = formatMoney(netWorth);
            mpsEl.innerText = 'Flujo: ' + formatMoney(incomePerSecond) + ' / seg';
            renderShop();
        }

        function renderShop() {
            shopList.innerHTML = '';
            investments.forEach(item => {
                const currentCost = Math.floor(item.baseCost * Math.pow(1.15, item.count));
                const canAfford = netWorth >= currentCost;

                const card = document.createElement('div');
                card.className = \`item-card \${canAfford ? 'affordable' : 'locked'}\`;
                
                // Si está bloqueado pero es el siguiente alcanzable, mostramos un poco
                if (!canAfford && netWorth >= currentCost * 0.7) {
                    card.className = 'item-card'; // Quitamos locked visualmente pero no click
                    card.style.opacity = "0.7";
                }

                card.innerHTML = \`
                    <div class="item-info">
                        <h3>\${item.name}</h3>
                        <p>\${item.desc}</p>
                        <div class="item-cost">\${formatMoney(currentCost)}</div>
                    </div>
                    <div class="item-count">\${item.count}</div>
                \`;

                card.onclick = () => {
                    if (netWorth >= currentCost) {
                        buyItem(item, currentCost);
                        // Efecto de vibración suave (Haptic)
                        if (window.navigator && window.navigator.vibrate) navigator.vibrate(10);
                    }
                };

                shopList.appendChild(card);
            });
        }

        function buyItem(item, cost) {
            netWorth -= cost;
            item.count++;
            recalcIncome();
            updateUI();
        }

        function recalcIncome() {
            incomePerSecond = investments.reduce((acc, item) => acc + (item.income * item.count), 0);
        }

        // --- BUCLE PRINCIPAL ---
        // Ingresos Pasivos (cada 100ms)
        setInterval(() => {
            if (incomePerSecond > 0) {
                netWorth += incomePerSecond / 10;
                updateUI();
            }
        }, 100);

        // --- INTERACCIÓN ---
        syncBtn.addEventListener('touchstart', handleTap, {passive: false});
        syncBtn.addEventListener('mousedown', handleTap);

        function handleTap(e) {
            e.preventDefault(); // Evitar zoom
            
            // Lógica de ganancia por tap (base $1 + 1% de tu MPS)
            const clickValue = 1 + (incomePerSecond * 0.05);
            netWorth += clickValue;
            
            updateUI();

            // Feedback Visual (Partícula Flotante)
            const rect = syncBtn.getBoundingClientRect();
            // Centro del botón + un poco de aleatoriedad
            const x = rect.left + rect.width / 2 + (Math.random() * 40 - 20);
            const y = rect.top + (Math.random() * 40 - 20);
            
            createFloater(x, y, '+' + formatMoney(clickValue));
            
            // Animación del icono
            const icon = document.getElementById('sync-icon');
            icon.style.transform = 'rotate(180deg)';
            setTimeout(() => icon.style.transform = 'rotate(0deg)', 200);
        }

        function createFloater(x, y, text) {
            const el = document.createElement('div');
            el.className = 'float-text';
            el.innerText = text;
            el.style.left = x + 'px';
            el.style.top = y + 'px';
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 800);
        }

        // Init
        updateUI();

    </script>
</body>
</html>
`;