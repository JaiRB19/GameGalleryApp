export const cubeGameHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
    <style>
        body { margin: 0; overflow: hidden; background-color: #121212; touch-action: none; font-family: 'Courier New', monospace; }
        canvas { display: block; }
        
        #score { 
            position: absolute; 
            /* MODIFICADO: Esto respeta el notch del iPhone */
            top: max(20px, env(safe-area-inset-top)); 
            width: 100%; 
            text-align: center; 
            color: #00D4FF; 
            font-size: 40px; 
            font-weight: bold; 
            pointer-events: none; 
            z-index: 10;
        }
        
        #msg { position: absolute; top: 50%; width: 100%; text-align: center; color: #FF0055; font-size: 20px; display: none; transform: translateY(-50%); z-index: 10; }
    </style>
</head>
<body>
    <div id="score">0</div>
    <div id="msg">¡CHOCASTE!<br>Toca para reiniciar</div>
    <canvas id="gameCanvas"></canvas>
    <script>
        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        
        // Función para redimensionar dinámicamente si giras la pantalla
        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            groundHeight = canvas.height - 100; // Recalcular suelo
        }
        window.addEventListener('resize', resize);

        // Variables iniciales
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        let groundHeight = canvas.height - 100;

        let gameRunning = true, score = 0;
        const player = { x: 50, y: 0, size: 30, dy: 0, jumpPower: -15, gravity: 0.8, grounded: false };
        let obstacles = [], frameCount = 0;
        
        function jump() {
            if (!gameRunning) { resetGame(); return; }
            if (player.grounded) { player.dy = player.jumpPower; player.grounded = false; }
        }
        window.addEventListener('mousedown', jump);
        window.addEventListener('touchstart', jump);

        function resetGame() {
            player.y = groundHeight - player.size;
            player.dy = 0; obstacles = []; score = 0; gameRunning = true;
            document.getElementById('msg').style.display = 'none';
            document.getElementById('score').innerText = '0';
            update();
        }

        function update() {
            if (!gameRunning) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Suelo
            ctx.fillStyle = '#1E1E1E'; ctx.fillRect(0, groundHeight, canvas.width, 100);
            ctx.strokeStyle = '#00D4FF'; ctx.beginPath(); ctx.moveTo(0, groundHeight); ctx.lineTo(canvas.width, groundHeight); ctx.stroke();
            
            // Jugador
            player.dy += player.gravity; player.y += player.dy;
            if (player.y + player.size > groundHeight) { player.y = groundHeight - player.size; player.dy = 0; player.grounded = true; }
            ctx.fillStyle = '#00D4FF'; ctx.fillRect(player.x, player.y, player.size, player.size);
            
            // Obstáculos
            frameCount++;
            if (frameCount % 100 === 0) obstacles.push({ x: canvas.width, y: groundHeight - 40, width: 20, height: 40 });
            ctx.fillStyle = '#FF0055';
            obstacles.forEach((obs, i) => {
                obs.x -= 6;
                if (player.x < obs.x + obs.width && player.x + player.size > obs.x && player.y < obs.y + obs.height && player.y + player.size > obs.y) gameOver();
                if (obs.x + obs.width < 0) { obstacles.splice(i, 1); score++; document.getElementById('score').innerText = score; }
                ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            });
            requestAnimationFrame(update);
        }
        function gameOver() { gameRunning = false; document.getElementById('msg').style.display = 'block'; }
        resetGame();
    </script>
</body>
</html>
`;