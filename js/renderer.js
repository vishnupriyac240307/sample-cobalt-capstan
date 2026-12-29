import { CONFIG } from "./config.js";
import { drawCapstanMachinery } from "./machinery.js";
import { getLevelHint } from "./levels.js";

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

    // Subtle magnetic tremor screen-shake when active
    const shaking = Boolean(state.env?.tremorActive);
    ctx.save();
    if (shaking) {
      const mag = (state.env.tremorIntensity || 0.5) * 4;
      ctx.translate(
        Math.sin(state.elapsed * 42) * mag,
        Math.cos(state.elapsed * 37) * mag * 0.65
      );
    }

    this.drawSky(ctx, w, surfaceY, state.elapsed);
    this.drawOcean(ctx, w, h, surfaceY, state);
    this.drawFarRockRidges(ctx, w, h, surfaceY);
    this.drawIndustrialGantries(ctx, w, h, surfaceY, state.elapsed);
    this.drawMiningWallsAndTunnels(ctx, w, h, surfaceY, state.elapsed);
    this.drawCobaltDeposits(ctx, w, h, surfaceY, state.elapsed);
    this.drawCurrents(ctx, w, h, surfaceY, state);
    this.drawCobaltSparks(ctx, w, h, surfaceY, state);
    this.drawBubbles(ctx, w, h, surfaceY, state);
    this.drawWaveLine(ctx, w, surfaceY, state.elapsed);
    this.drawCableAndRelic(ctx, w, h, surfaceY, state);
    drawCapstanMachinery(ctx, w, surfaceY, state);
    this.drawVesselAndCapstan(ctx, w, surfaceY, state);
    this.drawAtmosphericLighting(ctx, w, h, surfaceY, state);
    ctx.restore();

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

  drawFarRockRidges(ctx, w, h, surfaceY) {
    const waterH = h - surfaceY;
    ctx.save();

    // Back ridge silhouette
    ctx.fillStyle = CONFIG.palette.rockFar;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, surfaceY + waterH * 0.22);
    ctx.lineTo(w * 0.14, surfaceY + waterH * 0.36);
    ctx.lineTo(w * 0.24, surfaceY + waterH * 0.58);
    ctx.lineTo(w * 0.38, surfaceY + waterH * 0.78);
    ctx.lineTo(w * 0.5, surfaceY + waterH * 0.88);
    ctx.lineTo(w * 0.64, surfaceY + waterH * 0.76);
    ctx.lineTo(w * 0.78, surfaceY + waterH * 0.54);
    ctx.lineTo(w * 0.88, surfaceY + waterH * 0.34);
    ctx.lineTo(w, surfaceY + waterH * 0.2);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Mid ridge silhouette
    ctx.fillStyle = CONFIG.palette.rockMid;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, surfaceY + waterH * 0.44);
    ctx.lineTo(w * 0.18, surfaceY + waterH * 0.56);
    ctx.lineTo(w * 0.28, surfaceY + waterH * 0.82);
    ctx.lineTo(w * 0.46, h);
    ctx.lineTo(w * 0.56, h);
    ctx.lineTo(w * 0.74, surfaceY + waterH * 0.8);
    ctx.lineTo(w * 0.86, surfaceY + waterH * 0.52);
    ctx.lineTo(w, surfaceY + waterH * 0.4);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawIndustrialGantries(ctx, w, h, surfaceY, elapsed) {
    const waterH = h - surfaceY;
    const beamW = Math.min(34, Math.max(18, w * 0.032));
    const leftX = w * 0.11;
    const rightX = w - leftX - beamW;
    const topY = surfaceY + waterH * 0.06;
    const botY = h;

    const drawTower = (x) => {
      ctx.save();
      ctx.strokeStyle = CONFIG.palette.steelLight;
      ctx.lineWidth = 2;

      // Vertical rails
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x, botY);
      ctx.moveTo(x + beamW, topY);
      ctx.lineTo(x + beamW, botY);
      ctx.stroke();

      // Cross bracing
      const step = 34;
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = "rgba(59, 88, 125, 0.7)";
      for (let y = topY; y < botY; y += step) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + beamW, Math.min(botY, y + step));
        ctx.moveTo(x + beamW, y);
        ctx.lineTo(x, Math.min(botY, y + step));
        ctx.stroke();
      }

      // Conduit pipe running alongside
      ctx.strokeStyle = CONFIG.palette.steel;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + beamW * 0.5, topY + 12);
      ctx.lineTo(x + beamW * 0.5, botY);
      ctx.stroke();

      // Blinking industrial warning light near top
      const blink = 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 2.1 + x));
      ctx.fillStyle = `rgba(255, 190, 92, ${blink})`;
      ctx.beginPath();
      ctx.arc(x + beamW * 0.5, topY + 10, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    if (w >= 420) {
      drawTower(leftX);
      drawTower(rightX);
    }
  }

  drawMiningWallsAndTunnels(ctx, w, h, surfaceY, elapsed) {
    const waterH = h - surfaceY;
    const edgeW = Math.min(180, Math.max(46, w * 0.14));

    ctx.save();
    // Left deep-crust rock wall
    ctx.fillStyle = CONFIG.palette.rockNear;
    ctx.beginPath();
    ctx.moveTo(0, surfaceY + waterH * 0.08);
    ctx.lineTo(edgeW * 0.72, surfaceY + waterH * 0.16);
    ctx.lineTo(edgeW * 0.94, surfaceY + waterH * 0.36);
    ctx.lineTo(edgeW * 0.76, surfaceY + waterH * 0.56);
    ctx.lineTo(edgeW * 1.02, surfaceY + waterH * 0.76);
    ctx.lineTo(edgeW * 0.88, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = CONFIG.palette.rockEdge;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Right deep-crust rock wall
    ctx.fillStyle = CONFIG.palette.rockNear;
    ctx.beginPath();
    ctx.moveTo(w, surfaceY + waterH * 0.06);
    ctx.lineTo(w - edgeW * 0.74, surfaceY + waterH * 0.18);
    ctx.lineTo(w - edgeW * 0.98, surfaceY + waterH * 0.4);
    ctx.lineTo(w - edgeW * 0.8, surfaceY + waterH * 0.62);
    ctx.lineTo(w - edgeW * 1.04, surfaceY + waterH * 0.8);
    ctx.lineTo(w - edgeW * 0.86, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = CONFIG.palette.rockEdge;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Mining tunnel arches + warm amber lamps
    const tunnels = [
      { x: 0, y: surfaceY + waterH * 0.44, dir: 1 },
      { x: 0, y: surfaceY + waterH * 0.74, dir: 1 },
      { x: w, y: surfaceY + waterH * 0.52, dir: -1 },
      { x: w, y: surfaceY + waterH * 0.82, dir: -1 },
    ];

    for (let i = 0; i < tunnels.length; i++) {
      const t = tunnels[i];
      const depth = edgeW * 0.72;
      const archH = Math.min(48, Math.max(28, waterH * 0.095));

      ctx.save();
      ctx.fillStyle = "#040b16";
      ctx.beginPath();
      if (t.dir === 1) {
        ctx.moveTo(0, t.y + archH * 0.5);
        ctx.lineTo(depth, t.y + archH * 0.5);
        ctx.arc(depth, t.y, archH * 0.5, Math.PI * 0.5, -Math.PI * 0.5, true);
        ctx.lineTo(0, t.y - archH * 0.5);
      } else {
        ctx.moveTo(w, t.y + archH * 0.5);
        ctx.lineTo(w - depth, t.y + archH * 0.5);
        ctx.arc(w - depth, t.y, archH * 0.5, Math.PI * 0.5, -Math.PI * 0.5, false);
        ctx.lineTo(w, t.y - archH * 0.5);
      }
      ctx.closePath();
      ctx.fill();

      // Steel tunnel frame rib
      ctx.strokeStyle = CONFIG.palette.steelLight;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Amber lamp glow inside tunnel mouth
      const lampX = t.dir === 1 ? depth * 0.58 : w - depth * 0.58;
      const lampY = t.y - archH * 0.24;
      const flicker = 0.82 + 0.18 * Math.sin(elapsed * 4.5 + i * 2.3);
      const glow = ctx.createRadialGradient(lampX, lampY, 1, lampX, lampY, 38 * flicker);
      glow.addColorStop(0, "rgba(255, 190, 92, 0.5)");
      glow.addColorStop(0.5, "rgba(255, 160, 60, 0.14)");
      glow.addColorStop(1, "rgba(255, 160, 60, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lampX, lampY, 38 * flicker, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = CONFIG.palette.lampAmber;
      ctx.beginPath();
      ctx.arc(lampX, lampY, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  drawCobaltDeposits(ctx, w, h, surfaceY, elapsed) {
    const waterH = h - surfaceY;
    const pulse = 0.65 + 0.35 * Math.sin(elapsed * 2.4);
    const edgeW = Math.min(180, Math.max(46, w * 0.14));

    const veins = [
      [
        [edgeW * 0.18, surfaceY + waterH * 0.22],
        [edgeW * 0.45, surfaceY + waterH * 0.31],
        [edgeW * 0.72, surfaceY + waterH * 0.27],
      ],
      [
        [edgeW * 0.12, surfaceY + waterH * 0.58],
        [edgeW * 0.5, surfaceY + waterH * 0.64],
        [edgeW * 0.82, surfaceY + waterH * 0.6],
      ],
      [
        [w - edgeW * 0.14, surfaceY + waterH * 0.28],
        [w - edgeW * 0.52, surfaceY + waterH * 0.35],
        [w - edgeW * 0.82, surfaceY + waterH * 0.32],
      ],
      [
        [w - edgeW * 0.16, surfaceY + waterH * 0.68],
        [w - edgeW * 0.48, surfaceY + waterH * 0.74],
        [w - edgeW * 0.84, surfaceY + waterH * 0.7],
      ],
    ];

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const vein of veins) {
      // Outer cobalt aura
      ctx.beginPath();
      ctx.moveTo(vein[0][0], vein[0][1]);
      for (let i = 1; i < vein.length; i++) {
        ctx.lineTo(vein[i][0], vein[i][1]);
      }
      ctx.strokeStyle = `rgba(30, 144, 255, ${0.28 * pulse})`;
      ctx.lineWidth = 10;
      ctx.stroke();

      // Inner luminous vein
      ctx.strokeStyle = `rgba(140, 224, 255, ${0.72 * pulse})`;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }

    // Glowing cobalt crystal clusters along both walls
    const clusters = [
      { x: edgeW * 0.78, y: surfaceY + waterH * 0.27, dir: 1 },
      { x: edgeW * 0.86, y: surfaceY + waterH * 0.6, dir: 1 },
      { x: w - edgeW * 0.84, y: surfaceY + waterH * 0.32, dir: -1 },
      { x: w - edgeW * 0.88, y: surfaceY + waterH * 0.7, dir: -1 },
    ];

    for (let i = 0; i < clusters.length; i++) {
      const c = clusters[i];
      const glow = ctx.createRadialGradient(c.x, c.y, 2, c.x, c.y, 34);
      glow.addColorStop(0, `rgba(107, 180, 255, ${0.38 * pulse})`);
      glow.addColorStop(1, "rgba(30, 144, 255, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.fillStyle = CONFIG.palette.cobaltVein;
      ctx.strokeStyle = CONFIG.palette.cobaltCore;
      ctx.lineWidth = 1.2;
      for (let s = -1; s <= 1; s++) {
        ctx.save();
        ctx.rotate(c.dir * (0.45 + s * 0.32));
        const len = s === 0 ? 18 : 13;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(0, -len);
        ctx.lineTo(4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  drawCurrents(ctx, w, h, surfaceY, state) {
    const waterH = h - surfaceY;
    ctx.save();
    ctx.lineCap = "round";
    for (const c of state.currents) {
      const yBase = surfaceY + c.y * waterH;
      const xStart = c.offset * w;
      const segLen = c.length * w;
      const waveAmp = 5 + (state.hauling ? 3 : 0);

      ctx.beginPath();
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = xStart + t * segLen;
        const y = yBase + Math.sin(state.elapsed * 2.2 + c.phase + t * Math.PI * 2) * waveAmp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      const grad = ctx.createLinearGradient(xStart, yBase, xStart + segLen, yBase);
      grad.addColorStop(0, "rgba(140, 224, 255, 0)");
      grad.addColorStop(0.5, `rgba(140, 224, 255, ${c.alpha})`);
      grad.addColorStop(1, "rgba(140, 224, 255, 0)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = c.width;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawCobaltSparks(ctx, w, h, surfaceY, state) {
    const waterH = h - surfaceY;
    ctx.save();
    for (const s of state.cobaltSparks) {
      const x = s.x * w + Math.sin(state.elapsed * 1.8 + s.driftPhase) * 8;
      const y = surfaceY + s.y * waterH;
      const glow = 0.55 + 0.45 * Math.sin(state.elapsed * 3.1 + s.driftPhase);
      ctx.fillStyle = `rgba(107, 180, 255, ${s.alpha * glow})`;
      ctx.beginPath();
      ctx.arc(x, y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawAtmosphericLighting(ctx, w, h, surfaceY, state) {
    // Soft ambient radial vignette framing the deep crust shaft
    const cx = w * 0.5;
    const cy = surfaceY + (h - surfaceY) * 0.42;
    const maxR = Math.hypot(w, h) * 0.68;

    ctx.save();
    const vignette = ctx.createRadialGradient(cx, cy, maxR * 0.28, cx, cy, maxR);
    vignette.addColorStop(0, "rgba(6, 18, 36, 0)");
    vignette.addColorStop(1, "rgba(3, 10, 20, 0.56)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // Subtle cobalt beacon glow beneath the vessel hull
    const deckGlow = ctx.createRadialGradient(cx, surfaceY + 12, 8, cx, surfaceY + 12, 130);
    deckGlow.addColorStop(0, state.hauling ? "rgba(107, 180, 255, 0.28)" : "rgba(77, 163, 255, 0.14)");
    deckGlow.addColorStop(1, "rgba(77, 163, 255, 0)");
    ctx.fillStyle = deckGlow;
    ctx.beginPath();
    ctx.arc(cx, surfaceY + 12, 130, 0, Math.PI * 2);
    ctx.fill();

    // Soft relic depth halo so the active objective stays readable in the abyss
    const depthRatio = Math.max(0, Math.min(1, state.depth / CONFIG.cableMaxDepth));
    const maxCableLen = h - surfaceY - 56;
    const relicY = surfaceY + 28 + depthRatio * Math.max(80, maxCableLen - 28);
    const sway = Math.sin(state.elapsed * 1.8 + state.relic.swayPhase) * (6 + depthRatio * 12);
    const relicX = cx + sway;
    const relicGlow = ctx.createRadialGradient(relicX, relicY, 6, relicX, relicY, 64);
    relicGlow.addColorStop(0, `hsla(${state.relic.hue}, 82%, 64%, 0.22)`);
    relicGlow.addColorStop(1, `hsla(${state.relic.hue}, 82%, 64%, 0)`);
    ctx.fillStyle = relicGlow;
    ctx.beginPath();
    ctx.arc(relicX, relicY, 64, 0, Math.PI * 2);
    ctx.fill();

    // Magnetic ore tremor warning indicator (subtle pulse at top of shaft)
    const env = state.env;
    if (env && (env.tremorWarning || env.tremorActive)) {
      if (env.tremorActive) {
        ctx.fillStyle = "rgba(255, 91, 91, 0.12)";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.fillStyle = env.tremorActive ? CONFIG.palette.danger : CONFIG.palette.lampAmber;
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(state.elapsed * 14);
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        env.tremorActive ? "MAGNETIC TREMOR ACTIVE" : "TREMOR WARNING",
        cx,
        h - 54
      );
      ctx.globalAlpha = 1;
    } else if (state.mode === "playing") {
      ctx.fillStyle = "rgba(217, 238, 255, 0.72)";
      ctx.font = "500 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(getLevelHint(state), cx, h - 52);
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
