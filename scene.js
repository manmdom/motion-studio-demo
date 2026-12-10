/* المكتب ثلاثي الأبعاد · motion-studio
   Real 3D (Three.js) studio room with the three desks. No flat sprites, no borrowed art:
   every shape is built here from primitives, in the BRAND.md palette. */

import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';

/* ---------- palette (BRAND.md) ---------- */

const C = {
  paper: 0xF1E8D8,
  paperWall: 0xF4ECDD,
  paperFloor: 0xE4D7C0,
  rug: 0xF8F1E4,
  ink: 0x1B1D3A,
  inkSoft: 0x2B2E52,
  teal: 0x1FB5C4,
  orange: 0xF05424,
  yellow: 0xFFD35A,
  check: 0x22C55E,
  card: 0xFFFFFF,
  skinA: 0xE8BE9B,
  skinB: 0xD9A87C,
  skinC: 0xF0CDA8,
  hair: 0x241F38,
  screen: 0x8FE3EC,
  // BRAND.md §1 «caption-tool» — the sixth desk's accent comes from the brand file, not a new colour
  tool: 0x0284C7
};

const std = (color, opts = {}) => new THREE.MeshStandardMaterial({
  color, roughness: 0.86, metalness: 0.02, ...opts
});

const glow = (color, intensity = 1) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

/* ---------- renderer / scene / camera ---------- */

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
scene.background = new THREE.Color(C.ink);
scene.fog = new THREE.Fog(C.ink, 16, 34);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 120);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.minDistance = 3.4;
controls.maxDistance = 17;
controls.minPolarAngle = 0.35;
controls.maxPolarAngle = Math.PI * 0.49;
controls.enablePan = false;
controls.target.set(0, 1.15, 0);

/* ---------- lights ---------- */

const hemi = new THREE.HemisphereLight(0xFFF6E6, 0xE0D2BA, 0.75);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xFFF2DC, 2.1);
key.position.set(4.5, 8.5, 6.5);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.near = 1;
key.shadow.camera.far = 30;
key.shadow.camera.left = -8;
key.shadow.camera.right = 8;
key.shadow.camera.top = 8;
key.shadow.camera.bottom = -8;
key.shadow.bias = -0.0012;
key.shadow.normalBias = 0.02;
scene.add(key);

const windowLight = new THREE.DirectionalLight(0xDDF2F6, 0.85);
windowLight.position.set(-5, 5.5, -6);
scene.add(windowLight);

const lampLight = new THREE.PointLight(0xFFD9A0, 14, 9, 2);
lampLight.position.set(-4.6, 2.15, 2.6);
scene.add(lampLight);

const tableLight = new THREE.PointLight(0xBFF2F7, 5.5, 7, 2);
tableLight.position.set(0, 2.5, 0.6);
scene.add(tableLight);

/* ---------- small helpers ---------- */

function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(rt, rb, h, material, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function sphere(r, material, seg = 20) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2)), material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* a capsule that hangs down from its joint at the origin */
function limb(length, radius, material) {
  const g = new THREE.CapsuleGeometry(radius, Math.max(0.01, length - radius * 2), 5, 14);
  g.translate(0, -length / 2, 0);
  const m = new THREE.Mesh(g, material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function roundedBox(w, h, d, radius, material) {
  const shape = new THREE.Shape();
  const x = -w / 2, y = -h / 2, r = Math.min(radius, w / 2, h / 2);
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: radius * 0.35, bevelThickness: radius * 0.35, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -d / 2);
  g.center();
  const m = new THREE.Mesh(g, material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* ---------- the room ---------- */

const room = new THREE.Group();
scene.add(room);

// floor
const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), std(C.paperFloor, { roughness: 0.95 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
room.add(floor);

// rug under the desks
const rug = new THREE.Mesh(new THREE.CircleGeometry(4.1, 56), std(C.rug, { roughness: 1 }));
rug.rotation.x = -Math.PI / 2;
rug.position.set(0, 0.006, -0.5);
rug.scale.set(1.25, 1, 1);
rug.receiveShadow = true;
room.add(rug);

// back and side walls
const wallMat = std(C.paperWall, { roughness: 0.95 });
const backWall = box(18, 5.4, 0.24, wallMat, 0, 2.7, -5.6);
room.add(backWall);
const sideWallL = box(0.24, 5.4, 14, wallMat, -8.6, 2.7, -0.4);
room.add(sideWallL);
const sideWallR = box(0.24, 5.4, 14, wallMat, 8.6, 2.7, -0.4);
room.add(sideWallR);

// skirting
room.add(box(18, 0.16, 0.06, std(C.ink), 0, 0.08, -5.47));

// window: an unlit gradient panel so it reads as daylight without another light
function windowTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#FFF6E3');
  g.addColorStop(0.55, '#DFF1F2');
  g.addColorStop(1, '#BFE3E7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = 'rgba(27,29,58,0.10)';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(0, 40 + i * 46, 512, 8);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const winGroup = new THREE.Group();
winGroup.position.set(-5.3, 2.55, -5.46);
winGroup.scale.set(0.56, 0.94, 1);
const winPane = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.5), new THREE.MeshBasicMaterial({ map: windowTexture(), toneMapped: false }));
winGroup.add(winPane);
const frameMat = std(C.ink, { roughness: 0.7 });
winGroup.add(box(6.7, 0.12, 0.1, frameMat, 0, 1.31, 0.03));
winGroup.add(box(6.7, 0.12, 0.1, frameMat, 0, -1.31, 0.03));
winGroup.add(box(0.12, 2.7, 0.1, frameMat, -3.29, 0, 0.03));
winGroup.add(box(0.12, 2.7, 0.1, frameMat, 3.29, 0, 0.03));
winGroup.add(box(0.09, 2.6, 0.08, frameMat, -1.08, 0, 0.04));
winGroup.add(box(0.09, 2.6, 0.08, frameMat, 1.08, 0, 0.04));
room.add(winGroup);

// a shelf on the right wall with the sound library as coloured blocks
const shelf = new THREE.Group();
shelf.position.set(8.4, 2.3, -1.2);
shelf.rotation.y = -Math.PI / 2;
const shelfMat = std(C.ink, { roughness: 0.8 });
shelf.add(box(3.4, 0.1, 0.5, shelfMat, 0, 0, 0));
shelf.add(box(3.4, 0.1, 0.5, shelfMat, 0, 0.85, 0));
const blockColors = [C.teal, C.orange, C.yellow, C.check, C.card, C.inkSoft];
for (let i = 0; i < 14; i += 1) {
  const h = 0.28 + ((i * 7) % 5) * 0.06;
  const b = box(0.14, h, 0.3, std(blockColors[i % blockColors.length], { roughness: 0.75 }), -1.5 + i * 0.22, h / 2 + 0.06, 0);
  shelf.add(b);
}
room.add(shelf);

// a plant in the corner
const plant = new THREE.Group();
plant.position.set(-6.6, 0, -3.4);
const pot = cyl(0.34, 0.26, 0.5, std(C.orange, { roughness: 0.9 }));
pot.position.y = 0.25;
plant.add(pot);
for (let i = 0; i < 7; i += 1) {
  const leaf = sphere(0.22 + (i % 3) * 0.05, std(C.check, { roughness: 0.9 }), 12);
  const a = (i / 7) * Math.PI * 2;
  leaf.position.set(Math.cos(a) * 0.22, 0.72 + (i % 3) * 0.2, Math.sin(a) * 0.22);
  leaf.scale.set(1, 0.72, 1);
  plant.add(leaf);
}
room.add(plant);

// floor lamp near the meeting area
const lamp = new THREE.Group();
lamp.position.set(-4.6, 0, 2.6);
lamp.add(cyl(0.24, 0.3, 0.05, std(C.ink)));
const pole = cyl(0.035, 0.035, 1.9, std(C.ink, { roughness: 0.6 }), 10);
pole.position.y = 0.95;
lamp.add(pole);
const shade = cyl(0.3, 0.16, 0.34, new THREE.MeshStandardMaterial({ color: C.yellow, roughness: 0.9, emissive: 0xFFD35A, emissiveIntensity: 0.35 }), 18);
shade.position.y = 1.95;
lamp.add(shade);
room.add(lamp);


/* ---------- textures drawn in code ---------- */

function canvasTexture(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const AR_FONT = '"Noto Kufi Arabic", "Noto Sans", sans-serif';

function namePlateTexture(name, tool, accent) {
  return canvasTexture(512, 192, (ctx, w, h) => {
    ctx.fillStyle = '#F1E8D8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#' + accent.toString(16).padStart(6, '0');
    ctx.fillRect(0, h - 16, w, 16);
    ctx.fillStyle = '#1B1D3A';
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 74px ' + AR_FONT;
    ctx.fillText(name, w / 2, h * 0.42);
    ctx.font = '600 34px "Noto Sans", sans-serif';
    ctx.fillStyle = 'rgba(27,29,58,0.6)';
    ctx.fillText(tool, w / 2, h * 0.74);
  });
}

function screenTexture(kind, accent) {
  return canvasTexture(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#101226';
    ctx.fillRect(0, 0, w, h);
    const hex = '#' + accent.toString(16).padStart(6, '0');
    ctx.fillStyle = hex;
    if (kind === 'plan') {
      ctx.globalAlpha = 0.9;
      for (let i = 0; i < 5; i += 1) ctx.fillRect(40, 56 + i * 44, 120 + ((i * 97) % 260), 12);
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 5; i += 1) ctx.strokeRect(36, 52 + i * 44, w - 72, 20);
    } else if (kind === 'text') {
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 9; i += 1) {
        const lw = 120 + ((i * 131) % 280);
        ctx.fillRect(w - 60 - lw, 40 + i * 28, lw, 9);
      }
    } else {
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 4; i += 1) ctx.fillRect(30, 60 + i * 60, w - 60, 40);
      ctx.globalAlpha = 0.95;
      for (let i = 0; i < 6; i += 1) ctx.fillRect(60 + i * 70, 66 + (i % 4) * 60, 46, 28);
      ctx.globalAlpha = 0.6;
      ctx.fillRect(w / 2 - 2, 40, 4, h - 80);
    }
    ctx.globalAlpha = 1;
  });
}

