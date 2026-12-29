import { CONFIG } from "./config.js";

/**
 * Reusable mechanical rendering components for the Cobalt Capstan rig.
 */

export function getMechanicalState(state) {
  const tensionRatio = Math.max(0, Math.min(1, state.tension / CONFIG.snapThreshold));
  return {
    tensionRatio,
    strained: tensionRatio > 0.72,
    hauling: state.hauling,
    activeColor:
      tensionRatio > 0.72
        ? CONFIG.palette.danger
        : state.hauling
        ? CONFIG.palette.cobaltCore
        : CONFIG.palette.cobaltGlow,
  };
}

export function drawCapstanNode(ctx, x, y, radius, angle, mech) {
  ctx.save();
  ctx.translate(x, y);

  // Base pedestal
  ctx.fillStyle = CONFIG.palette.steel;
  ctx.strokeStyle = CONFIG.palette.steelLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-radius * 0.65, radius * 0.15, radius * 1.3, radius * 0.72, 5);
  ctx.fill();
  ctx.stroke();

  // Rotating drum
  ctx.save();
  ctx.rotate(angle);

  // Spokes
  ctx.strokeStyle = CONFIG.palette.steelLight;
  ctx.lineWidth = Math.max(3, radius * 0.14);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    ctx.stroke();
  }

  // Cobalt alloy rim
  ctx.fillStyle = "#162d4f";
  ctx.strokeStyle = mech.activeColor;
  ctx.lineWidth = Math.max(2.5, radius * 0.12);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner brass locking ring
  ctx.strokeStyle = CONFIG.palette.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  // Center bolt
  ctx.fillStyle = mech.strained ? CONFIG.palette.danger : CONFIG.palette.cobalt;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(4, radius * 0.22), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

