import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GUI } from "lil-gui";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 8, 25);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(4, 3, 6);
camera.lookAt(0, 1, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1, 0);

const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8a7f6b });
const stoneDarkMat = new THREE.MeshStandardMaterial({ color: 0x5f5548 });
const brickMat = new THREE.MeshStandardMaterial({ color: 0x9c5b45 });
const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4a35 });
const roofMat = new THREE.MeshStandardMaterial({ color: 0x6b3e2e });
const roofDarkMat = new THREE.MeshStandardMaterial({ color: 0x3d2418 });
const metalMat = new THREE.MeshStandardMaterial({
  color: 0x3a3a3a,
  metalness: 0.6,
  roughness: 0.4,
});
const rustMat = new THREE.MeshStandardMaterial({
  color: 0x7a4a2e,
  metalness: 0.4,
  roughness: 0.6,
});
const trimWoodMat = new THREE.MeshStandardMaterial({
  color: 0x3e2b21,
  roughness: 0.85,
});
const mortarMat = new THREE.MeshStandardMaterial({
  color: 0x55483b,
  roughness: 1,
});

const settings = {
  walking: true,
  walkSpeed: 2.4,
  stepHeight: 0.22,
  kneeBend: 0.32,
  travelSpeed: 0.55,
  fogNear: 8,
  fogFar: 25,
};

const gui = new GUI();

const walkFolder = gui.addFolder("Walk Cycle");
walkFolder.add(settings, "walkSpeed", 0, 8, 0.1);
walkFolder.add(settings, "stepHeight", 0, 1, 0.01);
walkFolder.add(settings, "kneeBend", 0, 1.5, 0.01);
walkFolder.add(settings, "travelSpeed", 0, 2, 0.01);
walkFolder.add(settings, "walking");
walkFolder.add(
  {
    reset() {
      castle.position.set(0, 0, 0);
    },
  },
  "reset",
);
walkFolder.open();

const fogFolder = gui.addFolder("Fog");
fogFolder.add(settings, "fogNear", 0, 20, 0.1);
fogFolder.add(settings, "fogFar", 10, 60, 0.1);

const castle = new THREE.Group();
scene.add(castle);

const body = new THREE.Group();
castle.add(body);

const windows = [];

const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, 1.2), stoneMat);
mainBlock.position.set(0, 1.2, 0);
body.add(mainBlock);

const sideBlock = new THREE.Mesh(
  new THREE.BoxGeometry(0.9, 0.7, 0.9),
  brickMat,
);
sideBlock.position.set(0.9, 1.0, -0.2);
body.add(sideBlock);

const upperBlock = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 0.6, 0.8),
  woodMat,
);
upperBlock.position.set(-0.3, 1.9, 0.1);
body.add(upperBlock);

function addFacadeBeam(x, y, z, width, height, depth, material) {
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material,
  );
  beam.position.set(x, y, z);
  body.add(beam);
  return beam;
}

[-0.72, 0.72].forEach((x) => {
  addFacadeBeam(x, 1.2, 0.625, 0.07, 0.94, 0.055, trimWoodMat);
});
[0.76, 1.64].forEach((y) => {
  addFacadeBeam(0, y, 0.625, 1.48, 0.07, 0.055, trimWoodMat);
});

const rivetGeometry = new THREE.SphereGeometry(0.035, 8, 6);
[-0.72, 0.72].forEach((x) => {
  [0.76, 1.64].forEach((y) => {
    const rivet = new THREE.Mesh(rivetGeometry, metalMat);
    rivet.position.set(x, y, 0.662);
    body.add(rivet);
  });
});

[0.84, 1.16].forEach((y) => {
  addFacadeBeam(0.68, y, 0.257, 0.38, 0.025, 0.018, mortarMat);
  addFacadeBeam(1.19, y, 0.257, 0.28, 0.025, 0.018, mortarMat);
});