/* ---------- desks ---------- */

const woodMat = std(0xF7EFE1, { roughness: 0.8 });
const frameMat2 = std(C.ink, { roughness: 0.7 });

function buildDesk(accent, screenKind) {
  const g = new THREE.Group();

  g.add(box(1.72, 0.07, 0.8, woodMat, 0, 0.745, 0));
  g.add(box(1.72, 0.05, 0.8, frameMat2, 0, 0.705, 0));

  [[-0.78, -0.33], [0.78, -0.33], [-0.78, 0.33], [0.78, 0.33]].forEach(([x, z]) => {
    g.add(box(0.08, 0.7, 0.08, frameMat2, x, 0.35, z));
  });
  g.add(box(1.6, 0.06, 0.06, frameMat2, 0, 0.18, -0.3));

  const monitor = new THREE.Group();
  monitor.position.set(-0.46, 0.78, -0.16);
  monitor.add(box(0.72, 0.46, 0.04, frameMat2, 0, 0.4, 0));
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.38),
    new THREE.MeshBasicMaterial({ map: screenTexture(screenKind, accent), toneMapped: false })
  );
  screen.position.set(0, 0.4, 0.022);
  monitor.add(screen);
  monitor.add(box(0.16, 0.04, 0.1, frameMat2, 0, 0.16, 0));
  monitor.add(box(0.06, 0.16, 0.06, frameMat2, 0, 0.08, 0));
  monitor.rotation.y = 0.3;
  g.add(monitor);

  g.add(box(0.44, 0.025, 0.15, std(0xE9E0CF), 0.02, 0.79, 0.16));
  g.add(box(0.09, 0.03, 0.12, std(0xE9E0CF), 0.42, 0.79, 0.16));

  const mug = cyl(0.055, 0.05, 0.11, std(accent), 16);
  mug.position.set(0.6, 0.83, 0.06);
  g.add(mug);

  const papers = box(0.26, 0.012, 0.34, std(0xFFFFFF), -0.62, 0.79, 0.14);
  papers.rotation.y = 0.22;
  g.add(papers);

  return g;
}

function buildChair() {
  const g = new THREE.Group();
  const seatMat = std(C.inkSoft, { roughness: 0.9 });
  g.add(box(0.5, 0.07, 0.48, seatMat, 0, 0.45, 0));
  const back = box(0.5, 0.5, 0.07, seatMat, 0, 0.72, -0.22);
  back.rotation.x = -0.08;
  g.add(back);
  const stem = cyl(0.04, 0.04, 0.42, frameMat2, 10);
  stem.position.set(0, 0.22, 0);
  g.add(stem);
  const base = cyl(0.26, 0.26, 0.04, frameMat2, 18);
  base.position.y = 0.03;
  g.add(base);
  return g;
}

function buildNamePlate(name, tool, accent) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.225),
    new THREE.MeshBasicMaterial({ map: namePlateTexture(name, tool, accent), toneMapped: false })
  );
  plate.position.set(0, 0.115, 0.012);
  g.add(plate);
  g.add(box(0.62, 0.235, 0.02, std(C.ink), 0, 0.117, -0.012));
  g.rotation.x = -0.26;
  return g;
}

/* ---------- characters ---------- */

