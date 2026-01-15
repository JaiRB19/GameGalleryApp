export const cyberSnakeHTML = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body { 
            background-color: #020202;
            /* Fondo de rejilla estilo TRON */
            background-image: 
                linear-gradient(rgba(0, 255, 157, 0.05) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0, 255, 157, 0.05) 1px, transparent 1px);
            background-size: 40px 40px;
            height: 100vh;
            width: 100vw;
            overflow: hidden;
            font-family: 'Share Tech Mono', monospace;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            touch-action: none; /* Vital para móviles */
        }

        /* Área del juego (El borde neón) */
        #game-frame {
            position: relative;
            border: 2px solid #00ff9d;
            box-shadow: 0 0 15px rgba(0, 255, 157, 0.3), inset 0 0 20px rgba(0, 255, 157, 0.1);
            background: rgba(0, 20, 10, 0.6);
            border-radius: 4px;
        }

        canvas { display: block; }

        /* HUD (Barra inferior) - Diseñado para iPhone */
        #hud {
            position: absolute;
            bottom: 0;
            width: 100%;
            /* Respetar el área segura del iPhone (la barra blanca de abajo) */
            padding-bottom: max(15px, env(safe-area-inset-bottom)); 
            padding-top: 15px;
            background: linear-gradient(to top, #000 0%, rgba(0,0,0,0) 100%);
            display: flex;
            justify-content: space-around;
            align-items: center;
            z-index: 10;
        }

        .hud-item {
            text-align: center;
            color: #00ff9d;
            text-shadow: 0 0 5px #00ff9d;
        }

        .hud-label { font-size: 10px; opacity: 0.7; letter-spacing: 1px; }
        .hud-value { font-size: 24px; font-weight: bold; }

        /* Pantalla de Inicio / Game Over */
        #overlay {
            position: absolute;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.85);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            z-index: 20;
            backdrop-filter: blur(5px);
        }

        h1 { color: #00ff9d; font-size: 40px; margin-bottom: 10px; text-shadow: 0 0 20px #00ff9d; text-align: center; }
        p { color: #fff; font-size: 16px; animation: pulse 1.5s infinite; }

        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
    </style>
</head>
<body>

    <div id="game-frame">
        <canvas id="gameCanvas"></canvas>
    </div>

    <div id="hud">
        <div class="hud-item">
            <div class="hud-label">SCORE</div>
            <div id="score" class="hud-value">0</div>
        </div>
        <div class="hud-item">
            <div class="hud-label">HIGH SCORE</div>
            <div id="high-score" class="hud-value">0</div>
        </div>
    </div>

    <div id="overlay">
        <h1 id="title">CYBER<br>SNAKE</h1>
        <p>DESLIZA PARA INICIAR</p>
    </div>

    <script>
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const scoreEl = document.getElementById('score');
        const highScoreEl = document.getElementById('high-score');
        const overlay = document.getElementById('overlay');
        const titleEl = document.getElementById('title');

        // Configuración
        const CELL_SIZE = 20;
        let cols, rows;
        
        // Estado del juego
        let snake = [];
        let food = {};
        let direction = { x: 0, y: 0 };
        let nextDirection = { x: 0, y: 0 }; // Buffer para evitar muertes por giro rápido
        let moveQueue = []; // Cola de movimientos
        let score = 0;
        let highScore = 0;
        let gameRunning = false;
        let gameInterval;
        let speed = 100;

        // Ajustar tamaño del canvas dinámicamente
        function resize() {
            // Calculamos el tamaño disponible restando espacio para el HUD
            const maxWidth = window.innerWidth - 30; // Margen lateral
            const maxHeight = window.innerHeight - 120; // Margen para el HUD inferior

            // Asegurar que sea múltiplo de CELL_SIZE
            cols = Math.floor(maxWidth / CELL_SIZE);
            rows = Math.floor(maxHeight / CELL_SIZE);

            canvas.width = cols * CELL_SIZE;
            canvas.height = rows * CELL_SIZE;

            if (!gameRunning) drawStatic(); // Redibujar si está en pausa
        }

        function initGame() {
            snake = [
                { x: Math.floor(cols / 2), y: Math.floor(rows / 2) },
                { x: Math.floor(cols / 2), y: Math.floor(rows / 2) + 1 },
                { x: Math.floor(cols / 2), y: Math.floor(rows / 2) + 2 }
            ];
            direction = { x: 0, y: -1 }; // Empezar subiendo
            moveQueue = []; 
            score = 0;
            scoreEl.innerText = score;
            speed = 100;
            spawnFood();
            
            gameRunning = true;
            overlay.style.display = 'none';
            
            if (gameInterval) clearInterval(gameInterval);
            gameLoop();
        }

        function spawnFood() {
            let valid = false;
            while (!valid) {
                food = {
                    x: Math.floor(Math.random() * cols),
                    y: Math.floor(Math.random() * rows)
                };
                // Asegurar que no aparezca sobre la serpiente
                valid = !snake.some(segment => segment.x === food.x && segment.y === food.y);
            }
        }

        function update() {
            // Procesar el siguiente movimiento de la cola (Input Buffer)
            if (moveQueue.length > 0) {
                const next = moveQueue.shift();
                // Evitar giro de 180 grados
                if (next.x !== -direction.x && next.y !== -direction.y) {
                    direction = next;
                }
            }

            const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

            // 1. Colisión con Paredes
            if (head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows) {
                return gameOver();
            }

            // 2. Colisión con Cuerpo
            if (snake.some(s => s.x === head.x && s.y === head.y)) {
                return gameOver();
            }

            snake.unshift(head); // Añadir nueva cabeza

            // 3. Comer
            if (head.x === food.x && head.y === food.y) {
                score += 10;
                scoreEl.innerText = score;
                spawnFood();
                // Aumentar velocidad ligeramente
                if (speed > 50) speed -= 1; 
                clearInterval(gameInterval);
                gameLoop();
            } else {
                snake.pop(); // Quitar cola si no comió
            }
        }

        function draw() {
            // Limpiar fondo
            ctx.fillStyle = 'rgba(0, 10, 5, 0.9)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Dibujar Comida (Efecto Neon)
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#ff0055';
            ctx.fillStyle = '#ff0055';
            ctx.fillRect(food.x * CELL_SIZE + 2, food.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);

            // Dibujar Serpiente
            snake.forEach((seg, i) => {
                ctx.shadowBlur = i === 0 ? 15 : 0; // Solo brilla la cabeza
                ctx.shadowColor = '#00ff9d';
                ctx.fillStyle = i === 0 ? '#fff' : '#00ff9d'; // Cabeza blanca, cuerpo verde
                
                // Dibujar un poco más pequeño para ver la separación
                ctx.fillRect(seg.x * CELL_SIZE + 1, seg.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
            });
            
            ctx.shadowBlur = 0; // Reset
        }

        function drawStatic() {
            ctx.fillStyle = 'rgba(0, 10, 5, 0.9)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        function gameLoop() {
            update();
            if (gameRunning) {
                draw();
                gameInterval = setTimeout(gameLoop, speed);
            }
        }

        function gameOver() {
            gameRunning = false;
            if (score > highScore) {
                highScore = score;
                highScoreEl.innerText = highScore;
            }
            titleEl.innerHTML = "SYSTEM<br>FAILURE";
            overlay.style.display = 'flex';
        }

        // --- CONTROLES TÁCTILES MEJORADOS ---
        let startX = 0;
        let startY = 0;

        document.addEventListener('touchstart', (e) => {
            if (!gameRunning) {
                initGame();
                return;
            }
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        }, { passive: false });

        document.addEventListener('touchmove', (e) => {
            if (!gameRunning) return;
            e.preventDefault(); // Evitar scroll
        }, { passive: false });

        document.addEventListener('touchend', (e) => {
            if (!gameRunning) return;

            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const diffX = endX - startX;
            const diffY = endY - startY;

            // Umbral mínimo para considerar swipe (evita toques accidentales)
            if (Math.abs(diffX) < 10 && Math.abs(diffY) < 10) return;

            // Solo permitimos máximo 2 movimientos en cola para no saturar
            if (moveQueue.length >= 2) return;

            // Determinar último movimiento planeado (actual o el último en cola)
            const lastMove = moveQueue.length > 0 ? moveQueue[moveQueue.length - 1] : direction;

            let newDir = null;

            if (Math.abs(diffX) > Math.abs(diffY)) {
                // Horizontal
                if (diffX > 0 && lastMove.x === 0) newDir = { x: 1, y: 0 };
                else if (diffX < 0 && lastMove.x === 0) newDir = { x: -1, y: 0 };
            } else {
                // Vertical
                if (diffY > 0 && lastMove.y === 0) newDir = { x: 0, y: 1 };
                else if (diffY < 0 && lastMove.y === 0) newDir = { x: 0, y: -1 };
            }

            if (newDir) {
                moveQueue.push(newDir);
            }
        });

        // Inicializar
        window.addEventListener('resize', resize);
        resize();

    </script>
</body>
</html>
`;