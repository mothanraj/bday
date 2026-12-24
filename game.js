import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// ============================================================
//  The Gallery Room — a first-person 3D room with pictures
// ============================================================

// ---------------- constants ----------------
const ROOM_W = 14;   // x size
const ROOM_H = 5;    // y size
const ROOM_D = 14;   // z size
const EYE = 1.7;     // eye height
const BOUND = ROOM_W / 2 - 0.65; // wall collision bound

// room 2 ("the wind room") beyond the north wall
const ROOM2_D = 14;                          // depth of room 2
const ROOM2_MIN_Z = -ROOM_D / 2 - ROOM2_D;    // far wall of room 2 (z)
const DOOR_HW = 0.8;                         // half-width of door opening in N wall
const DOOR_H = 2.3;                          // door opening height

// ---------------- renderer / scene / camera ----------------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x100f12);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 100);
camera.position.set(0, EYE, 4.8);

// ---------------- lights ----------------
scene.add(new THREE.AmbientLight(0xfff4e0, 0.5));

const ceilingLight = new THREE.SpotLight(0xfff1dd, 60, 18, 1.0, 0.7, 1.4);
ceilingLight.position.set(0, ROOM_H - 0.2, 0);
ceilingLight.target.position.set(0, 0, 0);
ceilingLight.castShadow = true;
ceilingLight.shadow.mapSize.set(1024, 1024);
ceilingLight.shadow.bias = -0.002;
scene.add(ceilingLight);
scene.add(ceilingLight.target);

// light fixture
const fixture = new THREE.Mesh(
  new THREE.CylinderGeometry(0.22, 0.3, 0.18, 24),
  new THREE.MeshStandardMaterial({ color: 0x2b2b2e, roughness: 0.5, metalness: 0.6 })
);
fixture.position.set(0, ROOM_H - 0.12, 0);
scene.add(fixture);
const bulb = new THREE.Mesh(
  new THREE.SphereGeometry(0.09, 16, 12),
  new THREE.MeshStandardMaterial({ color: 0xffe9c0, emissive: 0xffd9a0, emissiveIntensity: 2.5 })
);
bulb.position.set(0, ROOM_H - 0.24, 0);
scene.add(bulb);

// ---------------- procedural textures ----------------
function woodFloorTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#7a4f2b';
  g.fillRect(0, 0, 512, 512);
  const plank = 64;
  for (let i = 0; i < 8; i++) {
    const x = i * plank;
    const s = 0.85 + Math.random() * 0.3;
    g.fillStyle = `rgb(${122 * s | 0},${79 * s | 0},${43 * s | 0})`;
    g.fillRect(x + 2, 0, plank - 4, 512);
    g.strokeStyle = 'rgba(55,32,14,0.3)';
    g.lineWidth = 1;
    for (let k = 0; k < 5; k++) {
      g.beginPath();
      const gx = x + 8 + Math.random() * (plank - 16);
      g.moveTo(gx, 0);
      for (let y = 0; y <= 512; y += 24) g.lineTo(gx + Math.sin(y * 0.02 + k * 2.1) * 3, y);
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function rugTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#5e2a2a';
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#c9a227';
  g.lineWidth = 14;
  g.strokeRect(24, 24, 464, 464);
  g.lineWidth = 4;
  g.strokeRect(56, 56, 400, 400);
  g.strokeStyle = 'rgba(201,162,39,0.5)';
  g.lineWidth = 3;
  for (let r = 40; r < 170; r += 26) {
    g.beginPath();
    g.arc(256, 256, r, 0, Math.PI * 2);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function birthdayTexture() {
  const c = document.createElement('canvas');
  c.width = 1000; c.height = 225;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 1000, 225);
  grad.addColorStop(0, '#ff8fab');
  grad.addColorStop(0.5, '#ffd6a5');
  grad.addColorStop(1, '#ff8fab');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1000, 225);
  g.strokeStyle = 'rgba(255,255,255,0.6)';
  g.lineWidth = 4;
  g.strokeRect(8, 8, 984, 209);
  g.textAlign = 'center';
  g.fillStyle = '#5a1a2a';
  let px = 72;
  g.font = `italic bold ${px}px Georgia, serif`;
  while (px > 30 && g.measureText('Happy Birthday Mayiluuu').width > 920) {
    px -= 2;
    g.font = `italic bold ${px}px Georgia, serif`;
  }
  g.fillText('Happy Birthday Mayiluuu', 500, 145);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function fallbackPictureTexture(title, artist) {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 512;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 768, 512);
  grad.addColorStop(0, '#3b4a5a');
  grad.addColorStop(0.5, '#6b5a3b');
  grad.addColorStop(1, '#8a6a3a');
  g.fillStyle = grad;
  g.fillRect(0, 0, 768, 512);
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.font = 'italic 40px Georgia, serif';
  g.textAlign = 'center';
  g.fillText(title, 384, 240);
  g.font = '24px Georgia, serif';
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.fillText(artist, 384, 285);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------------- room ----------------
function buildRoom() {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM_W, ROOM_D),
    new THREE.MeshStandardMaterial({ map: woodFloorTexture(), roughness: 0.85 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c2, roughness: 0.95 });
  // N wall (back) is split around the doorway into room 2
  const wallDefs = [
    { w: ROOM_W / 2 - DOOR_HW, pos: [-(ROOM_W / 4 + DOOR_HW / 2), ROOM_H / 2, -ROOM_D / 2], rotY: 0 },
    { w: ROOM_W / 2 - DOOR_HW, pos: [ (ROOM_W / 4 + DOOR_HW / 2), ROOM_H / 2, -ROOM_D / 2], rotY: 0 },
    { w: DOOR_HW * 2, pos: [0, DOOR_H + (ROOM_H - DOOR_H) / 2, -ROOM_D / 2], rotY: 0, h: ROOM_H - DOOR_H, y: DOOR_H + (ROOM_H - DOOR_H) / 2 },
    { w: ROOM_W, pos: [0, ROOM_H / 2, ROOM_D / 2], rotY: Math.PI },
    { w: ROOM_D, pos: [-ROOM_W / 2, ROOM_H / 2, 0], rotY: Math.PI / 2 },
    { w: ROOM_D, pos: [ROOM_W / 2, ROOM_H / 2, 0], rotY: -Math.PI / 2 },
  ];
  for (const s of wallDefs) {
    const h = s.h || ROOM_H;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, h), wallMat);
    m.position.set(s.pos[0], s.y ?? s.pos[1], s.pos[2]);
    m.rotation.y = s.rotY;
    m.receiveShadow = true;
    scene.add(m);
  }

  // door frame around the opening
  const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.5, metalness: 0.35 });
  const jambGeo = new THREE.BoxGeometry(0.14, DOOR_H, 0.14);
  const jambL = new THREE.Mesh(jambGeo, doorFrameMat);
  jambL.position.set(-DOOR_HW - 0.07, DOOR_H / 2, -ROOM_D / 2);
  jambL.castShadow = true;
  const jambR = new THREE.Mesh(jambGeo, doorFrameMat);
  jambR.position.set(DOOR_HW + 0.07, DOOR_H / 2, -ROOM_D / 2);
  jambR.castShadow = true;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(DOOR_HW * 2 + 0.28, 0.14, 0.14), doorFrameMat);
  lintel.position.set(0, DOOR_H + 0.07, -ROOM_D / 2);
  lintel.castShadow = true;
  scene.add(jambL, jambR, lintel);

  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM_W, ROOM_D),
    new THREE.MeshStandardMaterial({ color: 0xe6e2d6, roughness: 1 })
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = ROOM_H;
  scene.add(ceil);

  const rug = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 48),
    new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 1 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.y = 0.012;
  rug.receiveShadow = true;
  scene.add(rug);

  // bench
  const benchWood = new THREE.MeshStandardMaterial({ color: 0x5b4230, roughness: 0.7 });
  const bench = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.6), benchWood);
  seat.position.y = 0.46;
  seat.castShadow = true;
  bench.add(seat);
  for (const [lx, lz] of [[-0.85, -0.2], [0.85, -0.2], [-0.85, 0.2], [0.85, 0.2]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.1), benchWood);
    leg.position.set(lx, 0.23, lz);
    leg.castShadow = true;
    bench.add(leg);
  }
  scene.add(bench);
}

