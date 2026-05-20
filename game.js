const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const mainMenu = document.querySelector("#mainMenu");
const selectScreen = document.querySelector("#selectScreen");
const roster = document.querySelector("#roster");
const stageGrid = document.querySelector("#stageGrid");
const menuStartButton = document.querySelector("#menuStartButton");
const startButton = document.querySelector("#startButton");
const resetButton = document.querySelector("#resetButton");
const banner = document.querySelector("#banner");
const resultsPanel = document.querySelector("#resultsPanel");
const endActions = document.querySelector("#endActions");
const rematchButton = document.querySelector("#rematchButton");
const backToSelectButton = document.querySelector("#backToSelectButton");
const backToMenuButton = document.querySelector("#backToMenuButton");
const p1Status = document.querySelector("#p1Status");
const p2Status = document.querySelector("#p2Status");
const p1Weapon = document.querySelector("#p1Weapon");
const p2Weapon = document.querySelector("#p2Weapon");
const difficultyButtons = document.querySelectorAll(".difficulty-btn");
const touchButtons = document.querySelectorAll(".touch-btn");

const gravity = 0.72;
const friction = 0.84;
const keys = new Set();
let selected = 0;
let selectedStage = 0;
let running = false;
let gamePhase = "select";
let countdownStart = 0;
let lastTime = 0;
let shake = 0;
let nextPickupAt = 0;
let audioCtx = null;
let paused = false;
let difficulty = "easy";

const difficultySettings = {
  easy: { label: "Easy", range: 0.82, jump: 0.004, swap: 0.002, special: 0.008, speed: 0.86 },
  normal: { label: "Normal", range: 1, jump: 0.007, swap: 0.004, special: 0.02, speed: 1 },
  hard: { label: "Hard", range: 1.18, jump: 0.011, swap: 0.007, special: 0.038, speed: 1.12 }
};

const characters = [
  {
    name: "Ruri Hoshino",
    type: "Balanced",
    special: "Star Burst",
    skill: "Shield Pulse",
    colors: ["#31aac6", "#f1cc4f", "#fff0db", "#263a58"],
    speed: 5.1,
    jump: 15,
    weight: 1,
    weapons: [
      { name: "Light Saber", kind: "sword", range: 78, damage: 8, knock: 10, cooldown: 320, color: "#70e8ff" },
      { name: "Star Shield", kind: "shield", range: 54, damage: 6, knock: 7, cooldown: 260, color: "#f7d85f", guard: 0.72 },
      { name: "Meteor Lance", kind: "spear", range: 116, damage: 7, knock: 9, cooldown: 390, color: "#73f0b4" }
    ]
  },
  {
    name: "Rin Hizuki",
    type: "Speed Combo",
    special: "Crimson Dash",
    skill: "Afterimage Cut",
    colors: ["#e64563", "#2f3037", "#ffd8df", "#2b1f2f"],
    speed: 6.2,
    jump: 15.5,
    weight: 0.88,
    weapons: [
      { name: "Twin Blades", kind: "dual", range: 64, damage: 6, knock: 7, cooldown: 210, color: "#f4536c" },
      { name: "Ninja Sickle", kind: "chain", range: 94, damage: 7, knock: 6, cooldown: 340, color: "#7d6be8", pull: true },
      { name: "Burst Kunai", kind: "throw", range: 128, damage: 8, knock: 9, cooldown: 430, color: "#ffb23d", projectile: true }
    ]
  },
  {
    name: "Yone Kurosaki",
    type: "Heavy Launch",
    special: "Abyss Reaper",
    skill: "Gravity Rift",
    colors: ["#3e334d", "#9b54ef", "#f0e9ff", "#211a2c"],
    speed: 4.25,
    jump: 13.5,
    weight: 1.22,
    weapons: [
      { name: "Giant Scythe", kind: "scythe", range: 108, damage: 10, knock: 13, cooldown: 520, color: "#b684ff" },
      { name: "Black Flame", kind: "greatsword", range: 82, damage: 13, knock: 16, cooldown: 620, color: "#ff6a3d" },
      { name: "Chain Blade", kind: "chain", range: 132, damage: 8, knock: 10, cooldown: 480, color: "#5e526e", pull: true }
    ]
  },
  {
    name: "Koharu Momomiya",
    type: "Item Control",
    special: "Candy Storm",
    skill: "Candy Mine",
    colors: ["#ff7ca8", "#5ac7a9", "#fff1b8", "#73324b"],
    speed: 4.8,
    jump: 14.6,
    weight: 0.96,
    weapons: [
      { name: "Lollipop Hammer", kind: "hammer", range: 78, damage: 8, knock: 12, cooldown: 430, color: "#ff91bb" },
      { name: "Dessert Bomb", kind: "bomb", range: 118, damage: 9, knock: 11, cooldown: 560, color: "#d99546", trap: true },
      { name: "Candy Cannon", kind: "cannon", range: 152, damage: 7, knock: 9, cooldown: 470, color: "#69d1e6", projectile: true }
    ]
  }
];

const worldWeapons = [
  { name: "Moon Fan", kind: "fan", range: 92, damage: 7, knock: 8, cooldown: 300, color: "#86ddff", projectile: true },
  { name: "Rose Lance", kind: "spear", range: 126, damage: 8, knock: 11, cooldown: 420, color: "#f06d87" },
  { name: "Sugar Hammer", kind: "hammer", range: 84, damage: 10, knock: 14, cooldown: 500, color: "#ffc45c" },
  { name: "Frost Blade", kind: "sword", range: 76, damage: 8, knock: 10, cooldown: 330, color: "#94ecff" }
];