function makeCharacter(spec) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const skinMat = std(spec.skin, { roughness: 0.72 });
  const shirtMat = std(spec.shirt, { roughness: 0.85 });
  const trouserMat = std(spec.trousers, { roughness: 0.9 });
  const accentMat = std(spec.accent, { roughness: 0.7 });
  const hairMat = std(spec.hair, { roughness: 0.95 });
  const shoeMat = std(C.ink, { roughness: 0.6 });

  const hips = new THREE.Group();
  hips.position.y = 0.9;
  body.add(hips);

  const torso = new THREE.Group();
  hips.add(torso);

  // chest
  const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.185, 0.26, 6, 18), shirtMat);
  chest.position.y = 0.3;
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);

  // shoulder line
  const shoulders = box(0.38, 0.1, 0.22, shirtMat, 0, 0.5, 0);
  torso.add(shoulders);

  // hips block
  const pelvis = box(0.3, 0.16, 0.22, trouserMat, 0, 0.0, 0);
  hips.add(pelvis);

  // coat / skirt for the planner
  if (spec.coat) {
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.3, 0.62, 18, 1, true), accentMat);
    coat.position.y = -0.16;
    coat.castShadow = true;
    coat.material.side = THREE.DoubleSide;
    torso.add(coat);
  }

  // scarf for the writer
  if (spec.scarf) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.052, 10, 22), accentMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.52;
    band.castShadow = true;
    torso.add(band);
    const tail = box(0.12, 0.3, 0.05, accentMat, 0.09, 0.34, 0.16);
    tail.rotation.z = 0.16;
    torso.add(tail);
  }

  // vest for production
  if (spec.vest) {
    const vest = box(0.43, 0.42, 0.3, accentMat, 0, 0.27, 0);
    torso.add(vest);
  }

  // neck + head
  const neck = cyl(0.055, 0.06, 0.1, skinMat, 12);
  neck.position.y = 0.6;
  torso.add(neck);

  const head = new THREE.Group();
  head.position.y = 0.71;
  torso.add(head);

  const skull = sphere(0.165, skinMat, 24);
  skull.position.y = 0.1;
  skull.scale.set(1, 1.06, 0.98);
  head.add(skull);

  // hair cap
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.174, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), hairMat);
  hairCap.position.y = 0.108;
  hairCap.scale.set(1.01, 1.04, 1.0);
  hairCap.castShadow = true;
  head.add(hairCap);

  // eyes
  const eyeMat = std(0x14162B, { roughness: 0.4 });
  [-0.058, 0.058].forEach((x) => {
    const eye = sphere(0.019, eyeMat, 12);
    eye.position.set(x, 0.115, 0.152);
    head.add(eye);
  });

  // brows / mouth hint
  const mouth = box(0.05, 0.008, 0.012, eyeMat, 0, 0.045, 0.158);
  head.add(mouth);

  if (spec.glasses) {
    const frame = std(C.ink, { roughness: 0.5 });
    [-0.058, 0.058].forEach((x) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.007, 8, 18), frame);
      ring.position.set(x, 0.115, 0.158);
      head.add(ring);
    });
    head.add(box(0.035, 0.007, 0.007, frame, 0, 0.115, 0.162));
  }

  if (spec.headwrap) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.045, 10, 22), accentMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.16;
    band.scale.set(1, 1, 0.82);
    band.castShadow = true;
    head.add(band);
    const drape = box(0.16, 0.2, 0.1, accentMat, 0, 0.02, -0.12);
    head.add(drape);
  }

  if (spec.headphones) {
    const bandMat = accentMat;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.022, 8, 24, Math.PI), bandMat);
    arc.position.y = 0.14;
    arc.rotation.z = Math.PI;
    arc.castShadow = true;
    head.add(arc);
    [-0.168, 0.168].forEach((x) => {
      const cup = cyl(0.055, 0.055, 0.045, bandMat, 16);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(x, 0.09, 0);
      cup.castShadow = true;
      head.add(cup);
    });
  }

  // arms
  function arm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.235, 0.5, 0);
    const upper = limb(0.3, 0.062, shirtMat);
    shoulder.add(upper);
    const elbow = new THREE.Group();
    elbow.position.y = -0.3;
    shoulder.add(elbow);
    const fore = limb(0.28, 0.052, skinMat);
    elbow.add(fore);
    const hand = sphere(0.058, skinMat, 14);
    hand.position.y = -0.29;
    elbow.add(hand);
    torso.add(shoulder);
    return { shoulder, elbow, hand };
  }
  const armL = arm(-1);
  const armR = arm(1);

  // legs
  function leg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.11, -0.02, 0);
    const thigh = limb(0.46, 0.078, trouserMat);
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.y = -0.46;
    hip.add(knee);
    const shin = limb(0.44, 0.065, trouserMat);
    knee.add(shin);
    const foot = box(0.11, 0.07, 0.24, shoeMat, 0, -0.47, 0.05);
    knee.add(foot);
    hips.add(hip);
    return { hip, knee };
  }
  const legL = leg(-1);
  const legR = leg(1);

  const ch = {
    spec, root, body, hips, torso, head,
    armL, armR, legL, legR,
    pose: { hipY: 0.9, torsoX: 0, headX: 0, headY: 0, armL: 0, armLZ: -0.1, foreL: 0, armR: 0, armRZ: 0.1, foreR: 0, thighL: 0, shinL: 0, thighR: 0, shinR: 0 },
    state: 'desk',
    walkPhase: 0,
    walkT: 0,
    from: new THREE.Vector3(),
    to: new THREE.Vector3(),
    fromRot: 0,
    toRot: 0,
    activity: spec.activity || 'idle',
    glow: 0
  };
  return ch;
}

function applyPose(ch, target, dt, rate = 7) {
  const k = Math.min(1, dt * rate);
  const p = ch.pose;
  for (const key in target) {
    if (typeof target[key] === 'number') p[key] += (target[key] - p[key]) * k;
  }
  ch.hips.position.y = p.hipY;
  ch.torso.rotation.x = p.torsoX;
  ch.head.rotation.x = p.headX;
  ch.head.rotation.y = p.headY;
  ch.armL.shoulder.rotation.x = p.armL;
  ch.armL.shoulder.rotation.z = p.armLZ;
  ch.armL.elbow.rotation.x = p.foreL;
  ch.armR.shoulder.rotation.x = p.armR;
  ch.armR.shoulder.rotation.z = p.armRZ;
  ch.armR.elbow.rotation.x = p.foreR;
  ch.legL.hip.rotation.x = p.thighL;
  ch.legL.knee.rotation.x = p.shinL;
  ch.legR.hip.rotation.x = p.thighR;
  ch.legR.knee.rotation.x = p.shinR;
}

/* ---------- cast ---------- */

const hakim = makeCharacter({
  name: 'حكيم', tool: 'ChatGPT', skin: C.skinA, shirt: 0xF7EFE1, trousers: C.ink,
  accent: C.teal, hair: C.hair, glasses: true, coat: true, activity: 'writing'
});
const murabit = makeCharacter({
  name: 'المرابط', tool: 'Gemini', skin: C.skinB, shirt: 0xEFE4D2, trousers: C.ink,
  accent: C.orange, hair: C.hair, scarf: true, headwrap: true, activity: 'typing'
});
const yahya = makeCharacter({
  name: 'يحيى', tool: 'مكتب الإنتاج', skin: C.skinC, shirt: 0x2A2D4E, trousers: C.ink,
  accent: C.check, hair: C.hair, headphones: true, vest: true, activity: 'camera'
});

const ghani = makeCharacter({
  name: 'غني', tool: 'مظهر الحساب', skin: C.skinB, shirt: 0xF4EAD8, trousers: C.ink,
  accent: C.yellow, hair: C.hair, vest: true, activity: 'typing'
});

const halim = makeCharacter({
  name: 'حليم', tool: 'OpenCode · Gemini CLI', skin: C.skinC || C.skinB, shirt: 0xE6EDF2, trousers: C.ink,
  accent: C.purple || C.teal, hair: C.hair, coat: true, activity: 'typing'
});

const hacker = makeCharacter({
  name: 'الهاكر المحترف', tool: 'أدوات مفتوحة المصدر', skin: C.skinA, shirt: 0xE9E4D6, trousers: C.ink,
  accent: C.tool, hair: C.hair, vest: true, activity: 'typing'
});

const cast = [hakim, murabit, yahya, ghani, halim, hacker];
cast.forEach((ch) => scene.add(ch.root));

/* ---------- desk stations ---------- */

const COMPACT = window.innerWidth / window.innerHeight < 0.85;
const DESK_SPACING = COMPACT ? 1.02 : 1.55;
const DESK_X = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map(k => k * DESK_SPACING);
const DESK_Z = -1.0;
const desks = [];

cast.forEach((ch, i) => {
  const x = DESK_X[i];
  const desk = buildDesk(ch.spec.accent, i === 0 ? 'plan' : (i === 1 ? 'text' : i === 2 ? 'timeline' : i === 3 ? 'plan' : i === 5 ? 'timeline' : 'text'));
  desk.position.set(x, 0, DESK_Z);
  desk.rotation.y = -x * 0.03;
  scene.add(desk);

  const plate = buildNamePlate(ch.spec.name, ch.spec.tool, ch.spec.accent);
  plate.position.set(x - 0.55, 0.79, DESK_Z + 0.29);
  plate.rotation.y = -x * 0.03;
  scene.add(plate);

  const chair = buildChair();
  chair.position.set(x, 0, DESK_Z - 0.72);
  chair.userData.targetZ = DESK_Z - 0.72;
  chair.rotation.y = Math.PI + x * 0.02;
  scene.add(chair);

  // accent spot under the desk
  const spot = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ color: ch.spec.accent, transparent: true, opacity: 0.1, toneMapped: false }));
  spot.rotation.x = -Math.PI / 2;
  spot.position.set(x, 0.01, DESK_Z - 0.5);
  scene.add(spot);

  ch.desk = { x, z: DESK_Z, chair, rot: 0 };
  ch.root.position.set(x + 0.3, 0, DESK_Z - (i === 2 ? 0.75 : 0.62));
  ch.plate = plate;
  ch.root.rotation.y = 0;
  desks.push(desk);
});

