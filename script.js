
import * as THREE from "three";

/* =====================================================
   WARZONE FRONTIERS — PARIS 1944
   Version améliorée : ville, routes, tranchées,
   alliés, adversaires, véhicules et avions.
===================================================== */

// ---------- ÉLÉMENTS HTML ----------
const menu = document.getElementById("menu");
const startButton = document.getElementById("startButton");
const hud = document.getElementById("hud");
const healthText = document.getElementById("health");
const ammoText = document.getElementById("ammo");
const scoreText = document.getElementById("score");
const message = document.getElementById("message");

if (!menu || !startButton || !hud) {
  throw new Error("Éléments HTML manquants : vérifie index.html.");
}

// ---------- SCÈNE ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ca5a5);
scene.fog = new THREE.Fog(0x9ca5a5, 90, 430);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  700
);

camera.position.set(0, 1.7, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ---------- LUMIÈRES ----------
scene.add(new THREE.HemisphereLight(0xc5d5e0, 0x4b453d, 2));

const sun = new THREE.DirectionalLight(0xffe0bd, 2.2);
sun.position.set(-80, 120, 60);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

// ---------- MATÉRIAUX ----------
const materials = {
  ground: new THREE.MeshStandardMaterial({ color: 0x68665d }),
  road: new THREE.MeshStandardMaterial({ color: 0x343638 }),
  pavement: new THREE.MeshStandardMaterial({ color: 0x858078 }),
  brick: new THREE.MeshStandardMaterial({ color: 0x79645a }),
  stone: new THREE.MeshStandardMaterial({ color: 0x77736c }),
  roof: new THREE.MeshStandardMaterial({ color: 0x494442 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x292b2b }),
  sand: new THREE.MeshStandardMaterial({ color: 0x9b8968 }),
  ally: new THREE.MeshStandardMaterial({ color: 0x536d50 }),
  enemy: new THREE.MeshStandardMaterial({ color: 0x62504a }),
  tank: new THREE.MeshStandardMaterial({ color: 0x46513d }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x303f46,
    roughness: 0.35,
    metalness: 0.3
  })
};

// ---------- OUTILS ----------
const boxGeometry = new THREE.BoxGeometry(1, 1, 1);

function addBox(x, y, z, sx, sy, sz, material, cast = true) {
  const mesh = new THREE.Mesh(boxGeometry, material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

// ---------- SOL ----------
addBox(0, -0.6, 0, 440, 1, 440, materials.ground, false);

// ---------- ROUTES ----------
const roadPositions = [-120, -60, 0, 60, 120];

for (const x of roadPositions) {
  addBox(x, -0.08, 0, 13, 0.12, 400, materials.road, false);
}

for (const z of roadPositions) {
  addBox(0, -0.07, z, 400, 0.12, 13, materials.road, false);
}

// Lignes centrales des routes
const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xc3b99a });

for (const x of roadPositions) {
  for (let z = -190; z < 190; z += 18) {
    addBox(x, 0.01, z, 0.22, 0.025, 7, lineMaterial, false);
  }
}

for (const z of roadPositions) {
  for (let x = -190; x < 190; x += 18) {
    addBox(x, 0.01, z, 7, 0.025, 0.22, lineMaterial, false);
  }
}

// ---------- TROTTOIRS ----------
for (const x of roadPositions) {
  addBox(x - 8, 0.02, 0, 2, 0.2, 400, materials.pavement, false);
  addBox(x + 8, 0.02, 0, 2, 0.2, 400, materials.pavement, false);
}

for (const z of roadPositions) {
  addBox(0, 0.02, z - 8, 400, 0.2, 2, materials.pavement, false);
  addBox(0, 0.02, z + 8, 400, 0.2, 2, materials.pavement, false);
}

// ---------- IMMEUBLES ET MAISONS ----------
const buildingColliders = [];

