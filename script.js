// Game Variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const lengthDisplay = document.getElementById('length');
const highScoreDisplay = document.getElementById('highScore');
const gameOverMessage = document.getElementById('gameOverMessage');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

// Game Constants
const gridSize = 20;
const tileCount = canvas.width / gridSize;

// Game State
let snake = [
    { x: 10, y: 10 }
];
let food = { x: 15, y: 15 };
let obstacles = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') ? parseInt(localStorage.getItem('snakeHighScore')) : 0;
let gameRunning = false;
let gamePaused = false;
let gameLoopId = null;
let gameSpeed = 100; // Initial speed in milliseconds
const baseSpeed = 100;
const maxSpeed = 30;

// Initialize high score display
highScoreDisplay.textContent = highScore;

// Game Functions
function drawTile(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * gridSize, y * gridSize, gridSize - 1, gridSize - 1);
}

function drawSnake() {
    snake.forEach((segment, index) => {
        if (index === 0) {
            // Head
            drawTile(segment.x, segment.y, '#00ff00');
        } else {
            // Body
            drawTile(segment.x, segment.y, '#00cc00');
        }
    });
}

function drawFood() {
    drawTile(food.x, food.y, '#ff0000');
}

function drawObstacles() {
    obstacles.forEach(obstacle => {
        drawTile(obstacle.x, obstacle.y, '#8B4513');
    });
}

function generateObstacles() {
    obstacles = [];
    const obstacleCount = 10;

    for (let i = 0; i < obstacleCount; i++) {
        let newObstacle;
        let valid = true;

        do {
            newObstacle = {
                x: Math.floor(Math.random() * tileCount),
                y: Math.floor(Math.random() * tileCount)
            };

            // Check if obstacle is not on snake or food
            valid = !snake.some(segment => segment.x === newObstacle.x && segment.y === newObstacle.y) &&
                    !(food.x === newObstacle.x && food.y === newObstacle.y) &&
                    !obstacles.some(obs => obs.x === newObstacle.x && obs.y === newObstacle.y);
        } while (!valid);

        obstacles.push(newObstacle);
    }
}

function generateFood() {
    let newFood;
    let validPosition = false;

    while (!validPosition) {
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };

        // Check if position is not on snake or obstacles
        validPosition = !snake.some(segment => segment.x === newFood.x && segment.y === newFood.y) &&
                        !obstacles.some(obstacle => obstacle.x === newFood.x && obstacle.y === newFood.y);
    }

    return newFood;
}

function update() {
    // Update direction based on input
    direction = nextDirection;

    // Move snake
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // Wrap around borders (penetrable walls)
    head.x = (head.x + tileCount) % tileCount;
    head.y = (head.y + tileCount) % tileCount;

    // Check self collision
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        endGame();
        return;
    }

    // Check obstacle collision
    if (obstacles.some(obstacle => obstacle.x === head.x && obstacle.y === head.y)) {
        endGame();
        return;
    }

    // Add head to snake
    snake.unshift(head);

    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreDisplay.textContent = score;
        lengthDisplay.textContent = snake.length;
        
        // Increase game speed gradually (snake gets faster)
        gameSpeed = Math.max(maxSpeed, baseSpeed - (snake.length * 2));
        
        // Restart game loop with new speed
        clearInterval(gameLoopId);
        gameLoopId = setInterval(gameLoop, gameSpeed);
        
        // Generate new food
        food = generateFood();
    } else {
        // Remove tail only if not eating food (this makes the snake grow when eating)
        snake.pop();
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid (optional)
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }

    // Draw game elements
    drawSnake();
    drawFood();
    drawObstacles();
}

function gameLoop() {
    if (!gamePaused) {
        update();
        draw();
    }
}

function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        gameOverMessage.textContent = '';
        startBtn.textContent = 'Resume';
        pauseBtn.disabled = false;
        generateObstacles();
        gameLoopId = setInterval(gameLoop, 100);
    }
}

function pauseGame() {
    if (gameRunning) {
        gamePaused = !gamePaused;
        pauseBtn.textContent = gamePaused ? 'Resume' : 'Pause';
    }
}

function resetGame() {
    // Clear game loop
    if (gameLoopId) {
        clearInterval(gameLoopId);
    }

    // Reset game state
    snake = [{ x: 10, y: 10 }];
    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };
    score = 0;
    gameRunning = false;
    gamePaused = false;
    food = { x: 15, y: 15 };
    obstacles = [];
    gameSpeed = baseSpeed; // Reset speed

    // Update UI
    scoreDisplay.textContent = score;
    lengthDisplay.textContent = snake.length;
    gameOverMessage.textContent = '';
    startBtn.textContent = 'Start Game';
    pauseBtn.textContent = 'Pause';
    pauseBtn.disabled = true;

    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function endGame() {
    gameRunning = false;
    clearInterval(gameLoopId);

    // Update high score
    if (score > highScore) {
        highScore = score;
        highScoreDisplay.textContent = highScore;
        localStorage.setItem('snakeHighScore', highScore);
    }

    gameOverMessage.textContent = `Game Over! Final Score: ${score}`;
    startBtn.textContent = 'Start Game';
    pauseBtn.textContent = 'Pause';
    pauseBtn.disabled = true;
}

// Event Listeners
startBtn.addEventListener('click', startGame);
pauseBtn.addEventListener('click', pauseGame);
resetBtn.addEventListener('click', resetGame);
pauseBtn.disabled = true;

// Direction button event listeners
document.getElementById('upBtn').addEventListener('click', () => {
    if (gameRunning && direction.y === 0) {
        nextDirection = { x: 0, y: -1 };
    }
});

document.getElementById('downBtn').addEventListener('click', () => {
    if (gameRunning && direction.y === 0) {
        nextDirection = { x: 0, y: 1 };
    }
});

document.getElementById('leftBtn').addEventListener('click', () => {
    if (gameRunning && direction.x === 0) {
        nextDirection = { x: -1, y: 0 };
    }
});

document.getElementById('rightBtn').addEventListener('click', () => {
    if (gameRunning && direction.x === 0) {
        nextDirection = { x: 1, y: 0 };
    }
});

// Keyboard Controls
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;

    switch (e.key) {
        case 'ArrowUp':
            // Only allow if not moving down
            if (direction.y === 0) {
                nextDirection = { x: 0, y: -1 };
                e.preventDefault();
            }
            break;
        case 'ArrowDown':
            // Only allow if not moving up
            if (direction.y === 0) {
                nextDirection = { x: 0, y: 1 };
                e.preventDefault();
            }
            break;
        case 'ArrowLeft':
            // Only allow if not moving right
            if (direction.x === 0) {
                nextDirection = { x: -1, y: 0 };
                e.preventDefault();
            }
            break;
        case 'ArrowRight':
            // Only allow if not moving left
            if (direction.x === 0) {
                nextDirection = { x: 1, y: 0 };
                e.preventDefault();
            }
            break;
    }
});

// Initial draw
resetGame();
draw();
