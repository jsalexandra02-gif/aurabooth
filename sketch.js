const BLENDS = [
  { name: "cosmic", c: [[70, 255, 170], [255, 80, 230], [120, 135, 255]] },
  { name: "fire", c: [[255, 55, 85], [255, 135, 60], [255, 225, 55]] },
  { name: "ocean", c: [[60, 100, 255], [210, 75, 255], [45, 240, 235]] },
  { name: "rose", c: [[255, 70, 155], [255, 175, 205], [190, 85, 255]] },
  { name: "forest", c: [[55, 255, 140], [145, 255, 115], [35, 190, 100]] },
  { name: "dusk", c: [[170, 70, 255], [255, 115, 90], [255, 70, 170]] }
];

const PRESETS = [
  { name: "calm", blend: 2, intensity: 0.9, vibration: 0.18, opacity: 0.9 },
  { name: "joy", blend: 1, intensity: 1.0, vibration: 0.55, opacity: 0.98 },
  { name: "tender", blend: 3, intensity: 0.95, vibration: 0.28, opacity: 0.92 },
  { name: "charged", blend: 5, intensity: 1.0, vibration: 0.78, opacity: 1.0 },
  { name: "grounded", blend: 4, intensity: 0.88, vibration: 0.22, opacity: 0.9 },
  { name: "cosmic", blend: 0, intensity: 1.0, vibration: 0.45, opacity: 0.96 }
];

const NAV = [
  { icon: "◉", label: "camera" },
  { icon: "◐", label: "aura" },
  { icon: "≋", label: "adjust" },
  { icon: "✦", label: "effects" }
];

const NAV_W = 72;
const PANEL_W = 290;
const STATUS_H = 44;
const PAD = 16;

const S = {
  t: 0,
  camActive: false,
  camStream: null,
  intensity: 0.88,
  vibration: 0.45,
  auraOpacity: 0.95,
  blend: 0,
  activeNav: 0
};

let auraG;
let camVid;
let camBtn;

const homeBtn = document.getElementById("home-btn");

homeBtn.addEventListener("click", () => {
  document.getElementById("landing-page").style.display = "flex";

  showNotif("✦ returned home");
});

window.addEventListener("load", () => {
  camVid = document.getElementById("cam-src");
  camBtn = document.getElementById("cam-btn");

  buildBlendSwatches();
  buildEmotionPresets();
  wireSliders();
  wireCamera();
  wireCapture();
  wireLandingPage();
});

function wireLandingPage() {
  const landingPage = document.getElementById("landing-page");
  const enterBtn = document.getElementById("enter-btn");

  enterBtn.addEventListener("click", () => {
    landingPage.style.display = "none";
    showNotif("✦ welcome to aura booth");
  });
}

function buildBlendSwatches() {
  const blendGrid = document.getElementById("blend-grid");

  BLENDS.forEach((b, i) => {
    const sw = document.createElement("div");
    sw.className = "swatch" + (i === 0 ? " active" : "");
    sw.title = b.name;

    const [r1, g1, b1] = b.c[0];
    const [r2, g2, b2] = b.c[1];

    sw.style.background = `radial-gradient(circle at 38% 42%, rgb(${r1},${g1},${b1}), rgb(${r2},${g2},${b2}))`;

    sw.addEventListener("click", () => {
      document.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
      sw.classList.add("active");
      S.blend = i;
      showNotif(`✦ ${b.name} aura blend`);
    });

    blendGrid.appendChild(sw);
  });
}

function buildEmotionPresets() {
  const grid = document.getElementById("preset-grid");

  PRESETS.forEach((preset, i) => {
    const btn = document.createElement("button");
    btn.className = "preset-btn" + (i === 5 ? " active" : "");
    btn.textContent = preset.name;

    btn.addEventListener("click", () => {
      document.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      applyPreset(preset);
    });

    grid.appendChild(btn);
  });
}