const stages = [
  {
    name: "Neon Rooftop",
    type: "Balanced platforms",
    swatch: "linear-gradient(135deg, #11182d, #ff4f8f, #36e7d4)",
    spawn: [430, 850],
    palette: {
      top: "#11182d",
      mid: "#292247",
      bottom: "#143a3f",
      primary: "#36e7d4",
      secondary: "#ff4f8f"
    },
    platforms: [
      { x: 300, y: 575, w: 680, h: 28 },
      { x: 178, y: 430, w: 210, h: 22 },
      { x: 892, y: 430, w: 210, h: 22 },
      { x: 530, y: 330, w: 220, h: 20 }
    ]
  },
  {
    name: "Prism Factory",
    type: "Vertical chase",
    swatch: "linear-gradient(135deg, #101622, #ffd166, #9b7cff)",
    spawn: [360, 920],
    palette: {
      top: "#101622",
      mid: "#1d2738",
      bottom: "#3a2551",
      primary: "#ffd166",
      secondary: "#9b7cff"
    },
    platforms: [
      { x: 238, y: 590, w: 804, h: 28 },
      { x: 120, y: 470, w: 230, h: 22 },
      { x: 930, y: 470, w: 230, h: 22 },
      { x: 430, y: 390, w: 420, h: 22 },
      { x: 210, y: 285, w: 190, h: 20 },
      { x: 880, y: 285, w: 190, h: 20 }
    ]
  }
];

let platforms = stages[selectedStage].platforms;

const state = {
  p1: null,
  p2: null,
  particles: [],
  projectiles: [],
  traps: [],
  pickups: [],
  shockwaves: []
};

function freshStats() {
  return {
    hits: 0,
    skills: 0,
    ultimates: 0,
    pickups: 0,
    maxDamage: 0
  };
}

function createFighter(characterIndex, x, isAi = false) {
  const c = characters[characterIndex];
  return {
    characterIndex,
    c,
    speed: c.speed,
    x,
    y: 460,
    vx: 0,
    vy: 0,
    w: 46,
    h: 92,
    face: isAi ? -1 : 1,
    onGround: false,
    jumps: 2,
    damage: 0,
    stats: freshStats(),
    energy: 0,
    lives: 3,
    loadout: c.weapons.map((weapon) => ({ ...weapon })),
    weapon: 0,
    lastAttack: 0,
    lastSkill: -9999,
    lastSpecial: 0,
    switchLock: 0,
    hitLock: 0,
    attackTimer: 0,
    skillTimer: 0,
    specialTimer: 0,
    hurtTimer: 0,
    bumpTimer: 0,
    landTimer: 0,
    ai: isAi,
    invuln: 0,
    jumpReady: true,
    hasHitThisSwing: false,
    pose: "idle"
  };
}

function setupRoster() {
  roster.innerHTML = "";
  characters.forEach((character, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `card${index === selected ? " active" : ""}`;
    card.innerHTML = `
      <div class="portrait"><canvas width="320" height="190"></canvas></div>
      <div class="card-body">
        <h3>${character.name}</h3>
        <p>${character.type} / Skill: ${character.skill} / Ult: ${character.special}</p>
        <div class="chips">${character.weapons.map((weapon) => `<span>${weapon.name}</span>`).join("")}</div>
      </div>
    `;
    card.addEventListener("click", () => {
      selected = index;
      setupRoster();
    });
    roster.appendChild(card);
    drawPortrait(card.querySelector("canvas"), character);
  });
}

function setupStages() {
  stageGrid.innerHTML = "";
  stages.forEach((stage, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `stage-card${index === selectedStage ? " active" : ""}`;
    card.innerHTML = `
      <div class="stage-swatch" style="background:${stage.swatch}"></div>
      <h4>${stage.name}</h4>
      <p>${stage.type}</p>
    `;
    card.addEventListener("click", () => {
      selectedStage = index;
      platforms = stages[selectedStage].platforms;
      setupStages();
      draw();
      playSound("switch");
    });
    stageGrid.appendChild(card);
  });
}

function startGame() {
  unlockAudio();
  const enemy = (selected + 2) % characters.length;
  platforms = stages[selectedStage].platforms;
  const [p1Spawn, p2Spawn] = stages[selectedStage].spawn;
  state.p1 = createFighter(selected, p1Spawn, false);
  state.p2 = createFighter(enemy, p2Spawn, true);
  state.p2.speed = state.p2.speed * difficultySettings[difficulty].speed;
  state.p1.face = 1;
  state.p2.face = -1;
  state.particles = [];
  state.projectiles = [];
  state.traps = [];
  state.pickups = [];
  state.shockwaves = [];
  nextPickupAt = performance.now() + 1600;
  spawnPickup();
  running = true;
  paused = false;
  gamePhase = "countdown";
  countdownStart = performance.now();
  banner.hidden = false;
  resultsPanel.hidden = true;
  endActions.hidden = true;
  mainMenu.style.display = "none";
  selectScreen.style.display = "none";
  playSound("start");
  updateHud();
}

function resetGame() {
  running = false;
  gamePhase = "select";
  mainMenu.style.display = "none";
  selectScreen.style.display = "block";
  banner.hidden = true;
  resultsPanel.hidden = true;
  endActions.hidden = true;
  paused = false;
  state.particles = [];
  state.projectiles = [];
  state.traps = [];
  state.pickups = [];
  state.shockwaves = [];
  setupRoster();
  setupStages();
  draw();
}

function showMainMenu() {
  running = false;
  paused = false;
  gamePhase = "menu";
  mainMenu.style.display = "flex";
  selectScreen.style.display = "none";
  banner.hidden = true;
  resultsPanel.hidden = true;
  endActions.hidden = true;
  state.p1 = null;
  state.p2 = null;
  state.particles = [];
  state.projectiles = [];
  state.traps = [];
  state.pickups = [];
  state.shockwaves = [];
  updateHud();
  draw();
}

function showFighterSelect() {
  running = false;
  paused = false;
  gamePhase = "select";
  mainMenu.style.display = "none";
  selectScreen.style.display = "block";
  banner.hidden = true;
  resultsPanel.hidden = true;
  endActions.hidden = true;
  setupRoster();
  setupStages();
  draw();
}

function currentWeapon(f) {
  return f.loadout[f.weapon];
}

function updateHud() {
  updateOneHud(p1Status, state.p1, "Player");
  updateOneHud(p2Status, state.p2, "Rival");
  p1Weapon.textContent = state.p1 ? currentWeapon(state.p1).name : "Light Saber";
  p2Weapon.textContent = state.p2 ? currentWeapon(state.p2).name : "Giant Scythe";
}

