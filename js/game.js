const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// framerate
const FPS = 60;
const frameInterval = 1000 / 60;
let gameInterval = null;

// parametri igre =======================================================================

// raspored cigli
const brickRows = 5;
const brickColumns = 10;

// dimenzije cigli
const brickWidth = 80;
const brickHeight = 30;
const brickPaddingHorizontal = 50;
const brickPaddingVertical = 30;

// offset od ruba canvasa
const brickOffsetTop = 70;
const brickOffsetLeft = 25;

// dimenzije palice
const paddleWidth = 200;
const paddleHeight = 15;

// pocetna pozicija palice
let paddleX = (canvas.width - paddleWidth) / 2;
let paddleY = canvas.height - 50;

// brzina pomicanja palice
const paddleSpeed = 8;

//velicina loptice
const ballSize = 15;

// pocetna pozicija loptice
let ballX = (canvas.width - ballSize) / 2;
let ballY = canvas.height - 80;

// pocetna brzina loptice
const ballStartSpeed = 4;
let ballSpeedX = 0;
let ballSpeedY = -ballStartSpeed;

// boje cigli
let colors = [
    "rgb(153, 51, 0)",
    "rgb(255, 0, 0)",
    "rgb(255, 153, 204)",
    "rgb(0, 255, 0)",
    "rgb(255, 255, 153)",
];

// sjencanje cigli (px)
const shadowThickness = 4;

// fiksne varijable =====================================================================

let bricks = [];

let score = 0;
let highScore = Number(localStorage.getItem("breakoutHighScore")) || 0;

let gameStarted = false;
let gameEnded = false;

let rightPressed = false;
let leftPressed = false;

// event listeneri za tipke
document.addEventListener("keydown", keyPressed);
document.addEventListener("keyup", keyReleased);

// event listener za pocetak igre
document.addEventListener("keydown", function (event) {
    if (event.code === "Space" && !gameStarted && !gameEnded) {
        gameStarted = true;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        initializeBricks();

        ballSpeedX = Math.random() < 0.5 ? -ballStartSpeed : ballStartSpeed;
        // pokreni petlju
        gameInterval = setInterval(gameLoop, frameInterval);
    }
    // ako je igra zavrsila ponovno ju pokreni
    else if (event.code === "Space" && gameEnded) {
        resetGame();
    }
});

// event listener za restartanje igre
document.addEventListener("keydown", function (event) {
    if (event.code === "KeyR") {
        resetGame();
    }
});

// pocetak igre =========================================================================

// funkcija za pokretanje igre
function startGame() {
    // ispis naslova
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

    // izmjeri visinu podnaslova
    const subtitleInfo = ctx.measureText("Press SPACE to begin");
    const subtitleHeight =
        subtitleInfo.actualBoundingBoxAscent +
        subtitleInfo.actualBoundingBoxDescent;

    const offset =
        canvas.height / 2 + titleHeight / 2 + 10 + subtitleHeight / 2;

    ctx.fillText("Press SPACE to begin", canvas.width / 2, offset);

    score = 0;
}

// stvaranje 2d polja cigli, aktivacija svih cigli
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

// iscrtavanje cigli u canvasu
function drawBricks() {
    for (let i = 0; i < brickRows; i++) {
        for (let j = 0; j < brickColumns; j++) {
            if (bricks[i][j].status === 1) {
                // izracunaj x i y koordinate za svaku ciglu
                const brickX =
                    j * (brickWidth + brickPaddingHorizontal) + brickOffsetLeft;
                const brickY =
                    i * (brickHeight + brickPaddingVertical) + brickOffsetTop;

                bricks[i][j].x = brickX;
                bricks[i][j].y = brickY;

                // obojaj ciglu odgovarajucom bojom
                ctx.fillStyle = colors[i];
                ctx.fillRect(brickX, brickY, brickWidth, brickHeight);

                // svjetliji gornji i lijevi rub
                ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
                ctx.fillRect(brickX, brickY, brickWidth, shadowThickness);

                ctx.fillRect(brickX, brickY, shadowThickness, brickHeight);

                // tamniji donji i desni rub
                ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
                ctx.fillRect(
                    brickX,
                    brickY + brickHeight - shadowThickness,
                    brickWidth,
                    shadowThickness,
                );

                ctx.fillRect(
                    brickX + brickWidth - shadowThickness,
                    brickY,
                    shadowThickness,
                    brickHeight,
                );
            }
        }
    }
}