// ---------------- room 2 (the wind room) ----------------
const room2Lights = []; // { light, base, phase } for flicker

function buildRoom2() {
  const midZ = -ROOM_D / 2 - ROOM2_D / 2;
  const wallMat2 = new THREE.MeshStandardMaterial({ color: 0x262631, roughness: 0.95 });

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM_W, ROOM2_D),
    new THREE.MeshStandardMaterial({ map: woodFloorTexture(), color: 0x7788aa, roughness: 0.9 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = midZ;
  floor.receiveShadow = true;
  scene.add(floor);

  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(ROOM_W, ROOM2_D),
    new THREE.MeshStandardMaterial({ color: 0x1d1d26, roughness: 1 })
  );
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, ROOM_H, midZ);
  scene.add(ceil);

  const walls = [
    { w: ROOM2_D, pos: [-ROOM_W / 2, ROOM_H / 2, midZ], rotY: Math.PI / 2 },
    { w: ROOM2_D, pos: [ ROOM_W / 2, ROOM_H / 2, midZ], rotY: -Math.PI / 2 },
    { w: ROOM_W, pos: [0, ROOM_H / 2, ROOM2_MIN_Z], rotY: 0 },
  ];
  for (const s of walls) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, ROOM_H), wallMat2);
    m.position.set(s.pos[0], s.pos[1], s.pos[2]);
    m.rotation.y = s.rotY;
    m.receiveShadow = true;
    scene.add(m);
  }

  const addLight = (color, base, pos) => {
    const l = new THREE.PointLight(color, base, 22, 2);
    l.position.set(pos[0], pos[1], pos[2]);
    scene.add(l);
    room2Lights.push({ light: l, base, phase: Math.random() * Math.PI * 2 });
  };
  addLight(0x7788ff, 26, [-3.5, 4.2, -12]);
  addLight(0xff9955, 18, [3.5, 4.2, -17]);
  const down = new THREE.SpotLight(0x99aaff, 45, 16, 0.9, 0.8, 1.4);
  down.position.set(0, ROOM_H - 0.2, midZ);
  down.target.position.set(0, 0, midZ);
  scene.add(down);
  scene.add(down.target);
  room2Lights.push({ light: down, base: 45, phase: 2.1 });
}