function updateOneHud(el, fighter, fallback) {
  const damage = Math.round(fighter?.damage ?? 0);
  const health = Math.max(0, 100 - damage);
  el.querySelector("strong").textContent = fighter ? fighter.c.name : fallback;
  el.querySelector("span").textContent = `${damage}%`;
  el.querySelector("small").textContent = `${fighter?.lives ?? 3} LIFE`;
  el.querySelector(".bar i").style.width = `${health}%`;
  el.querySelector(".energy i").style.width = `${Math.round(fighter?.energy ?? 0)}%`;
  const skillReady = fighter ? clamp((performance.now() - fighter.lastSkill) / 4200 * 100, 0, 100) : 100;
  el.querySelector(".skill i").style.width = `${skillReady}%`;
}

function step(time) {
  const dt = Math.min(32, time - lastTime || 16);
  lastTime = time;
  if (paused) {
    draw();
    requestAnimationFrame(step);
    return;
  }
  if (running) {
    if (gamePhase === "countdown") {
      updateCountdown(time);
      updateParticles();
      draw();
      requestAnimationFrame(step);
      return;
    }
    if (time > nextPickupAt) {
      spawnPickup();
      nextPickupAt = time + 5600 + Math.random() * 2600;
    }
    updateFighter(state.p1, state.p2, dt, time);
    updateFighter(state.p2, state.p1, dt, time);
    resolveBodyContact(state.p1, state.p2);
    updateProjectiles();
    updateTraps();
    updateShockwaves();
    updatePickups();
    updateParticles();
    checkStocks();
    updateHud();
  }
  draw();
  requestAnimationFrame(step);
}

function updateCountdown(time) {
  const elapsed = time - countdownStart;
  if (elapsed < 800) banner.textContent = "3";
  else if (elapsed < 1600) banner.textContent = "2";
  else if (elapsed < 2400) banner.textContent = "1";
  else if (elapsed < 3100) banner.textContent = "FIGHT";
  else {
    gamePhase = "play";
    banner.hidden = true;
    playSound("fight");
  }
}

function updateFighter(f, opponent, dt, time) {
  if (!f || f.lives <= 0) return;
  if (f.ai) updateAi(f, opponent, time);
  const left = f.ai ? f.goLeft : keys.has("KeyA");
  const right = f.ai ? f.goRight : keys.has("KeyD");
  const jump = f.ai ? f.goJump : keys.has("KeyW");
  const down = f.ai ? false : keys.has("KeyS");
  const attack = f.ai ? f.goAttack : keys.has("KeyJ");
  const swap = f.ai ? f.goSwap : keys.has("KeyK");
  const skill = f.ai ? f.goSkill : keys.has("KeyI");
  const special = f.ai ? f.goSpecial : keys.has("KeyL");

  if (left) f.vx -= f.speed * 0.16;
  if (right) f.vx += f.speed * 0.16;
  f.vx = clamp(f.vx, -f.speed, f.speed);
  if (!left && !right) f.vx *= friction;

  if (jump && f.jumpReady && f.jumps > 0) {
    f.vy = -f.c.jump;
    f.jumps -= 1;
    f.onGround = false;
    f.jumpReady = false;
    f.pose = "jump";
    puff(f.x, f.y + f.h / 2, "#ffffff", 10);
    playSound("jump");
  }
  if (!jump) f.jumpReady = true;
  if (down && !f.onGround) f.vy += 0.9;

  if (swap && time > f.switchLock) {
    f.weapon = (f.weapon + 1) % f.loadout.length;
    f.switchLock = time + 390;
    f.attackTimer = 10;
    f.hasHitThisSwing = true;
    puff(f.x, f.y - 18, currentWeapon(f).color, 14);
    playSound("switch");
  }

  if (attack) beginAttack(f, time);
  if (skill) beginSkill(f, opponent, time);
  if (special) beginSpecial(f, opponent, time);
  updateAttackHit(f, opponent);

  f.vy += gravity;
  f.x += f.vx;
  f.y += f.vy;

  const wasOnGround = f.onGround;
  f.onGround = false;
  collidePlatforms(f, wasOnGround);
  f.x = clamp(f.x, -220, canvas.width + 220);
  if (Math.abs(opponent.x - f.x) > 12) f.face = opponent.x > f.x ? 1 : -1;

  f.hitLock = Math.max(0, f.hitLock - dt);
  f.invuln = Math.max(0, f.invuln - dt);
  f.attackTimer = Math.max(0, f.attackTimer - 1);
  f.skillTimer = Math.max(0, f.skillTimer - 1);
  f.specialTimer = Math.max(0, f.specialTimer - 1);
  f.hurtTimer = Math.max(0, f.hurtTimer - 1);
  f.bumpTimer = Math.max(0, f.bumpTimer - 1);
  f.landTimer = Math.max(0, f.landTimer - 1);
  f.energy = clamp(f.energy + dt * 0.0035, 0, 100);
  f.pose = getPose(f, left || right);
}

function getPose(f, moving) {
  if (f.hurtTimer > 0) return "hurt";
  if (f.bumpTimer > 0) return "bump";
  if (f.specialTimer > 0) return "special";
  if (f.skillTimer > 0) return "special";
  if (f.attackTimer > 0) return "attack";
  if (f.landTimer > 0) return "land";
  if (!f.onGround && f.vy < 0) return "jump";
  if (!f.onGround && f.vy >= 0) return "fall";
  if (moving && Math.abs(f.vx) > 0.9) return "run";
  return "idle";
}

function updateAi(f, opponent, time) {
  const ai = difficultySettings[difficulty];
  const distance = opponent.x - f.x;
  f.goLeft = distance < -70 * ai.range;
  f.goRight = distance > 70 * ai.range;
  f.goJump = opponent.y + 30 < f.y || (Math.random() < ai.jump && Math.abs(distance) < 260);
  f.goAttack = Math.abs(distance) < (currentWeapon(f).range + 24) * ai.range && Math.abs(opponent.y - f.y) < 96;
  f.goSwap = time > f.switchLock && Math.random() < ai.swap;
  f.goSkill = time > f.lastSkill + 4200 && Math.random() < ai.special * 0.7 && Math.abs(distance) < 320 * ai.range;
  f.goSpecial = f.energy >= 100 && Math.random() < ai.special && Math.abs(distance) < 380 * ai.range;
}

