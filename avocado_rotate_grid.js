// ======================
// Scene
// ======================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdddddd);

// ======================
// Camera
// ======================
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.01,
  10000
);

// Spherical camera parameters
let radius = 5;
let theta = Math.PI / 4;
let phi = Math.PI / 4;

// ======================
// Renderer
// ======================
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// ======================
// Helpers (ENGINEERING FEEL)
// ======================

// Grid: size, divisions
const grid = new THREE.GridHelper(20, 20, 0x444444, 0x888888);
scene.add(grid);

// Axes: X=red, Y=green, Z=blue
const axes = new THREE.AxesHelper(5);
scene.add(axes);

// ======================
// Lights
// ======================
scene.add(new THREE.AmbientLight(0xffffff, 1.3));

const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(5, 10, 7);
scene.add(light);

// ======================
// Load Avocado
// ======================
const loader = new THREE.GLTFLoader();
let model = null;

loader.load(
  './Avocado.glb',
  (gltf) => {
    model = gltf.scene;
    scene.add(model);

    // Scale (Avocado is tiny)
    model.scale.set(10, 10, 10);

    // Center model at origin
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);

    updateCamera();
    console.log('Avocado loaded');
  },
  undefined,
  (err) => console.error(err)
);

// ======================
// Camera update function
// ======================
function updateCamera() {
  camera.position.set(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  camera.lookAt(0, 0, 0);
}

// ======================
// Mouse orbit controls
// ======================
let isDragging = false;
let lastX = 0;
let lastY = 0;

renderer.domElement.addEventListener('mousedown', (e) => {
  isDragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
});

window.addEventListener('mouseup', () => {
  isDragging = false;
});

window.addEventListener('mousemove', (e) => {
  if (!isDragging) return;

  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;

  theta -= dx * 0.005;
  phi -= dy * 0.005;
  phi = Math.max(0.1, Math.min(Math.PI - 0.1, phi));

  lastX = e.clientX;
  lastY = e.clientY;

  updateCamera();
});

// ======================
// Zoom (mouse wheel)
// ======================
renderer.domElement.addEventListener('wheel', (e) => {
  radius += e.deltaY * 0.01;
  radius = Math.max(1, Math.min(50, radius));
  updateCamera();
});

// ======================
// Auto-rotate toggle (R key)
// ======================
let autoRotate = false;

window.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') {
    autoRotate = !autoRotate;
    console.log('Auto-rotate:', autoRotate ? 'ON' : 'OFF');
  }
});

// ======================
// Resize handling
// ======================
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ======================
// Animate loop
// ======================
function animate() {
  requestAnimationFrame(animate);

  if (autoRotate) {
    theta += 0.003;
    updateCamera();
  }

  renderer.render(scene, camera);
}
animate();