function applyPreset(preset) {
  S.blend = preset.blend;
  S.intensity = preset.intensity;
  S.vibration = preset.vibration;
  S.auraOpacity = preset.opacity;

  document.getElementById("sl-intensity").value = Math.round(preset.intensity * 100);
  document.getElementById("sl-vibration").value = Math.round(preset.vibration * 100);
  document.getElementById("sl-opacity").value = Math.round(preset.opacity * 100);

  updateSliderLabels();

  document.querySelectorAll(".swatch").forEach((sw, index) => {
    sw.classList.toggle("active", index === preset.blend);
  });

  showNotif(`✦ ${preset.name} aura selected`);
}

function wireSliders() {
  ["sl-intensity", "sl-vibration", "sl-opacity"].forEach(id => {
    document.getElementById(id).addEventListener("input", () => {
      S.intensity = document.getElementById("sl-intensity").value / 100;
      S.vibration = document.getElementById("sl-vibration").value / 100;
      S.auraOpacity = document.getElementById("sl-opacity").value / 100;

      document.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));

      updateSliderLabels();
    });
  });

  updateSliderLabels();
}

function updateSliderLabels() {
  const intensity = Math.round(S.intensity * 100);
  const vibration = Math.round(S.vibration * 100);
  const opacity = Math.round(S.auraOpacity * 100);

  document.getElementById("lbl-intensity").textContent = intensity + "%";
  document.getElementById("lbl-opacity").textContent = opacity + "%";

  document.getElementById("lbl-vibration").textContent =
    vibration < 33 ? "calm" : vibration < 66 ? "medium" : "intense";

  updateSliderBackground("sl-intensity", intensity);
  updateSliderBackground("sl-vibration", vibration);
  updateSliderBackground("sl-opacity", opacity);
}

function updateSliderBackground(id, pct) {
  const sl = document.getElementById(id);
  sl.style.background = `linear-gradient(to right, rgba(255,150,210,0.75) ${pct}%, rgba(220,150,255,0.22) ${pct}%)`;
}

function wireCamera() {
  camBtn.addEventListener("click", async () => {
    if (!S.camActive) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false
        });

        camVid.srcObject = stream;
        await camVid.play();

        S.camStream = stream;
        S.camActive = true;

        camBtn.textContent = "◉ disable camera";
        camBtn.classList.add("on");

        showNotif("✦ camera enabled");
      } catch (e) {
        showNotif("camera access denied or unavailable");
        console.error(e);
      }
    } else {
      if (S.camStream) {
        S.camStream.getTracks().forEach(track => track.stop());
      }

      camVid.srcObject = null;
      S.camActive = false;

      camBtn.textContent = "◎ enable camera";
      camBtn.classList.remove("on");

      showNotif("camera disabled");
    }
  });
}

function wireCapture() {
  document.getElementById("capture-btn").addEventListener("click", captureAura);
}

function handleNavClick(index) {
  if (index === 0) {
    document.getElementById("cam-btn").click();
  }

  if (index === 1) {
    S.blend = (S.blend + 1) % BLENDS.length;

    document.querySelectorAll(".swatch").forEach((sw, i) => {
      sw.classList.toggle("active", i === S.blend);
    });

    document.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));

    showNotif(`✦ ${BLENDS[S.blend].name} aura blend`);
  }

  if (index === 2) {
    const randomIntensity = Math.random() * 0.25 + 0.75;
    const randomVibration = Math.random() * 0.45 + 0.25;
    const randomOpacity = Math.random() * 0.15 + 0.85;

    S.intensity = randomIntensity;
    S.vibration = randomVibration;
    S.auraOpacity = randomOpacity;

    document.getElementById("sl-intensity").value = Math.round(S.intensity * 100);
    document.getElementById("sl-vibration").value = Math.round(S.vibration * 100);
    document.getElementById("sl-opacity").value = Math.round(S.auraOpacity * 100);

    document.querySelectorAll(".preset-btn").forEach(b => b.classList.remove("active"));

    updateSliderLabels();
    showNotif("≋ aura adjusted");
  }

  if (index === 3) {
    const randomPreset = PRESETS[Math.floor(Math.random() * PRESETS.length)];

    document.querySelectorAll(".preset-btn").forEach(btn => {
      btn.classList.toggle("active", btn.textContent === randomPreset.name);
    });

    applyPreset(randomPreset);
    showNotif(`✦ ${randomPreset.name} effect`);
  }
}

