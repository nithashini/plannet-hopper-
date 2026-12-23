/**
 * Main game loop and state controller for Planet Hopper G0185.
 */
(() => {
  const canvas = document.getElementById("game-canvas");
  const hudLevel = document.getElementById("hud-level");
  const hudScore = document.getElementById("hud-score");
  const hudFuel = document.getElementById("hud-fuel");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlaySubtitle = document.getElementById("overlay-subtitle");
  const btnStart = document.getElementById("btn-start");
  const btnMute = document.getElementById("btn-mute");
  const btnRestart = document.getElementById("btn-restart");

  const renderer = new Renderer(canvas);
  const sound = new SoundManager();

  let levelIndex = 0;
  let score = 0;
  let fuel = 100;
  let maxFuel = 100;
  let state = "menu"; // menu | playing | won | lost
  let ship = null;
  let currentLevel = null;
  const drag = { active: false, x: 0, y: 0 };

  function loadLevel(idx) {
    levelIndex = idx % window.LEVELS.length;
    currentLevel = window.LEVELS[levelIndex];
    maxFuel = currentLevel.fuel;
    fuel = maxFuel;

    const startPlanet = currentLevel.planets.find((p) => p.isStart) || currentLevel.planets[0];
    ship = {
      x: startPlanet.x,
      y: startPlanet.y - startPlanet.radius - 8,
      vx: 0,
      vy: 0,
      radius: 8,
      landedPlanet: startPlanet,
      trail: []
    };

    hudLevel.textContent = levelIndex + 1;
    hudScore.textContent = score;
    updateFuelUI();
  }

  function updateFuelUI() {
    const pct = Math.max(0, Math.min(100, (fuel / maxFuel) * 100));
    hudFuel.style.width = `${pct}%`;
  }

  function showOverlay(title, subtitle, buttonText) {
    overlayTitle.innerHTML = title;
    overlaySubtitle.innerHTML = subtitle;
    btnStart.textContent = buttonText;
    overlay.classList.remove("hidden");
  }

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function onPointerDown(e) {
    if (state !== "playing" || !ship.landedPlanet) return;
    sound.init();
    const pos = getPointerPos(e);
    drag.active = true;
    drag.x = pos.x;
    drag.y = pos.y;
  }

  function onPointerMove(e) {
    if (!drag.active) return;
    const pos = getPointerPos(e);
    drag.x = pos.x;
    drag.y = pos.y;
  }

  function onPointerUp() {
    if (!drag.active || state !== "playing" || !ship.landedPlanet) return;
    drag.active = false;

    const dx = ship.x - drag.x;
    const dy = ship.y - drag.y;
    const power = Math.min(Math.hypot(dx, dy) * 0.08, 12);
    if (power < 0.8) return;

    const angle = Math.atan2(dy, dx);
    ship.vx = Math.cos(angle) * power;
    ship.vy = Math.sin(angle) * power;
    ship.landedPlanet = null;
    ship.trail = [];

    fuel = Math.max(0, fuel - Math.round(power * 2.5));
    updateFuelUI();
    sound.launch();
  }

  canvas.addEventListener("mousedown", onPointerDown);
  window.addEventListener("mousemove", onPointerMove);
  window.addEventListener("mouseup", onPointerUp);
  canvas.addEventListener("touchstart", onPointerDown, { passive: true });
  window.addEventListener("touchmove", onPointerMove, { passive: true });
  window.addEventListener("touchend", onPointerUp);

  btnStart.addEventListener("click", () => {
    sound.init();
    overlay.classList.add("hidden");
    if (state === "won") {
      loadLevel(levelIndex + 1);
    } else {
      loadLevel(levelIndex);
    }
    state = "playing";
  });

  btnRestart.addEventListener("click", () => {
    sound.init();
    overlay.classList.add("hidden");
    loadLevel(levelIndex);
    state = "playing";
  });

  btnMute.addEventListener("click", () => {
    sound.init();
    const muted = sound.toggleMute();
    btnMute.textContent = muted ? "🔇" : "🔊";
  });

  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "r") {
      overlay.classList.add("hidden");
      loadLevel(levelIndex);
      state = "playing";
    } else if (e.key.toLowerCase() === "m") {
      const muted = sound.toggleMute();
      btnMute.textContent = muted ? "🔇" : "🔊";
    }
  });

  function update() {
    if (state !== "playing") return;

    if (!ship.landedPlanet) {
      Physics.stepShip(ship, currentLevel.planets, 0.5);
      ship.trail.push({ x: ship.x, y: ship.y });
      if (ship.trail.length > 35) ship.trail.shift();

      const landed = Physics.checkPlanetCollision(ship, currentLevel.planets);
      if (landed) {
        sound.land();
        if (fuel <= 0) {
          state = "lost";
          showOverlay("OUT OF FUEL", "Your ship is stranded in orbit.", "RETRY SECTOR");
        }
      }

      for (const h of currentLevel.hazards) {
        if (Physics.checkCircleCollision(ship, h)) {
          sound.crash();
          state = "lost";
          showOverlay("HULL BREACH", "You collided with an asteroid!", "RETRY SECTOR");
          return;
        }
      }

      if (Physics.checkCircleCollision(ship, currentLevel.gate)) {
        sound.warp();
        score += 100 + fuel * 2;
        hudScore.textContent = score;
        state = "won";
        showOverlay(
          "SECTOR CLEARED!",
          `Warp Gate reached! Bonus: +${100 + fuel * 2} pts`,
          "NEXT SECTOR"
        );
        return;
      }

      // Out of bounds
      if (
        ship.x < -60 ||
        ship.x > canvas.width + 60 ||
        ship.y < -60 ||
        ship.y > canvas.height + 60
      ) {
        sound.crash();
        state = "lost";
        showOverlay("LOST IN SPACE", "You drifted beyond sector boundaries.", "RETRY SECTOR");
      }
    }
  }

  function loop(time) {
    update();
    renderer.clear(time);
    if (currentLevel) {
      renderer.drawPlanets(currentLevel.planets);
      renderer.drawHazards(currentLevel.hazards);
      renderer.drawGate(currentLevel.gate, time);
      renderer.drawShip(ship, drag, time);
    }
    requestAnimationFrame(loop);
  }

  loadLevel(0);
  requestAnimationFrame(loop);
})();
