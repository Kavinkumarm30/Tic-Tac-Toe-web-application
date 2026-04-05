// Enhanced Tic Tac Toe with Score, Themes, Animations, Sounds

let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let gameActive = true;
let scores = JSON.parse(localStorage.getItem('tictactoeScores')) || {x: 0, o: 0, draws: 0};

const statusText = document.getElementById("status");
const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");
const scoreDraws = document.getElementById("scoreDraws");
const cells = document.querySelectorAll(".cell");
const resetBtn = document.getElementById("resetBtn");
const themeBtn = document.getElementById("themeBtn");
const resetScoreBtn = document.getElementById("resetScoreBtn");

const winConditions = [
    [0,1,2], [3,4,5], [6,7,8], 
    [0,3,6], [1,4,7], [2,5,8], 
    [0,4,8], [2,4,6]
];

let audioContext;

function initAudio() {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
}

function playSound(frequency, duration, type = 'sine') {
    if (!audioContext) initAudio();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

function updateScores() {
    scoreX.textContent = `X: ${scores.x}`;
    scoreO.textContent = `O: ${scores.o}`;
    scoreDraws.textContent = `Draws: ${scores.draws}`;
    localStorage.setItem('tictactoeScores', JSON.stringify(scores));
}

function showConfetti() {
    // Simple canvas confetti
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '1000';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#ffe66d'];
    const pieces = [];
    for (let i = 0; i < 100; i++) {
        pieces.push({
            x: Math.random() * canvas.width,
            y: canvas.height,
            vx: (Math.random() - 0.5) * 10,
            vy: -(Math.random() * 10 + 5),
            size: Math.random() * 5 + 2,
            color: colors[Math.floor(Math.random() * colors.length)],
            rotation: Math.random() * 360,
            vr: (Math.random() - 0.5) * 10
        });
    }
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1;
            p.rotation += p.vr;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation * Math.PI / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
        });
        if (pieces.some(p => p.y < canvas.height)) {
            requestAnimationFrame(animate);
        } else {
            document.body.removeChild(canvas);
        }
    }
    animate();
}

cells.forEach((cell, index) => {
    cell.addEventListener("click", () => handleClick(index));
});

resetBtn.addEventListener("click", resetGame);
themeBtn.addEventListener("click", toggleTheme);
resetScoreBtn.addEventListener("click", resetScores);

let currentTheme = 'default';
function toggleTheme() {
    const themes = ['default', 'dark', 'ocean'];
    const idx = themes.indexOf(currentTheme);
    currentTheme = themes[(idx + 1) % themes.length];
    document.body.className = `theme-${currentTheme}`;
    themeBtn.textContent = `Theme: ${currentTheme.charAt(0).toUpperCase() + currentTheme.slice(1)}`;
}

function resetScores() {
    scores = {x: 0, o: 0, draws: 0};
    updateScores();
}

function handleClick(index) {
    if (board[index] !== "" || !gameActive) return;

    playSound(440, 0.1); // Click sound

    board[index] = currentPlayer;
    cells[index].innerText = currentPlayer;
    cells[index].classList.add(currentPlayer.toLowerCase(), 'animate-fill');

    checkWinner();
}

function checkWinner() {
    let winner = null;
    let winLine = null;

    for (let condition of winConditions) {
        const [a, b, c] = condition;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            winner = board[a];
            winLine = condition;
            break;
        }
    }

    if (winner) {
        statusText.innerText = `Player ${winner} Wins! 🎉`;
        statusText.classList.add("winner");
        scores[winner.toLowerCase()]++;
        updateScores();
        playSound(523, 0.5, 'square'); // Win fanfare
        showConfetti();
        if (winLine) highlightWinLine(winLine);
        gameActive = false;
        return;
    }

    if (!board.includes("")) {
        statusText.innerText = "It's a Draw! 🤝";
        statusText.classList.add("draw");
        scores.draws++;
        updateScores();
        playSound(220, 0.3, 'sawtooth'); // Draw buzz
        gameActive = false;
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";
    statusText.innerText = `Player ${currentPlayer}'s Turn`;
    statusText.classList.remove("winner", "draw");
}

function highlightWinLine(line) {
    line.forEach(idx => {
        cells[idx].classList.add('win-glow');
    });
}

function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    gameActive = true;
    currentPlayer = "X";
    statusText.innerText = "Player X's Turn";
    statusText.classList.remove("winner", "draw");

    cells.forEach(cell => {
        cell.innerText = "";
        cell.classList.remove("x", "o", "animate-fill", "win-glow");
    });
}

// Init
updateScores();
themeBtn.textContent = "Theme: Default";
playSound(0, 0); // Init audio
