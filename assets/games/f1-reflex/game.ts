export const f1ReflexHTML = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
    <title>F1 Reflex</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');

        :root {
            --red-off: #330000;
            --red-on: #ff0000;
            --carbon: #1a1a1a;
            --neon: #00ffcc;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body { 
            background-color: #050505;
            /* Patrón estilo Fibra de Carbono */
            background-image: 
                linear-gradient(45deg, #111 25%, transparent 25%, transparent 75%, #111 75%, #111),
                linear-gradient(45deg, #111 25%, transparent 25%, transparent 75%, #111 75%, #111);
            background-size: 20px 20px;
            background-position: 0 0, 10px 10px;
            
            color: white;
            font-family: 'Orbitron', sans-serif;
            height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            touch-action: manipulation;
            user-select: none;
            overflow: hidden;
            transition: background-color 0.1s;
        }

        /* Efecto Flash Verde al salir */
        body.go-flash {
            background-color: #003300;
        }
        body.fail-flash {
            background-color: #330000;
        }

        /* EL GANTRIE (Semáforo) */
        #gantry {
            display: flex;
            gap: 12px;
            padding: 25px 35px;
            background: linear-gradient(180deg, #333 0%, #111 100%);
            border-radius: 15px;
            border: 2px solid #444;
            box-shadow: 0 15px 35px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.1);
            margin-bottom: 40px;
        }

        .light-housing {
            width: 55px;
            height: 55px;
            background: #000;
            border-radius: 50%;
            border: 4px solid #222;
            display: flex;
            justify-content: center;
            align-items: center;
            box-shadow: inset 0 2px 5px rgba(0,0,0,0.8);
        }

        .light {
            width: 40px;
            height: 40px;
            background: radial-gradient(circle at 30% 30%, #550000, #220000);
            border-radius: 50%;
            transition: all 0.05s ease;
            opacity: 0.6;
        }

        .light.on {
            background: radial-gradient(circle at 30% 30%, #ff6666, #ff0000);
            box-shadow: 0 0 20px #ff0000, 0 0 40px #ff0000;
            opacity: 1;
            transform: scale(1.1);
        }

        /* UI TEXTOS */
        .ui-container {
            text-align: center;
            min-height: 150px;
        }

        #status-text {
            font-size: 18px;
            color: #888;
            letter-spacing: 2px;
            margin-bottom: 10px;
            text-transform: uppercase;
        }

        #result-time {
            font-size: 60px;
            font-weight: 900;
            color: var(--neon);
            text-shadow: 0 0 15px rgba(0, 255, 204, 0.5);
            display: none;
            font-variant-numeric: tabular-nums; /* Números monoespaciados */
        }

        #rank-text {
            font-size: 20px;
            margin-top: 10px;
            font-weight: 700;
            display: none;
        }

        /* Colores de estado */
        .bad { color: #ff3333 !important; text-shadow: 0 0 15px #ff0000; }
        .good { color: #00ffcc !important; }
        
        /* Rankings Colors */
        .rank-s { color: #d4af37; text-shadow: 0 0 10px #d4af37; } /* Gold */
        .rank-a { color: #c0c0c0; } /* Silver */
        .rank-b { color: #cd7f32; } /* Bronze */
        .rank-c { color: #888; }

        /* Instrucción pequeña abajo */
        .hint {
            position: absolute;
            bottom: 40px;
            font-size: 12px;
            color: #444;
            opacity: 0.7;
        }
    </style>
</head>
<body>

    <div id="gantry">
        <div class="light-housing"><div class="light"></div></div>
        <div class="light-housing"><div class="light"></div></div>
        <div class="light-housing"><div class="light"></div></div>
        <div class="light-housing"><div class="light"></div></div>
        <div class="light-housing"><div class="light"></div></div>
    </div>

    <div class="ui-container">
        <div id="status-text">TOCA PARA INICIAR</div>
        <div id="result-time">0.000</div>
        <div id="rank-text"></div>
    </div>

    <div class="hint">Tap to Start / Tap to React</div>

    <script>
        const lights = document.querySelectorAll('.light');
        const statusText = document.getElementById('status-text');
        const resultTimeDisplay = document.getElementById('result-time');
        const rankText = document.getElementById('rank-text');

        const STATE = {
            IDLE: 'idle',
            SEQUENCE: 'sequence',
            READY: 'ready',
            GO: 'go',
            FINISHED: 'finished',
            COOLDOWN: 'cooldown' // Nuevo estado para evitar clicks accidentales
        };

        let currentState = STATE.IDLE;
        let sequenceTimer;
        let lightsOutTimer;
        let startTime;
        let lightsOnCount = 0;

        // Rankings basados en tiempos reales de F1/Humanos
        function getRank(ms) {
            if (ms < 180) return { text: "NIVEL: CHECO PÉREZ (DIOS)", class: "rank-s" }; // Inhumano
            if (ms < 230) return { text: "NIVEL: F1 DRIVER", class: "rank-s" };
            if (ms < 300) return { text: "NIVEL: F2 ROOKIE", class: "rank-a" };
            if (ms < 400) return { text: "NIVEL: CONDUCTOR PROMEDIO", class: "rank-b" };
            return { text: "NIVEL: ABUELA CONDUCIENDO", class: "rank-c" };
        }

        function resetGame() {
            currentState = STATE.IDLE;
            lights.forEach(light => light.classList.remove('on'));
            document.body.classList.remove('go-flash', 'fail-flash');
            
            statusText.innerText = "TOCA PARA INICIAR";
            statusText.classList.remove('bad', 'good');
            
            resultTimeDisplay.style.display = 'none';
            rankText.style.display = 'none';
            
            lightsOnCount = 0;
            clearTimeout(sequenceTimer);
            clearTimeout(lightsOutTimer);
        }

        function startSequence() {
            currentState = STATE.SEQUENCE;
            statusText.innerText = "FOCUS...";
            
            sequenceTimer = setInterval(() => {
                if (lightsOnCount < 5) {
                    lights[lightsOnCount].classList.add('on');
                    lightsOnCount++;
                } else {
                    clearInterval(sequenceTimer);
                    currentState = STATE.READY;
                    // Tiempo aleatorio entre 0.2s y 3.5s (Más impredecible)
                    const randomDelay = Math.random() * 3300 + 200;
                    lightsOutTimer = setTimeout(lightsOut, randomDelay);
                }
            }, 1000); // 1 segundo entre luces (Estándar F1)
        }

        function lightsOut() {
            currentState = STATE.GO;
            lights.forEach(light => light.classList.remove('on'));
            document.body.classList.add('go-flash'); // Flash visual
            
            startTime = performance.now();
            statusText.innerText = "¡GO GO GO!";
            statusText.classList.add('good');
        }

        function handleInput(e) {
            // Prevenir doble disparo (touch y mouse)
            if (e.type === 'touchstart') e.preventDefault(); 

            switch(currentState) {
                case STATE.IDLE:
                    startSequence();
                    break;

                case STATE.SEQUENCE:
                case STATE.READY:
                    // JUMP START (Salida en falso)
                    clearTimeout(sequenceTimer);
                    clearTimeout(lightsOutTimer);
                    
                    document.body.classList.add('fail-flash');
                    statusText.innerText = "JUMP START!";
                    statusText.classList.add('bad');
                    resultTimeDisplay.style.display = 'none';
                    
                    enterCooldown();
                    break;

                case STATE.GO:
                    // Resultado válido
                    const endTime = performance.now();
                    const reactionTimeMs = endTime - startTime;
                    const reactionTimeSeconds = (reactionTimeMs / 1000).toFixed(3);
                    
                    statusText.innerText = "TIEMPO:";
                    statusText.classList.remove('good');
                    
                    resultTimeDisplay.innerText = reactionTimeSeconds + "s";
                    resultTimeDisplay.style.display = 'block';

                    // Mostrar Rank
                    const rank = getRank(reactionTimeMs);
                    rankText.innerText = rank.text;
                    rankText.className = rank.class;
                    rankText.style.display = 'block';

                    enterCooldown();
                    break;
                
                case STATE.FINISHED:
                    resetGame();
                    startSequence(); // Reinicio rápido si ya pasó el cooldown
                    break;
            }
        }

        function enterCooldown() {
            currentState = STATE.COOLDOWN;
            // Esperar 1 segundo antes de permitir reiniciar
            setTimeout(() => {
                currentState = STATE.FINISHED;
                statusText.innerText = "TOCA PARA REINTENTAR";
                statusText.classList.remove('bad', 'good');
            }, 1000);
        }

        // Listeners
        document.body.addEventListener('touchstart', handleInput, { passive: false });
        document.body.addEventListener('mousedown', handleInput);

    </script>
</body>
</html>
`;