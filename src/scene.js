import {
  AmbientLight, BoxGeometry, BufferGeometry, Color, CylinderGeometry,
  DirectionalLight, EdgesGeometry, Group, Line,
  LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial,
  OctahedronGeometry, OrthographicCamera, Scene, SphereGeometry,
  TorusGeometry, Vector3, WebGLRenderer,
} from 'three';

// A small, purpose-built systems sculpture. No textures, postprocessing or remote assets.
export function initScene() {
  const canvas = document.querySelector('#system-canvas');
  const container = document.querySelector('#scene-container');
  const stage = document.querySelector('#system-stage');
  const status = document.querySelector('#scene-status');
  let renderer;
  const probe = document.createElement('canvas');
  if (!probe.getContext('webgl2')) { status.textContent = 'STATIC SYSTEM VIEW'; return; }
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch { status.textContent = 'STATIC SYSTEM VIEW'; return; }
  const lowPower = matchMedia('(max-width: 680px)').matches || (navigator.hardwareConcurrency || 4) <= 4;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lowPower ? 1.25 : 1.75));
  const scene = new Scene();
  const camera = new OrthographicCamera(-4.5, 4.5, 3.7, -3.7, .1, 60);
  camera.position.set(8, 7.3, 9);
  camera.lookAt(0, .5, 0);
  scene.add(new AmbientLight(0xd2e8fa, 2.2));
  const key = new DirectionalLight(0xbff6ed, 4.5);
  key.position.set(-4, 8, 5);
  scene.add(key);
  const rim = new DirectionalLight(0xb4a4ff, 3);
  rim.position.set(5, 4, -5);
  scene.add(rim);
  const sculpture = new Group();
  scene.add(sculpture);
  let motion = document.documentElement.dataset.motion === 'on';
  let inView = true;
  let selected = 'api';
  let lightTheme = document.documentElement.dataset.theme === 'light';
  let frame = 0;
  let clock = 0;
  let lastTime = 0;
  let targetX = 0;
  let targetY = 0;
  const materials = {
    dark: new MeshStandardMaterial({ color: 0x131d29, metalness: .65, roughness: .35 }),
    face: new MeshStandardMaterial({ color: 0x23313e, metalness: .5, roughness: .32 }),
    cyan: new MeshStandardMaterial({ color: 0x7ce5d8, emissive: 0x2a7367, emissiveIntensity: .35, metalness: .35, roughness: .3 }),
    violet: new MeshStandardMaterial({ color: 0x9e91d0, emissive: 0x51406d, emissiveIntensity: .22, metalness: .35, roughness: .4 }),
  };
  const lineMaterials = [];
  function lineMaterial(color, opacity = .6) {
    const material = new LineBasicMaterial({ color, transparent: true, opacity });
    lineMaterials.push(material);
    return material;
  }
  function block(parent, size, position, material, outline = 0x476071) {
    const geometry = new BoxGeometry(...size);
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...position);
    parent.add(mesh);
    const edges = new LineSegments(new EdgesGeometry(geometry), lineMaterial(outline, .65));
    edges.position.copy(mesh.position);
    parent.add(edges);
    return mesh;
  }
  function path(points, color = 0x527978, opacity = .5) {
    const geometry = new BufferGeometry().setFromPoints(points.map(p => new Vector3(...p)));
    const line = new Line(geometry, lineMaterial(color, opacity));
    sculpture.add(line);
    return line;
  }
  // The dark plinth and its fine copper-like circuit traces ground the whole scene.
  block(sculpture, [5.6, .18, 4.8], [0, -.05, 0], materials.dark, 0x345052);
  block(sculpture, [5.22, .055, 4.42], [0, .075, 0], materials.face, 0x52676e);
  for (let i = -4; i <= 4; i++) {
    path([[-2.55, .107, i * .48], [2.55, .107, i * .48]], 0x48616a, .13);
    path([[i * .53, .107, -2.15], [i * .53, .107, 2.15]], 0x48616a, .13);
  }
  path([[-2.7, -.02, 2.43], [2.7, -.02, 2.43]], 0x7ce5d8, .65);
  const componentPositions = {
    api: [0, .35, 0], security: [-1.92, .2, 1.23], queue: [1.92, .2, 1.23],
    database: [1.92, .2, -1.45], ai: [-1.92, .2, -1.45],
  };
  const components = {};
  const highlightRings = {};
  Object.entries(componentPositions).forEach(([name, position]) => {
    const group = new Group();
    group.position.set(...position);
    sculpture.add(group);
    components[name] = group;
    if (name !== 'api') block(group, [.92, .13, .92], [0, .04, 0], materials.dark, 0x617386);
    const size = name === 'api' ? 1.78 : 1.08;
    const ring = path([[-size / 2 + position[0], .15, -size / 2 + position[2]], [size / 2 + position[0], .15, -size / 2 + position[2]], [size / 2 + position[0], .15, size / 2 + position[2]], [-size / 2 + position[0], .15, size / 2 + position[2]], [-size / 2 + position[0], .15, -size / 2 + position[2]]], name === 'database' || name === 'queue' ? 0xafa1ed : 0x8ce9df, .5);
    highlightRings[name] = ring;
  });
  const core = components.api;
  block(core, [1.55, .18, 1.55], [0, 0, 0], materials.dark, 0x69948e);
  block(core, [1.35, .62, 1.35], [0, .44, 0], materials.face, 0x719f9b);
  block(core, [1.44, .07, 1.44], [0, .8, 0], materials.cyan, 0x9cf1e3);
  block(core, [1.35, .45, 1.35], [0, 1.08, 0], materials.dark, 0x608785);
  block(core, [1.52, .11, 1.52], [0, 1.38, 0], materials.face, 0x95e5da);
  block(core, [.98, .045, .98], [0, 1.47, 0], materials.dark, 0x80dace);
  // Four etched rails on the top plate make the API core read as an engineered module.
  for (let i = 0; i < 4; i++) block(core, [.09, .018, .56], [-.3 + i * .2, 1.51, 0], materials.cyan, 0x8ce9df);
  for (let i = 0; i < 4; i++) block(core, [.035, .025, .1], [-.4 + i * .26, .3, .69], materials.cyan, 0x8ce9df);
  const database = components.database;
  const dbGeometry = new CylinderGeometry(.36, .36, .55, lowPower ? 18 : 32);
  const db = new Mesh(dbGeometry, materials.face);
  db.position.y = .46;
  database.add(db);
  [.2, .44, .72].forEach(y => {
    const torus = new Mesh(new TorusGeometry(.36, .018, 5, 30), materials.violet);
    torus.rotation.x = Math.PI / 2;
    torus.position.y = y;
    database.add(torus);
  });
  for (let i = 0; i < 3; i++) {
    block(components.queue, [.66, .15, .62], [0, .22 + i * .23, 0], materials.face, 0xa69acc);
    block(components.queue, [.19, .025, .015], [.12, .22 + i * .23, .32], materials.violet, 0xafa1ed);
  }
  const security = components.security;
  block(security, [.65, .8, .24], [0, .52, 0], materials.face, 0x86c5bb);
  const shield = new Line(new BufferGeometry().setFromPoints([[-.23, .8, .14], [0, .9, .14], [.23, .8, .14], [.2, .45, .14], [0, .28, .14], [-.2, .45, .14], [-.23, .8, .14]].map(p => new Vector3(...p))), lineMaterial(0x8ce9df, 1));
  security.add(shield);
  const aiMesh = new Mesh(new OctahedronGeometry(.42), materials.cyan);
  aiMesh.position.y = .6;
  components.ai.add(aiMesh);
  const orbit = new Mesh(new TorusGeometry(.56, .011, 4, 48), materials.violet);
  orbit.rotation.x = Math.PI / 2.7;
  orbit.position.y = .55;
  components.ai.add(orbit);
  const circuits = [];
  Object.entries(componentPositions).filter(([name]) => name !== 'api').forEach(([name, p]) => {
    const points = [[Math.sign(p[0]) * .85, .16, 0], [p[0], .16, 0], [p[0], .16, p[2]]].map(point => new Vector3(...point));
    path(points.map(point => point.toArray()), name === 'queue' || name === 'database' ? 0xa99cdb : 0x7ce5d8, .65);
    const particle = new Mesh(new SphereGeometry(.035, 6, 6), materials.cyan);
    sculpture.add(particle);
    circuits.push({ points, particle, phase: circuits.length * .2 });
  });
  // Fine base pins add physical depth without expensive shadow maps.
  [-2.4, 2.4].forEach(x => [-1.9, 1.9].forEach(z => block(sculpture, [.17, .18, .17], [x, -.22, z], materials.dark, 0x33434c)));
  const labelOffsets = { api: [0, 1.85, 0], security: [-.18, 1.35, 0], queue: [.35, 1.2, 0], database: [.35, 1.3, 0], ai: [-.35, 1.3, 0] };
  const projected = new Vector3();
  function updateLabels() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    Object.entries(components).forEach(([name, component]) => {
      projected.set(...labelOffsets[name]);
      component.localToWorld(projected);
      projected.project(camera);
      const label = container.querySelector(`[data-scene-label="${name}"]`);
      label.style.left = `${Math.max(42, Math.min(width - 42, (projected.x + 1) / 2 * width))}px`;
      label.style.top = `${(-projected.y + 1) / 2 * height}px`;
      label.style.borderColor = name === selected ? 'var(--cyan)' : 'var(--line)';
    });
  }
  function applyTheme() {
    materials.dark.color.set(lightTheme ? 0x9daeb9 : 0x131d29);
    materials.face.color.set(lightTheme ? 0xc5d4dd : 0x23313e);
    materials.cyan.color.set(lightTheme ? 0x247f76 : 0x7ce5d8);
    materials.cyan.emissive.set(lightTheme ? 0x000000 : 0x2a7367);
    renderer.setClearColor(new Color(0x000000), 0);
  }
  function render(time = 0) {
    frame = 0;
    const delta = lastTime ? Math.min((time - lastTime) / 1000, .05) : 0;
    lastTime = time;
    if (motion && inView && !document.hidden) {
      clock += delta;
      sculpture.rotation.y += (targetX * .13 + Math.sin(clock * .18) * .025 - sculpture.rotation.y) * .05;
      sculpture.rotation.x += (targetY * .035 - sculpture.rotation.x) * .05;
      aiMesh.rotation.y = clock * .25;
      aiMesh.position.y = .6 + Math.sin(clock * 1.1) * .04;
    }
    circuits.forEach(({ points, particle, phase }) => {
      const t = (clock * .18 + phase) % 1;
      const segment = t < .5 ? 0 : 1;
      particle.position.lerpVectors(points[segment], points[segment + 1], t < .5 ? t * 2 : (t - .5) * 2);
    });
    Object.entries(highlightRings).forEach(([name, ring]) => { ring.material.opacity = name === selected ? .9 : .25; });
    renderer.render(scene, camera);
    updateLabels();
    if (motion && inView && !document.hidden) frame = requestAnimationFrame(render);
  }
  function schedule() {
    lastTime = 0;
    if (!frame && inView && !document.hidden) frame = requestAnimationFrame(render);
  }
  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const viewHeight = aspect < 1.05 ? 7.8 : 6.4;
    camera.left = -viewHeight * aspect / 2;
    camera.right = viewHeight * aspect / 2;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.updateProjectionMatrix();
    schedule();
  }
  canvas.addEventListener('pointermove', event => {
    if (!motion || event.pointerType === 'touch') return;
    const rect = canvas.getBoundingClientRect();
    targetX = (event.clientX - rect.left) / rect.width * 2 - 1;
    targetY = (event.clientY - rect.top) / rect.height * 2 - 1;
  });
  canvas.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; });
  window.addEventListener('sp:settings', event => {
    motion = event.detail.motion;
    lightTheme = event.detail.theme === 'light';
    applyTheme();
    if (!motion) { targetX = 0; targetY = 0; sculpture.rotation.set(0, 0, 0); }
    schedule();
  });
  window.addEventListener('sp:component', event => { selected = event.detail; schedule(); });
  const visibilityObserver = new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    if (!inView && frame) { cancelAnimationFrame(frame); frame = 0; }
    else schedule();
  });
  visibilityObserver.observe(stage);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; }
    else schedule();
  });
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    inView = false;
    container.classList.remove('webgl-ready');
    status.textContent = 'STATIC SYSTEM VIEW';
  });
  canvas.addEventListener('webglcontextrestored', () => {
    inView = stage.getBoundingClientRect().bottom > 0 && stage.getBoundingClientRect().top < innerHeight;
    container.classList.add('webgl-ready');
    status.textContent = 'INTERACTIVE 3D / THREE.JS';
    schedule();
  });
  // Release GPU resources when the document is really leaving, preserving back/forward cache.
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    if (frame) cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    scene.traverse(object => { object.geometry?.dispose(); });
    [...Object.values(materials), ...lineMaterials].forEach(material => material.dispose());
    renderer.dispose();
  });
  applyTheme();
  resize();
  container.classList.add('webgl-ready');
  status.textContent = 'INTERACTIVE 3D / THREE.JS';
}