[-0.65, 0.05].forEach((x) => {
  addFacadeBeam(x, 1.9, 0.515, 0.055, 0.54, 0.045, trimWoodMat);
});
[1.65, 2.15].forEach((y) => {
  addFacadeBeam(-0.3, y, 0.515, 0.72, 0.055, 0.045, trimWoodMat);
});

const leanBlock = new THREE.Mesh(
  new THREE.BoxGeometry(0.6, 0.8, 0.5),
  stoneDarkMat,
);
leanBlock.position.set(1.1, 0.55, 0.5);
leanBlock.rotation.z = 0.12;
body.add(leanBlock);

const tower = new THREE.Mesh(
  new THREE.CylinderGeometry(0.35, 0.4, 1.3, 12),
  stoneDarkMat,
);
tower.position.set(-1, 1.4, -0.3);
body.add(tower);

const towerRoof = new THREE.Mesh(
  new THREE.ConeGeometry(0.5, 0.6, 12),
  roofDarkMat,
);
towerRoof.position.set(-1, 2.35, -0.3);
body.add(towerRoof);

const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.5, 4), roofMat);
mainRoof.position.set(0, 1.95, 0);
mainRoof.rotation.y = Math.PI / 4;
body.add(mainRoof);

function addPipe(x, y, z, rotX, rotZ, length = 0.4) {
  const pipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, length, 8),
    metalMat,
  );
  pipe.position.set(x, y, z);
  pipe.rotation.x = rotX;
  pipe.rotation.z = rotZ;
  body.add(pipe);
}

addPipe(0.85, 0.75, -0.65, Math.PI / 2.2, 0);
addPipe(-0.7, 1.05, 0.55, 0, Math.PI / 2.5, 0.3);
addPipe(0.3, 1.75, -0.45, Math.PI / 3, 0.2, 0.35);

const chimney = new THREE.Mesh(
  new THREE.CylinderGeometry(0.08, 0.1, 0.5, 8),
  rustMat,
);
chimney.position.set(0.4, 2.5, 0.3);
body.add(chimney);

const chimney2 = new THREE.Mesh(
  new THREE.CylinderGeometry(0.06, 0.08, 0.3, 8),
  metalMat,
);
chimney2.position.set(-1, 2.35, -0.55);
body.add(chimney2);

function createRoofGeometry(width, height, depth) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(0, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createWindowMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0xffe89a,
    emissive: 0xffaa33,
    emissiveIntensity: 1.2,
  });
}

function registerWindow(material) {
  windows.push({
    material,
    phase: Math.random() * Math.PI * 2,
    speed: 4 + Math.random() * 3,
  });
}

function createCottage(w, h, d, wallMat, roofMaterial) {
  const cottage = new THREE.Group();

  const walls = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  cottage.add(walls);

  const roof = new THREE.Mesh(
    createRoofGeometry(w * 1.2, h * 0.6, d * 1.15),
    roofMaterial,
  );
  roof.position.y = h / 2;
  cottage.add(roof);

  const winMat = createWindowMaterial();
  const win = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.2, h * 0.32),
    winMat,
  );
  win.position.set(w * 0.2, 0, d / 2 + 0.01);
  cottage.add(win);
  registerWindow(winMat);

  return cottage;
}

const cottageA = createCottage(1.6, 0.9, 1.2, stoneMat, roofMat);
cottageA.position.set(0, 1.15, 0);
cottageA.rotation.z = 0.04;
body.add(cottageA);

const cottageB = createCottage(1.2, 0.8, 1.0, brickMat, roofDarkMat);
cottageB.position.set(0.2, 1.95, 0.05);
cottageB.rotation.set(0, 0.25, -0.07);
body.add(cottageB);

const cottageC = createCottage(0.9, 0.7, 0.8, woodMat, roofMat);
cottageC.position.set(-0.15, 2.65, -0.05);
cottageC.rotation.set(0, -0.2, 0.08);
body.add(cottageC);

const DOME_R = 1.0;

const dome = new THREE.Group();
dome.position.set(0.2, 2.3, 0.05);
dome.rotation.z = -0.03;
body.add(dome);