// ---------------- pictures ----------------
// wall: N (back, z-), S (front, z+), W (left, x-), E (right, x+)
const PICTURES = [
  { url: 'images/IMG-20241114-WA0061.jpg',          title: 'Ariya vagai Mirugam',        artist: '', wall: 'N', offset: -2.2, size: [1.125, 2.0], audio: 'audio/audio01.mp3' },
  { url: 'images/IMG-20241114-WA0062.jpg',          title: 'Silra Illa',                 artist: '', wall: 'N', offset:  2.2, size: [1.125, 2.0], audio: 'audio/audio02.mp3' },
  { url: 'images/IMG_20250923_084128126_HDR.jpg',   title: 'Azhagu da Naanu',            artist: '', wall: 'W', offset: -2.2, size: [1.5, 2.0],   audio: 'audio/audio03.mp3' },
  { url: 'images/IMG_20250923_084138263_HDR.jpg',   title: 'Eeee Romba Perumaiya Iruku', artist: '', wall: 'W', offset:  2.2, size: [1.5, 2.0],   audio: 'audio/audio04.mp3' },
  { url: 'images/IMG_20251013_083734586_HDR.jpg',   title: 'Ena da Look uhh',            artist: '', wall: 'E', offset: -2.2, size: [2.0, 1.5],   audio: 'audio/audio05.mp3' },
  { url: 'images/IMG_20251013_083815542_HDR.jpg',   title: 'Aiyoo Bayama iruku',         artist: '', wall: 'E', offset:  2.2, size: [1.5, 2.0],   audio: 'audio/audio06.mp3' },
  { url: 'images/IMG_20251014_140834516_HDR.jpg',   title: 'Chandaaa....',               artist: '', wall: 'S', offset: -2.2, size: [1.5, 2.0],   audio: 'audio/audio07.mp3' },
  { url: 'images/IMG_20260326_171930976_HDR.jpg',   title: 'Photo eduthom frds',         artist: '', wall: 'S', offset:  2.2, size: [1.5, 2.0],   audio: 'audio/audio08.mp3' },
  { title: 'Happy Birthday Mayiluuu', artist: '', wall: 'S', offset: 0, y: 3.9, size: [4.0, 0.9], birthday: true, audio: null },
];

const WALL_DEF = {
  N: { pos: (o) => new THREE.Vector3(o, 1.9, -ROOM_D / 2 + 0.05),  rotY: 0 },
  S: { pos: (o) => new THREE.Vector3(o, 1.9,  ROOM_D / 2 - 0.05),  rotY: Math.PI },
  W: { pos: (o) => new THREE.Vector3(-ROOM_W / 2 + 0.05, 1.9, o),  rotY: Math.PI / 2 },
  E: { pos: (o) => new THREE.Vector3( ROOM_W / 2 - 0.05, 1.9, o),  rotY: -Math.PI / 2 },
};

const wallNormal = (w) => {
  switch (w) {
    case 'N': return new THREE.Vector3(0, 0, 1);
    case 'S': return new THREE.Vector3(0, 0, -1);
    case 'W': return new THREE.Vector3(1, 0, 0);
    case 'E': return new THREE.Vector3(-1, 0, 0);
  }
};

function makePlaqueTexture(title, artist) {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f4efe4';
  g.fillRect(0, 0, 384, 128);
  g.textAlign = 'center';
  if (artist) {
    g.fillStyle = '#2b2620';
    g.font = 'italic 26px Georgia, serif';
    g.fillText(title, 192, 52);
    g.font = '20px Georgia, serif';
    g.fillStyle = '#6b6155';
    g.fillText(artist, 192, 90);
  } else {
    g.fillStyle = '#2b2620';
    let px = 30;
    g.font = `italic ${px}px Georgia, serif`;
    while (px > 14 && g.measureText(title).width > 340) {
      px -= 2;
      g.font = `italic ${px}px Georgia, serif`;
    }
    g.fillText(title, 192, 76);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const texLoader = new THREE.TextureLoader();
texLoader.crossOrigin = 'anonymous';

const pictureGroups = [];
let frameMatProto = null;

// Preloaded asset caches, filled before the scene is built so the first
// frame the player sees is already complete.
const texCache = new Map();   // url -> THREE.Texture (EXIF-corrected)
const audioCache = new Map(); // url -> blob: object URL

// Decode a photo blob into a texture. Rasterizing to a canvas applies the
// EXIF orientation (so phone photos aren't sideways), and downscaling big
// HDR shots keeps mobile GPU memory in check.
function decodeImageBlob(blob) {
  const maxEdge = touchMode ? 1280 : 1600;
  return createImageBitmap(blob, { imageOrientation: 'from-image' }).then((bitmap) => {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    cv.getContext('2d').drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  });
}

function loadPictureTexture(p, onDone) {
  const cached = texCache.get(p.url);
  if (cached) { onDone(cached); return; }
  const finish = (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    onDone(t);
  };
  const fallback = () => texLoader.load(
    p.url,
    finish,
    undefined,
    () => onDone(fallbackPictureTexture(p.title, p.artist))
  );
  if (!window.createImageBitmap || !window.fetch) { fallback(); return; }
  fetch(p.url)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then((blob) => decodeImageBlob(blob).then((t) => {
      texCache.set(p.url, t);
      onDone(t);
    }))
    .catch(fallback);
}

function buildPicture(p) {
  const [w, h] = p.size;
  const def = WALL_DEF[p.wall];
  const group = new THREE.Group();
  const pos = def.pos(p.offset);
  if (p.y !== undefined) pos.y = p.y;
  group.position.copy(pos);
  group.rotation.y = def.rotY;

  // frame
  const frameMat = frameMatProto.clone();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.07), frameMat);
  frame.position.z = 0.035;
  frame.castShadow = true;
  group.add(frame);

  // white mat
  const mat = new THREE.Mesh(
    new THREE.PlaneGeometry(w + 0.06, h + 0.06),
    new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.9 })
  );
  mat.position.z = 0.075;
  group.add(mat);

  // picture surface
  const picMat = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.9 });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), picMat);
  pic.position.z = 0.08;
  group.add(pic);

  if (p.birthday) {
    const t = birthdayTexture();
    picMat.map = t;
    picMat.color.set(0xffffff);
    picMat.needsUpdate = true;
  } else {
    loadPictureTexture(p, (t) => {
      picMat.map = t;
      picMat.color.set(0xffffff);
      picMat.needsUpdate = true;
    });
  }

  // plaque below
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.18),
    new THREE.MeshStandardMaterial({ map: makePlaqueTexture(p.title, p.artist), roughness: 0.9 })
  );
  plaque.position.set(0, -(h / 2) - 0.22, 0.02);
  group.add(plaque);

  // dedicated spotlight, hung from the ceiling, aimed at the picture
  const normal = wallNormal(p.wall);
  const picPos = group.position;
  const spot = new THREE.SpotLight(0xfff3e0, 14, 8, 0.55, 0.8, 1.6);
  spot.position.set(picPos.x + normal.x * 1.2, ROOM_H - 0.35, picPos.z + normal.z * 1.2);
  spot.target.position.copy(picPos);
  scene.add(spot);
  scene.add(spot.target);

  group.userData = { title: p.title, artist: p.artist, frameMat, normal, size: [w, h], audio: p.audio };
  scene.add(group);
  if (!p.birthday) pictureGroups.push(group);
}

