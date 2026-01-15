export const neonVoidHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
    <style>
        body { margin: 0; overflow: hidden; background-color: #050505; touch-action: none; font-family: 'Courier New', monospace; }
        canvas { display: block; }
        #ui {
            position: absolute;
            top: max(20px, env(safe-area-inset-top));
            left: 0;
            width: 100%;
            padding: 20px;
            box-sizing: border-box;
            display: flex;
            justify-content: space-between;
            pointer-events: none;
            z-index: 10;
        }
        .hud-text { color: #00FF9D; font-size: 24px; font-weight: bold; text-shadow: 0 0 10px #00FF9D; }
        #msg {
            position: absolute; top: 50%; width: 100%; text-align: center;
            color: #FF0055; font-size: 30px; font-weight: bold;
            display: none; transform: translateY(-50%);
            text-shadow: 0 0 20px #FF0055;
        }
        #start-msg {
            position: absolute; top: 60%; width: 100%; text-align: center;
            color: #fff; font-size: 16px; animation: blink 1s infinite;
        }
        @keyframes blink { 50% { opacity: 0; } }
    </style>
</head>
<body>
    <div id="ui">
        <div class="hud-text">SCORE: <span id="score">0</span></div>
        <div class="hud-text">HP: <span id="hp">100</span>%</div>
    </div>
    <div id="msg">GAME OVER<br><span style="font-size:16px; color:white">Toca para reiniciar</span></div>
    <canvas id="gameCanvas"></canvas>

    <script>
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        
        // Ajuste dinámico
        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resize);
        resize();

        // Variables
        let gameRunning = true;
        let score = 0;
        let hp = 100;
        let frames = 0;

        // Entidades
        const player = { x: canvas.width/2, y: canvas.height - 100, size: 20, speed: 0, color: '#00FF9D' };
        let bullets = [];
        let enemies = [];
        let particles = [];

        // Input (Touch & Mouse)
        let isTouching = false;
        
        function movePlayer(e) {
            if (!gameRunning) return;
            const x = e.touches ? e.touches[0].clientX : e.clientX;
            const y = e.touches ? e.touches[0].clientY : e.clientY;
            
            // Mover nave a la posición del dedo (con un poco de suavizado visual)
            player.x = x;
            player.y = y - 50; // Un poco arriba del dedo para que se vea
        }

        window.addEventListener('touchmove', movePlayer);
        window.addEventListener('mousemove', (e) => { if(e.buttons === 1) movePlayer(e) });
        
        window.addEventListener('touchstart', () => { 
            if (!gameRunning) resetGame();
            isTouching = true; 
        });
        window.addEventListener('mousedown', () => { 
            if (!gameRunning) resetGame();
            isTouching = true; 
        });
        
        window.addEventListener('touchend', () => isTouching = false);
        window.addEventListener('mouseup', () => isTouching = false);

        function spawnEnemy() {
            const size = Math.random() * 20 + 20;
            enemies.push({
                x: Math.random() * (canvas.width - size),
                y: -50,
                size: size,
                speed: Math.random() * 3 + 2,
                color: '#FF0055'
            });
        }

        function createExplosion(x, y, color) {
            for(let i=0; i<10; i++) {
                particles.push({
                    x: x, y: y,
                    vx: (Math.random() - 0.5) * 10,
                    vy: (Math.random() - 0.5) * 10,
                    life: 1.0,
                    color: color
                });
            }
        }

        function resetGame() {
            hp = 100; score = 0; bullets = []; enemies = []; particles = [];
            gameRunning = true;
            document.getElementById('msg').style.display = 'none';
            document.getElementById('score').innerText = score;
            document.getElementById('hp').innerText = hp;
            loop();
        }

        function loop() {
            if (!gameRunning) return;

            // Limpiar y Fondo efecto estrellas
            ctx.fillStyle = '#050505';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Auto-disparo
            if (frames % 10 === 0) {
                bullets.push({ x: player.x, y: player.y, speed: 15, size: 4 });
            }

            // --- LÓGICA ---
            
            // Balas
            ctx.fillStyle = '#00FFFF';
            bullets.forEach((b, i) => {
                b.y -= b.speed;
                ctx.fillRect(b.x - 2, b.y, 4, 10);
                if (b.y < 0) bullets.splice(i, 1);
            });

            // Enemigos
            if (frames % 40 === 0) spawnEnemy();
            
            enemies.forEach((e, i) => {
                e.y += e.speed;
                
                // Dibujar Enemigo (Triangulo Invertido)
                ctx.fillStyle = e.color;
                ctx.beginPath();
                ctx.moveTo(e.x, e.y);
                ctx.lineTo(e.x + e.size, e.y);
                ctx.lineTo(e.x + e.size/2, e.y + e.size);
                ctx.fill();

                // Colisión Bala-Enemigo
                bullets.forEach((b, bi) => {
                    if (b.x > e.x && b.x < e.x + e.size && b.y > e.y && b.y < e.y + e.size) {
                        createExplosion(e.x + e.size/2, e.y + e.size/2, '#FF0055');
                        enemies.splice(i, 1);
                        bullets.splice(bi, 1);
                        score += 10;
                        document.getElementById('score').innerText = score;
                    }
                });

                // Colisión Nave-Enemigo
                const dx = player.x - (e.x + e.size/2);
                const dy = player.y - (e.y + e.size/2);
                const dist = Math.sqrt(dx*dx + dy*dy);
                
                if (dist < player.size + e.size/2) {
                    createExplosion(player.x, player.y, '#00FF9D');
                    enemies.splice(i, 1);
                    hp -= 25;
                    document.getElementById('hp').innerText = hp;
                    if (hp <= 0) gameOver();
                }

                if (e.y > canvas.height) enemies.splice(i, 1);
            });

            // Partículas
            particles.forEach((p, i) => {
                p.x += p.vx; p.y += p.vy; p.life -= 0.05;
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI*2); ctx.fill();
                ctx.globalAlpha = 1;
                if (p.life <= 0) particles.splice(i, 1);
            });

            // Dibujar Jugador
            ctx.fillStyle = player.color;
            ctx.beginPath();
            ctx.moveTo(player.x, player.y - 20); // Punta
            ctx.lineTo(player.x - 20, player.y + 20);
            ctx.lineTo(player.x + 20, player.y + 20);
            ctx.fill();
            // Glow effect
            ctx.shadowBlur = 20; ctx.shadowColor = player.color;
            ctx.fill(); ctx.shadowBlur = 0;

            frames++;
            requestAnimationFrame(loop);
        }

        function gameOver() {
            gameRunning = false;
            document.getElementById('msg').style.display = 'block';
        }

        loop();
    </script>
</body>
</html>
`;