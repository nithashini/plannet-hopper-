/**
 * Gravity & collision physics for Planet Hopper G0185.
 */
const Physics = {
  G: 0.45,

  applyGravity(ship, planets, dt) {
    for (const p of planets) {
      const dx = p.x - ship.x;
      const dy = p.y - ship.y;
      const distSq = dx * dx + dy * dy;
      const dist = Math.sqrt(distSq);
      if (dist > p.radius) {
        const force = (this.G * p.mass) / Math.max(distSq, 400);
        ship.vx += (dx / dist) * force * dt;
        ship.vy += (dy / dist) * force * dt;
      }
    }
  },

  stepShip(ship, planets, dt) {
    if (ship.landedPlanet) return;
    this.applyGravity(ship, planets, dt);
    ship.x += ship.vx * dt;
    ship.y += ship.vy * dt;
  },

  checkPlanetCollision(ship, planets) {
    for (const p of planets) {
      const dx = ship.x - p.x;
      const dy = ship.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= p.radius + ship.radius) {
        const angle = Math.atan2(dy, dx);
        ship.x = p.x + Math.cos(angle) * (p.radius + ship.radius);
        ship.y = p.y + Math.sin(angle) * (p.radius + ship.radius);
        ship.vx = 0;
        ship.vy = 0;
        ship.landedPlanet = p;
        return p;
      }
    }
    return null;
  },

  checkCircleCollision(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y) <= a.radius + b.radius;
  }
};

window.Physics = Physics;