function buildPictures() {
  frameMatProto = new THREE.MeshStandardMaterial({ color: 0x4a3524, roughness: 0.5, metalness: 0.35 });
  for (const p of PICTURES) buildPicture(p);
}

// ---------------- flying pictures (room 2) ----------------
const FLYING_PICS = [
  'images2/6145395059055072380.jpg',
  'images2/6145395059055072388.jpg',
  'images2/6145395059055072390.jpg',
  'images2/6145395059055072391.jpg',
  'images2/6145395059055072392.jpg',
  'images2/6145395059055072393.jpg',
  'images2/6145395059055072394.jpg',
  'images2/6145395059055072401.jpg',
  'images2/6145395059055072408.jpg',
  'images2/6145395059055072410.jpg',
].map((url, i) => ({ url, title: `Photo ${i + 1}`, artist: '', size: [0.8, 1.42] }));

const flyingGroups = [];

function buildFlyingPhotos() {
  for (const p of FLYING_PICS) {
    const [w, h] = p.size;
    const photoMat = new THREE.MeshStandardMaterial({
      color: 0x888888,
      roughness: 0.6,
      side: THREE.DoubleSide,
      emissive: 0x888888,
      emissiveIntensity: 0.9,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), photoMat);
    const group = new THREE.Group();
    group.add(plane);
    group.position.set(
      (Math.random() * 2 - 1) * 5,
      0.8 + Math.random() * 3.4,
      -ROOM_D / 2 - 0.9 - Math.random() * (ROOM2_D - 1.8)
    );
    group.userData = {
      title: p.title,
      artist: '',
      size: [w, h],
      photoMat,
      flying: true,
      vel: new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1)
        .normalize()
        .multiplyScalar(4 + Math.random() * 3),
      rot: new THREE.Vector3((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3),
      phase: Math.random() * Math.PI * 2,
      t: Math.random() * 10,
    };
    scene.add(group);
    flyingGroups.push(group);
    loadPictureTexture(p, (t) => {
      photoMat.map = t;
      photoMat.emissiveMap = t;
      photoMat.color.set(0xffffff);
      photoMat.needsUpdate = true;
    });
  }
}

function updateFlying(dt) {
  if (dt <= 0) return;
  for (const g of flyingGroups) {
    const d = g.userData;
    // the photo being viewed slows down far more than the rest
    const fdt = dt * (focused && focusedGroup === g ? 0.06 : 1);
    if (fdt <= 0) continue;
    d.t += fdt;
    // wind: turbulent acceleration
    d.vel.x += Math.sin(d.t * 1.9 + d.phase) * 6 * fdt;
    d.vel.y += Math.cos(d.t * 1.4 + d.phase * 1.7) * 4 * fdt;
    d.vel.z += Math.sin(d.t * 1.2 + d.phase * 2.3) * 6 * fdt;
    // keep speed in a fast band
    d.vel.multiplyScalar(1 + (5 - d.vel.length()) * 0.8 * fdt);
    const p = g.position;
    p.x += d.vel.x * fdt;
    p.y += d.vel.y * fdt;
    p.z += d.vel.z * fdt;
    // bounce inside room 2
    if (p.x < -5.8) { p.x = -5.8; d.vel.x = Math.abs(d.vel.x); }
    else if (p.x > 5.8) { p.x = 5.8; d.vel.x = -Math.abs(d.vel.x); }
    if (p.y < 0.7) { p.y = 0.7; d.vel.y = Math.abs(d.vel.y); }
    else if (p.y > 4.3) { p.y = 4.3; d.vel.y = -Math.abs(d.vel.y); }
    if (p.z < ROOM2_MIN_Z + 0.7) { p.z = ROOM2_MIN_Z + 0.7; d.vel.z = Math.abs(d.vel.z); }
    else if (p.z > -ROOM_D / 2 - 0.7) { p.z = -ROOM_D / 2 - 0.7; d.vel.z = -Math.abs(d.vel.z); }
    g.rotation.x += d.rot.x * fdt;
    g.rotation.y += d.rot.y * fdt;
    g.rotation.z += d.rot.z * fdt;
  }
}

