/**
 * Sector (level) definitions for Planet Hopper G0185.
 * Each level defines planets (x, y, radius, mass, color, isStart),
 * optional hazards (asteroids), and the Warp Gate target.
 */
window.LEVELS = [
  {
    name: "Sector 1: First Hop",
    fuel: 100,
    planets: [
      { x: 140, y: 420, radius: 42, mass: 1200, color: "#38bdf8", isStart: true },
      { x: 480, y: 280, radius: 55, mass: 2200, color: "#10b981" }
    ],
    gate: { x: 820, y: 160, radius: 28 },
    hazards: []
  },
  {
    name: "Sector 2: Binary Pull",
    fuel: 100,
    planets: [
      { x: 130, y: 300, radius: 38, mass: 1100, color: "#38bdf8", isStart: true },
      { x: 420, y: 180, radius: 48, mass: 1900, color: "#f59e0b" },
      { x: 520, y: 430, radius: 50, mass: 2100, color: "#ec4899" }
    ],
    gate: { x: 830, y: 290, radius: 28 },
    hazards: [
      { x: 300, y: 360, radius: 20 }
    ]
  },
  {
    name: "Sector 3: Asteroid Belt",
    fuel: 120,
    planets: [
      { x: 120, y: 480, radius: 36, mass: 1050, color: "#38bdf8", isStart: true },
      { x: 360, y: 320, radius: 46, mass: 1800, color: "#8b5cf6" },
      { x: 640, y: 200, radius: 52, mass: 2300, color: "#14b8a6" }
    ],
    gate: { x: 840, y: 460, radius: 28 },
    hazards: [
      { x: 260, y: 200, radius: 24 },
      { x: 500, y: 360, radius: 26 },
      { x: 700, y: 360, radius: 22 }
    ]
  }
];