// الهاكر المحترف: مكتبه مختلف — شاشة ثانية ورف سيرفر صغير (أولوية، محمد 10 ديسمبر 2026)
const secGroup = new THREE.Group();
secGroup.position.set(DESK_X[5], 0, DESK_Z);
const secScreen = new THREE.Group();
secScreen.position.set(0.52, 0.78, -0.14);
secScreen.add(box(0.6, 0.4, 0.04, frameMat2, 0, 0.34, 0));
const secPane = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.32), new THREE.MeshBasicMaterial({ map: screenTexture('timeline', C.tool), toneMapped: false }));
secPane.position.set(0, 0.34, 0.022);
secScreen.add(secPane);
secScreen.add(box(0.14, 0.04, 0.1, frameMat2, 0, 0.14, 0));
secScreen.add(box(0.05, 0.14, 0.05, frameMat2, 0, 0.07, 0));
secScreen.rotation.y = -0.42;
secGroup.add(secScreen);

const rack = new THREE.Group();
rack.position.set(0.86, 0, 0.22);
rack.add(box(0.34, 0.86, 0.34, std(C.ink, { roughness: 0.5 }), 0, 0.43, 0));
for (let i = 0; i < 4; i += 1) {
  rack.add(box(0.3, 0.12, 0.02, std(C.inkSoft, { roughness: 0.6 }), 0, 0.2 + i * 0.17, 0.18));
  const led = new THREE.Mesh(new THREE.CircleGeometry(0.016, 12), glow(i % 2 ? C.check : C.tool));
  led.position.set(0.11, 0.24 + i * 0.17, 0.192);
  rack.add(led);
}
secGroup.add(rack);
scene.add(secGroup);

// يحيى stands at his desk, next to a camera rig
const rig = new THREE.Group();
rig.position.set(DESK_X[2] + 0.85, 0, DESK_Z - 0.95);
rig.rotation.y = -0.35;
const legMat = std(C.ink, { roughness: 0.6 });
[[-0.02, 0.5], [0.42, -0.25], [-0.42, -0.25]].forEach(([lx, lz]) => {
  const l = cyl(0.018, 0.022, 1.15, legMat, 8);
  l.position.set(lx * 0.5, 0.57, lz * 0.5);
  l.rotation.z = lx * 0.22;
  l.rotation.x = -lz * 0.22;
  rig.add(l);
});
const camBody = box(0.3, 0.22, 0.24, std(C.inkSoft, { roughness: 0.5 }), 0, 1.2, 0);
rig.add(camBody);
const lens = cyl(0.075, 0.085, 0.14, std(0x14162B, { roughness: 0.3, metalness: 0.4 }), 18);
lens.rotation.x = Math.PI / 2;
lens.position.set(0, 1.2, 0.17);
rig.add(lens);
const lensGlass = cyl(0.062, 0.062, 0.02, new THREE.MeshStandardMaterial({ color: C.teal, emissive: C.teal, emissiveIntensity: 0.6, roughness: 0.2 }), 18);
lensGlass.rotation.x = Math.PI / 2;
lensGlass.position.set(0, 1.2, 0.245);
rig.add(lensGlass);
// ring light
const ringStand = cyl(0.02, 0.03, 1.6, legMat, 8);
ringStand.position.set(0.62, 0.8, -0.1);
rig.add(ringStand);
const ringLight = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 10, 30), new THREE.MeshBasicMaterial({ color: 0xFFF3DC, toneMapped: false }));
ringLight.position.set(0.62, 1.72, -0.1);
ringLight.rotation.y = 0.2;
rig.add(ringLight);
const ringGlow = new THREE.PointLight(0xFFF0D8, 6, 4, 2);
ringGlow.position.set(0.62, 1.72, 0.05);
rig.add(ringGlow);
scene.add(rig);

/* ---------- meeting table + board ---------- */

const TABLE = new THREE.Vector3(0, 0, 1.55);
const tableGroup = new THREE.Group();
tableGroup.position.copy(TABLE);
const tableTop = cyl(1.05, 1.05, 0.08, std(0xF7EFE1, { roughness: 0.75 }), 40);
tableTop.position.y = 0.76;
tableGroup.add(tableTop);
const tableRim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.035, 8, 44), std(C.ink, { roughness: 0.6 }));
tableRim.rotation.x = Math.PI / 2;
tableRim.position.y = 0.76;
tableGroup.add(tableRim);
const tableLeg = cyl(0.14, 0.2, 0.72, std(C.ink), 16);
tableLeg.position.y = 0.36;
tableGroup.add(tableLeg);
const tableBase = cyl(0.45, 0.5, 0.05, std(C.ink), 24);
tableBase.position.y = 0.03;
tableGroup.add(tableBase);
scene.add(tableGroup);

function drawBoard(agreed) {
  return canvasTexture(1024, 620, (ctx, w, h) => {
    ctx.fillStyle = '#15172F';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1FB5C4';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#F1E8D8';
    ctx.font = '800 58px ' + AR_FONT;
    ctx.fillText('خطة الأسبوع القادم', w - 60, 110);

    ctx.fillStyle = '#1FB5C4';
    ctx.font = '600 34px ' + AR_FONT;
    ctx.fillText('14 – 20 ديسمبر 2026', w - 60, 168);

    const items = agreed
      ? ['فيديو الأحد', 'فيديو الأربعاء', 'تمبليت سكربت', 'الفويس في الآخر']
      : ['الخطة الأسبوعية', 'السكربت باللهجة', 'الإنتاج والرندر', 'الفويس'];

    ctx.font = '600 40px ' + AR_FONT;
    items.forEach((item, i) => {
      const y = 260 + i * 82;
      ctx.fillStyle = agreed ? '#22C55E' : 'rgba(241,232,216,0.28)';
      ctx.beginPath();
      ctx.arc(w - 78, y - 14, 15, 0, Math.PI * 2);
      ctx.fill();
      if (agreed) {
        ctx.strokeStyle = '#15172F';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(w - 86, y - 14);
        ctx.lineTo(w - 79, y - 6);
        ctx.lineTo(w - 69, y - 22);
        ctx.stroke();
      }
      ctx.fillStyle = agreed ? '#F1E8D8' : 'rgba(241,232,216,0.72)';
      ctx.fillText(item, w - 120, y);
    });

    ctx.fillStyle = agreed ? '#22C55E' : '#F05424';
    ctx.font = '700 30px ' + AR_FONT;
    ctx.textAlign = 'left';
    ctx.fillText(agreed ? 'متفقين' : 'نقاش', 60, h - 52);
  });
}

let boardMesh = null;
let boardFrame = null;
function buildBoard() {
  const g = new THREE.Group();
  g.position.set(0, 2.36, -5.4);
  const tex = drawBoard(false);
  boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.75), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true }));
  g.add(boardMesh);
  boardFrame = new THREE.Mesh(new THREE.PlaneGeometry(4.78, 2.93), new THREE.MeshBasicMaterial({ color: C.teal, transparent: true, opacity: 0.25, toneMapped: false }));
  boardFrame.position.z = -0.01;
  g.add(boardFrame);
  scene.add(g);
  return g;
}
const board = buildBoard();

function setBoardAgreed(agreed) {
  if (!boardMesh) return;
  boardMesh.material.map.dispose();
  boardMesh.material.map = drawBoard(agreed);
  boardMesh.material.needsUpdate = true;
}

/* ---------- speaker ring ---------- */

const speakerRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.42, 0.022, 8, 40),
  new THREE.MeshBasicMaterial({ color: C.teal, toneMapped: false, transparent: true, opacity: 0.9 })
);
speakerRing.rotation.x = Math.PI / 2;
speakerRing.position.y = 0.03;
speakerRing.visible = false;
scene.add(speakerRing);

/* ---------- where everyone stands ---------- */

