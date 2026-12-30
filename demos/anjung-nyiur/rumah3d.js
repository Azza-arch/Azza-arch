// The timber house in 3D. three.js and the model load only when the section is close.
// Geometry, textures and light come from model/build.py (metres, y up here, porch faces +z).
const kotak = document.getElementById('kanvas3d');
const status = document.getElementById('status3d');
const teks = document.getElementById('teks3d');
const butang = [...document.querySelectorAll('#paparan button')];
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kecil = Math.min(innerWidth, innerHeight) < 600;

// from and to are in the model's plan: x across, y towards the back, z up.
const PAPARAN = {
  semua: { from: [14.2, -9.8, 3.3], to: [4.3, 4.6, 2.9], jauh: 1, tegak: [[13.2, -18.6, 4.6], [4.3, 3.2, 2.7]], teks: 'Rumah ibu di depan, rumah dapur di belakang, dan semuanya berdiri atas tiang.' },
  bumbung: { from: [14.6, -3.2, 8.2], to: [5.2, 4, 4.9], teks: 'Atap singgora daripada tanah liat, disusun bertindih macam sisik ikan. Papan di hujung bumbung dipanggil pemeleh.' },
  dinding: { from: [11.2, 1.6, 2.5], to: [7.2, 5, 2.55], teks: 'Dinding kelarai dianyam corak siku keluang. Tingkapnya labuh sampai ke lantai supaya angin masuk.' },
  serambi: { from: [11.1, -3.4, 3], to: [4.4, 1.7, 2.35], teks: 'Serambi berpagar kayu larik. Tempat duduk petang sebelum masuk rumah.' },
  tangga: { from: [12, -1.3, 2.1], to: [7.9, 1.5, 1.15], teks: 'Tujuh anak tangga dari halaman ke serambi, dengan tempayan untuk basuh kaki.' },
  dalam: { from: [13.4, 2.4, 15.2], to: [3.7, 9.6, 1.2], jauh: 1, buka: true, tegak: [[7.6, -7.4, 21], [3.7, 9.3, 1.2]], teks: 'Bumbung dibuka: ruang tamu, empat bilik, dua bilik air, dapur dan dek belakang.' },
};
const BILIK = [['Bilik depan', 1.6, 4.1], ['Bilik tengah', 1.6, 7.1], ['Bilik ibu', 1.6, 10.1], ['Ruang tamu', 5.2, 5.6], ['Bilik air', 5.8, 9.35], ['Bilik air', 5.8, 10.85], ['Bilik belakang', 1.6, 14.4], ['Dapur', 5.2, 14.3], ['Dek', 3.6, 18.8]];

let mula = false;
const lihat = new IntersectionObserver(([e]) => {
  if (e.isIntersecting && !mula) { mula = true; lihat.disconnect(); bina().catch(gagal); }
}, { rootMargin: '600px' });
lihat.observe(kotak);

function gagal(e) {
  console.warn('Model 3D tidak dapat dibuka:', e);
  kotak.classList.remove('hidup');
  kotak.querySelector('canvas')?.remove();
  document.getElementById('rumah').classList.add('gambar');
  status.textContent = 'Peranti ini tidak dapat membuka model 3D, jadi ini gambarnya.';
}