function createBuilding(x, z, width, depth, height, damaged = false) {
  const material = damaged ? materials.brick : materials.stone;

  const building = addBox(
    x, height / 2, z,
    width, height, depth,
    material
  );

  buildingColliders.push({
    x, z,
    halfX: width / 2,
    halfZ: depth / 2
  });

  // Toit
  addBox(
    x, height + 0.25, z,
    width + 0.5, 0.5, depth + 0.5,
    materials.roof
  );

  // Fenêtres sur les façades
  const windowMaterial = materials.glass;

  for (let y = 2; y < height - 1; y += 3) {
    for (let wx = -width / 2 + 2; wx < width / 2 - 1; wx += 3) {
      addBox(
        x + wx, y, z + depth / 2 + 0.04,
        1.2, 1.5, 0.12,
        windowMaterial,
        false
      );

      addBox(
        x + wx, y, z - depth / 2 - 0.04,
        1.2, 1.5, 0.12,
        windowMaterial,
        false
      );
    }
  }

  return building;
}

// Plusieurs quartiers de Paris
const districts = [-90, -30, 30, 90];

for (const dx of districts) {
  for (const dz of districts) {
    const positions = [
      [-20, -20], [20, -20],
      [-20, 20], [20, 20]
    ];

    for (const [ox, oz] of positions) {
      const width = randomBetween(12, 19);
      const depth = randomBetween(12, 19);
      const height = randomBetween(9, 25);

      createBuilding(
        dx + ox,
        dz + oz,
        width,
        depth,
        height,
        Math.random() > 0.65
      );
    }
  }
}

// Quelques maisons basses
for (let i = 0; i < 18; i++) {
  const x = randomBetween(-175, 175);
  const z = randomBetween(-175, 175);

  if (Math.abs(x % 60) < 15 || Math.abs(z % 60) < 15) continue;

  createBuilding(x, z, 10, 12, randomBetween(5, 8), false);
}

// ---------- IMMEUBLE EN FLAMMES ----------
const fireBuilding = addBox(
  -42, 9, -42, 16, 18, 16, materials.brick
);

const fireLight = new THREE.PointLight(0xff5b16, 5, 45);
fireLight.position.set(-42, 12, -42);
scene.add(fireLight);

const fireParticles = [];

for (let i = 0; i < 35; i++) {
  const fire = new THREE.Mesh(
    new THREE.SphereGeometry(randomBetween(0.3, 0.8), 8, 8),
    new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? 0xff6a18 : 0xffbd36
    })
  );

  fire.position.set(
    -42 + randomBetween(-5, 5),
    randomBetween(5, 18),
    -42 + randomBetween(-5, 5)
  );

  scene.add(fire);
  fireParticles.push(fire);
}

// ---------- TRANCHÉES ----------
function createTrench(x, z, length, rotation = 0) {
  const group = new THREE.Group();

  const earth = new THREE.Mesh(
    new THREE.BoxGeometry(length, 1.8, 5),
    materials.sand
  );

  earth.position.y = -0.15;
  group.add(earth);

  const inside = new THREE.Mesh(
    new THREE.BoxGeometry(length - 1, 1, 2.5),
    materials.dark
  );

  inside.position.y = 0.25;
  group.add(inside);

  const leftWall = new THREE.Mesh(
    new THREE.BoxGeometry(length, 1.4, 0.5),
    materials.sand
  );

  leftWall.position.set(0, 0.7, -2.4);
  group.add(leftWall);

  const rightWall = leftWall.clone();
  rightWall.position.z = 2.4;
  group.add(rightWall);

  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);
}

createTrench(-135, 18, 35, 0);
createTrench(-135, 35, 22, Math.PI / 2);
createTrench(135, -18, 38, 0);
createTrench(135, -35, 24, Math.PI / 2);

// ---------- PERSONNAGES ----------
const allies = [];
const enemies = [];
const projectiles = [];

function createSoldier(x, z, team) {
  const group = new THREE.Group();

  const bodyMaterial = team === "ally" ? materials.ally : materials.enemy;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 1.3, 0.45),
    bodyMaterial
  );

  body.position.y = 1.1;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xc0a58b })
  );

  head.position.y = 2;
  group.add(head);

  group.position.set(x, 0, z);
  scene.add(group);

  const character = {
    group,
    team,
    health: 100,
    cooldown: randomBetween(1, 3),
    alive: true
  };

  if (team === "ally") allies.push(character);
  else enemies.push(character);

  return character;
}

// Alliés
for (let i = 0; i < 8; i++) {
  createSoldier(
    randomBetween(-150, -120),
    randomBetween(-12, 12),
    "ally"
  );
}