// nacrtaj palicu
function drawPaddle() {
    // osnovna bijela boja
    ctx.fillStyle = "white";
    ctx.fillRect(paddleX, paddleY, paddleWidth, paddleHeight);

    // tamniji donji i desni rub
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.fillRect(
        paddleX,
        paddleY + paddleHeight - shadowThickness,
        paddleWidth,
        shadowThickness,
    );

    ctx.fillRect(
        paddleX + paddleWidth - shadowThickness,
        paddleY,
        shadowThickness,
        paddleHeight,
    );
}

// nacrtaj lopticu
function drawBall() {
    // osnovna bijela boja
    ctx.fillStyle = "white";
    ctx.fillRect(ballX, ballY, ballSize, ballSize);

    // tamniji donji i desni rub
    ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
    ctx.fillRect(
        ballX,
        ballY + ballSize - shadowThickness,
        ballSize,
        shadowThickness,
    );

    ctx.fillRect(
        ballX + ballSize - shadowThickness,
        ballY,
        shadowThickness,
        ballSize,
    );
}

// ispis bodova
function showStats() {
    ctx.fillStyle = "white";
    ctx.textBaseline = "top";
    ctx.font = "bold 20px Verdana";

    // score
    ctx.textAlign = "left";
    let scoreString = "Score: " + score + " pts";

    ctx.fillText(scoreString, 20, 20);

    // highscore
    ctx.textAlign = "right";
    let highscoreString = "Highscore: " + highScore + " pts";

    ctx.fillText(highscoreString, canvas.width - 100, 20);
}

// interakcija ==========================================================================

// detekcija pritiska tipke
function keyPressed(event) {
    if (event.code === "ArrowRight" || event.code === "KeyD") {
        rightPressed = true;
    } else if (event.code === "ArrowLeft" || event.code === "KeyA") {
        leftPressed = true;
    }
}

// detekcija pustanja tipke
function keyReleased(event) {
    if (event.code === "ArrowRight" || event.code === "KeyD") {
        rightPressed = false;
    } else if (event.code === "ArrowLeft" || event.code === "KeyA") {
        leftPressed = false;
    }
}

// pomicanje palice
function movePaddle() {
    if (rightPressed && paddleX < canvas.width - paddleWidth) {
        paddleX += paddleSpeed;
    } else if (leftPressed && paddleX > 0) {
        paddleX -= paddleSpeed;
    }
}

// pomicanje loptice
function moveBall() {
    ballX += ballSpeedX;
    ballY += ballSpeedY;
}

// detekcija sudara sa zidovima
function checkWallCollision() {
    // lijevi zid
    if (ballX < 0) {
        ballX = 0;

        if (ballSpeedX < 0) {
            ballSpeedX *= -1;
        }
    }

    // desni zid
    if (ballX + ballSize > canvas.width) {
        ballX = canvas.width - ballSize;

        if (ballSpeedX > 0) {
            ballSpeedX *= -1;
        }
    }

    // gornji zid
    if (ballY < 0) {
        ballY = 0;

        if (ballSpeedY < 0) {
            ballSpeedY *= -1;
        }
    }
}

// odredivanje smjera iz kojeg je loptica dosla prije sudara s ciglom ili palicom
function checkCollisionDirection(
    objectX,
    objectY,
    objectWidth,
    objectHeight,
    previousBallX,
    previousBallY,
) {
    // prethodni desni brid loptice
    let previousRight = previousBallX + ballSize;
    // prethodni donji brid loptice
    let previousBottom = previousBallY + ballSize;

    // trenutni desni brid loptice
    let currentRight = ballX + ballSize;
    // trenutni donji brid loptice
    let currentBottom = ballY + ballSize;

    // ako je loptica dosla s lijeve strane objekta
    let hitLeft = previousRight <= objectX && currentRight >= objectX;

    // ako je loptica dosla s desne strane
    let hitRight =
        ballX <= objectX + objectWidth &&
        previousBallX >= objectX + objectWidth;

    // ako je loptica dosla s gornje strane
    let hitTop = previousBottom <= objectY && currentBottom >= objectY;

    // ako je loptica dosla s donje strane
    let hitBottom =
        previousBallY >= objectY + objectHeight &&
        ballY <= objectY + objectHeight;

    // ako je loptica dosla s gornje ili donje strane
    let hitVertical = hitTop || hitBottom;
    // ako je loptica dosla s boka
    let hitSide = hitLeft || hitRight;

    return { hitVertical, hitSide };
}