function collidePlatforms(f, wasOnGround) {
  for (const p of platforms) {
    const withinX = f.x + f.w / 2 > p.x && f.x - f.w / 2 < p.x + p.w;
    const landing = f.y + f.h / 2 >= p.y && f.y + f.h / 2 <= p.y + p.h + Math.max(18, f.vy + 6);
    if (withinX && landing && f.vy >= 0) {
      const impact = f.vy;
      f.y = p.y - f.h / 2;
      f.vy = 0;
      f.onGround = true;
      f.jumps = 2;
      if (!wasOnGround && impact > 4) {
        f.landTimer = 12;
        puff(f.x, p.y, "rgba(255,255,255,0.92)", 12);
        playSound("land");
      }
    }
  }
}

function beginAttack(f, time) {
  const weapon = currentWeapon(f);
  if (time < f.lastAttack + weapon.cooldown || f.hitLock > 0 || f.attackTimer > 0) return;
  f.lastAttack = time;
  f.attackTimer = 22;
  f.hasHitThisSwing = false;
  slash(f, weapon);
  playSound("attack");
}

function beginSkill(f, opponent, time) {
  if (time < f.lastSkill + 4200 || f.hitLock > 0) return;
  f.lastSkill = time;
  f.stats.skills += 1;
  f.skillTimer = 24;
  f.attackTimer = Math.max(f.attackTimer, 16);
  f.hasHitThisSwing = true;
  const color = f.c.colors[1];
  playSound("switch");
  puff(f.x, f.y - 20, color, 24);

  if (f.characterIndex === 0) {
    f.invuln = Math.max(f.invuln, 760);
    state.shockwaves.push({ owner: f, x: f.x, y: f.y - 16, r: 58, life: 18, damage: 6, knock: 10, color });
  } else if (f.characterIndex === 1) {
    f.vx = f.face * 15;
    state.projectiles.push({
      owner: f,
      x: f.x + f.face * 36,
      y: f.y - 28,
      vx: f.face * 14,
      r: 11,
      weapon: { name: "Afterimage Cut", damage: 8, knock: 10, color },
      life: 38,
      color
    });
    for (let i = 0; i < 4; i += 1) {
      state.particles.push({
        x: f.x - f.face * i * 18,
        y: f.y - 20,
        vx: -f.face * 1.5,
        vy: 0,
        r: 22 - i * 3,
        life: 12,
        color: "rgba(255,255,255,0.55)",
        type: "line",
        dir: -f.face
      });
    }
  } else if (f.characterIndex === 2) {
    const direction = opponent.x >= f.x ? 1 : -1;
    opponent.vx += -direction * 8;
    opponent.vy -= 5;
    state.shockwaves.push({ owner: f, x: opponent.x, y: opponent.y, r: 46, life: 20, damage: 7, knock: 8, color });
  } else {
    state.traps.push({
      owner: f,
      x: f.x + f.face * 70,
      y: f.y + f.h / 2 - 14,
      r: 27,
      weapon: { name: "Candy Mine", damage: 7, knock: 15, color },
      life: 430,
      armed: 10,
      color
    });
  }
}

function beginSpecial(f, opponent, time) {
  if (f.energy < 100 || time < f.lastSpecial + 900 || f.hitLock > 0) return;
  f.energy = 0;
  f.lastSpecial = time;
  f.stats.ultimates += 1;
  f.specialTimer = 34;
  f.attackTimer = 26;
  f.hasHitThisSwing = true;
  const color = f.c.colors[1];
  shake = 12;
  playSound("special");

  if (f.characterIndex === 0) {
    for (let i = -1; i <= 1; i += 1) {
      state.projectiles.push({
        owner: f,
        x: f.x + f.face * 34,
        y: f.y - 36 + i * 18,
        vx: f.face * 12,
        r: 18,
        weapon: { name: "Star Burst", damage: 10, knock: 13, color },
        life: 74,
        color
      });
    }
  } else if (f.characterIndex === 1) {
    f.vx = f.face * 22;
    state.shockwaves.push({ owner: f, x: f.x + f.face * 88, y: f.y - 20, r: 72, life: 16, damage: 12, knock: 14, color });
  } else if (f.characterIndex === 2) {
    state.shockwaves.push({ owner: f, x: f.x + f.face * 98, y: f.y + 8, r: 130, life: 24, damage: 16, knock: 19, color });
  } else {
    for (let i = 0; i < 5; i += 1) {
      state.traps.push({
        owner: f,
        x: f.x + f.face * (52 + i * 38),
        y: f.y + f.h / 2 - 14,
        r: 20,
        weapon: { name: "Candy Storm", damage: 8, knock: 11, color },
        life: 230,
        armed: 8 + i * 3,
        color
      });
    }
  }
  puff(f.x, f.y - 24, color, 42);
}

function updateAttackHit(f, opponent) {
  if (f.attackTimer <= 0 || f.hasHitThisSwing) return;
  const weapon = currentWeapon(f);
  const hitFrame = f.attackTimer < 16 && f.attackTimer > 5;
  if (!hitFrame) return;

  const originX = f.x + f.face * 25;
  if (weapon.projectile) {
    state.projectiles.push({
      owner: f,
      x: originX,
      y: f.y - 26,
      vx: f.face * (weapon.kind === "fan" ? 8.2 : 10),
      r: weapon.kind === "throw" ? 9 : 15,
      weapon,
      life: 88,
      color: weapon.color
    });
    f.hasHitThisSwing = true;
    return;
  }

  if (weapon.trap) {
    state.traps.push({
      owner: f,
      x: f.x + f.face * 78,
      y: f.y + f.h / 2 - 14,
      r: 23,
      weapon,
      life: 360,
      armed: 18,
      color: weapon.color
    });
    f.hasHitThisSwing = true;
    return;
  }

  const attackX = f.x + f.face * weapon.range * 0.55;
  const inFront = Math.sign(opponent.x - f.x) === f.face || Math.abs(opponent.x - f.x) < 30;
  const near = Math.abs(opponent.x - attackX) < weapon.range * 0.54 + opponent.w / 2;
  const aligned = Math.abs(opponent.y - f.y) < 94;
  if (inFront && near && aligned) {
    applyHit(opponent, f, weapon);
    f.hasHitThisSwing = true;
  }
}