// Adversaires fictifs
for (let i = 0; i < 10; i++) {
  createSoldier(
    randomBetween(105, 150),
    randomBetween(-30, 30),
    "enemy"
  );
}

// ---------- VÉHICULES ----------
const vehicles = [];

function createTank(x, z) {
  const group = new THREE.Group();

  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(5, 1.4, 3.2),
    materials.tank
  );

  hull.position.y = 1.1;
  group.add(hull);

  const turret = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.8, 2),
    materials.ally
  );

  turret.position.y = 2.1;
  group.add(turret);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 2.8, 10),
    materials.dark
  );

  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 2.1, -2.1);
  group.add(barrel);

  // Chenilles stylisées
  for (const side of [-1, 1]) {
    const track = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.7, 0.6),
      materials.dark
    );

    track.position.set(side * 1.8, 0.65, 0);
    group.add(track);
  }

  group.position.set(x, 0, z);
  scene.add(group);

  vehicles.push({
    group,
    type: "tank",
    speed: 0,
    occupied: false
  });
}

function createPlane(x, y, z) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.8, 8),
    materials.dark
  );

  group.add(body);

  const wings = new THREE.Mesh(
    new THREE.BoxGeometry(13, 0.25, 2),
    materials.ally
  );

  group.add(wings);

  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(5, 0.2, 1),
    materials.ally
  );

  tail.position.z = 3.2;
  group.add(tail);

  group.position.set(x, y, z);
  scene.add(group);

  vehicles.push({
    group,
    type: "plane",
    speed: 0,
    occupied: false,
    flying: true
  });
}

createTank(-112, 5);
createTank(112, 8);
createPlane(-120, 48, -110);
createPlane(130, 55, 100);

// ---------- JOUEUR ----------
const player = {
  position: new THREE.Vector3(0, 1.7, 12),
  yaw: 0,
  pitch: 0,
  health: 100,
  energy: 30,
  reserve: 120,
  score: 0,
  active: false,
  vehicle: null
};

const keys = {};
let mouseDown = false;
let lastShot = 0;
let gameStarted = false;

// ---------- DÉPLACEMENT ET CAMÉRA ----------
function updateCamera() {
  camera.position.copy(player.position);
  camera.rotation.order = "YXZ";
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;
}

function isBlocked(x, z) {
  for (const b of buildingColliders) {
    if (
      Math.abs(x - b.x) < b.halfX + 1 &&
      Math.abs(z - b.z) < b.halfZ + 1
    ) {
      return true;
    }
  }
  return false;
}

function updatePlayer(delta) {
  if (player.vehicle) {
    updateVehicleMovement(delta);
    return;
  }

  const forward = new THREE.Vector3(
    -Math.sin(player.yaw),
    0,
    -Math.cos(player.yaw)
  );

  const right = new THREE.Vector3(
    Math.cos(player.yaw),
    0,
    -Math.sin(player.yaw)
  );

  const movement = new THREE.Vector3();

  if (keys.KeyW || keys.KeyZ) movement.add(forward);
  if (keys.KeyS) movement.sub(forward);
  if (keys.KeyD) movement.add(right);
  if (keys.KeyA || keys.KeyQ) movement.sub(right);

  if (movement.lengthSq() > 0) {
    movement.normalize().multiplyScalar(15 * delta);

    const nextX = player.position.x + movement.x;
    const nextZ = player.position.z + movement.z;

    if (!isBlocked(nextX, player.position.z)) {
      player.position.x = nextX;
    }

    if (!isBlocked(player.position.x, nextZ)) {
      player.position.z = nextZ;
    }
  }

  player.position.x = THREE.MathUtils.clamp(player.position.x, -205, 205);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -205, 205);

  updateCamera();
}

// ---------- VÉHICULES ----------
function nearestVehicle() {
  let nearest = null;
  let bestDistance = 9;

  for (const vehicle of vehicles) {
    if (vehicle.flying) continue;

    const distance = player.position.distanceTo(vehicle.group.position);

    if (distance < bestDistance) {
      bestDistance = distance;
      nearest = vehicle;
    }
  }

  return nearest;
}

