const canvas = document.getElementById("normCanvas");
const ctx = canvas.getContext("2d");
const canvasWrapper = document.querySelector(".canvas-wrapper");
const legendEl = document.querySelector(".legend");

const pSlider = document.getElementById("pSlider");
const pValue = document.getElementById("pValue");
const cValEl = document.getElementById("cVal");
const CValEl = document.getElementById("CVal");
const inclusionTextEl = document.getElementById("inclusionText");
const toggleInclusions = document.getElementById("toggleInclusions");
const toggleExtrema = document.getElementById("toggleExtrema");
const presetButtons = document.querySelectorAll(".presets button");

let WIDTH = 500;
let HEIGHT = 500;
let CENTER_X = WIDTH / 2;
let CENTER_Y = HEIGHT / 2;
let SCALE = 150;

// масштабування полотна під висоту вікна браузера
function resizeCanvas() {
  const wrapperStyle = getComputedStyle(canvasWrapper);
  const padY = parseFloat(wrapperStyle.paddingTop) + parseFloat(wrapperStyle.paddingBottom);
  const padX = parseFloat(wrapperStyle.paddingLeft) + parseFloat(wrapperStyle.paddingRight);

  const availHeight = canvasWrapper.clientHeight - padY - legendEl.offsetHeight - 16;
  const availWidth = canvasWrapper.clientWidth - padX;
  const size = Math.max(280, Math.min(availWidth, availHeight));

  canvas.width = size;
  canvas.height = size;
  WIDTH = size;
  HEIGHT = size;
  CENTER_X = WIDTH / 2;
  CENTER_Y = HEIGHT / 2;
  SCALE = size * 0.30;

  render();
}

// p-норми вектора (x, y)
function pNorm(x, y, p) {
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  if (p >= 20) {
    return Math.max(ax, ay);
  }
  return Math.pow(Math.pow(ax, p) + Math.pow(ay, p), 1 / p);
}

// c = min_{S^1} ||x||_p та C = max_{S^1} ||x||_p у R^2
function getEquivalenceConstants(p) {
  if (p >= 20) {
    return {
      c: Math.SQRT1_2,
      C: 1.0,
      isInf: true
    };
  }
  if (p < 2) {
    return {
      c: 1.0,
      C: Math.pow(2, 1 / p - 0.5),
      isInf: false
    };
  }
  return {
    c: Math.pow(2, 1 / p - 0.5),
    C: 1.0,
    isInf: false
  };
}

function drawGridAndAxes() {
  ctx.save();
  ctx.strokeStyle = "#242428";
  ctx.lineWidth = 1;

  const step = SCALE / 2;
  for (let x = CENTER_X % step; x < WIDTH; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  for (let y = CENTER_Y % step; y < HEIGHT; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }

  // координатні осі
  ctx.strokeStyle = "#48484e";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, CENTER_Y);
  ctx.lineTo(WIDTH, CENTER_Y);
  ctx.moveTo(CENTER_X, 0);
  ctx.lineTo(CENTER_X, HEIGHT);
  ctx.stroke();

  ctx.fillStyle = "#8e8e93";
  ctx.font = "12px sans-serif";
  ctx.fillText("1", CENTER_X + SCALE + 4, CENTER_Y + 14);
  ctx.fillText("-1", CENTER_X - SCALE - 16, CENTER_Y + 14);
  ctx.fillText("1", CENTER_X + 6, CENTER_Y - SCALE - 4);
  ctx.fillText("-1", CENTER_X + 6, CENTER_Y + SCALE + 14);
  ctx.fillText("x₁", WIDTH - 20, CENTER_Y - 8);
  ctx.fillText("x₂", CENTER_X + 8, 16);

  ctx.restore();
}

function drawEuclideanCircle(radius, strokeColor, fillColor, lineWidth, dashed = false) {
  ctx.save();
  ctx.beginPath();
  if (dashed) {
    ctx.setLineDash([5, 5]);
  }
  ctx.arc(CENTER_X, CENTER_Y, radius * SCALE, 0, Math.PI * 2);
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  ctx.restore();
}

function drawPNormBall(p) {
  ctx.save();
  ctx.beginPath();
  const steps = 720;

  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const ux = Math.cos(theta);
    const uy = Math.sin(theta);
    const normVal = pNorm(ux, uy, p);
    const r = 1 / normVal;

    const px = CENTER_X + r * ux * SCALE;
    const py = CENTER_Y - r * uy * SCALE;

    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }

  ctx.closePath();
  ctx.fillStyle = "rgba(161, 217, 184, 0.24)";
  ctx.fill();
  ctx.strokeStyle = "#80cfa0";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

function drawExtremaPoints(p) {
  const axisAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
  const diagAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];

  const minAngles = p < 2 ? axisAngles : diagAngles;
  const maxAngles = p < 2 ? diagAngles : axisAngles;

  ctx.save();

  minAngles.forEach((angle) => {
    const x = CENTER_X + Math.cos(angle) * SCALE;
    const y = CENTER_Y - Math.sin(angle) * SCALE;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#f4a59e";
    ctx.fill();
    ctx.strokeStyle = "#161618";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });

  if (Math.abs(p - 2) > 0.05) {
    maxAngles.forEach((angle) => {
      const x = CENTER_X + Math.cos(angle) * SCALE;
      const y = CENTER_Y - Math.sin(angle) * SCALE;
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#9ecae1";
      ctx.fill();
      ctx.strokeStyle = "#161618";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
  }

  ctx.restore();
}

function render() {
  const p = parseFloat(pSlider.value);
  const { c, C, isInf } = getEquivalenceConstants(p);

  pValue.textContent = isInf ? "p = ∞" : `p = ${p.toFixed(1)}`;
  cValEl.textContent = c.toFixed(3);
  CValEl.textContent = C.toFixed(3);

  const innerR = (1 / C).toFixed(2);
  const outerR = (1 / c).toFixed(2);
  const normLabel = isInf ? "∞" : p.toFixed(1);
  inclusionTextEl.textContent = `B₂(0, ${innerR}) ⊆ B_${normLabel}(0, 1) ⊆ B₂(0, ${outerR})`;

  presetButtons.forEach((btn) => {
    const btnP = parseFloat(btn.dataset.p);
    btn.classList.toggle("active", Math.abs(btnP - p) < 0.05);
  });

  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawGridAndAxes();

  if (toggleInclusions.checked) {
    drawEuclideanCircle(1 / c, "#9ecae1", "rgba(158, 202, 225, 0.16)", 1.6, false);
  }

  drawPNormBall(p);

  if (toggleInclusions.checked) {
    drawEuclideanCircle(1 / C, "#f4a59e", "rgba(244, 165, 158, 0.25)", 1.6, false);
  }

  drawEuclideanCircle(1.0, "#d4d4d8", null, 1.5, true);

  if (toggleExtrema.checked) {
    drawExtremaPoints(p);
  }
}

pSlider.addEventListener("input", render);
toggleInclusions.addEventListener("change", render);
toggleExtrema.addEventListener("change", render);

presetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    pSlider.value = btn.dataset.p;
    render();
  });
});

window.addEventListener("resize", resizeCanvas);
resizeCanvas();