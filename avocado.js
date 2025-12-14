// ======================
// SCENE
// ======================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdddddd);

// ======================
// CAMERA
// ======================
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.01, 10000);
let radius = 6, theta = Math.PI / 4, phi = Math.PI / 4;

// ======================
// RENDERER
// ======================
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.marginTop = '44px';
document.body.appendChild(renderer.domElement);

// ======================
// HELPERS & LIGHTS
// ======================
const grid = new THREE.GridHelper(500, 100);
scene.add(grid);
scene.add(new THREE.AxesHelper(5));

scene.add(new THREE.AmbientLight(0xffffff, 1.3));
const dLight = new THREE.DirectionalLight(0xffffff, 2);
dLight.position.set(5, 10, 7);
scene.add(dLight);

// ======================
// STATE
// ======================
const loader = new THREE.GLTFLoader();
let model = null;
let activeMaterials = [];
let tags = [];
let currentModelName = 'trolley';
let tagMode = false;

// ======================
// MODELS
// ======================
const models = {
  avocado: { file: './Avocado.glb', scale: 10 },
  boombox: { file: './BoomBox.glb', scale: 50 },
  helmet:  { file: './DamagedHelmet.glb', scale: 2 },
  trolley: { file: './trolley.glb', scale: 0.05 }
};

// ======================
// LOAD MODEL
// ======================
function loadModel(name) {
  currentModelName = name;

  if (model) {
    scene.remove(model);
    tags.forEach(t => scene.remove(t));
    tags = [];
    activeMaterials = [];
  }

  loader.load(models[name].file, gltf => {
    model = gltf.scene;
    scene.add(model);

    model.scale.setScalar(models[name].scale);

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    model.position.y -= box.min.y;

    model.traverse(o => {
      if (o.isMesh && o.material?.isMeshStandardMaterial) {
        activeMaterials.push(o.material);
      }
    });

    applyMaterialSliders();
    updateCamera();
    loadTagsFromDB();
  });
}

// ======================
// CAMERA CONTROL
// ======================
function updateCamera() {
  camera.position.set(
    radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  camera.lookAt(0, 0, 0);
}

let dragging = false, lx = 0, ly = 0;
renderer.domElement.addEventListener('mousedown', e => { dragging = true; lx = e.clientX; ly = e.clientY; });
window.addEventListener('mouseup', () => dragging = false);
window.addEventListener('mousemove', e => {
  if (!dragging) return;
  theta -= (e.clientX - lx) * 0.005;
  phi   -= (e.clientY - ly) * 0.005;
  phi = Math.max(0.1, Math.min(Math.PI - 0.1, phi));
  lx = e.clientX; ly = e.clientY;
  updateCamera();
});
renderer.domElement.addEventListener('wheel', e => {
  radius += e.deltaY * 0.01;
  radius = Math.max(1, Math.min(50, radius));
  updateCamera();
});

// ======================
// MATERIAL SLIDERS
// ======================
function applyMaterialSliders() {
  activeMaterials.forEach(m => {
    m.metalness = parseFloat(metalSlider.value);
    m.roughness = parseFloat(roughSlider.value);
  });
}
metalSlider.oninput = applyMaterialSliders;
roughSlider.oninput = applyMaterialSliders;

// ======================
// TAG SYSTEM (DB CONNECTED)
// ======================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 't') {
    tagMode = !tagMode;
    console.log('Tag mode:', tagMode ? 'ON' : 'OFF');
  }
});

function createTag(data) {
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ color: 0x3399ff })
  );
  sprite.position.set(data.x, data.y, data.z);
  sprite.scale.set(0.15, 0.15, 0.15);
  sprite.userData = data;
  scene.add(sprite);
  tags.push(sprite);
}

renderer.domElement.addEventListener('click', e => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);

  // TAG CREATION



if (tagMode === true && model) {

  tagMode = false; // 🔒 lock tag creation

  const hits = raycaster.intersectObject(model, true);
  if (!hits.length) return;

  const title = prompt('Tag title?');
  if (!title) return;
  const desc = prompt('Description?') || '';

  const p = hits[0].point;

  fetch('http://127.0.0.1:5000/api/tags', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: currentModelName,
      title,
      description: desc,
      x: p.x, y: p.y, z: p.z
    })
  })
  .then(r => {
    console.log('POST status:', r.status);
    return r.json();
  })
  .then(res => {
    console.log('POST response:', res);
    createTag({ id: res.id, title, desc, x: p.x, y: p.y, z: p.z });
  })
  .catch(err => console.error('POST failed:', err));

  return;
}





  // TAG CLICK
  const hit = raycaster.intersectObjects(tags);
  if (hit.length) {
    infoTitle.innerText = hit[0].object.userData.title;
    infoText.innerText  = hit[0].object.userData.desc;
    infoBox.style.display = 'block';
  }
});

// ======================
// LOAD TAGS FROM DB
// ======================
function loadTagsFromDB() {
  fetch(`http://127.0.0.1:5000/api/tags/${currentModelName}`)
    .then(r => r.json())
    .then(rows => {
      rows.forEach(r => {
        createTag({
          id: r[0],
          title: r[2],
          desc: r[3],
          x: r[4], y: r[5], z: r[6]
        });
      });
    });
}

// ======================
// MENU BUTTONS
// ======================
btnGrid.onclick    = () => grid.visible = !grid.visible;
btnRotate.onclick  = () => autoRotate = !autoRotate;
btnAvocado.onclick = () => loadModel('avocado');
btnBoomBox.onclick = () => loadModel('boombox');
btnHelmet.onclick  = () => loadModel('helmet');
btnTrolley.onclick = () => loadModel('trolley');

// ======================
// ANIMATION
// ======================
let autoRotate = false;
function animate() {
  requestAnimationFrame(animate);
  if (autoRotate) {
    theta += 0.003;
    updateCamera();
  }
  renderer.render(scene, camera);
}
animate();

// ======================
// START
// ======================
loadModel('trolley');