function switchVehicle() {
  if (player.vehicle) {
    const previousVehicle = player.vehicle;

    player.vehicle = null;
    previousVehicle.occupied = false;

    const exitOffset = new THREE.Vector3(4, 0, 0);
    exitOffset.applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      previousVehicle.group.rotation.y
    );

    player.position.set(
      previousVehicle.group.position.x + exitOffset.x,
      1.7,
      previousVehicle.group.position.z + exitOffset.z
    );

    updateCamera();
    showMessage("Vous êtes sorti du véhicule.");
    return;
  }

  const vehicle = nearestVehicle();

  if (!vehicle) {
    showMessage("Aucun véhicule à proximité.");
    return;
  }

  player.vehicle = vehicle;
  vehicle.occupied = true;
  showMessage("Véhicule contrôlé. Utilisez ZQSD pour avancer.");
}

function updateVehicleMovement(delta) {
  const vehicle = player.vehicle;
  if (!vehicle) return;

  if (keys.KeyW || keys.KeyZ) vehicle.speed = Math.min(vehicle.speed + delta * 8, 16);
  else if (keys.KeyS) vehicle.speed = Math.max(vehicle.speed - delta * 8, -5);
  else vehicle.speed *= 0.96;

  if (keys.KeyA || keys.KeyQ) vehicle.group.rotation.y += delta * 1.1;
  if (keys.KeyD) vehicle.group.rotation.y -= delta * 1.1;

  vehicle.group.translateZ(vehicle.speed * delta);

  player.position.set(
    vehicle.group.position.x,
    vehicle.type === "tank" ? 4.5 : 6,
    vehicle.group.position.z + 7
  );

  camera.position.copy(player.position);
  camera.lookAt(
    vehicle.group.position.x,
    vehicle.group.position.y + 1,
    vehicle.group.position.z
  );
}

// ---------- IMPULSIONS FICTIVES ----------
function createProjectile(start, end, team) {
  const material = new THREE.MeshBasicMaterial({
    color: team === "ally" ? 0x75c9ff : 0xff9b65
  });

  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    material
  );

  mesh.position.copy(start);
  scene.add(mesh);

  projectiles.push({
    mesh,
    direction: end.clone().sub(start).normalize(),
    life: 2,
    team,
    target: end.clone()
  });
}

function shoot() {
  if (!player.active || player.vehicle) return;

  const now = performance.now();

  if (now - lastShot < 250) return;
  lastShot = now;

  if (player.energy <= 0) {
    showMessage("Énergie épuisée. Appuyez sur R pour recharger.");
    return;
  }

  player.energy--;

  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);

  const targets = enemies
    .filter(e => e.alive)
    .map(e => e.group);

  const hits = raycaster.intersectObjects(targets, true);

  if (hits.length > 0) {
    let target = enemies.find(e =>
      e.alive && e.group === hits[0].object.parent
    );

    if (!target) {
      target = enemies.find(e =>
        e.alive && e.group.children.includes(hits[0].object)
      );
    }

    if (target) {
      target.health -= 50;

      if (target.health <= 0) {
        target.alive = false;
        scene.remove(target.group);
        player.score += 100;
      }
    }
  }

  const start = camera.position.clone();
  const end = start.clone().add(
    raycaster.ray.direction.clone().multiplyScalar(70)
  );

  createProjectile(start, end, "ally");
  updateHUD();
}

// ---------- ALLIÉS ET ADVERSAIRES ----------
function updateCharacters(delta) {
  for (const ally of allies) {
    if (!ally.alive) continue;

    ally.cooldown -= delta;

    if (ally.cooldown <= 0) {
      const target = enemies.find(e => e.alive);

      if (target) {
        const start = ally.group.position.clone();
        start.y += 1.5;

        const end = target.group.position.clone();
        end.y += 1.2;

        createProjectile(start, end, "ally");
      }

      ally.cooldown = randomBetween(2, 4);
    }
  }

  for (const enemy of enemies) {
    if (!enemy.alive) continue;

    enemy.cooldown -= delta;

    if (enemy.cooldown <= 0) {
      const target = allies.find(a => a.alive);

      if (target) {
        const start = enemy.group.position.clone();
        start.y += 1.5;

        const end = target.group.position.clone();
        end.y += 1.2;

        createProjectile(start, end, "enemy");
      }

      enemy.cooldown = randomBetween(2.5, 4.5);
    }
  }
}