function drawVibWave(t) {
  const vibCv = document.getElementById("vib-wave");
  const vibCtx = vibCv.getContext("2d");

  const w = vibCv.offsetWidth || 200;
  const h = 34;

  vibCv.width = w;
  vibCv.height = h;

  vibCtx.clearRect(0, 0, w, h);

  const amp = 7 + S.vibration * 9;
  const freq = 0.05 + S.vibration * 0.07;
  const spd = 2 + S.vibration * 4;

  vibCtx.beginPath();
  vibCtx.strokeStyle = "rgba(255,150,220,0.75)";
  vibCtx.lineWidth = 1.5;

  for (let x = 0; x <= w; x += 3) {
    const y = h / 2 + Math.sin(x * freq + t * spd) * amp;
    x === 0 ? vibCtx.moveTo(x, y) : vibCtx.lineTo(x, y);
  }

  vibCtx.stroke();
}

function captureAura() {
  const flashEl = document.getElementById("flash");

  flashEl.style.transition = "none";
  flashEl.style.opacity = "0.85";

  requestAnimationFrame(() => {
    setTimeout(() => {
      flashEl.style.transition = "opacity 0.45s";
      flashEl.style.opacity = "0";
    }, 80);
  });

  const p5cv = document.getElementById("defaultCanvas0");

  if (!p5cv) {
    showNotif("canvas not ready");
    return;
  }

  const pw = p5cv.width - NAV_W - PANEL_W - PAD * 2;
  const ph = p5cv.height - STATUS_H - PAD * 2;
  const srcX = NAV_W + PAD;
  const srcY = PAD;

  const oc = document.createElement("canvas");
  oc.width = pw;
  oc.height = ph;

  const octx = oc.getContext("2d");
  octx.drawImage(p5cv, srcX, srcY, pw, ph, 0, 0, pw, ph);

  octx.font = '12px "Space Mono", monospace';
  octx.fillStyle = "rgba(255,220,245,0.65)";
  octx.fillText("✦ aura booth", 14, ph - 14);

  const link = document.createElement("a");
  const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);

  link.download = `aura-${ts}.png`;
  link.href = oc.toDataURL("image/png");
  link.click();

  showNotif("✦ aura captured");
}

function showNotif(msg) {
  const el = document.getElementById("notif");
  el.textContent = msg;
  el.classList.add("show");

  setTimeout(() => {
    el.classList.remove("show");
  }, 2600);
}

