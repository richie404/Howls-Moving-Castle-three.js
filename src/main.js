import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// 1. SCENE — the container that holds everything (objects, lights, cameras)
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // sky blue, so the castle reads clearly

// Fog fades distant objects into the background color — hides the ground plane's
// edge and the horizon "pop-in," and adds atmospheric depth for free
scene.fog = new THREE.Fog(0x87ceeb, 8, 30); // (color, near, far) — same color as background
scene.fog = new THREE.Fog(0x87ceeb, 8, 25); // same color as the sky so distant objects fade INTO it, not against a hard edge

// 2. CAMERA — our viewpoint into the scene
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(4, 3, 6);
camera.lookAt(0, 1, 0);

// 3. RENDERER
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
document.body.appendChild(renderer.domElement);

// 4. CONTROLS
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1, 0); // orbit around the castle's mid-height, not the ground

// -----------------------------------------------------------------------
// 5. THE CASTLE — built as a hierarchy of groups so pieces move together
// -----------------------------------------------------------------------

// Simple color palette — deliberately mismatched, patchwork feel
const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8a7f6b });
const stoneDarkMat = new THREE.MeshStandardMaterial({ color: 0x5f5548 });
const brickMat = new THREE.MeshStandardMaterial({ color: 0x9c5b45 });
const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b4a35 });
const roofMat = new THREE.MeshStandardMaterial({ color: 0x6b3e2e });
const roofDarkMat = new THREE.MeshStandardMaterial({ color: 0x3d2418 });
const metalMat = new THREE.MeshStandardMaterial({ color: 0x3a3a3a, metalness: 0.6, roughness: 0.4 });
const rustMat = new THREE.MeshStandardMaterial({ color: 0x7a4a2e, metalness: 0.4, roughness: 0.6 });

// The top-level group — moving/rotating THIS moves the whole castle at once
const castle = new THREE.Group();
scene.add(castle);

// --- Body: the castle is intentionally lumpy/asymmetric, like the film ---
const body = new THREE.Group();
castle.add(body);

const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1, 1.2), stoneMat);
mainBlock.position.set(0, 1.2, 0);
body.add(mainBlock);

const sideBlock = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), brickMat);
sideBlock.position.set(0.9, 1.0, -0.2);
body.add(sideBlock);

const upperBlock = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.8), woodMat);
upperBlock.position.set(-0.3, 1.9, 0.1);
body.add(upperBlock);

// A slanted, out-of-place lean-to block — reinforces the "cobbled together" look
const leanBlock = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.5), stoneDarkMat);
leanBlock.position.set(1.1, 0.55, 0.5);
leanBlock.rotation.z = 0.12;
body.add(leanBlock);

// A round tower, off to one side — classic fantasy-castle silhouette piece
const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 1.3, 12), stoneDarkMat);
tower.position.set(-1, 1.4, -0.3);
body.add(tower);

const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.6, 12), roofDarkMat);
towerRoof.position.set(-1, 2.35, -0.3);
body.add(towerRoof);

// Second, smaller roof on the main block — mismatched rooflines sell the patchwork look
const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.5, 4), roofMat);
mainRoof.position.set(0, 1.95, 0);
mainRoof.rotation.y = Math.PI / 4; // 45° so a square cone reads as a pyramid roof
body.add(mainRoof);

// Bolted-on pipes — small cylinders jutting out at odd angles, riveted-metal feel
function addPipe(x, y, z, rotX, rotZ, length = 0.4) {
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, length, 8), metalMat);
  pipe.position.set(x, y, z);
  pipe.rotation.x = rotX;
  pipe.rotation.z = rotZ;
  body.add(pipe);
}
addPipe(0.85, 0.75, -0.65, Math.PI / 2.2, 0);
addPipe(-0.7, 1.05, 0.55, 0, Math.PI / 2.5, 0.3);
addPipe(0.3, 1.75, -0.45, Math.PI / 3, 0.2, 0.35);

// Chimney — thin cylinder poking out the top
const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 8), rustMat);
chimney.position.set(0.4, 2.5, 0.3);
body.add(chimney);

// A second, shorter chimney — asymmetry again
const chimney2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 8), metalMat);
chimney2.position.set(-1, 2.35, -0.55);
body.add(chimney2);

// --- Glowing windows: small emissive planes stuck to the walls ---
// emissive = the material "glows" with its own color regardless of scene lighting,
// which is what sells the "lit from inside at night" look
// Each window gets its OWN material instance (not shared) so they can flicker independently
const windows = [];