// ---------------- controls & state ----------------
const controls = new PointerLockControls(camera, renderer.domElement);
controls.pointerSpeed = 0.5;

let locked = false;
let focused = false;
let focusedGroup = null;
let tween = null;      // { fromPos, fromQuat, toPos, toQuat, t, dur, onDone }
let savePos = new THREE.Vector3();
let saveQuat = new THREE.Quaternion();
let hoveredGroup = null;

// one shared player for per-picture audio (silent if a clip is missing)
const pictureAudio = new Audio();
pictureAudio.preload = 'metadata';

// wind room: bullet time + entry song
const ROOM2_AUDIO_URL = 'audio/room2.mp3';
let timeScale = 1;
let timeScaleTarget = 1;
let inRoom2 = false;
const room2Audio = new Audio(ROOM2_AUDIO_URL);
room2Audio.loop = true;
room2Audio.preload = 'auto';

const keys = new Set();
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
const raycaster = new THREE.Raycaster();
const CENTER = new THREE.Vector2(0, 0);

const overlay = document.getElementById('overlay');
const crosshair = document.getElementById('crosshair');
const hoverHint = document.getElementById('hover-hint');
const caption = document.getElementById('caption');
const loadingEl = document.getElementById('loading');
const loadingLabel = document.getElementById('loading-label');
const loadingFill = document.getElementById('loading-fill');
const flashEl = document.getElementById('flash');
const joystick = document.getElementById('joystick');
const joyKnob = document.getElementById('joy-knob');
const pauseBtn = document.getElementById('pause-btn');

// mobile / touch detection (drives control scheme + wording)
const touchMode =
  (typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches) ||
  navigator.maxTouchPoints > 0;

// swap the help text + enter line to match the device
const helpEl = overlay.querySelector('.help');
const enterEl = overlay.querySelector('.enter');
if (touchMode) {
  helpEl.innerHTML =
    '<li><b>Tap</b> &mdash; start</li>' +
    '<li><b>Left side stick</b> &mdash; walk</li>' +
    '<li><b>Drag right side</b> &mdash; look around</li>' +
    '<li><b>Tap a picture</b> &mdash; view up close</li>' +
    '<li><b>&#9776; button</b> &mdash; pause</li>' +
    '<li><b>Door on the back wall</b> &mdash; the wind room</li>';
  enterEl.textContent = 'tap anywhere to enter';
}

function triggerFlash() {
  if (!flashEl) return;
  flashEl.style.transition = 'none';
  flashEl.style.opacity = '1';
  // Force the white state to actually paint, then fade it out. A single
  // requestAnimationFrame runs before paint and would cancel the flash.
  requestAnimationFrame(() => {
    void flashEl.offsetWidth; // flush styles
    flashEl.style.transition = 'opacity 0.55s ease-out';
    flashEl.style.opacity = '0';
  });
}

function checkRoomTransition() {
  const nowIn2 = camera.position.z < -ROOM_D / 2 - 0.15;
  if (nowIn2 && !inRoom2) {
    inRoom2 = true;
    console.log('[gallery] entering wind room — flash + song');
    triggerFlash();
    const cachedRoom2 = audioCache.get(ROOM2_AUDIO_URL);
    if (cachedRoom2 && room2Audio.src !== cachedRoom2) room2Audio.src = cachedRoom2;
    room2Audio.currentTime = 0;
    room2Audio.play().catch(() => {});
  } else if (!nowIn2 && inRoom2) {
    inRoom2 = false;
    room2Audio.pause();
    room2Audio.currentTime = 0;
  }
}

function smoothstep(x) {
  return x * x * (3 - 2 * x);
}

function startTween(toPos, toQuat, dur, onDone) {
  tween = {
    fromPos: camera.position.clone(),
    fromQuat: camera.quaternion.clone(),
    toPos, toQuat,
    t: 0, dur, onDone,
  };
}

function startFocus(group) {
  const d = group.userData;
  const targetPos = group.position.clone().addScaledVector(d.normal, 1.15 + Math.max(d.size[0], d.size[1]) * 0.12);
  const m = new THREE.Matrix4().lookAt(targetPos, group.position, new THREE.Vector3(0, 1, 0));
  const toQuat = new THREE.Quaternion().setFromRotationMatrix(m);

  savePos.copy(camera.position);
  saveQuat.copy(camera.quaternion);
  focused = true;
  focusedGroup = group;

  caption.innerHTML =
    `<div class="title">${d.title}</div>` +
    (d.artist ? `<div class="artist">${d.artist}</div>` : '') +
    `<div class="exit">${touchMode ? 'tap to step back' : 'click or esc to step back'}</div>`;
  caption.classList.remove('hidden');
  hoverHint.classList.add('hidden');

  if (d.audio) {
    pictureAudio.src = audioCache.get(d.audio) || d.audio;
    pictureAudio.currentTime = 0;
    pictureAudio.play().catch(() => {});
  }

  startTween(targetPos, toQuat, 0.9, null);
}

