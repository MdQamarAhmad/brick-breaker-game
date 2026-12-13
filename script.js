let canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");

let musicAudio = new Audio("./Audio/audio.mp3");
let musicCollide = new Audio("./Audio/collide.wav");
let musicGameover = new Audio("./Audio/gameover.wav");
let musicWin = new Audio("./Audio/win.wav");

musicAudio.loop = true;
musicAudio.volume = 0.5;
musicCollide.volume = 0.5;
musicGameover.volume = 0.5;
musicWin.volume = 0.5;


// ---------- levels ----------
let level = 0;
let brickArr = [
  ["11111111"],
  ["11111111", "11111111"],
  ["10101010", "01010101", "10101010"],
  ["11111111", "10000001", "11111111", "01111110"]
];

let arrTiles = [];

function arrayFun() {
  arrTiles = [];
  let cols = 8;
  let tileW = Math.min(60, (canvas.width - 40 - (cols - 1) * 10) / cols);
  let totalW = cols * tileW + (cols - 1) * 10;
  let startX = (canvas.width - totalW) / 2;

  brickArr[level].forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === "1") {
        arrTiles.push({
          x: startX + c * (tileW + 10),
          y: 90 + r * 30,
          width: tileW,
          height: 20
        });
      }
    }
  });
}

// ---------- game objects ----------
let player = {
  x: 0,
  y: 0,
  width: 160,
  height: 20,
  speed: 20
};

let ball = {
  x: 0,
  y: 0,
  radius: 9,
  start: 0,
  end: Math.PI * 2,
  dx: 4,
  dy: -7
};

let score = 0;
let highScore = Number(localStorage.getItem("highscore")) || 0;
let live = 5;
let gameOver = false;
let won = false;
let isRunning = false;
let isMove = false;
let refId = null;

function placePlayerAndBall() {
  player.x = canvas.width / 2 - player.width / 2;
  player.y = canvas.height - player.height - 25;

  ball.x = canvas.width / 2;
  ball.y = player.y - ball.radius - 2;
  ball.dx = 4;
  ball.dy = -7;
}

placePlayerAndBall();

// ---------- input ----------
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") {
    if (player.x > 20) {
      player.x -= player.speed;
    }
  } else if (e.key === "ArrowRight") {
    if (player.x < canvas.width - player.width - 20) {
      player.x += player.speed;
    }
  }
});

// ---------- collision ----------
function isCollide(a) {
  return (
    a.x < ball.x + ball.radius &&
    a.x + a.width > ball.x - ball.radius &&
    a.y < ball.y + ball.radius &&
    a.y + a.height > ball.y - ball.radius
  );
}

function resetBall() {
  live -= 1;
  placePlayerAndBall();

  if (live <= 0) {
    gameOver = true;
    isRunning = false;
  }
}

function ballCollide() {
  if (ball.y + ball.radius >= canvas.height) {
    resetBall();
  }
}

function tilesCollide() {
  for (let i = arrTiles.length - 1; i >= 0; i--) {
    if (isCollide(arrTiles[i])) {
      musicCollide.currentTime = 0;
      musicCollide.play();
      ball.dy = -ball.dy;
      arrTiles.splice(i, 1);
      score += 1;
      if (score > highScore) {
        highScore = score;
        localStorage.setItem("highscore", highScore);
      }
      break;
    }
  }
}

function moveBall() {
  if (isMove) {
    ball.x += ball.dx;
    ball.y += ball.dy;
  }

  ballCollide();
  tilesCollide();

  if (ball.dy > 0 && isCollide(player)) {
    let hit = (ball.x - (player.x + player.width / 2)) / (player.width / 2);
    ball.dx = hit * 7;
    ball.dy = -7;
    ball.y = player.y - ball.radius - 5;
  }

  if (ball.x + ball.radius >= canvas.width) {
    ball.dx = -Math.abs(ball.dx);
  }
  if (ball.x - ball.radius <= 0) {
    ball.dx = Math.abs(ball.dx);
  }
  if (ball.y - ball.radius <= 50) {
    ball.dy = Math.abs(ball.dy);
    ball.y = 50 + ball.radius;
  }
}