function addWindow(x, y, z, rotY = 0) {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffe89a,
    emissive: 0xffaa33,
    emissiveIntensity: 1.2,
  });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.24), mat);
  win.position.set(x, y, z);
  win.rotation.y = rotY;
  body.add(win);

  // store the material plus a random phase/speed so each window flickers differently
  windows.push({
    material: mat,
    phase: Math.random() * Math.PI * 2,
    speed: 4 + Math.random() * 3,
  });
}

// Placed just outside each wall face so they don't z-fight with the stone
addWindow(0, 1.3, 0.61, 0);           // front face of mainBlock
addWindow(0.35, 1.3, 0.61, 0);
addWindow(0.9, 1.0, 0.251, 0);        // front face of sideBlock
addWindow(-1, 1.5, 0.021, 0);         // tower, facing forward
addWindow(-0.3, 1.9, 0.41, 0);        // upperBlock front face

// --- Legs: each leg is a hip pivot -> thigh -> knee pivot -> shin ---
// Building it this way means rotating the PIVOT groups bends the leg,
// without you having to manually reposition the meshes every frame.
function createLeg(x, z) {
  const hipPivot = new THREE.Group();
  hipPivot.position.set(x, 0.6, z); // where the leg attaches to the body

  const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.6, 8), metalMat);
  thigh.position.y = -0.3; // offset down so it hangs BELOW the pivot point
  hipPivot.add(thigh);

  const kneePivot = new THREE.Group();
  kneePivot.position.y = -0.6; // sits at the bottom of the thigh
  hipPivot.add(kneePivot);

  const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.6, 8), metalMat);
  shin.position.y = -0.3;
  kneePivot.add(shin);

  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), metalMat);
  foot.position.y = -0.6;
  kneePivot.add(foot);

  return { hipPivot, kneePivot };
}

// Four legs at the corners underneath the body
const legFrontLeft = createLeg(0.6, 0.5);
const legFrontRight = createLeg(0.6, -0.5);
const legBackLeft = createLeg(-0.6, 0.5);
const legBackRight = createLeg(-0.6, -0.5);

const legs = [legFrontLeft, legFrontRight, legBackLeft, legBackRight];
legs.forEach((leg) => castle.add(leg.hipPivot));

// --- Chimney smoke: a particle system ---
// THREE.Points renders many tiny sprites cheaply — way faster than
// making hundreds of individual meshes for something like smoke/rain/snow.
const smokeCount = 60;
const smokeGeometry = new THREE.BufferGeometry();
const smokePositions = new Float32Array(smokeCount * 3); // x,y,z per particle
const smokeSpeeds = new Float32Array(smokeCount); // how fast each particle rises

for (let i = 0; i < smokeCount; i++) {
  // start each particle at a random point roughly at the chimney's mouth
  smokePositions[i * 3 + 0] = 0.4 + (Math.random() - 0.5) * 0.15; // x jitter
  smokePositions[i * 3 + 1] = 2.7 + Math.random() * 1.5;          // y staggered heights
  smokePositions[i * 3 + 2] = 0.3 + (Math.random() - 0.5) * 0.15; // z jitter
  smokeSpeeds[i] = 0.15 + Math.random() * 0.15;
}

smokeGeometry.setAttribute("position", new THREE.BufferAttribute(smokePositions, 3));

const smokeMaterial = new THREE.PointsMaterial({
  color: 0xcccccc,
  size: 0.18,
  transparent: true,
  opacity: 0.5,
  depthWrite: false, // prevents smoke particles from weirdly occluding each other
});

const smoke = new THREE.Points(smokeGeometry, smokeMaterial);
body.add(smoke); // parented to body so it moves/bobs with the castle

// --- Second, smaller smoke plume for chimney2 ---
const smoke2Count = 30;
const smoke2Geometry = new THREE.BufferGeometry();
const smoke2Positions = new Float32Array(smoke2Count * 3);
const smoke2Speeds = new Float32Array(smoke2Count);

for (let i = 0; i < smoke2Count; i++) {
  smoke2Positions[i * 3 + 0] = -1 + (Math.random() - 0.5) * 0.12;    // near chimney2's x
  smoke2Positions[i * 3 + 1] = 2.55 + Math.random() * 1.2;          // staggered heights
  smoke2Positions[i * 3 + 2] = -0.55 + (Math.random() - 0.5) * 0.12; // near chimney2's z
  smoke2Speeds[i] = 0.12 + Math.random() * 0.12;
}

smoke2Geometry.setAttribute("position", new THREE.BufferAttribute(smoke2Positions, 3));

const smoke2Material = new THREE.PointsMaterial({
  color: 0xdddddd,
  size: 0.14, // slightly smaller puffs than the main chimney's smoke
  transparent: true,
  opacity: 0.4,
  depthWrite: false,
});

const smoke2 = new THREE.Points(smoke2Geometry, smoke2Material);
body.add(smoke2);