function startFocusFlying(group) {
  const d = group.userData;
  const dist = 1.7 + Math.max(d.size[0], d.size[1]) * 0.25;
  const toPos = group.position
    .clone()
    .add(camera.position.clone().sub(group.position).normalize().multiplyScalar(dist));
  toPos.x = THREE.MathUtils.clamp(toPos.x, -5.5, 5.5);
  toPos.y = THREE.MathUtils.clamp(toPos.y, 0.9, 4.4);
  toPos.z = THREE.MathUtils.clamp(toPos.z, ROOM2_MIN_Z + 0.8, -ROOM_D / 2 - 0.8);
  const m = new THREE.Matrix4().lookAt(toPos, group.position, new THREE.Vector3(0, 1, 0));
  const toQuat = new THREE.Quaternion().setFromRotationMatrix(m);

  savePos.copy(camera.position);
  saveQuat.copy(camera.quaternion);
  focused = true;
  focusedGroup = group;
  timeScaleTarget = 0.06; // bullet time

  caption.innerHTML =
    `<div class="title">${d.title}</div>` +
    (d.artist ? `<div class="artist">${d.artist}</div>` : '') +
    `<div class="exit">${touchMode ? 'tap to let it go' : 'click or esc to let it go'}</div>`;
  caption.classList.remove('hidden');
  hoverHint.classList.add('hidden');

  startTween(toPos, toQuat, 0.9, null);
}

function startReturn() {
  if (!focused) return;
  pictureAudio.pause();
  pictureAudio.currentTime = 0;
  timeScaleTarget = 1;
  focused = false;
  focusedGroup = null;
  caption.classList.add('hidden');
  startTween(savePos, saveQuat, 0.7, null);
}

function enter() {
  locked = true;
  overlay.classList.add('hidden');
  crosshair.classList.remove('hidden');
  unlockAudio();
}

function exit() {
  locked = false;
  clearJoy();
  crosshair.classList.add('hidden');
  if (focused) startReturn();
  overlay.classList.remove('hidden');
}

// iOS/Safari: media elements must be played once inside a user gesture
// before they can be started programmatically (e.g. the wind-room song).
function unlockAudio() {
  [pictureAudio, room2Audio].forEach((a) => {
    if (!a) return;
    a.muted = true;
    a.play()
      .then(() => { a.pause(); a.currentTime = 0; a.muted = false; })
      .catch(() => { a.muted = false; });
  });
}

controls.addEventListener('lock', enter);
controls.addEventListener('unlock', exit);

overlay.addEventListener('click', () => {
  if (touchMode) enter();
  else controls.lock();
});

if (pauseBtn) {
  pauseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (locked) exit();
  });
}

renderer.domElement.addEventListener('mousedown', (e) => {
  if (touchMode && performance.now() - lastTouchTime < 700) return; // synthesized mouse event
  if (!locked) return;
  if (focused) {
    startReturn();
    return;
  }
  if (tween) return;
  raycaster.setFromCamera(CENTER, camera);
  const hits = raycaster.intersectObjects(pictureGroups.concat(flyingGroups), true);
  if (hits.length) {
    let g = hits[0].object;
    while (g && !pictureGroups.includes(g) && !flyingGroups.includes(g)) g = g.parent;
    if (g) {
      if (pictureGroups.includes(g)) startFocus(g);
      else startFocusFlying(g);
    }
  }
});

// ---------------- touch controls (mobile) ----------------
const joy = { x: 0, y: 0 };
let joyId = null, joyOrigin = null;
let lookId = null, lookLast = null;
let tapInfo = null;
let lastTouchTime = 0;
const JOY_RADIUS = 52;

function setJoy(dx, dy) {
  const len = Math.hypot(dx, dy);
  const k = len > JOY_RADIUS ? JOY_RADIUS / len : 1;
  joy.x = (dx * k) / JOY_RADIUS;
  joy.y = (dy * k) / JOY_RADIUS;
  joyKnob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
}

function clearJoy() {
  joy.x = 0;
  joy.y = 0;
  joyKnob.style.transform = 'translate(0, 0)';
}

const _lookEuler = new THREE.Euler(0, 0, 0, 'YXZ');
function rotateLook(dx, dy) {
  _lookEuler.setFromQuaternion(camera.quaternion, 'YXZ');
  _lookEuler.y -= dx * 0.0020;
  _lookEuler.x -= dy * 0.0020;
  _lookEuler.x = THREE.MathUtils.clamp(_lookEuler.x, -1.45, 1.45);
  camera.quaternion.setFromEuler(_lookEuler);
}

// tap = select the picture you point at (falls back to the crosshair)
function tapAt(clientX, clientY) {
  if (!locked) return;
  if (focused) {
    if (!tween) startReturn();
    return;
  }
  if (tween) return;
  const ndc = new THREE.Vector2(
    (clientX / window.innerWidth) * 2 - 1,
    -(clientY / window.innerHeight) * 2 + 1
  );
  raycaster.setFromCamera(ndc, camera);
  let hits = raycaster.intersectObjects(pictureGroups.concat(flyingGroups), true);
  if (!hits.length) {
    raycaster.setFromCamera(CENTER, camera);
    hits = raycaster.intersectObjects(pictureGroups.concat(flyingGroups), true);
  }
  if (hits.length) {
    let g = hits[0].object;
    while (g && !pictureGroups.includes(g) && !flyingGroups.includes(g)) g = g.parent;
    if (g) {
      if (pictureGroups.includes(g)) startFocus(g);
      else startFocusFlying(g);
    }
  }
}