// detekcija sudara s palicom
function checkPaddleCollision(previousBallX, previousBallY) {
    if (
        ballX <= paddleX + paddleWidth &&
        ballX + ballSize >= paddleX &&
        ballY + ballSize >= paddleY &&
        ballY <= paddleY + paddleHeight
    ) {
        let { hitVertical, hitSide } = checkCollisionDirection(
            paddleX,
            paddleY,
            paddleWidth,
            paddleHeight,
            previousBallX,
            previousBallY,
        );

        // ako je pogodak u kut, obrni smjer po obje osi
        if (hitVertical && hitSide) {
            ballSpeedX *= -1;
            ballSpeedY *= -1;
        }
        // ako je pogodak u bocnu stranicu obrni smjer po x osi
        else if (hitSide) {
            ballSpeedX *= -1;
        }
        // ako je pogodak u gornju stranu palice
        else {
            // srediste loptice
            let ballCenter = ballX + ballSize / 2;

            // srediste palice
            let paddleCenter = paddleX + paddleWidth / 2;

            // udaljenost od sredista palice (-1 do 1)
            let hitPosition = (ballCenter - paddleCenter) / (paddleWidth / 2);

            // kut odbijanja (-60 do 60 stupnjeva)
            let angle = hitPosition * (Math.PI / 3);

            // vektor brzine (koristen za brzinu i smjer kretanja loptice)
            let speed = Math.hypot(ballSpeedX, ballSpeedY);

            // vektor brzine je hipotenuza, a krakovi su x i y komponente
            ballSpeedX = speed * Math.sin(angle);
            ballSpeedY = -speed * Math.cos(angle);
        }
    }
}

// detekcija sudara s ciglom
function checkBrickCollision(previousBallX, previousBallY) {
    for (let i = 0; i < brickRows; i++) {
        for (let j = 0; j < brickColumns; j++) {
            let brick = bricks[i][j];

            // ako je cigla vec ponistena, nema sudara
            if (brick.status === 0) continue;

            // ako loptica dodiruje ciglu
            if (
                ballX <= brick.x + brickWidth &&
                ballX + ballSize >= brick.x &&
                ballY <= brick.y + brickHeight &&
                ballY + ballSize >= brick.y
            ) {
                let { hitVertical, hitSide } = checkCollisionDirection(
                    brick.x,
                    brick.y,
                    brickWidth,
                    brickHeight,
                    previousBallX,
                    previousBallY,
                );

                // ako je pogodak u kut, obrni smjer po obje osi, ubrzaj za 10%
                if (hitSide && hitVertical) {
                    ballSpeedX *= -1;
                    ballSpeedY *= -1;

                    ballSpeedX *= 1.1;
                    ballSpeedY *= 1.1;
                }
                // ako je pogodak u bocnu stranu obrni smjer po x osi
                else if (hitSide) {
                    ballSpeedX *= -1;
                }
                // ako je pogodak u gornju ili donju stranu
                else if (hitVertical) {
                    ballSpeedY *= -1;
                }

                // ponisti ciglu
                brick.status = 0;
                // povecaj rezultat
                score++;

                // po potrebi povecaj highscore
                if (score > highScore) {
                    highScore = score;

                    localStorage.setItem("breakoutHighScore", highScore);
                }
            }
        }
    }
}

// ako korisnik izgubi
function gameOver() {
    // ako loptica izade iz ruba canvasa s donje strane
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

// ako korisnik pobijedi
function gameWon() {
    // ako korisnik razbije sve cigle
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

// resetiranje igre nakon zavrsetka
function resetGame() {
    // ocisti interval i zaustavi loop
    clearInterval(gameInterval);
    gameInterval = null;

    // resetiraj varijable
    score = 0;

    gameStarted = false;
    gameEnded = false;

    // vrati palicu na pocetnu poziciju
    paddleX = (canvas.width - paddleWidth) / 2;

    // vrati lopticu na pocetnu poziciju
    ballX = (canvas.width - ballSize) / 2;
    ballY = canvas.height - 80;

    // resetiraj brzinu loptice
    ballSpeedX = Math.random() < 0.5 ? -ballStartSpeed : ballStartSpeed;
    ballSpeedY = -ballStartSpeed;

    // resetiraj cigle
    initializeBricks();

    // ocisti canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // prikazi pocetni ekran
    startGame();
}

// ponavljajuca petlja igrice
function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let previousBallX = ballX;
    let previousBallY = ballY;

    // pomicanje palice i loptice
    movePaddle();
    moveBall();

    // provjera svih sudara
    checkPaddleCollision(previousBallX, previousBallY);
    checkWallCollision();
    checkBrickCollision(previousBallX, previousBallY);

    // provjeri jel korisnik pobijedio/izgubio
    gameWon();
    gameOver();

    // po potrebi zaustavi igru (pobjeda/poraz)
    if (gameEnded) {
        clearInterval(gameInterval);
        gameInterval = null;
        return;
    }

    // nacrtaj sve elemente igre
    drawBricks();
    drawPaddle();
    drawBall();

    // prikaz bodova
    showStats();
}

startGame();