// ---------- drawing (neon style) ----------
function drawBackground() {
  let g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, "#0b0221");
  g.addColorStop(0.6, "#1a0838");
  g.addColorStop(1, "#2d0a4e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // faint grid
  ctx.strokeStyle = "rgba(255, 0, 200, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 50);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 50; y <= canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // glowing border
  ctx.shadowColor = "#00f0ff";
  ctx.shadowBlur = 15;
  ctx.strokeStyle = "#00f0ff";
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, canvas.width, canvas.height);
  ctx.shadowBlur = 0;
}

function drawHUD() {
  ctx.font = "bold 18px 'Courier New', monospace";
  ctx.textBaseline = "middle";
  ctx.shadowBlur = 10;

  ctx.shadowColor = "#ff2fd0";
  ctx.fillStyle = "#ff2fd0";
  ctx.textAlign = "left";
  ctx.fillText(`LIVES ${live}`, 25, 25);

  ctx.shadowColor = "#00f0ff";
  ctx.fillStyle = "#00f0ff";
  ctx.textAlign = "center";
  ctx.fillText(`LEVEL ${level + 1}  |  SCORE ${score}`, canvas.width / 2, 25);

  ctx.shadowColor = "#ffe600";
  ctx.fillStyle = "#ffe600";
  ctx.textAlign = "right";
  ctx.fillText(`BEST ${highScore}`, canvas.width - 25, 25);

  ctx.shadowColor = "#00f0ff";
  ctx.strokeStyle = "#00f0ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 50);
  ctx.lineTo(canvas.width, 50);
  ctx.stroke();

  ctx.shadowBlur = 0;
}

function drawTiles() {
  arrTiles.forEach((t) => {
    // color shifts by row: cyan -> blue -> purple -> pink
    ctx.fillStyle = `hsl(${180 + (t.y - 90) * 3}, 100%, 60%)`;
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.roundRect(t.x, t.y, t.width, t.height, 6);
    ctx.fill();
  });
  ctx.shadowBlur = 0;
}

function drawPlayer() {
  let g = ctx.createLinearGradient(player.x, 0, player.x + player.width, 0);
  g.addColorStop(0, "#00f0ff");
  g.addColorStop(0.5, "#ffffff");
  g.addColorStop(1, "#00f0ff");

  ctx.shadowColor = "#00f0ff";
  ctx.shadowBlur = 20;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(player.x, player.y, player.width, player.height, 10);
  ctx.fill();        
  ctx.shadowBlur = 0;
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, ball.start, ball.end);
  ctx.fillStyle = "#ff2fd0";
  ctx.shadowColor = "#ff2fd0";
  ctx.shadowBlur = 25;
  ctx.fill();
  ctx.shadowBlur = 0;

  // bright core
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius / 2.5, ball.start, ball.end);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.closePath();
}

function renderGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBackground();

  if (gameOver || won) {
    isMove = false;
    (won ? musicWin : musicGameover).play();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 70px 'Courier New', monospace";
    ctx.fillStyle = won ? "#00ff9d" : "#ff2fd0";
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 25;
    ctx.fillText(won ? "YOU WIN!" : "GAME OVER", canvas.width / 2, canvas.height / 2 - 20);

    ctx.font = "20px 'Courier New', monospace";
    ctx.fillStyle = "#00f0ff";
    ctx.shadowColor = "#00f0ff";
    ctx.fillText("Press ENTER to restart", canvas.width / 2, canvas.height / 2 + 40);
    ctx.shadowBlur = 0;
    return;
  }

  drawHUD();
  drawTiles();

  if (arrTiles.length === 0) {
    if (level < brickArr.length - 1) {
      level += 1;
      musicWin.play();
      arrayFun();
      placePlayerAndBall();
    } else {
      won = true;
      isRunning = false;
    }
  }

  drawBall();
  moveBall();
  drawPlayer();

  refId = requestAnimationFrame(renderGame);
}

// ---------- start / restart ----------
function startGame() {
  if (isRunning) return;
  cancelAnimationFrame(refId);

  gameOver = false;
  won = false;
  isRunning = true;
  isMove = true;
  live = 5;
  score = 0;

  arrayFun();
  placePlayerAndBall();

  musicAudio.play().catch(() => {});
  musicAudio.pause();
  renderGame();
}

startGame();

window.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !isRunning) {
    level = 0;
    startGame();
  }
});