function onTouchStart(e) {
  if (!locked) return;
  lastTouchTime = performance.now();
  for (const t of e.changedTouches) {
    // left ~40% of the screen is the walk stick, anywhere else is look
    if (joyId === null && t.clientX < window.innerWidth * 0.4) {
      joyId = t.identifier;
      joyOrigin = { x: t.clientX, y: t.clientY };
    } else if (lookId === null) {
      lookId = t.identifier;
      lookLast = { x: t.clientX, y: t.clientY };
      tapInfo = { id: t.identifier, x: t.clientX, y: t.clientY, t: performance.now(), moved: 0 };
    }
  }
  e.preventDefault();
}

function onTouchMove(e) {
  if (!locked) return;
  lastTouchTime = performance.now();
  for (const t of e.changedTouches) {
    if (t.identifier === joyId && joyOrigin) {
      setJoy(t.clientX - joyOrigin.x, t.clientY - joyOrigin.y);
    } else if (t.identifier === lookId && lookLast) {
      const dx = t.clientX - lookLast.x;
      const dy = t.clientY - lookLast.y;
      rotateLook(dx, dy);
      lookLast = { x: t.clientX, y: t.clientY };
      if (tapInfo && tapInfo.id === t.identifier) tapInfo.moved += Math.hypot(dx, dy);
    }
  }
  e.preventDefault();
}

function onTouchEnd(e) {
  for (const t of e.changedTouches) {
    if (t.identifier === joyId) {
      joyId = null;
      joyOrigin = null;
      clearJoy();
    }
    if (t.identifier === lookId) {
      lookId = null;
      lookLast = null;
      if (tapInfo && tapInfo.id === t.identifier) {
        const dt = performance.now() - tapInfo.t;
        if (dt < 280 && tapInfo.moved < 16) tapAt(tapInfo.x, tapInfo.y);
        tapInfo = null;
      }
    }
  }
}

if (touchMode) {
  const el = renderer.domElement;
  el.addEventListener('touchstart', onTouchStart, { passive: false });
  el.addEventListener('touchmove', onTouchMove, { passive: false });
  el.addEventListener('touchend', onTouchEnd, { passive: false });
  el.addEventListener('touchcancel', onTouchEnd, { passive: false });
}