const MEET = [
  { pos: new THREE.Vector3(-1.85, 0, 1.35), rot: Math.PI / 2 },
  { pos: new THREE.Vector3(-0.55, 0, 0.12), rot: 0 },
  { pos: new THREE.Vector3(0.85, 0, 0.12), rot: 0 },
  { pos: new THREE.Vector3(1.95, 0, 1.35), rot: -Math.PI / 2 },
  { pos: new THREE.Vector3(0.1, 0, 2.6), rot: Math.PI },
  { pos: new THREE.Vector3(-2.05, 0, 0.42), rot: Math.PI / 2 }
];

const POSE_STAND = { hipY: 0.9, torsoX: 0, headX: 0, headY: 0, armL: 0.04, armLZ: -0.12, foreL: -0.14, armR: 0.04, armRZ: 0.12, foreR: -0.14, thighL: 0, shinL: 0, thighR: 0, shinR: 0 };
const POSE_SIT = { hipY: 0.5, torsoX: 0.08, headX: 0.18, headY: 0, armL: -0.46, armLZ: -0.2, foreL: -1.02, armR: -0.52, armRZ: 0.18, foreR: -1.08, thighL: -1.4, shinL: 1.32, thighR: -1.4, shinR: 1.32 };
const POSE_AT_RIG = { hipY: 0.9, torsoX: 0.06, headX: -0.02, headY: -0.2, armL: 0.06, armLZ: -0.14, foreL: -0.2, armR: -0.85, armRZ: 0.28, foreR: -0.55, thighL: 0.05, shinL: 0.04, thighR: -0.05, shinR: 0.02 };

/* ---------- camera framing that works on a phone ---------- */

let camTween = null;

function isPortrait() {
  return window.innerWidth / window.innerHeight < 0.85;
}

function frameFor(view) {
  const aspect = Math.max(0.35, window.innerWidth / window.innerHeight);
  const portrait = isPortrait();
  const halfWidth = portrait && view.pHalfWidth ? view.pHalfWidth : view.halfWidth;
  const vFovDeg = portrait ? (view.pFov || 52) : aspect < 1.25 ? 42 + (1.25 - aspect) * 26 : 42;
  const pitchDeg = portrait && view.pPitch ? view.pPitch : view.pitch;
  const yawDeg = portrait && view.pYaw ? view.pYaw : 0;
  const vFov = (vFovDeg * Math.PI) / 180;
  const dist = halfWidth / (Math.tan(vFov / 2) * aspect);
  return {
    vFovDeg,
    dist,
    pitch: (pitchDeg * Math.PI) / 180,
    yaw: (yawDeg * Math.PI) / 180,
    target: portrait && view.pTarget ? view.pTarget : view.target
  };
}

const VIEWS = {
  desks: {
    target: new THREE.Vector3(0, 1.12, -1.05), halfWidth: 6.0, pitch: 15,
    pTarget: new THREE.Vector3(0, 1.2, -1.05), pHalfWidth: 3.8, pFov: 52, pPitch: 15, pYaw: 19
  },
  meeting: {
    target: new THREE.Vector3(0, 1.18, 0.95), halfWidth: 5.6, pitch: 13,
    pTarget: new THREE.Vector3(0, 1.12, 0.95), pHalfWidth: 2.55, pFov: 52, pPitch: 10, pYaw: 10
  }
};

function viewPosition(view) {
  const f = frameFor(view);
  return new THREE.Vector3(
    f.target.x + Math.sin(f.yaw) * Math.cos(f.pitch) * f.dist,
    f.target.y + Math.sin(f.pitch) * f.dist,
    f.target.z + Math.cos(f.yaw) * Math.cos(f.pitch) * f.dist
  );
}

function goToView(name, instant) {
  const view = VIEWS[name];
  const f = frameFor(view);
  const pos = viewPosition(view);
  if (instant) {
    camera.fov = f.vFovDeg;
    camera.position.copy(pos);
    controls.target.copy(f.target);
    camera.updateProjectionMatrix();
    controls.update();
    return;
  }
  camTween = {
    t: 0,
    dur: 1.35,
    fromPos: camera.position.clone(),
    toPos: pos,
    fromTarget: controls.target.clone(),
    toTarget: f.target.clone(),
    fromFov: camera.fov,
    toFov: f.vFovDeg
  };
}

function updateCamera(dt) {
  if (!camTween) return;
  camTween.t = Math.min(1, camTween.t + dt / camTween.dur);
  const e = camTween.t < 0.5 ? 2 * camTween.t * camTween.t : 1 - Math.pow(-2 * camTween.t + 2, 2) / 2;
  camera.position.lerpVectors(camTween.fromPos, camTween.toPos, e);
  controls.target.lerpVectors(camTween.fromTarget, camTween.toTarget, e);
  const fov = camTween.fromFov + (camTween.toFov - camTween.fromFov) * e;
  if (Math.abs(fov - camera.fov) > 0.001) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  if (camTween.t >= 1) camTween = null;
}

/* ---------- dialogue ---------- */

const FALLBACK_DIALOGUE = {
  week: '14 – 20 ديسمبر 2026',
  lines: [
    { who: 'hakim', line: 'الخطة فارغة هذا الأسبوع. نقترح ثلاثة فيديوهات: الأحد والثلاثاء والخميس، ونبعتها لمحمد يراجعها قبل أي حاجة.' },
    { who: 'murabit', line: 'وأنا ما ناخذش موضوع قبل ما الخطة تتوافق عليها. بوابة محمد هي اللي تحرك الشغل، موش جدولي.' },
    { who: 'yahya', line: 'وأنا ما نبداش الإنتاج قبل ما محمد يوافق على السكربت. السكربت المقفول هو اللي يتولّد منو الصوت، موش العكس.' },
    { who: 'hakim', line: 'ثلاثة فيديوهات في أسبوع، والموافقة تجي في نفس اليوم. علاش نقلقو من حاجة ما صارتش؟' },
    { who: 'murabit', line: 'لأنها صارت. كل سكربت ياخد دورتين تصحيح لهجة، ولو محمد ردّ على كلمة واحدة نعاود من الأول. ثلاثة سكربتات في أسبوع معناها تسرّع، والتسرّع هو اللي يجيب الغلط في النطق.' },
    { who: 'yahya', line: 'وأنا معاه. الصوت يتولّد من السكربت، وأي كلمة تتبدل بعد التوليد تعني صوت جديد كامل. لو السكربت ما تقفلش، نخدم في الفراغ.' },
    { who: 'hakim', line: 'تمام، ننقصو لاثنين: الأحد والأربعاء. هكي كل سكربت يلقى وقتو في المراجعة.' },
    { who: 'murabit', line: 'موافق على اثنين بشرطين: تمبليت سكربت واحد نكتبو مرة، وقائمة نطق وحدة فيها الكلمات اللي تزعّلو. و«وحدة بوحدة» ممنوعة.' },
    { who: 'yahya', line: 'وأنا شرطي: السكربت يوصلني مقفول وموافق عليه، والصوت يتولّد آخر خطوة. هكي ما نعاودش الإنتاج مرتين.' },
    { who: 'hakim', line: 'اتفقنا. نكتب الخطة باثنين فيديو، ونبعتها لمحمد كأول بوابة. ما نمرروش حاجة قبل موافقته.' }
  ],
  agreement: 'ثلاث بوابات، كلها موافقة محمد: الخطة، السكربت، الناتج. اثنين فيديو (الأحد والأربعاء)، تمبليت سكربت، قائمة نطق وحدة، والفويس يتولّد آخر حاجة بعد ما السكربت يتقفل.'
};

let dialogue = FALLBACK_DIALOGUE;
let dlgIndex = -1;
let dlgTimer = 0;
let dlgRunning = false;
let dlgWaiting = 0;

const speech = document.getElementById('speech');
const speechWho = document.getElementById('speechWho');
const speechLine = document.getElementById('speechLine');
const speechPanel = speech;

