const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// raspored cigli
const brickRows = 5;
const brickColumns = 10;

// dimenzije cigli
const brickWidth = 80;
const brickHeight = 30;
const brickPaddingHorizontal = 50;
const brickPaddingVertical = 30;

// offset od ruba
const brickOffsetTop = 70;
const brickOffsetLeft = 25;

// dimenzije i lokacija palice
const paddleWidth = 200;
const paddleHeight = 15;

let paddleX = (canvas.width - paddleWidth) / 2;
let paddleY = canvas.height - 50;

//dimenzije i svojstva loptice
const ballSize = 15;

let ballX = canvas.width / 2;
let ballY = canvas.height - 80;

let ballSpeedX = 4;
let ballSpeedY = -4;

// pomicanje
const paddleSpeed = 8;

let rightPressed = false;
let leftPressed = false;

// event listeneri za tipke
document.addEventListener("keydown", keyPressed);
document.addEventListener("keyup", keyReleased);

let bricks = [];

let colors = [
    "rgb(153, 51, 0)",
    "rgb(255, 0, 0)",
    "rgb(255, 153, 204)",
    "rgb(0, 255, 0)",
    "rgb(255, 255, 153)",
];

let gameStarted = false;
let gameEnded = false;

function startGame() {
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 36px Verdana";
    ctx.fillText("BREAKOUT", canvas.width / 2, canvas.height / 2);

    // Izmjeri visinu prvog teksta
    const titleInfo = ctx.measureText("BREAKOUT");
    const titleHeight =
        titleInfo.actualBoundingBoxAscent + titleInfo.actualBoundingBoxDescent;

    ctx.font = "bold italic 18px Verdana";

    const subtitleInfo = ctx.measureText("Press SPACE to begin");
    const subtitleHeight =
        subtitleInfo.actualBoundingBoxAscent +
        subtitleInfo.actualBoundingBoxDescent;

    const offset =
        canvas.height / 2 + titleHeight / 2 + 10 + subtitleHeight / 2;

    ctx.fillText("Press SPACE to begin", canvas.width / 2, offset);

    document.addEventListener("keydown", function (event) {
        if (event.code === "Space" && !gameStarted) {
            gameStarted = true;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            initializeBricks();
            gameLoop();
        }
    });
}

function initializeBricks() {
    for (let i = 0; i < brickRows; i++) {
        bricks[i] = [];

        for (let j = 0; j < brickColumns; j++) {
            bricks[i][j] = {
                x: 0,
                y: 0,
                status: 1,
            };
        }
    }
}

function drawBricks() {
    for (let i = 0; i < brickRows; i++) {
        for (let j = 0; j < brickColumns; j++) {
            if (bricks[i][j].status === 1) {
                const brickX =
                    j * (brickWidth + brickPaddingHorizontal) + brickOffsetLeft;
                const brickY =
                    i * (brickHeight + brickPaddingVertical) + brickOffsetTop;

                bricks[i][j].x = brickX;
                bricks[i][j].y = brickY;

                ctx.fillStyle = colors[i];
                ctx.fillRect(brickX, brickY, brickWidth, brickHeight);
            }
        }
    }
}

function drawPaddle() {
    ctx.fillStyle = "white";
    ctx.fillRect(paddleX, paddleY, paddleWidth, paddleHeight);
}

function drawBall() {
    ctx.fillStyle = "white";
    ctx.fillRect(ballX, ballY, ballSize, ballSize);
}

function showStats() {
    ctx.fillStyle = "white";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = "bold 20px Verdana";
    ctx.fillText("Score: 10 pts", 20, 20);

    ctx.textAlign = "right";
    ctx.fillText("Highscore: 15 pts", canvas.width - 100, 20);
}

function keyPressed(event) {
    if (event.code === "ArrowRight" || event.code === "KeyD") {
        rightPressed = true;
    } else if (event.code === "LeftArrow" || event.code === "KeyA") {
        leftPressed = true;
    }
}

function keyReleased(event) {
    if (event.code === "ArrowRight" || event.code === "KeyD") {
        rightPressed = false;
    } else if (event.code === "LeftArrow" || event.code === "KeyA") {
        leftPressed = false;
    }
}

function movePaddle() {
    if (rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += paddleSpeed;
    } else if (leftPressed && paddleX > 0) {
        paddleX -= paddleSpeed;
    }
}

function moveBall() {
    ballX += ballSpeedX;
    ballY += ballSpeedY;
}

function checkWallCollision() {
    // Lijevi i desni zid
    if (ballX + ballSize > canvas.width || ballX < 0) {
        ballSpeedX = -ballSpeedX;
    }

    // Gornji zid
    if (ballY < 0) {
        ballSpeedY = -ballSpeedY;
    }
}

function checkPaddleCollision() {
    if (
        ballX <= paddleX + paddleWidth &&
        ballX + ballSize >= paddleX &&
        ballY + ballSize >= paddleY
    ) {
        ballSpeedY = -ballSpeedY;
    }
}

function gameOver() {
    if (ballY > canvas.height && !gameEnded) {
        gameEnded = true;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = colors[4];
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 40px Verdana";
        ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
    }
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    movePaddle();
    moveBall();

    checkWallCollision();
    checkPaddleCollision();

    gameOver();

    if (gameEnded) {
        return;
    }

    drawBricks();
    drawPaddle();
    drawBall();
    showStats();

    requestAnimationFrame(gameLoop);
}

startGame();