// show/hide the mobile widgets as focus state changes
function updateTouchUI() {
  if (!touchMode) return;
  joystick.classList.toggle('hidden', !(locked && !focused));
  if (pauseBtn) pauseBtn.classList.toggle('hidden', !locked);
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && locked && focused && !tween) return; // pointer unlock handles it
  keys.add(e.code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

// bench collision box (center of room)
const BENCH = { hx: 1.35, hz: 0.7 };

function collideRoom() {
  const p = camera.position;
  p.x = THREE.MathUtils.clamp(p.x, -BOUND, BOUND);
  p.y = EYE;
  // two rooms: only the doorway in the N wall connects them
  if (Math.abs(p.x) <= DOOR_HW + 0.3) {
    p.z = THREE.MathUtils.clamp(p.z, ROOM2_MIN_Z + 0.65, ROOM_D / 2 - 0.65);
  } else if (p.z >= -ROOM_D / 2) {
    p.z = THREE.MathUtils.clamp(p.z, -ROOM_D / 2 + 0.65, ROOM_D / 2 - 0.65);
  } else {
    p.z = THREE.MathUtils.clamp(p.z, ROOM2_MIN_Z + 0.65, -ROOM_D / 2 - 0.65);
  }

  // push out of bench (room 1 only)
  if (p.z > -ROOM_D / 2) {
    const dx = p.x - 0, dz = p.z - 0;
    if (Math.abs(dx) < BENCH.hx && Math.abs(dz) < BENCH.hz) {
      const ox = BENCH.hx - Math.abs(dx);
      const oz = BENCH.hz - Math.abs(dz);
      if (ox < oz) p.x = 0 + Math.sign(dx || 1) * BENCH.hx;
      else p.z = 0 + Math.sign(dz || 1) * BENCH.hz;
    }
  }
}

function updateHover() {
  if (!locked || focused || tween) {
    setHovered(null);
    return;
  }
  raycaster.setFromCamera(CENTER, camera);
  const hits = raycaster.intersectObjects(pictureGroups.concat(flyingGroups), true);
  let g = null, isFlying = false;
  if (hits.length) {
    g = hits[0].object;
    while (g && !pictureGroups.includes(g) && !flyingGroups.includes(g)) g = g.parent;
    if (g) isFlying = flyingGroups.includes(g);
  }
  setHovered(g, isFlying);
}

function setHovered(g, isFlying) {
  if (g === hoveredGroup) return;
  if (hoveredGroup) {
    if (hoveredGroup.userData.frameMat) hoveredGroup.userData.frameMat.emissive.set(0x000000);
    if (hoveredGroup.userData.photoMat) hoveredGroup.userData.photoMat.emissive.set(0x888888);
  }
  hoveredGroup = g;
  if (hoveredGroup) {
    if (hoveredGroup.userData.frameMat) hoveredGroup.userData.frameMat.emissive.set(0x664411);
    if (hoveredGroup.userData.photoMat) hoveredGroup.userData.photoMat.emissive.set(0xffffff);
    hoverHint.textContent = (touchMode ? 'tap to ' : 'click to ') + (isFlying ? 'slow' : 'view');
    hoverHint.classList.remove('hidden');
  } else {
    hoverHint.classList.add('hidden');
  }
}

function updateMovement(delta) {
  velocity.x -= velocity.x * 10 * delta;
  velocity.z -= velocity.z * 10 * delta;

  let ix, iz;
  if (touchMode) {
    // virtual joystick: +x right, screen-up is -y => forward is -joy.y
    ix = joy.x;
    iz = -joy.y;
  } else {
    direction.x = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
    direction.z = Number(keys.has('KeyW')) - Number(keys.has('KeyS'));
    direction.normalize();
    ix = direction.x;
    iz = direction.z;
  }

  if (Math.abs(ix) > 0.04 || Math.abs(iz) > 0.04) {
    const len = Math.hypot(ix, iz) || 1;
    velocity.z += (iz / len) * 250 * delta;
    velocity.x += (ix / len) * 250 * delta;
  }

  controls.moveRight(velocity.x * delta);
  controls.moveForward(velocity.z * delta);
  collideRoom();
}

// ---------------- resize ----------------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------------- debug hook (headless verification) ----------------
window.__gallery = {
  get cameraPos() { return camera.position.toArray(); },
  get camQuat() { return camera.quaternion.toArray(); },
  get inRoom2() { return inRoom2; },
  get timeScale() { return timeScale; },
  get locked() { return locked; },
  get focused() { return focused; },
  get keys() { return [...keys]; },
  get frameCount() { return frameCount; },
  get touchMode() { return touchMode; },
  get assets() { return { tex: texCache.size, audio: audioCache.size }; },
  get joy() { return { x: joy.x, y: joy.y }; },
  press: (code) => keys.add(code),
  release: (code) => keys.delete(code),
  setPos: (x, z) => { camera.position.set(x, EYE, z); },
  enter,
  exit,
  setJoy,
  clearJoy,
  rotateLook,
  tapAt,
  lookAtPhoto(i) {
    const p = pictureGroups[i].position;
    const m = new THREE.Matrix4().lookAt(camera.position, p, new THREE.Vector3(0, 1, 0));
    camera.quaternion.setFromRotationMatrix(m);
  },
  photoScreen(i) {
    const v = pictureGroups[i].position.clone().project(camera);
    return [(v.x * 0.5 + 0.5) * window.innerWidth, (-v.y * 0.5 + 0.5) * window.innerHeight];
  },
};

// ---------------- asset preloading & boot ----------------
// Load every photo and music clip before the player can enter, so the room
// is complete from the first frame (no blank walls, no mid-song buffering).
// Photos first, then the music.
function preloadAssets() {
  const imageUrls = PICTURES.filter((p) => !p.birthday).map((p) => p.url)
    .concat(FLYING_PICS.map((p) => p.url));
  const audioUrls = PICTURES.map((p) => p.audio).filter(Boolean)
    .concat([ROOM2_AUDIO_URL]);
  const total = imageUrls.length + audioUrls.length;
  let done = 0;
  const setProgress = () => {
    loadingLabel.textContent = `loading the gallery — ${done}/${total}`;
    loadingFill.style.width = `${(done / total) * 100}%`;
  };
  const loadImage = async (url) => {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      texCache.set(url, await decodeImageBlob(await r.blob()));
    } catch (e) {
      console.warn('[gallery] image preload failed:', url, e);
    }
    done++;
    setProgress();
  };
  const loadAudio = async (url) => {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      audioCache.set(url, URL.createObjectURL(await r.blob()));
    } catch (e) {
      console.warn('[gallery] audio preload failed:', url, e);
    }
    done++;
    setProgress();
  };
  const jobs = imageUrls.map(loadImage).concat(audioUrls.map(loadAudio));
  return Promise.all(jobs);
}

const bootStart = performance.now();
overlay.classList.add('hidden'); // stays hidden until assets are ready

function startGame() {
  buildRoom();
  buildRoom2();
  buildPictures();
  buildFlyingPhotos();
  animate();
  // short minimum display time so the loader doesn't flash by on fast nets
  const wait = Math.max(0, 900 - (performance.now() - bootStart));
  setTimeout(() => {
    loadingEl.classList.add('hidden');
    overlay.classList.remove('hidden');
  }, wait);
}

preloadAssets().then(startGame);

const clock = new THREE.Clock();
let frameCount = 0;
function animate() {
  requestAnimationFrame(animate);
  frameCount++;
  const delta = Math.min(clock.getDelta(), 0.05);

  // bullet time easing
  timeScale += (timeScaleTarget - timeScale) * Math.min(1, 4 * delta);
  updateFlying(delta * timeScale);

  // wind-room flicker
  const ft = clock.elapsedTime;
  for (const r of room2Lights) {
    r.light.intensity = r.base * (0.82 + 0.18 * Math.sin(ft * 9 + r.phase) * Math.sin(ft * 5.3 + r.phase * 2));
  }

  if (tween) {
    tween.t += delta / tween.dur;
    const k = smoothstep(Math.min(tween.t, 1));
    camera.position.lerpVectors(tween.fromPos, tween.toPos, k);
    camera.quaternion.slerpQuaternions(tween.fromQuat, tween.toQuat, k);
    if (tween.t >= 1) {
      const done = tween.onDone;
      tween = null;
      if (done) done();
    }
  } else if (locked && !focused) {
    updateMovement(delta);
  }

  checkRoomTransition();
  updateHover();
  updateTouchUI();
  renderer.render(scene, camera);
}
