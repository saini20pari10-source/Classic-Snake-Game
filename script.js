
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const box = 20;
const total = canvas.width / box;

let snake = [{ x: 10, y: 10 }];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let speed = 120;
let timer = null;
let running = false;
let gameOver = false;

let best = Number(localStorage.getItem("snakeBest")) || 0;

document.getElementById("best").textContent = best;

function createFood() {
    do {
        food = {
            x: Math.floor(Math.random() * total),
            y: Math.floor(Math.random() * total)
        };
    } while (snake.some(part =>
        part.x === food.x && part.y === food.y
    ));
}

function draw() {
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Food
    ctx.fillStyle = "red";
    ctx.fillRect(food.x * box, food.y * box, box, box);

    // Snake
    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#00ff66" : "#00aa44";
        ctx.fillRect(
            part.x * box,
            part.y * box,
            box - 2,
            box - 2
        );
    });
}

function update() {
    if (!running || gameOver) return;

    const head = {
        x: snake[0].x + dx,
        y: snake[0].y + dy
    };

    const eating = head.x === food.x && head.y === food.y;

    // Wall collision
    if (
        head.x < 0 || head.x >= total ||
        head.y < 0 || head.y >= total
    ) {
        endGame();
        return;
    }

    // Self collision
    const body = eating ? snake : snake.slice(0, -1);

    if (body.some(part =>
        part.x === head.x && part.y === head.y
    )) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (eating) {
        score += 10;
        document.getElementById("score").textContent = score;

        if (score > best) {
            best = score;
            localStorage.setItem("snakeBest", best);
            document.getElementById("best").textContent = best;
        }

        createFood();

        clearInterval(timer);
        speed = Math.max(55, 120 - score);
        timer = setInterval(update, speed);
    } else {
        snake.pop();
    }

    draw();
}

function startGame() {
    if (running) return;

    if (gameOver) resetGame();

    if (dx === 0 && dy === 0) {
        dx = 1;
        dy = 0;
    }

    running = true;
    document.getElementById("message").textContent = "Game Running!";
    clearInterval(timer);
    timer = setInterval(update, speed);
    draw();
}

function pauseGame() {
    if (!running) return;

    running = false;
    clearInterval(timer);
    document.getElementById("message").textContent = "Paused!";
}

function endGame() {
    running = false;
    gameOver = true;
    clearInterval(timer);
    document.getElementById("message").textContent =
        "Game Over! Final Score: " + score;
}

function resetGame() {
    clearInterval(timer);

    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    score = 0;
    speed = 120;
    running = false;
    gameOver = false;

    document.getElementById("score").textContent = 0;
    document.getElementById("message").textContent =
        "Press Start to Play!";

    createFood();
    draw();
}

function changeDirection(key) {
    key = key.toLowerCase();

    if (key === "arrowup" || key === "w") {
        if (dy !== 1) {
            dx = 0;
            dy = -1;
        }
    } else if (key === "arrowdown" || key === "s") {
        if (dy !== -1) {
            dx = 0;
            dy = 1;
        }
    } else if (key === "arrowleft" || key === "a") {
        if (dx !== 1) {
            dx = -1;
            dy = 0;
        }
    } else if (key === "arrowright" || key === "d") {
        if (dx !== -1) {
            dx = 1;
            dy = 0;
        }
    }
}

document.addEventListener("keydown", function(event) {
    const key = event.key.toLowerCase();

    if (key.startsWith("arrow") || key === " ") {
        event.preventDefault();
    }

    if (key === " ") {
        running ? pauseGame() : startGame();
        return;
    }

    changeDirection(key);
});

document.getElementById("startBtn").onclick = startGame;
document.getElementById("pauseBtn").onclick = pauseGame;
document.getElementById("restartBtn").onclick = resetGame;

createFood();
draw();