const domeMat = new THREE.MeshStandardMaterial({
  color: 0x2e2e33,
  metalness: 0.7,
  roughness: 0.45,
  side: THREE.DoubleSide,
});

const shell = new THREE.Mesh(
  new THREE.SphereGeometry(DOME_R, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
  domeMat,
);
dome.add(shell);

const rivetGeo = new THREE.SphereGeometry(0.035, 6, 6);
const rivetMat = new THREE.MeshStandardMaterial({
  color: 0x8a8a8f,
  metalness: 0.8,
  roughness: 0.3,
});

function addRivetRing(elevationDeg, count, skipFront = false) {
  const e = THREE.MathUtils.degToRad(elevationDeg);
  const ringRadius = DOME_R * Math.cos(e) * 1.01;
  const y = DOME_R * Math.sin(e);

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    if (skipFront && Math.abs(a - Math.PI / 2) < 0.5) continue;

    const rivet = new THREE.Mesh(rivetGeo, rivetMat);
    rivet.position.set(Math.cos(a) * ringRadius, y, Math.sin(a) * ringRadius);
    dome.add(rivet);
  }
}

addRivetRing(3, 28);
addRivetRing(35, 24, true);
addRivetRing(65, 14);

const eyeMat = new THREE.MeshStandardMaterial({
  color: 0xffd27a,
  emissive: 0xff9a1f,
  emissiveIntensity: 1.4,
});
const pupilMat = new THREE.MeshBasicMaterial({ color: 0x1a0f05 });

const eyes = [];

function createEye(size, azimuthDeg, elevationDeg, blinkOffset) {
  const az = THREE.MathUtils.degToRad(azimuthDeg);
  const el = THREE.MathUtils.degToRad(elevationDeg);

  const eye = new THREE.Group();
  eye.position.set(
    DOME_R * Math.cos(el) * Math.cos(az),
    DOME_R * Math.sin(el),
    DOME_R * Math.cos(el) * Math.sin(az),
  );

  const outward = eye.position.clone().normalize();
  eye.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), outward);
  eye.scale.setScalar(size);

  eye.add(new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.06, 8, 24), metalMat));

  const eyeball = new THREE.Group();
  eye.add(eyeball);

  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.29, 20, 16), eyeMat);
  lens.position.z = -0.08;
  eyeball.add(lens);

  const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), pupilMat);
  pupil.position.z = 0.215;
  eyeball.add(pupil);

  dome.add(eye);
  eyes.push({ eyeball, blinkOffset });
}

createEye(0.55, 70, 38, 0);
createEye(0.55, 110, 38, 0.06);

function addWindow(x, y, z, rotY = 0) {
  const mat = createWindowMaterial();
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.24), mat);
  win.position.set(x, y, z);
  win.rotation.y = rotY;
  body.add(win);
  registerWindow(mat);
}

addWindow(0, 1.3, 0.61);
addWindow(0.35, 1.3, 0.61);
addWindow(0.9, 1.0, 0.251);
addWindow(-1, 1.5, 0.021);
addWindow(-0.3, 1.9, 0.41);

function createLeg(x, z) {
  const hipPivot = new THREE.Group();
  hipPivot.position.set(x, 0.6, z);

  const thigh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.12, 0.6, 8),
    metalMat,
  );
  thigh.position.y = -0.3;
  hipPivot.add(thigh);

  const kneePivot = new THREE.Group();
  kneePivot.position.y = -0.6;
  hipPivot.add(kneePivot);

  const shin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.1, 0.6, 8),
    metalMat,
  );
  shin.position.y = -0.3;
  kneePivot.add(shin);

  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), metalMat);
  foot.position.y = -0.6;
  kneePivot.add(foot);

  return { hipPivot, kneePivot };
}

const legFrontLeft = createLeg(0.6, 0.5);
const legFrontRight = createLeg(0.6, -0.5);
const legBackLeft = createLeg(-0.6, 0.5);
const legBackRight = createLeg(-0.6, -0.5);