function applyHit(target, source, weapon) {
  if (target.invuln > 0) return;
  const guard = currentWeapon(target).guard || 1;
  target.damage += weapon.damage;
  source.stats.hits += 1;
  source.stats.maxDamage = Math.max(source.stats.maxDamage, Math.round(target.damage));
  const force = (weapon.knock + target.damage * 0.08) / target.c.weight * guard;
  const direction = target.x >= source.x ? 1 : -1;
  target.vx = direction * force;
  target.vy = -Math.max(7, force * 0.58);
  target.hitLock = 160;
  target.hurtTimer = 22;
  target.invuln = 120;
  source.energy = clamp(source.energy + 18, 0, 100);
  target.energy = clamp(target.energy + 8, 0, 100);
  source.attackTimer = Math.max(source.attackTimer, 8);
  shake = Math.min(18, 4 + weapon.knock * 0.38);
  puff(target.x, target.y - 18, weapon.color, 22);
  hitBurst(target.x, target.y - 22, weapon.color, direction, force);
  playSound(force > 17 ? "heavyHit" : "hit");
  if (weapon.pull) {
    target.vx = -direction * 7;
    target.vy -= 1.2;
  }
}

function resolveBodyContact(a, b) {
  if (!a || !b || a.lives <= 0 || b.lives <= 0) return;
  const overlapX = a.w / 2 + b.w / 2 - Math.abs(a.x - b.x);
  const overlapY = a.h / 2 + b.h / 2 - Math.abs(a.y - b.y);
  if (overlapX > 0 && overlapY > 0) {
    const dir = a.x < b.x ? -1 : 1;
    a.x += dir * overlapX * 0.5;
    b.x -= dir * overlapX * 0.5;
    a.vx += dir * 1.2;
    b.vx -= dir * 1.2;
    a.bumpTimer = Math.max(a.bumpTimer, 10);
    b.bumpTimer = Math.max(b.bumpTimer, 10);
    if (Math.random() < 0.2) puff((a.x + b.x) / 2, (a.y + b.y) / 2, "#ffffff", 2);
  }
}

function spawnPickup() {
  if (state.pickups.length >= 3) return;
  const p = platforms[Math.floor(Math.random() * platforms.length)];
  const weapon = { ...worldWeapons[Math.floor(Math.random() * worldWeapons.length)] };
  state.pickups.push({
    weapon,
    x: p.x + 45 + Math.random() * Math.max(30, p.w - 90),
    y: p.y - 34,
    bob: Math.random() * Math.PI * 2
  });
}

function updatePickups() {
  state.pickups = state.pickups.filter((item) => {
    item.bob += 0.06;
    for (const f of [state.p1, state.p2]) {
      if (!f || f.lives <= 0) continue;
      if (Math.abs(f.x - item.x) < 44 && Math.abs(f.y - item.y) < 76) {
        const existing = f.loadout.findIndex((weapon) => weapon.name === item.weapon.name);
        if (existing === -1) {
          f.loadout.push({ ...item.weapon });
          f.weapon = f.loadout.length - 1;
        } else {
          f.weapon = existing;
        }
        f.switchLock = performance.now() + 260;
        f.stats.pickups += 1;
        f.attackTimer = 12;
        f.hasHitThisSwing = true;
        puff(item.x, item.y, item.weapon.color, 24);
        playSound("pickup");
        return false;
      }
    }
    return true;
  });
}

function updateProjectiles() {
  state.projectiles = state.projectiles.filter((p) => {
    p.x += p.vx;
    p.life -= 1;
    const target = p.owner === state.p1 ? state.p2 : state.p1;
    if (target && Math.hypot(target.x - p.x, target.y - 22 - p.y) < p.r + 38) {
      applyHit(target, p.owner, p.weapon);
      return false;
    }
    return p.life > 0 && p.x > -80 && p.x < canvas.width + 80;
  });
}

function updateTraps() {
  state.traps = state.traps.filter((trap) => {
    trap.life -= 1;
    trap.armed -= 1;
    const target = trap.owner === state.p1 ? state.p2 : state.p1;
    if (trap.armed <= 0 && target && Math.hypot(target.x - trap.x, target.y + target.h / 2 - trap.y) < trap.r + 35) {
      applyHit(target, trap.owner, trap.weapon);
      puff(trap.x, trap.y, trap.color, 34);
      return false;
    }
    return trap.life > 0;
  });
}

function updateShockwaves() {
  state.shockwaves = state.shockwaves.filter((wave) => {
    wave.life -= 1;
    wave.r += 5;
    const target = wave.owner === state.p1 ? state.p2 : state.p1;
    if (target && !wave.hit && Math.hypot(target.x - wave.x, target.y - wave.y) < wave.r) {
      wave.hit = true;
      applyHit(target, wave.owner, {
        name: "Special",
        damage: wave.damage,
        knock: wave.knock,
        color: wave.color
      });
    }
    return wave.life > 0;
  });
}

function checkStocks() {
  [state.p1, state.p2].forEach((f, index) => {
    if (!f || f.lives <= 0) return;
    if (f.y > 840 || f.x < -180 || f.x > canvas.width + 180) {
      f.lives -= 1;
      if (f.lives <= 0) {
        running = false;
        gamePhase = "over";
        banner.textContent = index === 0 ? "RIVAL WINS" : "PLAYER WINS";
        banner.hidden = false;
        showResults();
        endActions.hidden = false;
        playSound("win");
        return;
      }
      respawn(f, stages[selectedStage].spawn[index]);
    }
  });
}

function showResults() {
  const rows = [
    ["Player", state.p1],
    ["Rival", state.p2]
  ];
  resultsPanel.innerHTML = `
    <div class="results-grid">
      ${rows.map(([label, fighter]) => resultCard(label, fighter)).join("")}
    </div>
  `;
  resultsPanel.hidden = false;
}