// ---------- PROJECTILES ----------
function updateProjectiles(delta) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];

    p.mesh.position.addScaledVector(p.direction, 45 * delta);
    p.life -= delta;

    if (p.life <= 0) {
      scene.remove(p.mesh);
      projectiles.splice(i, 1);
    }
  }
}

// ---------- AVIONS ----------
function updatePlanes(delta) {
  for (const vehicle of vehicles) {
    if (!vehicle.flying) continue;

    vehicle.group.position.x += delta * 4;

    if (vehicle.group.position.x > 220) {
      vehicle.group.position.x = -220;
    }
  }
}

// ---------- FLAMMES ----------
function updateFire(time) {
  fireLight.intensity = 4.5 + Math.sin(time * 8) * 1.2;

  for (const fire of fireParticles) {
    fire.position.y += 0.025;

    if (fire.position.y > 20) {
      fire.position.y = randomBetween(5, 9);
    }

    fire.position.x += Math.sin(time + fire.position.y) * 0.004;
  }
}

// ---------- INTERFACE ----------
let messageTimer = 0;

function showMessage(text) {
  if (!message) return;

  message.textContent = text;
  messageTimer = 2.5;
}

function updateHUD() {
  healthText.textContent = `VIE : ${player.health}`;
  ammoText.textContent = `ÉNERGIE : ${player.energy} / ${player.reserve}`;

  const remainingEnemies = enemies.filter(e => e.alive).length;
  const remainingAllies = allies.filter(a => a.alive).length;

  scoreText.textContent =
    `SCORE : ${player.score} | ALLIÉS : ${remainingAllies} | ENNEMIS : ${remainingEnemies}`;
}

// ---------- COMMANDES ----------
window.addEventListener("keydown", event => {
  keys[event.code] = true;

  if (event.code === "KeyE" && gameStarted) {
    switchVehicle();
  }

  if (event.code === "KeyR" && gameStarted) {
    if (player.reserve > 0) {
      const needed = 30 - player.energy;
      const amount = Math.min(needed, player.reserve);

      player.energy += amount;
      player.reserve -= amount;

      updateHUD();
      showMessage("Énergie rechargée.");
    }
  }
});

window.addEventListener("keyup", event => {
  keys[event.code] = false;
});

renderer.domElement.addEventListener("click", () => {
  if (gameStarted && document.pointerLockElement !== renderer.domElement) {
    renderer.domElement.requestPointerLock?.();
  }
});

document.addEventListener("mousemove", event => {
  if (!gameStarted || document.pointerLockElement !== renderer.domElement) return;

  player.yaw -= event.movementX * 0.002;
  player.pitch -= event.movementY * 0.002;

  player.pitch = THREE.MathUtils.clamp(
    player.pitch,
    -Math.PI / 2 + 0.1,
    Math.PI / 2 - 0.1
  );

  updateCamera();
});

document.addEventListener("mousedown", event => {
  if (event.button === 0 && gameStarted) {
    mouseDown = true;
    shoot();
  }
});

document.addEventListener("mouseup", event => {
  if (event.button === 0) mouseDown = false;
});

// ---------- BOUTON COMMENCER ----------
startButton.addEventListener("click", () => {
  if (gameStarted) return;

  gameStarted = true;
  player.active = true;

  menu.style.display = "none";
  hud.hidden = false;

  updateCamera();
  updateHUD();

  // Le jeu démarre même si le verrouillage de souris échoue.
  if (renderer.domElement.requestPointerLock) {
    renderer.domElement.requestPointerLock();
  }
});

// ---------- REDIMENSIONNEMENT ----------
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- BOUCLE PRINCIPALE ----------
const clock = new THREE.Clock();

function animate(time) {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (gameStarted) {
    updatePlayer(delta);
    updateCharacters(delta);
    updateProjectiles(delta);
    updatePlanes(delta);
    updateFire(time * 0.001);

    if (messageTimer > 0) {
      messageTimer -= delta;
      if (messageTimer <= 0) message.textContent = "";
    }
  }

  renderer.render(scene, camera);
}

updateCamera();
animate(0);