[legFrontLeft, legFrontRight, legBackLeft, legBackRight].forEach((leg) => {
  castle.add(leg.hipPivot);
});

const smokes = [];

function createSmoke({
  count,
  x,
  z,
  baseY,
  heightSpread,
  maxY,
  xzSpread,
  speedMin,
  speedRange,
  size,
  color,
  opacity,
}) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    positions[i * 3] = x + (Math.random() - 0.5) * xzSpread;
    positions[i * 3 + 1] = baseY + Math.random() * heightSpread;
    positions[i * 3 + 2] = z + (Math.random() - 0.5) * xzSpread;
    speeds[i] = speedMin + Math.random() * speedRange;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color,
    size,
    transparent: true,
    opacity,
    depthWrite: false,
  });

  body.add(new THREE.Points(geometry, material));
  smokes.push({ geometry, speeds, count, baseY, maxY });
}

createSmoke({
  count: 60,
  x: 0.4,
  z: 0.3,
  baseY: 2.7,
  heightSpread: 1.5,
  maxY: 4.2,
  xzSpread: 0.15,
  speedMin: 0.15,
  speedRange: 0.15,
  size: 0.18,
  color: 0xcccccc,
  opacity: 0.5,
});

createSmoke({
  count: 30,
  x: -1,
  z: -0.55,
  baseY: 2.55,
  heightSpread: 1.2,
  maxY: 3.9,
  xzSpread: 0.12,
  speedMin: 0.12,
  speedRange: 0.12,
  size: 0.14,
  color: 0xdddddd,
  opacity: 0.4,
});

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(300, 300),
  new THREE.MeshStandardMaterial({ color: 0x4a6b3a }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.6;
scene.add(ground);

scene.add(new THREE.AmbientLight(0xffffff, 0.5));

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.3);
directionalLight.position.set(4, 6, 3);
scene.add(directionalLight);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();
const WRAP_DISTANCE = 24;
let walkPhase = 0;

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  walkPhase += delta * settings.walkSpeed * (settings.travelSpeed / 0.55);
  const t = walkPhase;

  scene.fog.near = settings.fogNear;
  scene.fog.far = Math.max(settings.fogNear + 0.1, settings.fogFar);

  const swingA = Math.sin(t);
  const swingB = Math.sin(t + Math.PI);

  legFrontLeft.hipPivot.rotation.x = swingA * settings.stepHeight;
  legBackRight.hipPivot.rotation.x = swingA * settings.stepHeight;
  legFrontRight.hipPivot.rotation.x = swingB * settings.stepHeight;
  legBackLeft.hipPivot.rotation.x = swingB * settings.stepHeight;

  legFrontLeft.kneePivot.rotation.x = Math.max(0, swingA) * settings.kneeBend;
  legBackRight.kneePivot.rotation.x = Math.max(0, swingA) * settings.kneeBend;
  legFrontRight.kneePivot.rotation.x = Math.max(0, swingB) * settings.kneeBend;
  legBackLeft.kneePivot.rotation.x = Math.max(0, swingB) * settings.kneeBend;

  body.position.y = Math.abs(Math.sin(t * 2)) * 0.04;
  castle.rotation.z = Math.sin(t) * 0.008;
  if (settings.walking) {
    castle.position.z += settings.travelSpeed * delta;
  }

  controls.target.set(
    castle.position.x,
    castle.position.y + 1,
    castle.position.z,
  );

  smokes.forEach(({ geometry, speeds, count, baseY, maxY }) => {
    const pos = geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      let y = pos.getY(i) + speeds[i] * delta;
      if (y > maxY) y = baseY;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
  });

  windows.forEach((w) => {
    w.material.emissiveIntensity =
      0.9 + Math.sin(t * w.speed + w.phase) * 0.3 + Math.random() * 0.1;
  });

  controls.update();
  renderer.render(scene, camera);
}

animate();
