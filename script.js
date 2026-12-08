const field = document.getElementById('field');
const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const bestEl = document.getElementById('best');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const overlay = document.getElementById('overlay');
const resultText = document.getElementById('resultText');
const restartBtn = document.getElementById('restartBtn');

let score = 0;
let running = false;
let spawnTimer = null;
let speedUpTimer = null;

let best = Number(localStorage.getItem('snowBestV2') || 0);
bestEl.textContent = best;

const symbols = ['❄️', '❄️', '❄️', '⭐', '🎁'];
const bombSymbol = '💥';

// --- ЗВУК ---
let audioCtx = null;
function playSound(freqStart, freqEnd, type = 'sine') {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freqEnd, audioCtx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
  } catch (e) {}
}

function random(min, max) {
  return Math.random() * (max - min) + min;
}

// Переменные скорости
let currentDurationMin = 4;
let currentDurationMax = 7;
let currentSpawnRate = 800;

function spawn() {
  if (!running) return;
  const flake = document.createElement('div');
  flake.className = 'snowflake';
  
  // 20% шанс, что это бомба
  const isBomb = Math.random() < 0.2;
  
  if (isBomb) {
    flake.textContent = bombSymbol;
    flake.style.filter = 'drop-shadow(0 0 12px #ff0000)'; // Красное свечение
  } else {
    flake.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    flake.style.filter = 'drop-shadow(0 0 8px #bde4ff)'; // Голубое свечение
  }

  flake.style.left = random(0, 92) + '%';
  const duration = random(currentDurationMin, currentDurationMax);
  flake.style.animationDuration = duration + 's';
  flake.style.fontSize = random(32, 48) + 'px';

  flake.addEventListener('click', () => {
    if (!running) return;
    
    if (isBomb) {
      playSound(300, 50, 'sawtooth'); // Звук взрыва (грубый)
      score = Math.max(0, score - 3); // Минус 3 очка, но не ниже нуля
      scoreEl.textContent = score;
      field.style.backgroundColor = 'rgba(255, 0, 0, 0.2)'; // Вспышка экрана
      setTimeout(() => field.style.backgroundColor = 'rgba(255,255,255,0.06)', 100);
    } else {
      playSound(800, 1200, 'sine'); // Приятный звук
      score++;
      scoreEl.textContent = score;
    }
    flake.remove();
  });

  flake.addEventListener('animationend', () => flake.remove());
  field.appendChild(flake);
}

function startGame() {
  if (running) return;
  running = true;
  score = 0;
  scoreEl.textContent = '0';
  field.innerHTML = '';
  
  startBtn.style.display = 'none';
  stopBtn.style.display = 'inline-block';
  overlay.classList.add('hidden');
  
  currentDurationMin = 4;
  currentDurationMax = 7;
  currentSpawnRate = 800;

  spawnTimer = setInterval(spawn, currentSpawnRate);
  spawn();

  // Ускорение каждые 10 секунд
  speedUpTimer = setInterval(() => {
    if (currentDurationMin > 1.5) {
      currentDurationMin -= 0.5;
      currentDurationMax -= 0.5;
      currentSpawnRate = Math.max(300, currentSpawnRate - 100); // Спавн чаще
      clearInterval(spawnTimer);
      spawnTimer = setInterval(spawn, currentSpawnRate);
    }
  }, 10000);
}

function endGame() {
  running = false;
  clearInterval(spawnTimer);
  clearInterval(speedUpTimer);
  field.innerHTML = '';
  
  startBtn.style.display = 'inline-block';
  stopBtn.style.display = 'none';

  if (score > best) {
    best = score;
    localStorage.setItem('snowBestV2', best);
    bestEl.textContent = best;
    resultText.textContent = `🏆 Новый рекорд: ${score}! Отличная реакция!`;
  } else {
    resultText.textContent = `Твой счёт: ${score}. Рекорд: ${best}. Попробуй побить!`;
  }

  overlay.classList.remove('hidden');
}

startBtn.addEventListener('click', startGame);
stopBtn.addEventListener('click', endGame);
restartBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  startGame();
});