/**
 * Canvas 2D renderer for Planet Hopper G0185.
 * Features a colorful blue/purple/dark space background with twinkling stars,
 * glowing nebulae, a spiral galaxy, and an animated cute astronaut character.
 */
class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    const starColors = ["#ffffff", "#bae6fd", "#ddd6fe", "#93c5fd"];
    this.stars = Array.from({ length: 160 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.4,
      baseAlpha: Math.random() * 0.6 + 0.3,
      twinkleSpeed: Math.random() * 0.004 + 0.001,
      phase: Math.random() * Math.PI * 2,
      color: starColors[Math.floor(Math.random() * starColors.length)]
    }));

    this.nebulae = [
      { x: 180, y: 150, r: 220, color: "rgba(56, 189, 248, 0.10)" },
      { x: 740, y: 420, r: 260, color: "rgba(168, 85, 247, 0.12)" },
      { x: 480, y: 260, r: 200, color: "rgba(99, 102, 241, 0.08)" }
    ];

    this.galaxy = { x: 760, y: 130, rx: 95, ry: 34, angle: -0.4 };
  }

  clear(time = 0) {
    const { ctx, canvas } = this;

    // Deep space blue-purple gradient
    const bgGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGrad.addColorStop(0, "#040610");
    bgGrad.addColorStop(0.5, "#0b1026");
    bgGrad.addColorStop(1, "#160b2e");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Glowing nebulae
    for (const neb of this.nebulae) {
      const grad = ctx.createRadialGradient(neb.x, neb.y, 10, neb.x, neb.y, neb.r);
      grad.addColorStop(0, neb.color);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(neb.x, neb.y, neb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant spiral galaxy
    ctx.save();
    ctx.translate(this.galaxy.x, this.galaxy.y);
    ctx.rotate(this.galaxy.angle + Math.sin(time * 0.0002) * 0.03);
    const galGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, this.galaxy.rx);
    galGrad.addColorStop(0, "rgba(233, 213, 255, 0.45)");
    galGrad.addColorStop(0.35, "rgba(168, 85, 247, 0.22)");
    galGrad.addColorStop(0.7, "rgba(56, 189, 248, 0.08)");
    galGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.scale(1, this.galaxy.ry / this.galaxy.rx);
    ctx.fillStyle = galGrad;
    ctx.beginPath();
    ctx.arc(0, 0, this.galaxy.rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Twinkling stars
    for (const s of this.stars) {
      const alpha = s.baseAlpha + Math.sin(time * s.twinkleSpeed + s.phase) * 0.25;
      ctx.globalAlpha = Math.max(0.1, Math.min(1, alpha));
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawPlanets(planets) {
    const { ctx } = this;
    for (const p of planets) {
      // Gravity well ring
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * 2.4, 0, Math.PI * 2);
      ctx.stroke();

      // Atmospheric glow
      ctx.save();
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 18;

      const grad = ctx.createRadialGradient(
        p.x - p.radius * 0.3,
        p.y - p.radius * 0.3,
        p.radius * 0.1,
        p.x,
        p.y,
        p.radius
      );
      grad.addColorStop(0, p.color);
      grad.addColorStop(1, "#0f172a");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawHazards(hazards) {
    const { ctx } = this;
    for (const h of hazards) {
      ctx.save();
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#fca5a5";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawGate(gate, time) {
    const { ctx } = this;
    const pulse = Math.sin(time * 0.005) * 4;
    ctx.save();
    ctx.shadowColor = "#a855f7";
    ctx.shadowBlur = 20;
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(gate.x, gate.y, gate.radius + pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(168, 85, 247, 0.3)";
    ctx.beginPath();
    ctx.arc(gate.x, gate.y, gate.radius * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawShip(ship, drag, time = 0) {
    const { ctx } = this;

    // Glowing trail
    if (ship.trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 8;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ship.trail[0].x, ship.trail[0].y);
      for (let i = 1; i < ship.trail.length; i++) {
        ctx.lineTo(ship.trail[i].x, ship.trail[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Aiming line
    if (drag.active && ship.landedPlanet) {
      ctx.strokeStyle = "#fbbf24";
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ship.x, ship.y);
      ctx.lineTo(ship.x + (ship.x - drag.x), ship.y + (ship.y - drag.y));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Determine astronaut orientation & animation state
    let angle = 0;
    const isLanded = Boolean(ship.landedPlanet);
    if (isLanded) {
      angle = Math.atan2(ship.y - ship.landedPlanet.y, ship.x - ship.landedPlanet.x) + Math.PI / 2;
    } else {
      angle = Math.atan2(ship.vy, ship.vx) + Math.PI / 2;
    }

    const bob = isLanded ? Math.sin(time * 0.005) * 1.5 : 0;
    const crouch = drag.active && isLanded ? 0.85 : 1;
    const legSwing = isLanded ? 0 : Math.sin(time * 0.02) * 0.35;

    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(angle);
    ctx.scale(1, crouch);
    ctx.translate(0, bob);

    // Jetpack flame when jumping/flying
    if (!isLanded) {
      const flameLen = 8 + Math.sin(time * 0.05) * 4;
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.moveTo(-4, 9);
      ctx.lineTo(4, 9);
      ctx.lineTo(0, 9 + flameLen);
      ctx.closePath();
      ctx.fill();
    }

    // Backpack
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(-7, -2, 14, 10);

    // Legs
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-3, 7);
    ctx.lineTo(-4 - legSwing * 4, 12);
    ctx.moveTo(3, 7);
    ctx.lineTo(4 + legSwing * 4, 12);
    ctx.stroke();

    // Suit body
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.roundRect(-6, -3, 12, 11, 4);
    ctx.fill();

    // Arms
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-9, isLanded ? 4 : -3);
    ctx.moveTo(6, 0);
    ctx.lineTo(9, isLanded ? 4 : -3);
    ctx.stroke();

    // Helmet
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, -6, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // Visor
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.roundRect(-5, -9, 10, 6, 3);
    ctx.fill();

    // Cute eyes
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath();
    ctx.arc(-2, -6, 1.1, 0, Math.PI * 2);
    ctx.arc(2, -6, 1.1, 0, Math.PI * 2);
    ctx.fill();

    // Antenna
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(0, -17);
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, -18, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

window.Renderer = Renderer;