function speakerOf(who) {
  if (who === 'hakim') return hakim;
  if (who === 'murabit') return murabit;
  if (who === 'yahya') return yahya;
  return null;
}

function showLine(entry) {
  const ch = speakerOf(entry.who);
  if (!ch) return;
  speech.hidden = false;
  currentSpeaker = ch;
  speechWho.textContent = ch.spec.name;
  speechWho.style.background = '#' + ch.spec.accent.toString(16).padStart(6, '0');
  speechLine.textContent = entry.line;
  speech.classList.remove('is-agreement');
  const words = entry.line.split(/\s+/).length;
  dlgTimer = Math.max(2.8, 1.5 + words * 0.42);
}

function showAgreement() {
  speech.hidden = false;
  currentSpeaker = null;
  speechWho.textContent = 'الاتفاق';
  speechWho.style.background = '#' + C.check.toString(16).padStart(6, '0');
  speechLine.textContent = dialogue.agreement || '';
  speech.classList.add('is-agreement');
  setBoardAgreed(true);
  speakerRing.visible = false;
}

function startDialogue() {
  dlgIndex = -1;
  dlgTimer = 0;
  dlgWaiting = 2.0;
  dlgRunning = true;
  setBoardAgreed(false);
  speech.hidden = true;
}

function stopDialogue() {
  dlgRunning = false;
  currentSpeaker = null;
  dlgIndex = -1;
  speech.hidden = true;
  speakerRing.visible = false;
  setBoardAgreed(false);
}

function updateDialogue(dt) {
  if (!dlgRunning) return;
  if (dlgWaiting > 0) {
    dlgWaiting -= dt;
    return;
  }
  dlgTimer -= dt;
  if (dlgTimer > 0) return;
  dlgIndex += 1;
  const lines = dialogue.lines || [];
  if (dlgIndex < lines.length) {
    showLine(lines[dlgIndex]);
  } else {
    dlgRunning = false;
    showAgreement();
  }
}

/* ---------- per-frame character update ---------- */

let currentSpeaker = null;
let sceneMode = 'desks';

const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

function headToward(ch, target) {
  const dx = target.x - ch.root.position.x;
  const dz = target.z - ch.root.position.z;
  const world = Math.atan2(dx, dz);
  let rel = world - ch.root.rotation.y;
  while (rel > Math.PI) rel -= Math.PI * 2;
  while (rel < -Math.PI) rel += Math.PI * 2;
  return Math.max(-0.62, Math.min(0.62, rel));
}

function updateChar(ch, dt, t, i) {
  if (ch.walkDelay > 0) {
    ch.walkDelay -= dt;
  } else if (ch.state === 'walk') {
    ch.walkT = Math.min(1, ch.walkT + dt / 1.75);
    const e = easeInOut(ch.walkT);
    ch.root.position.lerpVectors(ch.from, ch.to, e);
    ch.root.rotation.y = ch.fromRot + (ch.toRot - ch.fromRot) * e;
    const phase = ch.walkT * Math.PI * 5.2;
    const swing = Math.sin(phase) * 0.46;
    applyPose(ch, {
      hipY: 0.9 + Math.abs(Math.sin(phase)) * 0.022,
      torsoX: 0.04,
      headX: 0,
      headY: 0,
      armL: -swing * 0.75,
      armLZ: -0.14,
      foreL: -0.3,
      armR: swing * 0.75,
      armRZ: 0.14,
      foreR: -0.3,
      thighL: swing,
      shinL: Math.max(0, -Math.sin(phase)) * 0.85,
      thighR: -swing,
      shinR: Math.max(0, Math.sin(phase)) * 0.85
    }, dt, 12);
    if (ch.walkT >= 1) {
      ch.state = ch.targetState;
      ch.root.position.copy(ch.to);
      ch.root.rotation.y = ch.toRot;
    }
    return;
  }

  // chair follows the person
  const chair = ch.desk && ch.desk.chair;
  if (chair && chair.userData.targetZ !== undefined) {
    chair.position.z += (chair.userData.targetZ - chair.position.z) * Math.min(1, dt * 4);
  }

  const speaking = currentSpeaker === ch;
  let target;

  if (ch.state === 'desk') {
    if (ch.activity === 'camera') {
      target = {
        ...POSE_AT_RIG,
        armR: -0.85 + Math.sin(t * 1.7) * 0.07,
        foreR: -0.55 + Math.sin(t * 2.1) * 0.06,
        headY: -0.18 + Math.sin(t * 0.9) * 0.06,
        torsoX: 0.06 + Math.sin(t * 1.3) * 0.012
      };
    } else if (ch.activity === 'writing') {
      target = {
        ...POSE_SIT,
        foreR: -1.08 + Math.sin(t * 3.6) * 0.1,
        armR: -0.52 + Math.sin(t * 3.6) * 0.04,
        headX: 0.11 + Math.sin(t * 1.1) * 0.03,
        torsoX: 0.09
      };
    } else {
      target = {
        ...POSE_SIT,
        foreL: -1.02 + Math.sin(t * 7.2) * 0.06,
        foreR: -1.08 + Math.sin(t * 7.2 + 1.7) * 0.06,
        headX: 0.09,
        headY: Math.sin(t * 0.7) * 0.08
      };
    }
  } else {
    // standing in the meeting
    const speakerCh = currentSpeaker;
    let headY = 0;
    if (speakerCh && !speaking) headY = headToward(ch, speakerCh.root.position);
    target = {
      ...POSE_STAND,
      headY,
      headX: speaking ? Math.sin(t * 2.4) * 0.05 : 0.02,
      torsoX: speaking ? 0.02 : 0,
      armR: speaking ? -0.62 + Math.sin(t * 2.2) * 0.14 : 0.04,
      foreR: speaking ? -0.5 : -0.14,
      armRZ: speaking ? 0.24 : 0.12,
      armL: speaking ? -0.18 : 0.04,
      foreL: speaking ? -0.7 : -0.14
    };
  }

  applyPose(ch, target, dt, 6.5);
}

function updateSpeakerRing(t) {
  if (currentSpeaker && (dlgRunning || liveBusy)) {
    speakerRing.visible = true;
    speakerRing.position.set(currentSpeaker.root.position.x, 0.03, currentSpeaker.root.position.z);
    const s = 1 + Math.sin(t * 3) * 0.04;
    speakerRing.scale.set(s, s, 1);
  } else {
    speakerRing.visible = false;
  }
}

/* ---------- scenes ---------- */

function deskSpot(i) {
  const z = i === 2 ? DESK_Z - 0.75 : DESK_Z - 0.62;
  return new THREE.Vector3(DESK_X[i] + 0.3, 0, z);
}

// in the meeting view on a wide screen يحيى stands in front of his own plate,
// so his plate moves to the desk's outer corner. Portrait keeps the default spot.
function positionPlates(mode) {
  const wide = window.innerWidth / window.innerHeight >= 1.2;
  cast.forEach((ch, i) => {
    if (!ch.plate) return;
    ch.plate.position.x = mode === 'meeting' && wide && (i >= 2) ? DESK_X[i] + 0.62 : DESK_X[i] - 0.55;
  });
}

function setScene(mode, initial) {
  sceneMode = mode;
  document.querySelectorAll('.scene-btn').forEach((b) => {
    const on = b.dataset.scene === mode;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });

  if (mode === 'meeting') {
    startDialogue();
  } else {
    stopDialogue();
  }

  positionPlates(mode);

  cast.forEach((ch, i) => {
    const target = mode === 'desks'
      ? { pos: deskSpot(i), rot: 0 }
      : { pos: MEET[i].pos, rot: MEET[i].rot };
    ch.from.copy(ch.root.position);
    ch.to.copy(target.pos);
    ch.fromRot = ch.root.rotation.y;
    ch.toRot = target.rot;
    ch.walkT = 0;
    ch.walkDelay = initial ? 0 : i * 0.14;
    ch.targetState = mode === 'desks' ? 'desk' : 'meeting';
    if (initial) {
      ch.root.position.copy(target.pos);
      ch.root.rotation.y = target.rot;
      ch.state = ch.targetState;
    } else if (ch.root.position.distanceTo(target.pos) > 0.05) {
      ch.state = 'walk';
    } else {
      ch.state = ch.targetState;
    }
    if (ch.desk && ch.desk.chair) {
      ch.desk.chair.userData.targetZ = mode === 'desks' ? DESK_Z - 0.72 : DESK_Z - 1.12;
    }
  });

  goToView(mode, initial);
}

