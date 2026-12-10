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

let ballSpeedX = 0;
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

let score = 0;

let gameStarted = false;
let gameEnded = false;

document.addEventListener("keydown", function (event) {
    if (event.code === "Space" && !gameStarted && !gameEnded) {
        gameStarted = true;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        initializeBricks();
        ballSpeedX = Math.random() < 0.5 ? -4 : 4;
        gameLoop();
    } else if (event.code === "Space" && gameEnded) {
        resetGame();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.code === "KeyR") {
        resetGame();
    }
});

function startGame() {
    ctx.fillStyle = "white";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 36px Verdana";
    ctx.fillText("BREAKOUT", canvas.width / 2, canvas.height / 2);

    // izmjeri visinu naslova
    const titleInfo = ctx.measureText("BREAKOUT");
    const titleHeight =
        titleInfo.actualBoundingBoxAscent + titleInfo.actualBoundingBoxDescent;

    ctx.font = "bold italic 18px Verdana";

    //izmjeri visinu podnaslova
    const subtitleInfo = ctx.measureText("Press SPACE to begin");
    const subtitleHeight =
        subtitleInfo.actualBoundingBoxAscent +
        subtitleInfo.actualBoundingBoxDescent;

    const offset =
        canvas.height / 2 + titleHeight / 2 + 10 + subtitleHeight / 2;

    ctx.fillText("Press SPACE to begin", canvas.width / 2, offset);

    score = 0;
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

    let scoreString = "Score: " + score + " pts";
    ctx.fillText(scoreString, 20, 20);

    ctx.textAlign = "right";
    ctx.fillText("Highscore: 15 pts", canvas.width - 100, 20);
}

function keyPressed(event) {
    if (event.code === "ArrowRight" || event.code === "KeyD") {
        rightPressed = true;
    } else if (event.code === "ArrowLeft" || event.code === "KeyA") {
        leftPressed = true;
    }
}

function keyReleased(event) {
    if (event.code === "ArrowRight" || event.code === "KeyD") {
        rightPressed = false;
    } else if (event.code === "ArrowLeft" || event.code === "KeyA") {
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

// function checkPaddleCollision() {
//     if (
//         ballX <= paddleX + paddleWidth &&
//         ballX + ballSize >= paddleX &&
//         ballY + ballSize >= paddleY
//     ) {
//         ballSpeedY = -ballSpeedY;
//     }
// }

function checkPaddleCollision() {
    if (
        ballX <= paddleX + paddleWidth &&
        ballX + ballSize >= paddleX &&
        ballY + ballSize >= paddleY &&
        ballSpeedY > 0
    ) {
        // srediste loptice
        let ballCenter = ballX + ballSize / 2;

        // srediste palice
        let paddleCenter = paddleX + paddleWidth / 2;

        // udaljenost od sredista palice (-1 do 1)
        let hitPosition = (ballCenter - paddleCenter) / (paddleWidth / 2);

        // kut odbijanja: 60 stupnjeva
        let angle = hitPosition * (Math.PI / 3);

        let speed = 5;

        ballSpeedX = speed * Math.sin(angle);
        ballSpeedY = -speed * Math.cos(angle);
    }
}

function checkBrickCollision() {
    for (let i = 0; i < brickRows; i++) {
        for (let j = 0; j < brickColumns; j++) {
            let brick = bricks[i][j];
            if (brick.status === 1) {
                if (
                    ballX <= brick.x + brickWidth &&
                    ballX + ballSize >= brick.x &&
                    ballY <= brick.y + brickHeight &&
                    ballY + ballSize >= brick.y
                ) {
                    ballSpeedY = -ballSpeedY;
                    brick.status = 0;
                    score++;
                }
            }
        }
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

function gameWon() {
    if (score === brickRows * brickColumns) {
        gameEnded = true;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = colors[4];
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "bold 40px Verdana";
        ctx.fillText("YOU WON", canvas.width / 2, canvas.height / 2);
    }
}

function resetGame() {
    score = 0;

    gameStarted = false;
    gameEnded = false;

    // vrati palicu na pocetnu poziciju
    paddleX = (canvas.width - paddleWidth) / 2;

    // vrati lopticu na pocetnu poziciju
    ballX = canvas.width / 2;
    ballY = canvas.height - 80;

    // resetiraj brzinu loptice
    ballSpeedX = Math.random() < 0.5 ? -4 : 4;
    ballSpeedY = -4;

    // resetiraj cigle
    initializeBricks();

    // ocisti canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // prikazi pocetni ekran
    startGame();
}

function gameLoop() {
    if (gameEnded) {
        return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    movePaddle();
    moveBall();

    checkWallCollision();
    checkPaddleCollision();
    checkBrickCollision();

    gameWon();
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