async function bina() {
  status.textContent = 'Membuka rumah 3D…';
  const T = await import('../../assets/vendor/three/three-r180.min.js');
  const P = (x, y, z) => new T.Vector3(x, z, -y);
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = T.AgXToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  // ---- files
  const muat = new T.TextureLoader();
  const gambar = nama => muat.loadAsync('model/' + nama + '.webp');
  const saiz = kecil ? '-kecil' : '';
  const tekstur = async (nama, warna, ulang) => {
    const t = await gambar(nama);
    t.colorSpace = warna ? T.SRGBColorSpace : T.NoColorSpace;
    if (ulang) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); }
    return t;
  };
  const NAMA = ['kayu', 'papan', 'lantai', 'kelarai', 'tanah', 'simen', 'kain', 'jubin', 'tanahliat'];
  const [gltf, langit, lmLuar, lmDalam, lmTanah, ...set] = await Promise.all([
    new T.GLTFLoader().loadAsync('model/rumah.glb', e => { if (e.total) status.textContent = 'Membuka rumah 3D… ' + Math.min(99, Math.round(e.loaded / e.total * 100)) + '%'; }),
    tekstur('langit' + saiz, true), tekstur('cahaya-luar' + saiz, true), tekstur('cahaya-dalam' + saiz, true), tekstur('cahaya-tanah', true),
    ...NAMA.flatMap(n => [tekstur(n, true, true), tekstur(n + '-n', false, true)]),
  ]);
  const TEX = Object.fromEntries(NAMA.map((n, i) => [n, { map: set[i * 2], normalMap: set[i * 2 + 1] }]));
  const LM = { luar: lmLuar, atap: lmLuar, dalam: lmDalam, tanah: lmTanah };
  for (const t of [lmLuar, lmDalam, lmTanah]) { t.flipY = false; t.channel = 1; }

  // ---- sky, sun
  const scene = new T.Scene();
  const KUASA = 1.5, LEMBUT = 2.0;         // baked files hold light divided by 1.5; LEMBUT lifts the shade as in the photo
  langit.mapping = T.EquirectangularReflectionMapping;
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromEquirectangular(langit).texture;
  scene.environmentIntensity = LEMBUT;
  pm.dispose();
  const kubah = new T.SphereGeometry(70, 96, 180);
  {
    const p = kubah.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {    // a floor out to the hedge, then a wall, then sky
      v.fromBufferAttribute(p, i).normalize();
      const r = Math.min(70, 37 / Math.max(.01, Math.hypot(v.x, v.z)), v.y < 0 ? 2.6 / -v.y : 70);
      p.setXYZ(i, v.x * r, v.y * r, v.z * r);
    }
  }
  const latar = langit.clone(); latar.mapping = 300;
  const kubahM = new T.Mesh(kubah, new T.MeshBasicMaterial({ map: latar, color: new T.Color(KUASA, KUASA, KUASA), side: T.BackSide, depthWrite: false }));
  kubahM.position.set(3.6, 2.52, -8.5); kubahM.renderOrder = -2; kubahM.frustumCulled = false;
  scene.add(kubahM);

  const sun = new T.DirectionalLight(new T.Color(1, .9, .76), 4.6);
  sun.position.copy(P(3.6 + .8 * 34, 8 - .4 * 34, .78 * 34)); sun.target.position.copy(P(3.6, 8, 0));
  sun.castShadow = true; sun.shadow.mapSize.setScalar(kecil ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 19, bottom: -19, near: 4, far: 80 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; sun.shadow.radius = 1.6;
  scene.add(sun, sun.target);

  // ---- materials
  const KASAR = { kayu: .62, papan: .8, lantai: .36, kelarai: .58, tanah: .97, simen: .92, kain: .96, jubin: .22, tanahliat: .86, licin: .3 };
  const NORMAL = { kelarai: 1.1, tanah: 1, kain: .5, tanahliat: .9, papan: .9, kayu: .8, lantai: .35, simen: .6, jubin: .7 };
  const bahan = {}, dalamM = [], atapM = [];
  // Baked surfaces take their soft light from the light map, so the sky only adds reflections there.
  const bake = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_maps>', `
      vec3 cahayaLembut = texture2D( lightMap, vLightMapUv ).rgb * lightMapIntensity;
      irradiance += cahayaLembut;
      radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * min( 1., dot( cahayaLembut, vec3( .16 ) ) );`);
  };
  const dapat = (g, m) => bahan[g + m] ||= (() => {
    if (m === 'kaca') return new T.MeshPhysicalMaterial({ color: 0xdff0ec, roughness: .05, transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false });
    const mat = new T.MeshStandardMaterial({ ...(TEX[m] || {}), roughness: KASAR[m], vertexColors: true, lightMap: LM[g], lightMapIntensity: Math.PI * LEMBUT });
    if (TEX[m]) mat.normalScale.setScalar(NORMAL[m] || 1);
    mat.onBeforeCompile = bake; mat.customProgramCacheKey = () => 'bake';
    if (g === 'dalam') dalamM.push(mat);
    if (g === 'atap') atapM.push(mat);
    return mat;
  })();

  // ---- trees that step aside: one standing between the camera and the house dissolves until the view is clear.
  // Middle of each tree in model/build.py: x, y, reach of the leaves, height.
  const POKOK = [[-9.5, 16.5, 4.9, 11.5], [-10.5, 5, 3.7, 8], [17.8, 14.5, 4.2, 9.5], [-4.9, 1.2, 3.6, 7.4], [-6.7, -4.1, 3.6, 8.6], [13, 19.5, 3.6, 9.2], [-5.1, 21.9, 3.6, 8.2]];
  const pudar = { value: new Float32Array(POKOK.flatMap(([x, y, r]) => [x, -y, r, 0])) };
  const ketepi = sh => {
    sh.uniforms.pudar = pudar;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform vec4 pudar[${POKOK.length}];\nvarying float vPudar;`).replace('#include <project_vertex>', `#include <project_vertex>
      vec4 letak = vec4( transformed, 1. );
      #ifdef USE_INSTANCING
        letak = instanceMatrix * letak;
      #endif
      letak = modelMatrix * letak; vPudar = 0.;
      for ( int i = 0; i < ${POKOK.length}; i ++ ) if ( distance( letak.xz, pudar[i].xy ) < pudar[i].z + .6 ) vPudar = max( vPudar, pudar[i].w );`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPudar;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) < vPudar ) discard;`);
  };
  const lembut = (x, a, b) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const lega = (c, t) => {                 // how far each tree stands from the line of sight, seen from above
    const dx = t.x - c.x, dz = t.z - c.z, l = dx * dx + dz * dz || 1;
    POKOK.forEach(([x, y, r, tinggi], i) => {
      const s = Math.min(1, Math.max(0, ((x - c.x) * dx + (-y - c.z) * dz) / l)), d = Math.hypot(c.x + dx * s - x, c.z + dz * s + y);
      const atas = c.y + (t.y - c.y) * s - tinggi;        // looking over the crown needs no help
      pudar.value[i * 4 + 3] = (1 - lembut(d, r, r + 2.4)) * (1 - lembut(atas, 1, 3));
    });
  };

  // ---- the model
  const atap = new T.Group(); scene.add(atap);
  const model = gltf.scene, tumbuhan = [];
  model.updateMatrixWorld(true);
  for (const o of [...model.children]) {
    const mesh = o.isMesh ? o : o.children[0];
    if (!mesh) continue;
    if (mesh.isInstancedMesh) { tumbuhan.push(mesh); continue; }
    const [g, m] = o.name.split('-'), top = o.userData.top || 1;
    mesh.material = dapat(g, m);
    if (top !== 1) { mesh.material = mesh.material.clone(); mesh.material.onBeforeCompile = bake; mesh.material.customProgramCacheKey = () => 'bake'; mesh.material.color.setScalar(top); (g === 'dalam' ? dalamM : g === 'atap' ? atapM : []).push(mesh.material); }
    if (g === 'luar' && (m === 'simen' || m === 'licin')) {   // trunks, branches and coconuts
      mesh.material = mesh.material.clone(); mesh.material.onBeforeCompile = sh => { bake(sh); ketepi(sh); }; mesh.material.customProgramCacheKey = () => 'bake-ketepi';
    }
    mesh.castShadow = g !== 'kaca' && g !== 'tanah'; mesh.receiveShadow = true;
    if (g === 'tanah') {                   // fade the yard into the painted distance
      mesh.material.transparent = true; mesh.renderOrder = -1;
      mesh.material.onBeforeCompile = sh => {
        bake(sh);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlan;').replace('#include <project_vertex>', '#include <project_vertex>\nvPlan = ( modelMatrix * vec4( transformed, 1. ) ).xz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPlan;').replace('#include <opaque_fragment>', 'diffuseColor.a *= 1. - smoothstep( 15., 24.5, distance( vPlan, vec2( 3.6, -8.5 ) ) );\n#include <opaque_fragment>');
      };
      mesh.material.customProgramCacheKey = () => 'tanah';
    }
    if (g === 'atap') atap.attach(o); else scene.attach(o);
  }

  // Instanced parts carry their own quantised frame, so bake it into the geometry once.
  const m4 = new T.Matrix4();
  for (const mesh of tumbuhan) {
    const nama = mesh.name, u = mesh.userData.lo ? mesh.userData : mesh.parent.userData;
    const src = mesh.geometry, geo = new T.BufferGeometry(), a = src.attributes.position, pos = new Float32Array(a.count * 3);
    for (let i = 0; i < a.count; i++) { pos[i * 3] = a.getX(i) * u.sc + u.lo[0]; pos[i * 3 + 1] = a.getY(i) * u.sc + u.lo[1]; pos[i * 3 + 2] = a.getZ(i) * u.sc + u.lo[2]; }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', src.attributes.normal); geo.setAttribute('color', src.attributes.color); geo.setIndex(src.index);
    const daun = !['larik', 'bata'].includes(nama);
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: daun ? .7 : .6, side: daun ? T.DoubleSide : 0 });
    if (nama === 'larik') mat.color.setRGB(.13, .06, .04);
    if (daun) mat.color.setScalar(nama === 'rumput' ? .8 : .6);
    if (daun) mat.onBeforeCompile = sh => {  // light coming through the leaf
      if (nama === 'daun' || nama === 'pelepah') ketepi(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize( mix( normal, normalize( vNormal ), .6 ) );')
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * vec3( .15, .16, .06 ) * float( NUM_DIR_LIGHTS );');
    };
    const im = new T.InstancedMesh(geo, mat, mesh.count);
    im.instanceMatrix = mesh.instanceMatrix; im.instanceColor = mesh.instanceColor;
    if (nama === 'daun' || nama === 'pelepah') mat.customProgramCacheKey = () => 'daun-ketepi';
    im.castShadow = nama !== 'rumput'; im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
  }

  // ---- roof tiles, one by one
  const genting = new T.BufferGeometry();
  {
    const w = .054, L = .2, h = b => .034 - b * .13, f = [[-w, L], [-w, .05], [0, 0], [w, .05], [w, L]], v = [], id = [];
    const tri = (...q) => { for (const p of q) { id.push(v.length / 3); v.push(...p); } };
    const at = f.map(([x, y]) => [x, y, h(y)]), bw = f.map(([x, y]) => [x, y, h(y) - .012]);
    tri(at[0], at[1], at[4]); tri(at[1], at[3], at[4]); tri(at[1], at[2], at[3]);
    for (let i = 0; i < 4; i++) { tri(at[i], bw[i], bw[i + 1]); tri(at[i], bw[i + 1], at[i + 1]); }
    genting.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3));
    genting.setAttribute('uv', new T.BufferAttribute(new Float32Array(v.flatMap((_, i) => i % 3 ? [] : [v[i] / .9, v[i + 1] / .9])), 2));
    genting.computeVertexNormals();
  }
  const gentingM = new T.MeshStandardMaterial({ ...TEX.tanahliat, roughness: .84 });
  gentingM.onBeforeCompile = sh => {       // each tile reads its own part of the clay
    sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvec2 geser = vec2( instanceMatrix[3].x + instanceMatrix[3].y, instanceMatrix[3].z ) * .43; vMapUv += geser; vNormalMapUv += geser;');
  };
  atapM.push(gentingM);
  let benih = 5; const acak = () => (benih = benih * 16807 % 2147483647) / 2147483647;
  const V = a => P(...a), c = new T.Color(), putar = new T.Matrix4();
  for (const r of (model.userData.atap || gltf.parser.json.scenes[0].extras.atap)) {
    const o = V(r.o), uu = V(r.u), vv = V(r.v), senarai = [];
    r.rows.forEach(([s, a, b], j) => { for (let q = a + (j % 2 ? .0575 : .0); q < b; q += .115) senarai.push([q + (acak() - .5) * .006, s + (acak() - .5) * .008]); });
    const nn = new T.Vector3().crossVectors(uu, vv), im = new T.InstancedMesh(genting, gentingM, senarai.length);
    senarai.forEach(([q, s], i) => {
      m4.makeBasis(uu, vv, nn).setPosition(o.x + uu.x * q + vv.x * s, o.y + uu.y * q + vv.y * s, o.z + uu.z * q + vv.z * s);
      m4.multiply(putar.makeRotationZ((acak() - .5) * .05)); im.setMatrixAt(i, m4);
      const k = .5 + acak() * .42, t = acak(); im.setColorAt(i, c.setRGB(k * (t > .93 ? .72 : 1), k * (t > .93 ? .74 : .97), k * (t > .93 ? .74 : .95)));
    });
    im.castShadow = im.receiveShadow = true; atap.add(im);
  }

  // ---- name on the board
  {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 400; const g = cv.getContext('2d');
    try { await document.fonts.load('120px "Young Serif"'); } catch (e) {}
    g.fillStyle = '#e9d9bd'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '136px "Young Serif", Georgia, serif'; g.fillText('Anjung Nyiur', 512, 205, 880);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const s = gltf.parser.json.scenes[0].extras.papan, m = new T.Mesh(new T.PlaneGeometry(1.4, .547), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.position.copy(P(...s.p)); m.rotation.y = s.a * Math.PI / 180; m.receiveShadow = true; scene.add(m);
  }

  // ---- camera
  const kamera = new T.PerspectiveCamera(36, 1, .1, 200);
  const kawal = new T.OrbitControls(kamera, renderer.domElement);
  Object.assign(kawal, { enablePan: false, enableDamping: !tenang, dampingFactor: .08, rotateSpeed: .7, minDistance: 2.2, maxDistance: 34, maxPolarAngle: 1.53, enableZoom: true });
  renderer.domElement.style.touchAction = 'pan-y';        // swiping up and down still scrolls the page
  // The plain wheel scrolls the page; only pinch (ctrl + wheel) reaches the controls.
  kotak.addEventListener('wheel', e => { if (!e.ctrlKey) e.stopPropagation(); }, { capture: true });

  const LAMA = 1500;
  let gerak = null, kini = 'semua', perlu = true, bukaan = 0;
  const sasaran = nama => {
    const v = PAPARAN[nama], nisbah = kamera.aspect;
    if (v.tegak && nisbah < 1) {           // tall screens look along the house instead of across it
      const to = P(...v.tegak[1]); return { to, from: P(...v.tegak[0]).sub(to).multiplyScalar(Math.max(1, .7 / nisbah)).add(to) };
    }
    const to = P(...v.to), from = P(...v.from);
    const f = v.jauh ? Math.min(1.62, Math.max(1, 1.42 / nisbah)) : Math.min(1.5, Math.max(1, 1.15 / nisbah));
    return { to, from: from.sub(to).multiplyScalar(f).add(to) };
  };
  const bumbung = t => {                   // 0 closed, 1 open
    bukaan = t; atap.visible = t < .999; atap.position.y = t * t * 7;
    for (const m of atapM) { const h = t > 0 && t < 1; if (m.alphaHash !== h) { m.alphaHash = h; m.needsUpdate = true; } m.opacity = 1 - t; }
    for (const m of dalamM) m.lightMapIntensity = Math.PI * LEMBUT * (.22 + .78 * t);
  };
  const bayang = buka => { atap.traverse(o => { if (o.isMesh) o.castShadow = !buka; }); renderer.shadowMap.needsUpdate = true; };
  const pergi = (nama, terus) => {
    const v = PAPARAN[nama]; kini = nama;
    butang.forEach(b => b.setAttribute('aria-pressed', b.dataset.p === nama)); teks.textContent = v.teks;
    const { to, from } = sasaran(nama), s0 = new T.Spherical().setFromVector3(kamera.position.clone().sub(kawal.target)), s1 = new T.Spherical().setFromVector3(from.clone().sub(to));
    while (s1.theta - s0.theta > Math.PI) s0.theta += 2 * Math.PI; while (s0.theta - s1.theta > Math.PI) s0.theta -= 2 * Math.PI;
    bayang(!!v.buka); label.hidden = !v.buka;
    if (terus || tenang) { gerak = null; kawal.target.copy(to); kamera.position.copy(from); bumbung(v.buka ? 1 : 0); kawal.update(); }
    else { gerak = { t0: performance.now(), to, dari: kawal.target.clone(), s0, s1, b0: bukaan, b1: v.buka ? 1 : 0 }; kawal.enabled = false; }
    lukis();
  };

  const label = document.createElement('div'); label.className = 'label'; label.hidden = true;
  const tanda = BILIK.map(([n, x, y]) => { const s = document.createElement('span'); s.textContent = n; label.append(s); return [s, P(x, y, 1.7)]; });
  const q = new T.Vector3();
  const susun = () => { const w = kotak.clientWidth, h = kotak.clientHeight; for (const [s, p] of tanda) { q.copy(p).project(kamera); s.style.transform = `translate(-50%,-50%) translate(${(q.x * .5 + .5) * w}px,${(-q.y * .5 + .5) * h}px)`; } };

  let bil = 0;
  function lukis() { if (!bil) bil = requestAnimationFrame(bingkai); }
  function bingkai(now) {
    bil = 0;
    if (gerak) {
      const t = Math.min(1, Math.max(0, now - gerak.t0) / LAMA), e = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, { s0, s1 } = gerak;
      kawal.target.lerpVectors(gerak.dari, gerak.to, e);
      const s = new T.Spherical(s0.radius + (s1.radius - s0.radius) * e, s0.phi + (s1.phi - s0.phi) * e, s0.theta + (s1.theta - s0.theta) * e);
      kamera.position.setFromSpherical(s).add(kawal.target); kamera.lookAt(kawal.target);
      if (gerak.b0 !== gerak.b1) bumbung(gerak.b0 + (gerak.b1 - gerak.b0) * e);
      if (t === 1) { gerak = null; kawal.enabled = true; kawal.update(); }
      lukis();
    } else kawal.update();
    if (!label.hidden) susun();
    lega(kamera.position, kawal.target);
    renderer.render(scene, kamera);
  }
  kawal.addEventListener('change', lukis);
  kawal.addEventListener('start', () => kotak.classList.add('dipusing'));

  const ukur = () => { const w = kotak.clientWidth, h = kotak.clientHeight; if (!w || !h) return; kamera.aspect = w / h; kamera.updateProjectionMatrix(); renderer.setSize(w, h, false); lukis(); };
  kotak.append(renderer.domElement, label);
  ukur();
  let lebar = kotak.clientWidth;
  new ResizeObserver(() => { ukur(); if (Math.abs(kotak.clientWidth - lebar) > 80) { lebar = kotak.clientWidth; pergi(kini, true); } }).observe(kotak);
  kamera.position.copy(sasaran('semua').from); kawal.target.copy(sasaran('semua').to);
  bumbung(0); pergi('semua', true);
  butang.forEach(b => b.addEventListener('click', () => pergi(b.dataset.p)));

  const pusing = (dx, dz) => {             // buttons and arrow keys
    if (gerak) return;
    const s = new T.Spherical().setFromVector3(kamera.position.clone().sub(kawal.target));
    s.theta += dx; s.radius = Math.min(34, Math.max(2.2, s.radius * dz)); kamera.position.setFromSpherical(s).add(kawal.target); kawal.update(); lukis();
  };
  document.getElementById('dekat3d').addEventListener('click', () => pusing(0, .8));
  document.getElementById('jauh3d').addEventListener('click', () => pusing(0, 1.25));
  kotak.addEventListener('keydown', e => { const d = { ArrowLeft: -.18, ArrowRight: .18 }[e.key]; if (d) { e.preventDefault(); pusing(d, 1); } });
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); gagal('context lost'); });

  await renderer.compileAsync?.(scene, kamera);
  lega(kamera.position, kawal.target); renderer.shadowMap.needsUpdate = true; renderer.render(scene, kamera);
  kotak.classList.add('hidup'); status.textContent = '';
  kotak.dataset.sedia = '1'; kotak.dataset.segitiga = renderer.info.render.triangles;
  if (location.hash === '#uji3d') window.__uji = { T, kamera, kawal, lukis, pergi, scene, renderer, P, sun, bahan };
}