new p5(function(p) {
  p.setup = function() {
    const cv = p.createCanvas(p.windowWidth, p.windowHeight);
    cv.elt.style.position = "fixed";
    cv.elt.style.top = "0";
    cv.elt.style.left = "0";
    cv.elt.style.zIndex = "0";

    p.textFont("Space Mono");
    auraG = p.createGraphics(pvW(), pvH());
  };

  p.windowResized = function() {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
    auraG = p.createGraphics(pvW(), pvH());
  };

  function pvX() {
    return NAV_W + PAD;
  }

  function pvY() {
    return PAD;
  }

  function pvW() {
    return p.width - NAV_W - PANEL_W - PAD * 2;
  }

  function pvH() {
    return p.height - STATUS_H - PAD * 2;
  }

  p.draw = function() {
    S.t += 0.01 + S.vibration * 0.018;

    p.background(64, 72, 145);

    drawBgGlow();
    drawSideNav();
    drawPreview();
    drawStatusBar();
    drawVibWave(S.t);
  };
  
function drawVideoCover(video, x, y, w, h) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;

  if (!vw || !vh) return;

  const videoRatio = vw / vh;
  const frameRatio = w / h;

  let sx = 0;
  let sy = 0;
  let sw = vw;
  let sh = vh;

  if (videoRatio > frameRatio) {
    sw = vh * frameRatio;
    sx = (vw - sw) / 2;
  } else {
    sh = vw / frameRatio;
    sy = (vh - sh) / 2;
  }

  p.drawingContext.drawImage(video, sx, sy, sw, sh, x, y, w, h);
}
  function drawBgGlow() {
    p.drawingContext.filter = "blur(55px)";
    p.noStroke();

    p.fill(110, 120, 220, 55);
    p.ellipse(p.width * 0.38, p.height * 0.45, 560, 440);

    p.fill(190, 110, 230, 35);
    p.ellipse(p.width * 0.72, p.height * 0.42, 440, 370);

    p.drawingContext.filter = "none";
  }

  function drawSideNav() {
    p.noStroke();
    p.fill(0, 0, 0, 22);
    p.rect(0, 0, NAV_W, p.height);

    p.stroke(215, 160, 255, 38);
    p.strokeWeight(1);
    p.line(NAV_W, 0, NAV_W, p.height);

    p.noStroke();
    p.fill(255, 125, 190);
    p.ellipse(22, 22, 7);

    p.fill(255, 220, 245, 130);
    p.textSize(10);
    p.textAlign(p.CENTER, p.CENTER);
    p.text("osc", NAV_W / 2, 38);

    const sy = 118;
    const gap = 88;

    NAV.forEach((item, i) => {
      const x = NAV_W / 2;
      const y = sy + i * gap;
      const act = S.activeNav === i;

      if (act) {
        p.noStroke();
        p.fill(255, 160, 230, 24);
        p.rect(8, y - 28, NAV_W - 16, 56, 12);
      }

      p.noFill();
      p.stroke(255, 190, 235, act ? 155 : 50);
      p.strokeWeight(1);
      p.ellipse(x, y, 42);

      p.noStroke();
      p.fill(255, 205, 235, act ? 240 : 155);
      p.textSize(20);
      p.textAlign(p.CENTER, p.CENTER);
      p.text(item.icon, x, y - 1);

      p.fill(255, 220, 245, act ? 195 : 120);
      p.textSize(10);
      p.text(item.label, x, y + 27);
    });
  }

  function drawPreview() {
    const px = pvX();
    const py = pvY();
    const pw = pvW();
    const ph = pvH();

    p.noFill();
    p.stroke(215, 160, 255, 130);
    p.strokeWeight(1.5);
    p.rect(px, py, pw, ph, 16);

    p.drawingContext.save();
    clipRoundedRect(px, py, pw, ph, 16);

    if (S.camActive && camVid && camVid.readyState >= 2 && !camVid.paused) {
      p.drawingContext.save();
      p.drawingContext.translate(px + pw, py);
      p.drawingContext.scale(-1, 1);
      drawVideoCover(camVid, 0, 0, pw, ph);

p.drawingContext.restore();
      p.drawingContext.restore();
    } else {
      p.noStroke();
      p.fill(28, 34, 88, 210);
      p.rect(px, py, pw, ph);

      p.fill(255, 220, 245, 65);
      p.textSize(34);
      p.textAlign(p.CENTER, p.CENTER);
      p.text("◎", px + pw / 2, py + ph / 2 - 20);

      p.textSize(13);
      p.fill(255, 220, 245, 50);
      p.text("enable camera to begin", px + pw / 2, py + ph / 2 + 18);
    }

    renderAura(px, py, pw, ph);

    p.drawingContext.restore();
  }

  function clipRoundedRect(x, y, w, h, r) {
    const dc = p.drawingContext;

    dc.beginPath();
    dc.moveTo(x + r, y);
    dc.lineTo(x + w - r, y);
    dc.quadraticCurveTo(x + w, y, x + w, y + r);
    dc.lineTo(x + w, y + h - r);
    dc.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    dc.lineTo(x + r, y + h);
    dc.quadraticCurveTo(x, y + h, x, y + h - r);
    dc.lineTo(x, y + r);
    dc.quadraticCurveTo(x, y, x + r, y);
    dc.closePath();
    dc.clip();
  }

  function renderAura(px, py, pw, ph) {
    if (auraG.width !== pw || auraG.height !== ph) {
      auraG = p.createGraphics(pw, ph);
    }

    const g = auraG;
    g.clear();

    const bl = BLENDS[S.blend];
    const cx = pw / 2;
    const cy = ph / 2;

    const t = S.t;
    const intensity = S.intensity;
    const vibration = S.vibration;
    const opacity = S.auraOpacity;

    const drift = vibration * 28;

    const layers = [
      {
        color: bl.c[0],
        rx: pw * 0.82 * intensity,
        ry: ph * 0.95 * intensity,
        x: cx + Math.sin(t * 0.55) * drift,
        y: cy + Math.cos(t * 0.45) * drift,
        alpha: 0.5 * opacity
      },
      {
        color: bl.c[1],
        rx: pw * 0.72 * intensity,
        ry: ph * 0.82 * intensity,
        x: cx + Math.cos(t * 0.5) * drift,
        y: cy + Math.sin(t * 0.65) * drift,
        alpha: 0.55 * opacity
      },
      {
        color: bl.c[2],
        rx: pw * 0.58 * intensity,
        ry: ph * 0.72 * intensity,
        x: cx + Math.sin(t * 0.85) * drift,
        y: cy + Math.cos(t * 0.7) * drift,
        alpha: 0.48 * opacity
      },
      {
        color: bl.c[0],
        rx: pw * 0.45 * intensity,
        ry: ph * 0.55 * intensity,
        x: cx + Math.cos(t * 0.95) * drift * 0.6,
        y: cy + Math.sin(t * 0.8) * drift * 0.6,
        alpha: 0.35 * opacity
      }
    ];

    g.drawingContext.filter = `blur(${Math.round(pw * 0.075)}px)`;

    for (const L of layers) {
      const [r, green, b] = L.color;

      const grad = g.drawingContext.createRadialGradient(
        L.x,
        L.y,
        0,
        L.x,
        L.y,
        Math.max(L.rx, L.ry)
      );

      grad.addColorStop(0, `rgba(${r}, ${green}, ${b}, ${L.alpha})`);
      grad.addColorStop(0.45, `rgba(${r}, ${green}, ${b}, ${L.alpha * 0.65})`);
      grad.addColorStop(1, `rgba(${r}, ${green}, ${b}, 0)`);

      g.drawingContext.fillStyle = grad;
      g.drawingContext.beginPath();
      g.drawingContext.ellipse(L.x, L.y, L.rx, L.ry, 0, 0, Math.PI * 2);
      g.drawingContext.fill();
    }

    g.drawingContext.filter = "none";

    p.image(g, px, py, pw, ph);
  }

  function drawStatusBar() {
    const sy = p.height - STATUS_H;

    p.noStroke();
    p.fill(0, 0, 0, 18);
    p.rect(NAV_W, sy, p.width - NAV_W - PANEL_W, STATUS_H);

    p.stroke(215, 160, 255, 28);
    p.strokeWeight(1);
    p.line(NAV_W, sy, p.width - PANEL_W, sy);

    p.noStroke();
    p.fill(255, 220, 245, 100);
    p.textSize(11);
    p.textAlign(p.LEFT, p.CENTER);
    p.text("be present. be real. be you.", NAV_W + 18, sy + STATUS_H / 2);

    p.fill(255, 220, 245, 80);
    p.textSize(14);
    p.textAlign(p.RIGHT, p.CENTER);
    p.text("?  ⚙", p.width - PANEL_W - 18, sy + STATUS_H / 2);
  }

  p.mousePressed = function() {
    const sy = 118;
    const gap = 88;

    NAV.forEach((_, i) => {
      if (p.dist(p.mouseX, p.mouseY, NAV_W / 2, sy + i * gap) < 24) {
        S.activeNav = i;
        handleNavClick(i);
      }
    });
  };

  p.mouseMoved = function() {
    const sy = 118;
    const gap = 88;

    const onNav = NAV.some((_, i) => {
      return p.dist(p.mouseX, p.mouseY, NAV_W / 2, sy + i * gap) < 24;
    });

    p.cursor(onNav ? "pointer" : "default");
  };
});