document.querySelectorAll('.scene-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (sceneMode === btn.dataset.scene && btn.dataset.scene === 'meeting') {
      startDialogue();
      return;
    }
    setScene(btn.dataset.scene, false);
  });
});

/* ---------- text drawn after the fonts are ready ---------- */

function refreshTextTextures() {
  cast.forEach((ch) => {
    if (!ch.plate) return;
    const plane = ch.plate.children[0];
    if (plane && plane.material && plane.material.map) {
      plane.material.map.dispose();
      plane.material.map = namePlateTexture(ch.spec.name, ch.spec.tool, ch.spec.accent);
      plane.material.needsUpdate = true;
    }
  });
  if (boardMesh) {
    boardMesh.material.map.dispose();
    boardMesh.material.map = drawBoard(false);
    boardMesh.material.needsUpdate = true;
  }
}

/* ---------- loop + boot ---------- */

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const t = clock.elapsedTime;
  for (let i = 0; i < cast.length; i += 1) updateChar(cast[i], dt, t, i);
  updateDialogue(dt);
  updateSpeakerRing(t);
  updateCamera(dt);
  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  positionPlates(sceneMode);
  goToView(sceneMode, true);
});

async function boot() {
  const loading = document.getElementById('loading');
  try {
    await Promise.all([
      document.fonts.load('800 74px "Noto Kufi Arabic"'),
      document.fonts.load('800 58px "Noto Kufi Arabic"'),
      document.fonts.load('600 34px "Noto Sans"')
    ]);
  } catch (err) {
    /* keep the system Arabic font */
  }
  refreshTextTextures();

  try {
    const res = await fetch('./dialogue.json', { cache: 'no-store' });
    if (res.ok) dialogue = await res.json();
  } catch (err) {
    /* fallback dialogue stays */
  }

  setScene('desks', true);
  animate();
  if (loading) loading.classList.add('is-done');
}

boot().catch((err) => {
  const fatal = document.getElementById('fatal');
  if (fatal) {
    fatal.hidden = false;
    fatal.textContent = 'ما قدرناش نشغّلو المشهد ثلاثي الأبعاد في هذا المتصفح: ' + err.message;
  }
  const loading = document.getElementById('loading');
  if (loading) loading.classList.add('is-done');
});

/* ---------- live dialogue (Netlify Function -> Gemini) ---------- */

const LIVE_URL = 'https://motion-studio-dialogue.abcrainbowclub.workers.dev';
const LIVE_TURNS = ['hakim', 'murabit', 'yahya', 'hakim', 'murabit', 'yahya'];
const LIVE_TOPIC = 'خطة المحتوى الأسبوعية';
const liveBtn = document.getElementById('liveBtn');

let liveBusy = false;
let liveRun = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function setLiveBtn(label, busy, live) {
  if (!liveBtn) return;
  liveBtn.textContent = label;
  liveBtn.disabled = !!busy;
  liveBtn.classList.toggle('is-live', !!live);
}

async function callLive(speaker, history) {
  const res = await fetch(LIVE_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      speaker,
      week: (dialogue && dialogue.week) || '',
      topic: LIVE_TOPIC,
      history
    })
  });
  if (!res.ok) throw new Error('http ' + res.status);
  const data = await res.json();
  if (!data || typeof data.line !== 'string' || !data.line.trim()) throw new Error('empty');
  return data.line.trim();
}

function showAgreementLine(text) {
  speech.hidden = false;
  currentSpeaker = null;
  speech.classList.add('is-agreement');
  speechWho.textContent = 'الاتفاق';
  speechWho.style.background = '#22C55E';
  speechLine.textContent = text;
  setBoardAgreed(true);
}

async function startLive() {
  if (liveBusy) return;
  liveBusy = true;
  liveRun += 1;
  const run = liveRun;
  dlgRunning = false;
  currentSpeaker = null;
  speech.hidden = true;
  speech.classList.remove('is-agreement');
  setBoardAgreed(false);
  setScene('meeting', false);
  setLiveBtn('نوصلو…', true, true);
  await sleep(2000);
  if (run !== liveRun) return;

  const history = [];
  try {
    for (let i = 0; i < LIVE_TURNS.length; i += 1) {
      if (run !== liveRun) return;
      const speaker = LIVE_TURNS[i];
      setLiveBtn('النقاش حي', true, true);
      const line = await callLive(speaker, history);
      if (run !== liveRun) return;
      history.push({ who: speaker, line });
      showLine({ who: speaker, line });
      const words = line.split(/\s+/).length;
      await sleep(Math.min(9000, Math.max(3600, words * 430)));
    }
    if (run !== liveRun) return;
    const closing = await callLive('hakim', history.concat([
      { who: 'murabit', line: 'لخّص الاتفاق في سطر واحد، بلا مقدمات.' }
    ]));
    if (run !== liveRun) return;
    showAgreementLine(closing);
  } catch (err) {
    if (run !== liveRun) return;
    speech.hidden = false;
    speech.classList.remove('is-agreement');
    speechWho.textContent = 'الحوار الحي';
    speechWho.style.background = '#F05424';
    speechLine.textContent = 'الحوار الحي ما وصلش توا (شبكة ولا حد الاستعمال). هذا الحوار المكتوب.';
    setBoardAgreed(false);
    await sleep(3200);
    if (run !== liveRun) return;
    startDialogue();
  } finally {
    if (run === liveRun) {
      liveBusy = false;
      setLiveBtn('نقاش حي', false, false);
    }
  }
}

function cancelLive() {
  if (!liveBusy) return;
  liveRun += 1;
  liveBusy = false;
  setLiveBtn('نقاش حي', false, false);
}

if (liveBtn) {
  liveBtn.addEventListener('click', () => {
    startLive();
  });
}

document.querySelectorAll('.scene-btn').forEach((btn) => {
  btn.addEventListener('click', () => cancelLive());
});

/* ---------- chat with the employees ---------- */

const CHAT_NAMES = { hakim: 'حكيم', murabit: 'المرابط', yahya: 'يحيى', ghani: 'غني', halim: 'حليم', hacker: 'الهاكر المحترف' };
const CHAT_STORE = 'ms3d:chat:v1:';
const LEARN_STORE = 'ms3d:learn:v1:';
const CHAT_ALL = ['hakim', 'murabit', 'yahya', 'ghani', 'halim'];
let chatWho = 'hakim';

const chatPanel = document.getElementById('chat');
const chatOpenBtn = document.getElementById('chatOpen');
const chatCloseBtn = document.getElementById('chatClose');
const chatLog = document.getElementById('chatLog');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const chatSendBtn = document.getElementById('chatSend');
const learnList = document.getElementById('learnList');
const learnOpenBtn = document.getElementById('learnOpen');