function resultCard(label, fighter) {
  const stats = fighter?.stats || freshStats();
  return `
    <article class="result-card">
      <h3>${label} - ${fighter?.c.name || "-"}</h3>
      <dl>
        <dt>Hits</dt><dd>${stats.hits}</dd>
        <dt>Skills</dt><dd>${stats.skills}</dd>
        <dt>Ultimates</dt><dd>${stats.ultimates}</dd>
        <dt>Pickups</dt><dd>${stats.pickups}</dd>
        <dt>Peak Damage</dt><dd>${stats.maxDamage}%</dd>
      </dl>
    </article>
  `;
}

function respawn(f, x) {
  const fallback = f.ai ? stages[selectedStage].spawn[1] : stages[selectedStage].spawn[0];
  f.x = x ?? fallback;
  f.y = 180;
  f.vx = 0;
  f.vy = 0;
  f.damage = 0;
  f.invuln = 1700;
  f.hurtTimer = 0;
  f.bumpTimer = 0;
  f.landTimer = 0;
  puff(x, 180, f.c.colors[1], 30);
}

function puff(x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    state.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      r: 2 + Math.random() * 5,
      life: 24 + Math.random() * 18,
      color
    });
  }
}

function hitBurst(x, y, color, direction, force) {
  for (let i = 0; i < 18; i += 1) {
    state.particles.push({
      x,
      y,
      vx: direction * (2 + Math.random() * 9) + (Math.random() - 0.5) * 5,
      vy: (Math.random() - 0.5) * 10,
      r: 2 + Math.random() * 5,
      life: 16 + Math.random() * 18,
      color,
      type: "spark"
    });
  }
  for (let i = 0; i < 7; i += 1) {
    state.particles.push({
      x: x - direction * (8 + Math.random() * 20),
      y: y - 30 + Math.random() * 70,
      vx: -direction * (1 + Math.random() * 3),
      vy: (Math.random() - 0.5) * 3,
      r: 22 + Math.random() * Math.min(42, force * 3),
      life: 12 + Math.random() * 12,
      color: "rgba(255,255,255,0.85)",
      type: "line",
      dir: direction
    });
  }
}

function slash(f, weapon) {
  for (let i = 0; i < 8; i += 1) {
    state.particles.push({
      x: f.x + f.face * (34 + Math.random() * weapon.range * 0.55),
      y: f.y - 46 + Math.random() * 62,
      vx: f.face * (2 + Math.random() * 4),
      vy: (Math.random() - 0.5) * 4,
      r: 2 + Math.random() * 3,
      life: 14 + Math.random() * 10,
      color: weapon.color
    });
  }
}

function updateParticles() {
  state.particles = state.particles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.life -= 1;
    return p.life > 0;
  });
}

function draw() {
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    shake *= 0.86;
  }
  drawBackground();
  drawPlatforms();
  state.pickups.forEach(drawPickup);
  state.traps.forEach(drawTrap);
  state.shockwaves.forEach(drawShockwave);
  state.projectiles.forEach(drawProjectile);
  if (state.p1) drawFighter(state.p1);
  if (state.p2) drawFighter(state.p2);
  drawParticles();
  ctx.restore();
}

function drawBackground() {
  const stage = stages[selectedStage];
  const palette = stage.palette;
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, palette.top);
  sky.addColorStop(0.45, palette.mid);
  sky.addColorStop(1, palette.bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = hexToRgba(palette.primary, 0.18);
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x - 180, canvas.height);
    ctx.stroke();
  }

  for (let y = 120; y < canvas.height; y += 78) {
    ctx.strokeStyle = y % 156 === 0 ? hexToRgba(palette.secondary, 0.22) : "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  for (let i = 0; i < 12; i += 1) {
    const x = i * 118 - 24;
    const h = 90 + (i % 5) * 32;
    ctx.fillStyle = i % 2 ? "rgba(13,25,43,0.82)" : "rgba(25,20,48,0.82)";
    ctx.fillRect(x, 560 - h, 84, h + 160);
    ctx.fillStyle = i % 3 ? hexToRgba(palette.primary, 0.55) : hexToRgba(palette.secondary, 0.55);
    for (let wy = 580 - h; wy < 540; wy += 24) {
      ctx.fillRect(x + 14, wy, 12, 6);
      ctx.fillRect(x + 46, wy + 8, 16, 6);
    }
  }

  const glow = ctx.createRadialGradient(650, 265, 30, 650, 265, 430);
  glow.addColorStop(0, hexToRgba(palette.secondary, 0.22));
  glow.addColorStop(0.45, hexToRgba(palette.primary, 0.12));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawPlatforms() {
  const palette = stages[selectedStage].palette;
  platforms.forEach((p, index) => {
    ctx.shadowColor = index === 0 ? palette.primary : palette.secondary;
    ctx.shadowBlur = 14;
    ctx.fillStyle = index === 0 ? "#101827" : "#1d1b33";
    roundRect(ctx, p.x, p.y, p.w, p.h, 8);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = index === 0 ? palette.primary : palette.secondary;
    roundRect(ctx, p.x + 8, p.y - 7, p.w - 16, 8, 6);
    ctx.fill();
  });
}

function hexToRgba(hex, alpha) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function drawPortrait(target, character) {
  const g = target.getContext("2d");
  const [main, accent] = character.colors;
  g.clearRect(0, 0, target.width, target.height);
  const bg = g.createLinearGradient(0, 0, target.width, target.height);
  bg.addColorStop(0, `${main}66`);
  bg.addColorStop(1, `${accent}88`);
  g.fillStyle = bg;
  g.fillRect(0, 0, target.width, target.height);
  g.save();
  g.translate(160, 110);
  drawGirl(g, 0, 0, 1.72, character, 1, "idle", 0, 0);
  g.restore();
}

function drawFighter(f) {
  ctx.save();
  ctx.globalAlpha = f.invuln > 0 && Math.floor(f.invuln / 100) % 2 === 0 ? 0.58 : 1;
  ctx.translate(f.x, f.y);
  if (f.specialTimer > 0) {
    ctx.shadowColor = f.c.colors[1];
    ctx.shadowBlur = 28;
  }
  drawWeapon(ctx, f);
  drawGirl(ctx, 0, 0, 1, f.c, f.face, f.pose, f.attackTimer, f.weapon);
  ctx.restore();
}