export function drawRatchetWheel(ctx, x, y, radius, angle, mech, teeth = 10) {
  ctx.save();
  ctx.translate(x, y);

  // Rotating toothed wheel
  ctx.save();
  ctx.rotate(angle);
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.55) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.85) / teeth) * Math.PI * 2;
    const inner = radius * 0.72;
    const outer = radius;
    if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
    ctx.lineTo(Math.cos(a2) * inner, Math.sin(a2) * inner);
  }
  ctx.closePath();
  ctx.fillStyle = CONFIG.palette.steel;
  ctx.strokeStyle = mech.strained ? CONFIG.palette.danger : CONFIG.palette.brass;
  ctx.lineWidth = 1.6;
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = CONFIG.palette.rockFar;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Spring-loaded pawl
  const pawlKick = mech.hauling ? Math.abs(Math.sin(angle * teeth)) * 0.22 : 0;
  ctx.save();
  ctx.translate(-radius * 0.2, -radius * 1.15);
  ctx.rotate(0.28 + pawlKick);
  ctx.fillStyle = mech.hauling ? CONFIG.palette.brass : CONFIG.palette.steelLight;
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.lineTo(radius * 0.7, 2);
  ctx.lineTo(0, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export function drawAnchorChain(ctx, x1, y1, x2, y2, mech, elapsed) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const links = Math.max(4, Math.floor(dist / 12));
  const angle = Math.atan2(dy, dx);
  const vib = mech.strained ? Math.sin(elapsed * 32) * 1.8 : 0;

  ctx.save();
  ctx.strokeStyle = mech.strained ? CONFIG.palette.brass : "#7b93b0";
  ctx.lineWidth = 2.2;

  for (let i = 0; i < links; i++) {
    const t = (i + 0.5) / links;
    const lx = x1 + dx * t + Math.sin(t * Math.PI) * vib;
    const ly = y1 + dy * t;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(angle);
    if (i % 2 === 0) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 3.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-4.5, 0);
      ctx.lineTo(4.5, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawBarge(ctx, x, y, width, height, side) {
  ctx.save();
  ctx.translate(x, y);

  // Heavy steel barge hull
  ctx.fillStyle = "#16263d";
  ctx.strokeStyle = CONFIG.palette.steelLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-width * 0.5, 0);
  ctx.lineTo(width * 0.5, 0);
  ctx.lineTo(width * 0.42, height);
  ctx.lineTo(-width * 0.42, height);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Deck hazard trim
  ctx.fillStyle = CONFIG.palette.brassDark;
  ctx.fillRect(-width * 0.48, 2, width * 0.96, 4);

  // Mooring bollard
  const bollardX = side * -width * 0.28;
  ctx.fillStyle = CONFIG.palette.steelLight;
  ctx.fillRect(bollardX - 4, -8, 8, 8);
  ctx.fillStyle = CONFIG.palette.cobaltGlow;
  ctx.beginPath();
  ctx.arc(bollardX + side * width * 0.34, -4, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawAngledBumperWall(ctx, x, y, width, height, side) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = CONFIG.palette.steel;
  ctx.strokeStyle = CONFIG.palette.steelLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(side * width, 0);
  ctx.lineTo(side * (width * 0.45), height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Angled brass bumper strip along inner face
  ctx.strokeStyle = CONFIG.palette.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(side * (width - 2), 2);
  ctx.lineTo(side * (width * 0.45 - 2), height - 2);
  ctx.stroke();

  ctx.restore();
}

export function drawCapstanMachinery(ctx, w, surfaceY, state) {
  const cx = w * 0.5;
  const deckY = surfaceY - 12;
  const bob = Math.sin(state.elapsed * 2.0) * 3.5;
  const mech = getMechanicalState(state);
  const spread = Math.min(185, Math.max(105, w * 0.19));
  const nodeOffset = Math.min(64, Math.max(46, w * 0.055));

  // Flanking heavy barges (responsive spacing + indirect chain rebound offset)
  if (w >= 460) {
    const leftOffset = state.barges?.left?.offsetX ?? 0;
    const rightOffset = state.barges?.right?.offsetX ?? 0;
    const leftX = cx - spread + leftOffset * 0.28;
    const rightX = cx + spread + rightOffset * 0.28;

    drawBarge(ctx, leftX, deckY + bob + 4, 88, 22, -1);
    drawBarge(ctx, rightX, deckY + bob + 4, 88, 22, 1);

    // Anchor chains linking barges to main hull capstan nodes
    drawAnchorChain(
      ctx,
      cx - nodeOffset,
      deckY + bob - 14,
      leftX + 24,
      deckY + bob + 2,
      mech,
      state.elapsed
    );
    drawAnchorChain(
      ctx,
      cx + nodeOffset,
      deckY + bob - 14,
      rightX - 24,
      deckY + bob + 2,
      mech,
      state.elapsed
    );
  }

  // Angled bumper walls guarding the shaft opening
  const bumperW = Math.min(52, Math.max(28, w * 0.05));
  drawAngledBumperWall(ctx, cx - 102, deckY + 26, bumperW, 38, 1);
  drawAngledBumperWall(ctx, cx + 102, deckY + 26, bumperW, 38, -1);

  // Two rotating cobalt alloy capstan nodes + ratchet wheels
  const trimAngle = (state.capstanTrim || 0) * 1.1;
  drawRatchetWheel(ctx, cx - nodeOffset - 18, deckY + bob - 18, 14, state.capstanAngle * 1.4 + trimAngle, mech);
  drawRatchetWheel(ctx, cx + nodeOffset + 18, deckY + bob - 18, 14, -state.capstanAngle * 1.4 + trimAngle, mech);

  drawCapstanNode(ctx, cx - nodeOffset, deckY + bob - 22, 20, state.capstanAngle + trimAngle, mech);
  drawCapstanNode(ctx, cx + nodeOffset, deckY + bob - 22, 20, -state.capstanAngle + trimAngle, mech);

  // Ratchet lock indicator badge below central deck
  if (state.ratchetLocked) {
    ctx.save();
    ctx.fillStyle = CONFIG.palette.brass;
    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("RATCHET LOCKED", cx, deckY + bob + 42);
    ctx.restore();
  } else if (state.bargeAssist && state.hauling && state.bargeEnergy > 0) {
    ctx.save();
    ctx.fillStyle = CONFIG.palette.cobaltCore;
    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BARGE ASSIST", cx, deckY + bob + 42);
    ctx.restore();
  }
}
