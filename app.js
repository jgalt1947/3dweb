import * as THREE from 'three';
import { OrbitControls } from './three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from './three/examples/jsm/loaders/GLTFLoader.js';

console.log('Three.js loaded');

const canvas = document.getElementById('c');

/* =========================
   Renderer
========================= */
const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true
});
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth - 260, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;

/* =========================
   Scene
========================= */
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf0f0f0);

/* =========================
   Camera
========================= */
const camera = new THREE.PerspectiveCamera(
  45,
  (window.innerWidth - 260) / window.innerHeight,
  0.01,
  1e7
);
camera.position.set(3, 2, 4);

/* =========================
   Controls
========================= */
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

/* =========================
   Lights
========================= */
scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

/* =========================
   🔴 TEST CUBE (GUARANTEE)
========================= */
const testCube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 0xff0000 })
);
scene.add(testCube);

/* =========================
   Load GLB
========================= */
const loader = new GLTFLoader();
loader.load(
  './trolley.glb',
  (gltf) => {
    console.log('GLB loaded');

    const model = gltf.scene;
    scene.add(model);

    /* 🔧 NORMALISE SCALE (CRITICAL FOR CAD MODELS) */
    model.scale.set(0.01, 0.01, 0.01);   // try 0.001 if still too big

    /* 🔧 AUTO-FRAME CAMERA */
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();

    const distance = size * 1.2;

    controls.target.copy(center);
    camera.position.set(
      center.x + distance,
      center.y + distance * 0.6,
      center.z + distance
    );

    camera.near = distance / 100;
    camera.far  = distance * 100;
    camera.updateProjectionMatrix();

    controls.update();
  },
  undefined,
  (err) => {
    console.error('GLB load error', err);
  }
);

/* =========================
   Resize
========================= */
window.addEventListener('resize', () => {
  const w = window.innerWidth - 260;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
});

/* =========================
   Animate
========================= */
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