function drawGirl(g, x, y, scale, character, face, pose, attackTimer, weaponIndex) {
  const [hair, accent, skin, dark] = character.colors;
  const bob = Math.sin(performance.now() * 0.008) * 1.5;
  const crouch = pose === "land" ? 7 : 0;
  const lean = pose === "hurt" ? -0.22 : pose === "attack" || pose === "special" ? 0.16 : pose === "run" ? 0.08 : pose === "bump" ? -0.12 : 0;
  const lift = pose === "jump" ? -5 : pose === "fall" ? 4 : 0;
  const legSpread = pose === "run" ? 8 : pose === "land" ? 12 : 0;
  const armY = pose === "jump" ? -8 : pose === "fall" ? 6 : 0;

  g.save();
  g.translate(x, y + lift + crouch);
  g.scale(face * scale, scale);
  g.rotate(lean);

  g.fillStyle = "rgba(32,35,42,0.18)";
  g.beginPath();
  g.ellipse(0, 52 - crouch, 32, 7, 0, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = hair;
  g.beginPath();
  g.moveTo(-32, 16 + bob);
  g.quadraticCurveTo(-45, -45, 0, -64 + bob);
  g.quadraticCurveTo(45, -45, 32, 16 + bob);
  g.quadraticCurveTo(20, 38, -32, 16 + bob);
  g.fill();

  const hairGlow = g.createLinearGradient(-24, -62, 28, 28);
  hairGlow.addColorStop(0, "rgba(255,255,255,0.44)");
  hairGlow.addColorStop(0.45, "rgba(255,255,255,0.08)");
  hairGlow.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = hairGlow;
  g.beginPath();
  g.moveTo(-18, 13 + bob);
  g.quadraticCurveTo(-25, -39, 3, -59 + bob);
  g.quadraticCurveTo(23, -35, 16, 12 + bob);
  g.quadraticCurveTo(6, 27, -18, 13 + bob);
  g.fill();

  g.fillStyle = skin;
  g.beginPath();
  g.ellipse(0, -29 + bob, 23, 25, 0, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = hair;
  g.beginPath();
  g.moveTo(-24, -48 + bob);
  g.quadraticCurveTo(-8, -68 + bob, 18, -50 + bob);
  g.quadraticCurveTo(8, -42 + bob, -24, -48 + bob);
  g.fill();

  g.fillStyle = accent;
  g.beginPath();
  g.moveTo(-23, 2);
  g.lineTo(23, 2);
  g.lineTo(36, 45 - crouch);
  g.lineTo(-36, 45 - crouch);
  g.closePath();
  g.fill();

  g.strokeStyle = "rgba(54,231,212,0.78)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-19, 9);
  g.lineTo(-30, 42 - crouch);
  g.moveTo(19, 9);
  g.lineTo(30, 42 - crouch);
  g.stroke();

  g.fillStyle = "rgba(255,255,255,0.62)";
  g.beginPath();
  g.moveTo(-13, 5);
  g.lineTo(0, 28);
  g.lineTo(13, 5);
  g.fill();

  g.strokeStyle = dark;
  g.lineWidth = 5;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-13, 38 - crouch);
  g.lineTo(-18 - legSpread, 58 - crouch);
  g.moveTo(13, 38 - crouch);
  g.lineTo(18 + legSpread, 58 - crouch);
  g.stroke();

  g.strokeStyle = pose === "hurt" ? "#ffffff" : hair;
  g.lineWidth = 6;
  g.beginPath();
  if (pose === "attack" || pose === "special") {
    g.moveTo(-24, 9);
    g.lineTo(-42, 20 + armY);
    g.moveTo(24, 9);
    g.lineTo(54, -18 + attackTimer * 0.8);
  } else if (pose === "bump") {
    g.moveTo(-24, 9);
    g.lineTo(-48, 6);
    g.moveTo(24, 9);
    g.lineTo(48, 8);
  } else {
    g.moveTo(-24, 9);
    g.lineTo(-43, 26 + armY);
    g.moveTo(24, 9);
    g.lineTo(43, weaponIndex === 2 ? 7 + armY : 26 + armY);
  }
  g.stroke();

  g.fillStyle = dark;
  if (pose === "hurt") {
    g.fillRect(-11, -33 + bob, 7, 2);
    g.fillRect(6, -33 + bob, 7, 2);
  } else {
    g.beginPath();
    g.ellipse(-8, -31 + bob, 3.4, 4.8, 0, 0, Math.PI * 2);
    g.ellipse(9, -31 + bob, 3.4, 4.8, 0, 0, Math.PI * 2);
    g.fill();
  }

  g.strokeStyle = dark;
  g.lineWidth = 2;
  g.beginPath();
  if (pose === "hurt") g.arc(2, -20 + bob, 5, Math.PI, Math.PI * 2);
  else g.arc(2, -24 + bob, 7, 0.08, Math.PI - 0.08);
  g.stroke();

  g.fillStyle = accent;
  g.beginPath();
  g.arc(-20, -53 + bob, 11, 0, Math.PI * 2);
  g.arc(20, -53 + bob, 11, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = "rgba(255,255,255,0.8)";
  g.beginPath();
  g.arc(-9, -33 + bob, 1.2, 0, Math.PI * 2);
  g.arc(8, -33 + bob, 1.2, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function drawWeapon(g, f) {
  const weapon = currentWeapon(f);
  const swing = f.attackTimer > 0 ? 1 - f.attackTimer / 22 : 0;
  const angle = f.attackTimer > 0 ? -0.95 + swing * 1.9 : -0.18;
  g.save();
  g.scale(f.face, 1);
  g.rotate(angle);
  g.strokeStyle = weapon.color;
  g.fillStyle = weapon.color;
  g.lineCap = "round";
  g.lineWidth = 8;

  if (f.attackTimer > 0 || f.specialTimer > 0) {
    g.globalAlpha = f.specialTimer > 0 ? 0.55 : 0.35;
    g.beginPath();
    g.arc(44, -18, Math.min(122, weapon.range), -0.45, 0.62);
    g.stroke();
    g.globalAlpha = 1;
  }

  if (weapon.kind === "shield") {
    roundRect(g, 34, -38, 28, 46, 8);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.55)";
    roundRect(g, 41, -30, 12, 16, 5);
    g.fill();
  } else if (weapon.kind === "cannon" || weapon.kind === "throw" || weapon.kind === "fan") {
    g.fillRect(31, -30, 58, 14);
    g.beginPath();
    g.moveTo(92, -23);
    g.lineTo(110, -16);
    g.lineTo(92, -9);
    g.closePath();
    g.fill();
  } else if (weapon.kind === "chain" || weapon.kind === "scythe") {
    g.beginPath();
    g.moveTo(34, -18);
    g.quadraticCurveTo(74, -58, 112, -28);
    g.stroke();
    g.beginPath();
    g.arc(116, -28, 13, 0, Math.PI * 2);
    g.stroke();
  } else if (weapon.kind === "hammer") {
    g.beginPath();
    g.moveTo(32, -20);
    g.lineTo(94, -42);
    g.stroke();
    roundRect(g, 90, -62, 34, 28, 8);
    g.fill();
  } else {
    g.beginPath();
    g.moveTo(32, -22);
    g.lineTo(Math.min(136, weapon.range), -48);
    g.stroke();
    g.beginPath();
    g.arc(Math.min(136, weapon.range), -48, 5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function drawPickup(item) {
  const y = item.y + Math.sin(item.bob) * 5;
  ctx.save();
  ctx.translate(item.x, y);
  ctx.shadowColor = item.weapon.color;
  ctx.shadowBlur = 30;
  ctx.fillStyle = "rgba(15,20,35,0.92)";
  ctx.strokeStyle = item.weapon.color;
  ctx.lineWidth = 4;
  roundRect(ctx, -46, -23, 92, 46, 8);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 0.28 + Math.sin(item.bob) * 0.1;
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.fillStyle = item.weapon.color;
  ctx.font = "900 13px Microsoft JhengHei, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(item.weapon.name, 0, 5);
  ctx.restore();
}

function drawShockwave(wave) {
  ctx.save();
  ctx.globalAlpha = clamp(wave.life / 24, 0, 0.75);
  ctx.strokeStyle = wave.color;
  ctx.lineWidth = 8;
  ctx.shadowColor = wave.color;
  ctx.shadowBlur = 22;
  ctx.beginPath();
  ctx.arc(wave.x, wave.y, wave.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawProjectile(p) {
  ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.beginPath();
  ctx.arc(p.x - p.r * 0.25, p.y - p.r * 0.25, p.r * 0.32, 0, Math.PI * 2);
  ctx.fill();
}

function drawTrap(t) {
  ctx.fillStyle = t.armed > 0 ? "rgba(255,255,255,0.22)" : t.color;
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(t.x - 6, t.y - 7, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawParticles() {
  state.particles.forEach((p) => {
    ctx.globalAlpha = clamp(p.life / 28, 0, 1);
    if (p.type === "line") {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.dir * p.r, p.y + p.vy * 3);
      ctx.stroke();
    } else if (p.type === "spark") {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4);
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
}

function unlockAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playSound(type) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const master = audioCtx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.14, now + 0.01);
  master.gain.exponentialRampToValueAtTime(0.0001, now + soundLength(type));
  master.connect(audioCtx.destination);

  if (type === "heavyHit" || type === "special" || type === "win") {
    const osc = audioCtx.createOscillator();
    osc.type = type === "special" ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(type === "win" ? 330 : 120, now);
    osc.frequency.exponentialRampToValueAtTime(type === "win" ? 660 : 48, now + soundLength(type));
    osc.connect(master);
    osc.start(now);
    osc.stop(now + soundLength(type));
  }

  const osc = audioCtx.createOscillator();
  osc.type = type === "attack" || type === "switch" ? "square" : "sine";
  const freq = {
    start: 220,
    fight: 440,
    jump: 360,
    land: 90,
    switch: 520,
    attack: 260,
    hit: 180,
    pickup: 620,
    special: 740,
    heavyHit: 90,
    win: 520
  }[type] || 240;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * (type === "pickup" || type === "win" ? 1.8 : 0.45)), now + soundLength(type));
  osc.connect(master);
  osc.start(now);
  osc.stop(now + soundLength(type));
}

function soundLength(type) {
  return {
    start: 0.18,
    fight: 0.28,
    jump: 0.12,
    land: 0.09,
    switch: 0.12,
    attack: 0.1,
    hit: 0.13,
    heavyHit: 0.22,
    pickup: 0.18,
    special: 0.34,
    win: 0.48
  }[type] || 0.12;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pressVirtualKey(code, button) {
  unlockAudio();
  keys.add(code);
  button?.classList.add("is-pressed");
}

function releaseVirtualKey(code, button) {
  keys.delete(code);
  button?.classList.remove("is-pressed");
}

touchButtons.forEach((button) => {
  const code = button.dataset.key;
  const press = (event) => {
    event.preventDefault();
    pressVirtualKey(code, button);
    try {
      button.setPointerCapture?.(event.pointerId);
    } catch {
      // Pointer capture is best-effort across browsers.
    }
  };
  const release = (event) => {
    event.preventDefault();
    releaseVirtualKey(code, button);
  };
  button.addEventListener("pointerdown", press);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("pointerleave", release);
  button.addEventListener("contextmenu", (event) => event.preventDefault());
});

window.addEventListener("keydown", (event) => {
  unlockAudio();
  if (event.code === "KeyP" && gamePhase === "play") {
    paused = !paused;
    banner.textContent = "PAUSED";
    banner.hidden = !paused;
    playSound("switch");
  }
  keys.add(event.code);
  if (["KeyA", "KeyD", "KeyW", "KeyJ", "KeyK", "KeyI", "KeyL", "KeyP"].includes(event.code)) event.preventDefault();
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

startButton.addEventListener("click", startGame);
resetButton.addEventListener("click", resetGame);
menuStartButton.addEventListener("click", showFighterSelect);
rematchButton.addEventListener("click", startGame);
backToSelectButton.addEventListener("click", showFighterSelect);
backToMenuButton.addEventListener("click", showMainMenu);
difficultyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    difficulty = button.dataset.difficulty;
    difficultyButtons.forEach((item) => item.classList.toggle("active", item === button));
    playSound("switch");
  });
});

setupRoster();
setupStages();
selectScreen.style.display = "none";
draw();
requestAnimationFrame(step);