// --- Ground plane ---
const groundGeometry = new THREE.PlaneGeometry(300, 300);
const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x4a6b3a });
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.6;
scene.add(ground);

// 6. LIGHTS
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.3);
directionalLight.position.set(4, 6, 3);
scene.add(directionalLight);

// 7. RESIZE HANDLING
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// -----------------------------------------------------------------------
// 8. ANIMATION LOOP — walk cycle + gentle body sway
// -----------------------------------------------------------------------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta(); // seconds since last frame
  const t = clock.elapsedTime; // total seconds since start (already updated by getDelta above)
  const walkSpeed = 3;
  const stepHeight = 0.35; // how far each leg swings
  const kneeBend = 0.5;

  // Diagonal gait: front-left + back-right swing together,
  // front-right + back-left swing on the opposite phase (like a real walk cycle)
  legFrontLeft.hipPivot.rotation.x = Math.sin(t * walkSpeed) * stepHeight;
  legBackRight.hipPivot.rotation.x = Math.sin(t * walkSpeed) * stepHeight;
  legFrontRight.hipPivot.rotation.x = Math.sin(t * walkSpeed + Math.PI) * stepHeight;
  legBackLeft.hipPivot.rotation.x = Math.sin(t * walkSpeed + Math.PI) * stepHeight;

  // Knees bend MORE when the leg is mid-swing (sin term near its peak),
  // and stay straighter when the foot is planted on the ground
  legFrontLeft.kneePivot.rotation.x = Math.max(0, Math.sin(t * walkSpeed)) * kneeBend;
  legBackRight.kneePivot.rotation.x = Math.max(0, Math.sin(t * walkSpeed)) * kneeBend;
  legFrontRight.kneePivot.rotation.x = Math.max(0, Math.sin(t * walkSpeed + Math.PI)) * kneeBend;
  legBackLeft.kneePivot.rotation.x = Math.max(0, Math.sin(t * walkSpeed + Math.PI)) * kneeBend;

  // A little bob + wobble on the whole body — the castle never walks smoothly
  body.position.y = Math.abs(Math.sin(t * walkSpeed * 2)) * 0.06;
  castle.rotation.z = Math.sin(t * walkSpeed) * 0.02;

  // Actual forward locomotion — move the WHOLE castle group along Z each frame.
  // Speed is tied to walkSpeed so the legs' stepping rate visually matches
  // how fast the castle is actually traveling (faster legs = faster travel).
  const travelSpeed = 0.4;
  castle.position.z -= travelSpeed * delta;

  // Loop the castle back to the start once it's traveled far enough to be
  // fully hidden by fog (scene.fog's "far" is 30, so -32 is safely invisible).
  // Because the reset happens while the castle can't be seen, it reads as an
  // endless walk instead of a visible "teleport" snap.
  if (castle.position.z < -32) {
    castle.position.z = 0;
  }

  // Wrap around: once the castle walks far enough to be fully hidden by fog,
  // snap it back to the starting side. Because fog hides the far distance,
  // the "teleport" happens completely out of view — looks like a seamless loop.
  const wrapDistance = 24; // must be within/near the fog's far range so the jump is hidden
  if (castle.position.z < -wrapDistance) {
    castle.position.z = wrapDistance;
  }

  // Keep the camera's orbit target glued to the castle instead of a fixed point,
  // so OrbitControls keeps following it as it walks away
  controls.target.set(castle.position.x, castle.position.y + 1, castle.position.z);

  // Rise the smoke particles each frame, recycling ones that drift too high
  const smokePos = smokeGeometry.attributes.position;
  for (let i = 0; i < smokeCount; i++) {
    let y = smokePos.getY(i);
    y += smokeSpeeds[i] * 0.02;
    if (y > 4.2) {
      y = 2.7; // reset back down to the chimney mouth
    }
    smokePos.setY(i, y);
  }
  smokePos.needsUpdate = true; // same rule as before: tell Three.js to re-upload this buffer

  const smoke2Pos = smoke2Geometry.attributes.position;
  for (let i = 0; i < smoke2Count; i++) {
    let y = smoke2Pos.getY(i);
    y += smoke2Speeds[i] * 0.02;
    if (y > 3.9) {
      y = 2.55; // reset back down to chimney2's mouth
    }
    smoke2Pos.setY(i, y);
  }
  smoke2Pos.needsUpdate = true;

  // Flicker each window's glow independently — combines a fast base flicker
  // with each window's own random phase/speed so they don't all pulse in sync
  windows.forEach((w) => {
    const flicker = 0.9 + Math.sin(t * w.speed + w.phase) * 0.3 + Math.random() * 0.1;
    w.material.emissiveIntensity = flicker;
  });

  controls.update();
  renderer.render(scene, camera);
}

animate();