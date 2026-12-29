import { CONFIG } from "./config.js";

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));

    if (width === this.width && height === this.height && dpr === this.dpr) {
      return;
    }

    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render(state) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const surfaceY = h * CONFIG.surfaceRatio;

    ctx.clearRect(0, 0, w, h);

    this.drawSky(ctx, w, surfaceY, state.elapsed);
    this.drawOcean(ctx, w, h, surfaceY, state);
    this.drawBubbles(ctx, w, h, surfaceY, state);
    this.drawWaveLine(ctx, w, surfaceY, state.elapsed);
    this.drawCableAndRelic(ctx, w, h, surfaceY, state);
    this.drawVesselAndCapstan(ctx, w, surfaceY, state);
    this.drawTensionBar(ctx, w, h, state);
  }

  drawSky(ctx, w, surfaceY, elapsed) {
    const grad = ctx.createLinearGradient(0, 0, 0, surfaceY);
    grad.addColorStop(0, CONFIG.palette.skyTop);
    grad.addColorStop(1, CONFIG.palette.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, surfaceY + 4);

    // Subtle moon/beacon glow
    const glowX = w * 0.78;
    const glowY = surfaceY * 0.38;
    const pulse = 0.92 + Math.sin(elapsed * 1.1) * 0.08;
    const rad = ctx.createRadialGradient(glowX, glowY, 6, glowX, glowY, 120 * pulse);
    rad.addColorStop(0, "rgba(217, 238, 255, 0.35)");
    rad.addColorStop(1, "rgba(217, 238, 255, 0)");
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(glowX, glowY, 120 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  drawOcean(ctx, w, h, surfaceY, state) {
    const grad = ctx.createLinearGradient(0, surfaceY, 0, h);
    grad.addColorStop(0, CONFIG.palette.seaTop);
    grad.addColorStop(0.42, CONFIG.palette.seaMid);
    grad.addColorStop(1, CONFIG.palette.seaBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, surfaceY, w, h - surfaceY);

    // Faint depth caustic rays
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = CONFIG.palette.cobaltGlow;
    for (let i = 0; i < 4; i++) {
      const baseX = ((i + 0.5) / 4) * w + Math.sin(state.elapsed * 0.4 + i) * 28;
      ctx.beginPath();
      ctx.moveTo(baseX - 24, surfaceY);
      ctx.lineTo(baseX + 24, surfaceY);
      ctx.lineTo(baseX + 110, h);
      ctx.lineTo(baseX - 50, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawBubbles(ctx, w, h, surfaceY, state) {
    const waterHeight = h - surfaceY;
    ctx.save();
    for (const b of state.bubbles) {
      const x =
        b.x * w + Math.sin(state.elapsed * 1.4 + b.drift) * 10;
      const y = surfaceY + b.y * waterHeight;
      ctx.beginPath();
      ctx.arc(x, y, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(217, 238, 255, ${b.alpha})`;
      ctx.fill();
    }
    ctx.restore();
  }

  drawWaveLine(ctx, w, surfaceY, elapsed) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, surfaceY);
    const step = 24;
    for (let x = 0; x <= w + step; x += step) {
      const y =
        surfaceY +
        Math.sin(x * 0.015 + elapsed * 2.2) * 5 +
        Math.cos(x * 0.032 - elapsed * 1.5) * 2.5;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = "rgba(217, 238, 255, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  drawCableAndRelic(ctx, w, h, surfaceY, state) {
    const anchorX = w * 0.5;
    const anchorY = surfaceY - 12;
    const depthRatio = Math.max(0, Math.min(1, state.depth / CONFIG.cableMaxDepth));
    const maxCableLen = h - surfaceY - 56;
    const relicY = surfaceY + 28 + depthRatio * Math.max(80, maxCableLen - 28);
    const sway = Math.sin(state.elapsed * 1.8 + state.relic.swayPhase) * (6 + depthRatio * 12);
    const relicX = anchorX + sway;

    // Tension color interpolation
    const t = Math.min(1, state.tension / CONFIG.snapThreshold);
    const cableColor = t > 0.72 ? CONFIG.palette.danger : t > 0.45 ? CONFIG.palette.brass : "#b7d6f5";

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    ctx.quadraticCurveTo(anchorX + sway * 0.35, (anchorY + relicY) * 0.5, relicX, relicY);
    ctx.strokeStyle = cableColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Relic chest / beacon
    ctx.translate(relicX, relicY);
    ctx.rotate(sway * 0.012);
    ctx.fillStyle = `hsl(${state.relic.hue}, 72%, 56%)`;
    ctx.strokeStyle = "#071324";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-18, -14, 36, 28, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
    ctx.fillRect(-12, -8, 24, 5);
    ctx.restore();
  }

  drawVesselAndCapstan(ctx, w, surfaceY, state) {
    const cx = w * 0.5;
    const deckY = surfaceY - 12;
    const bob = Math.sin(state.elapsed * 2.0) * 3.5;

    ctx.save();
    ctx.translate(cx, deckY + bob);

    // Hull silhouette
    ctx.fillStyle = CONFIG.palette.hull;
    ctx.strokeStyle = CONFIG.palette.hullTrim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-110, 0);
    ctx.lineTo(110, 0);
    ctx.lineTo(86, 26);
    ctx.lineTo(-86, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Capstan wheel
    ctx.save();
    ctx.translate(0, -CONFIG.capstanRadius * 0.92);
    ctx.rotate(state.capstanAngle);

    const r = CONFIG.capstanRadius;
    // Spokes
    ctx.strokeStyle = CONFIG.palette.brassDark;
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }

    // Outer rim
    ctx.strokeStyle = CONFIG.palette.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // Hub
    ctx.fillStyle = CONFIG.palette.cobalt;
    ctx.strokeStyle = CONFIG.palette.cobaltGlow;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  drawTensionBar(ctx, w, h, state) {
    const barW = Math.min(280, w - 48);
    const barH = 12;
    const x = (w - barW) * 0.5;
    const y = h - 32;
    const ratio = Math.max(0, Math.min(1, state.tension / CONFIG.snapThreshold));

    ctx.save();
    ctx.fillStyle = "rgba(7, 19, 36, 0.72)";
    ctx.strokeStyle = "rgba(217, 238, 255, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, 6);
    ctx.fill();
    ctx.stroke();

    if (ratio > 0) {
      ctx.fillStyle =
        ratio > 0.72
          ? CONFIG.palette.danger
          : ratio > 0.45
          ? CONFIG.palette.brass
          : CONFIG.palette.safe;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, (barW - 4) * ratio, barH - 4, 4);
      ctx.fill();
    }
    ctx.restore();
  }
}