function chatLoad(who) {
  try {
    const raw = localStorage.getItem(CHAT_STORE + who);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (err) {
    return [];
  }
}

function chatSave(who, msgs) {
  try {
    localStorage.setItem(CHAT_STORE + who, JSON.stringify(msgs.slice(-60)));
  } catch (err) {
    /* storage full or blocked: keep the conversation in memory only */
  }
}

function chatPush(who, msg) {
  const msgs = chatLoad(who);
  msgs.push(msg);
  chatSave(who, msgs);
}

function renderChat() {
  if (!chatLog) return;
  const targets = chatWho === 'all' ? CHAT_ALL : [chatWho];
  const rows = [];
  targets.forEach((who) => {
    chatLoad(who).forEach((m) => rows.push({ who, msg: m }));
  });
  rows.sort((a, b) => (a.msg.ts || 0) - (b.msg.ts || 0));
  chatLog.innerHTML = '';
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.className = 'chat-bubble is-them';
    empty.textContent = chatWho === 'room'
      ? 'اكتب رسالة، والثلاثة يتردوا على بعض في الغرفة، وكل واحد يشوف كلام اللي قبلو.'
      : chatWho === 'all'
        ? 'اكتب رسالة وتوصل للثلاثة، وكل واحد يرد بشخصيتو.'
        : 'اكتب رسالة لـ' + CHAT_NAMES[chatWho] + ' ويجاوبك بالليبي.';
    chatLog.appendChild(empty);
    return;
  }
  rows.forEach(({ who, msg }) => {
    const b = document.createElement('div');
    b.className = 'chat-bubble ' + (msg.from === 'me' ? 'is-me' : msg.from === 'err' ? 'is-err' : 'is-them');
    if (msg.from === 'them') {
      const tag = document.createElement('span');
      tag.className = 'chat-who';
      tag.textContent = CHAT_NAMES[msg.who || who] || who;
      b.appendChild(tag);
    }
    b.appendChild(document.createTextNode(msg.text));
    chatLog.appendChild(b);
  });
  chatLog.scrollTop = chatLog.scrollHeight;
}

async function callChat(speaker, history, rules) {
  const res = await fetch(LIVE_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ mode: 'chat', speaker, history, rules: Array.isArray(rules) ? rules : [] })
  });
  if (!res.ok) throw new Error('http ' + res.status);
  const data = await res.json();
  if (!data || typeof data.line !== 'string' || !data.line.trim()) throw new Error('empty');
  return data.line.trim();
}

function learnLoad(who) {
  try {
    const raw = localStorage.getItem(LEARN_STORE + who);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (err) {
    return [];
  }
}

function learnSave(who, rules) {
  try {
    localStorage.setItem(LEARN_STORE + who, JSON.stringify(rules.slice(-40)));
  } catch (err) {
    /* keep in memory only */
  }
}

function renderLearn() {
  if (!learnList) return;
  const who = chatWho === 'all' || chatWho === 'room' ? 'hakim' : chatWho;
  const rules = learnLoad(who);
  learnList.innerHTML = '';
  if (!rules.length) {
    const p = document.createElement('p');
    p.className = 'learn-empty';
    p.textContent = 'ما تعلمش حاجة جديدة من هنا بعد.';
    learnList.appendChild(p);
    return;
  }
  const ol = document.createElement('ol');
  rules.forEach((rule, index) => {
    const li = document.createElement('li');
    li.appendChild(document.createTextNode(rule));
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'learn-del';
    del.textContent = 'امسح';
    del.addEventListener('click', () => {
      const next = learnLoad(who);
      next.splice(index, 1);
      learnSave(who, next);
      renderLearn();
    });
    li.appendChild(del);
    ol.appendChild(li);
  });
  learnList.appendChild(ol);
}

async function callLearn(speaker, correction) {
  const res = await fetch(LIVE_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ mode: 'learn', speaker, correction })
  });
  const data = await res.json().catch(() => null);
  if (res.status === 403) throw new Error('protected');
  if (!res.ok || !data || typeof data.rule !== 'string' || !data.rule.trim()) throw new Error('learn failed');
  return data.rule.trim();
}

async function roomTurn(text) {
  const room = chatLoad('room');
  room.push({ from: 'me', text, ts: Date.now() });
  chatSave('room', room);
  renderChat();
  chatSendBtn.disabled = true;
  try {
    let answered = 0;
    for (const who of CHAT_ALL) {
      const history = chatLoad('room')
        .slice(-12)
        .map((m) => ({ who: m.from === 'me' ? 'user' : (m.who || who), line: m.text }));
      try {
        let line;
        try {
          line = await callChat(who, history, learnLoad(who));
        } catch (first) {
          await new Promise((r) => setTimeout(r, 7000));
          line = await callChat(who, history, learnLoad(who));
        }
        const next = chatLoad('room');
        next.push({ from: 'them', who, text: line, ts: Date.now() });
        chatSave('room', next);
        renderChat();
        answered += 1;
      } catch (err) {
        const reason = err && err.message === 'quota' ? 'الكوتا المجانية خلصت' : (err && err.message === 'rate' ? 'الحد السريع' : 'ما وصلش الرد');
        const next = chatLoad('room');
        next.push({ from: 'note', who, text: `${CHAT_NAMES[who] || who}: ${reason}`, ts: Date.now() });
        chatSave('room', next);
        renderChat();
        if (err && err.message === 'rate') break;
      }
      await new Promise((r) => setTimeout(r, 4500));
    }
    if (!answered) throw new Error('none');
  } catch (err) {
    const next = chatLoad('room');
    next.push({ from: 'err', text: 'الغرفة وقفت. جرب مرة أخرى بعد شوية.', ts: Date.now() });
    chatSave('room', next);
    renderChat();
  } finally {
    chatSendBtn.disabled = false;
  }
}

async function chatSend(text) {
  if (chatWho === 'room') {
    if (/^صحّح[:：]/.test(text)) {
      await chatSend(text.replace(/^صحّح[:：]\s*/, ''));
      return;
    }
    await roomTurn(text);
    return;
  }
  if (/^صحّح[:：]/.test(text)) {
    const correction = text.replace(/^صحّح[:：]\s*/, '');
    const who = chatWho === 'all' ? 'hakim' : chatWho;
    try {
      const rule = await callLearn(who, correction);
      const rules = learnLoad(who);
      rules.push(rule);
      learnSave(who, rules);
      renderLearn();
      learnList.hidden = false;
      chatPush(who, { from: 'them', text: 'تعلمت قاعدة جديدة:\n' + rule, ts: Date.now() });
      renderChat();
    } catch (err) {
      chatPush(who, { from: 'err', text: err.message === 'protected' ? 'هذي ما تتبدلش من هنا: البوابات وقواعد البراند والصلاحيات.' : 'ما قدرتش نتعلم من التصحيح هذا. جرب صيغة أوضح.', ts: Date.now() });
      renderChat();
    }
    return;
  }
  const targets = chatWho === 'all' ? CHAT_ALL : [chatWho];
  const now = Date.now();
  targets.forEach((who) => chatPush(who, { from: 'me', text, ts: now }));
  renderChat();
  chatSendBtn.disabled = true;
  try {
    for (const who of targets) {
      const history = chatLoad(who)
        .slice(-12)
        .map((m) => ({ who: m.from === 'me' ? 'user' : who, line: m.text }));
      const line = await callChat(who, history, learnLoad(who));
      chatPush(who, { from: 'them', text: line, ts: Date.now() });
      renderChat();
    }
  } catch (err) {
    chatPush(targets[0], { from: 'err', text: 'ما وصلش الرد. جرب مرة أخرى بعد شوية.', ts: Date.now() });
    renderChat();
  } finally {
    chatSendBtn.disabled = false;
  }
}

if (chatOpenBtn && chatPanel) {
  chatOpenBtn.addEventListener('click', () => {
    chatPanel.hidden = false;
    renderChat();
    chatInput.focus();
  });
  chatCloseBtn.addEventListener('click', () => {
    chatPanel.hidden = true;
  });
  document.querySelectorAll('.chat-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      chatWho = tab.dataset.who;
      if (learnList) learnList.hidden = true;
      document.querySelectorAll('.chat-tab').forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderChat();
    });
  });
  if (learnOpenBtn && learnList) {
    learnOpenBtn.addEventListener('click', () => {
      learnList.hidden = !learnList.hidden;
      if (!learnList.hidden) renderLearn();
    });
  }
  chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = '';
    chatSend(text);
  });
  chatInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      chatForm.requestSubmit();
    }
  });
}
