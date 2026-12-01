const videoEl = document.getElementById("video");
const canvasEl = document.getElementById("canvas");
const ctx = canvasEl.getContext("2d");
const estadoEl = document.getElementById("estado");

const pose = new Pose({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
});

pose.setOptions({
  modelComplexity: 1,
  smoothLandmarks: true,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
});

function calcularAngulo(a, b, c) {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);
  if (angle > 180.0) angle = 360.0 - angle;
  return angle;
}

pose.onResults((results) => {
  ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  if (results.image) {
    ctx.drawImage(results.image, 0, 0, canvasEl.width, canvasEl.height);
  }

  const lm = results.poseLandmarks;
  if (!lm) return;

  // Usamos el lado izquierdo (11=hombro, 23=cadera, 7=oreja) o derecho (12, 24, 8)
  const oreja = lm[7];
  const hombro = lm[11];
  const cadera = lm[23];

  if (oreja && hombro && cadera) {
    const angulo = calcularAngulo(oreja, hombro, cadera);
    // Ajusta este umbral según tu cámara y postura real
    const estaRecta = angulo > 150;

    estadoEl.textContent = estaRecta
      ? `Espalda recta (ángulo: ${angulo.toFixed(0)}°)`
      : `¡Endereza la espalda! (ángulo: ${angulo.toFixed(0)}°)`;
    estadoEl.className = estaRecta ? "bien" : "mal";

    // Dibujar puntos clave
    ctx.fillStyle = estaRecta ? "#28a745" : "#dc3545";
    for (const pt of [oreja, hombro, cadera]) {
      ctx.beginPath();
      ctx.arc(pt.x * canvasEl.width, pt.y * canvasEl.height, 8, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
});

const camera = new Camera(videoEl, {
  onFrame: async () => {
    await pose.send({ image: videoEl });
  },
  width: 640,
  height: 480,
});

camera.start();