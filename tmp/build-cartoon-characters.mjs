import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((ab) => {
        this.result = ab;
        this.onloadend?.();
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((ab) => {
        const b64 = Buffer.from(ab).toString('base64');
        this.result =
          'data:' + (blob.type || 'application/octet-stream') + ';base64,' + b64;
        this.onloadend?.();
      });
    }
  };
}

const CHAR_DIR = '/tmp/cc0_chars';
const OUT_DIR = path.join(process.cwd(), 'public', 'models', 'characters');
const loader = new GLTFLoader();
const exporter = new GLTFExporter();

const sanitize = (s) => (s || '').toLowerCase().replace(/[[\].:/]/g, '');

async function loadGlb(filePath) {
  const buf = fs.readFileSync(filePath);
  return loader.parseAsync(
    buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
    '',
  );
}

// Preload Body, Parts, and Animations
const bodyManifest = JSON.parse(
  await (
    await fetch(
      'https://raw.githubusercontent.com/NoLimitNexus/game-models/main/library/ours/manifest.json',
    ).catch(() => ({ json: async () => null }))
  ).json().catch(() => null),
);

const HIDE_RULES = {
  top_tee: ['skin_torso', 'skin_armUpperL', 'skin_armUpperR'],
  top_long: ['skin_torso', 'skin_armUpperL', 'skin_armUpperR', 'skin_armLowerL', 'skin_armLowerR'],
  top_tunic: ['skin_torso', 'skin_armUpperL', 'skin_armUpperR', 'skin_armLowerL', 'skin_armLowerR'],
  bottom_trousers: ['skin_legUpperL', 'skin_legUpperR', 'skin_legLowerL', 'skin_legLowerR'],
  bottom_shorts: ['skin_legUpperL', 'skin_legUpperR'],
  boots_tall: ['skin_footL', 'skin_footR'],
  boots_low: ['skin_footL', 'skin_footR'],
};

const animGeneral = await loadGlb(path.join(CHAR_DIR, 'anims', 'Rig_Medium_General.glb'));
const animBasic = await loadGlb(path.join(CHAR_DIR, 'anims', 'Rig_Medium_MovementBasic.glb'));
const animAdv = await loadGlb(path.join(CHAR_DIR, 'anims', 'Rig_Medium_MovementAdvanced.glb'));
const animSim = await loadGlb(path.join(CHAR_DIR, 'anims', 'Rig_Medium_Simulation.glb'));

const allSourceClips = new Map();
for (const gltf of [animGeneral, animBasic, animAdv, animSim]) {
  for (const clip of gltf.animations) {
    if (!allSourceClips.has(clip.name)) {
      allSourceClips.set(clip.name, clip);
    }
  }
}

function buildFilteredClip(sourceName, targetName, boneSet, options = {}) {
  const src = allSourceClips.get(sourceName);
  if (!src) throw new Error(`Missing animation clip: ${sourceName}`);
  const tracks = [];
  for (const t of src.tracks) {
    const [rawBone, prop] = t.name.split('.');
    const bName = boneSet.has(rawBone) ? rawBone : sanitize(rawBone);
    if (!boneSet.has(bName)) continue;

    // Strip non-hips position tracks so bones stay snapped cleanly
    if (prop === 'position' && bName !== 'hips') continue;

    const cloned = t.clone();
    cloned.name = `${bName}.${prop}`;
    if (options.hipsYOffset && bName === 'hips' && prop === 'position') {
      for (let i = 1; i < cloned.values.length; i += 3) {
        cloned.values[i] += options.hipsYOffset;
      }
    }
    tracks.push(cloned);
  }
  return new THREE.AnimationClip(targetName, src.duration, tracks);
}

function buildSynthesizedPoseClip(targetName, duration, boneQuats, hipsOffsetY = 0, swayConfig = null) {
  const tracks = [];
  const times = swayConfig ? [0, duration * 0.5, duration] : [0, duration];

  for (const [boneName, euler] of Object.entries(boneQuats)) {
    const q0 = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(euler[0], euler[1], euler[2], 'XYZ'),
    );
    if (swayConfig && swayConfig.bone === boneName) {
      const qMid = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(
          euler[0] + (swayConfig.dx || 0),
          euler[1] + (swayConfig.dy || 0),
          euler[2] + (swayConfig.dz || 0),
          'XYZ',
        ),
      );
      tracks.push(
        new THREE.QuaternionKeyframeTrack(
          `${boneName}.quaternion`,
          times,
          [
            q0.x, q0.y, q0.z, q0.w,
            qMid.x, qMid.y, qMid.z, qMid.w,
            q0.x, q0.y, q0.z, q0.w,
          ],
        ),
      );
    } else {
      tracks.push(
        new THREE.QuaternionKeyframeTrack(
          `${boneName}.quaternion`,
          [0, duration],
          [q0.x, q0.y, q0.z, q0.w, q0.x, q0.y, q0.z, q0.w],
        ),
      );
    }
  }

  const hipPos = swayConfig?.hipBob
    ? [0, hipsOffsetY, 0, 0, hipsOffsetY + swayConfig.hipBob, 0, 0, hipsOffsetY, 0]
    : [0, hipsOffsetY, 0, 0, hipsOffsetY, 0];
  tracks.push(
    new THREE.VectorKeyframeTrack(
      'hips.position',
      swayConfig?.hipBob ? times : [0, duration],
      hipPos,
    ),
  );

  return new THREE.AnimationClip(targetName, duration, tracks);
}

// 22 Character Specs mapped to chunky curvy KayKit Rig_Medium modular parts + custom sculpted 3D-printed accessories
const CHAR_SPECS = [
  {
    file: '01_hakan.glb',
    id: 'hakan',
    skin: '#f0c49b',
    parts: { hair: 'hair_tousled', beard: 'beard_short', top: 'top_long', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#1c1614', shirt: '#1e3a8a', linen: '#38bdf8', trousers: '#0f172a', boots: '#0284c7', belt: '#f8fafc' },
    extras: ['lightning_badge', 'sneaker_soles'],
  },
  {
    file: '02_furkan.glb',
    id: 'furkan',
    skin: '#eec199',
    parts: { hair: 'hair_tousled', beard: 'beard_long', top: 'top_long', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#1f1916', shirt: '#b91c1c', linen: '#f8fafc', trousers: '#1e293b', boots: '#dc2626', hat: '#dc2626', hatband: '#f8fafc', scarf: '#dc2626' },
    extras: ['santa_cap', 'winter_scarf', 'sneaker_soles'],
  },
  {
    file: '03_avci_bocek_faruk.glb',
    id: 'hamdi',
    skin: '#7c3a1d',
    parts: { hair: 'hair_short', top: 'top_tunic', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#3b180a', shirt: '#7c2d12', linen: '#dc2626', trousers: '#431d0a', boots: '#dc2626', belt: '#f59e0b', hat: '#dc2626', hatband: '#f8fafc', scarf: '#dc2626', shell: '#5a240e' },
    extras: ['beetle_shell', 'beetle_antennae', 'mini_santa_cap', 'winter_scarf'],
  },
  {
    file: '04_mert.glb',
    id: 'can',
    skin: '#e8b98f',
    parts: { hair: 'hair_short', beard: 'beard_short', top: 'top_tunic', bottom: 'bottom_trousers', boots: 'boots_low' },
    colors: { hair: '#241b16', shirt: '#0369a1', linen: '#f8fafc', trousers: '#1e293b', boots: '#0ea5e9', belt: '#e2e8f0', hat: '#0369a1', hatband: '#e2e8f0' },
    extras: ['captain_cap', 'aviators', 'sneaker_soles'],
  },
  {
    file: '05_mehmet.glb',
    id: 'mehmet',
    skin: '#e2b085',
    parts: { hair: 'hair_short', beard: 'beard_long', top: 'top_tunic', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#241914', shirt: '#b45309', linen: '#fef3c7', trousers: '#1c1917', boots: '#d97706', belt: '#fbbf24' },
    extras: ['gold_medallion', 'sneaker_soles'],
  },
  {
    file: '06_ayse.glb',
    id: 'derya',
    skin: '#f4cbb0',
    parts: { hair: 'hair_ponytail', top: 'top_long', bottom: 'bottom_trousers', boots: 'boots_low' },
    colors: { hair: '#4a2112', shirt: '#e11d48', linen: '#fcd34d', trousers: '#3f1d2b', boots: '#fb7185', hatband: '#f43f5e' },
    extras: ['ribbon_band', 'aviators', 'sneaker_soles'],
  },
  {
    file: '07_emre.glb',
    id: 'emre',
    skin: '#efc49e',
    parts: { hair: 'hair_short', top: 'top_long', bottom: 'bottom_trousers', boots: 'boots_low', back: 'back_pack' },
    colors: { hair: '#1f1916', shirt: '#14532d', linen: '#facc15', trousers: '#1e293b', boots: '#ca8a04', pack: '#15803d', hat: '#15803d', hatband: '#facc15' },
    extras: ['santa_cap', 'round_glasses', 'sneaker_soles'],
  },
  {
    file: '08_ahmet.glb',
    id: 'oguz',
    skin: '#dfb086',
    parts: { hair: 'hair_short', beard: 'beard_short', hat: 'hat_beanie', top: 'top_long', bottom: 'bottom_trousers', boots: 'boots_tall', back: 'back_pack' },
    colors: { hair: '#271e18', shirt: '#78350f', linen: '#fef3c7', trousers: '#292524', boots: '#92400e', hat: '#78350f', hatband: '#fef3c7', pack: '#92400e', scarf: '#b45309' },
    extras: ['winter_scarf', 'sneaker_soles'],
  },
  {
    file: '09_mustafa.glb',
    id: 'mustafa',
    skin: '#e5b68f',
    parts: { hair: 'hair_short', beard: 'beard_short', hat: 'hat_beanie', top: 'top_tunic', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#1c1613', shirt: '#881337', linen: '#f8fafc', trousers: '#09090b', boots: '#9f1239', hat: '#4c0519', hatband: '#f1f5f9', belt: '#fbbf24', scarf: '#e2e8f0' },
    extras: ['winter_scarf', 'sneaker_soles'],
  },
  {
    file: '10_busra.glb',
    id: 'busra',
    skin: '#f5ccb2',
    parts: { hair: 'hair_ponytail', top: 'top_long', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#3b2316', shirt: '#e11d48', linen: '#fff1f2', trousers: '#3f1d2b', boots: '#f43f5e', hat: '#e11d48', hatband: '#fff1f2', scarf: '#e11d48' },
    extras: ['santa_cap', 'hair_bow', 'winter_scarf', 'sneaker_soles'],
  },
  {
    file: '11_rumeysa.glb',
    id: 'rumeysa',
    skin: '#f4c9ae',
    parts: { hair: 'hair_bun', top: 'top_long', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#4a2c18', shirt: '#0d9488', linen: '#f0fdfa', trousers: '#134e4a', boots: '#2dd4bf', hat: '#0f766e', hatband: '#f0fdfa', scarf: '#14b8a6' },
    extras: ['earmuffs', 'winter_scarf', 'sneaker_soles'],
  },
  {
    file: '12_zeynep.glb',
    id: 'zeynep',
    skin: '#f3c6ab',
    parts: { hair: 'hair_long', top: 'top_tunic', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#1e1612', shirt: '#7e22ce', linen: '#e2e8f0', trousers: '#2e1065', boots: '#a855f7', hatband: '#7e22ce', belt: '#e2e8f0' },
    extras: ['ribbon_band', 'round_glasses', 'silver_pendant', 'sneaker_soles'],
  },
  {
    file: '13_hatice.glb',
    id: 'hatice',
    skin: '#f5ccb2',
    parts: { hair: 'hair_ponytail', top: 'top_tunic', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#5c3317', shirt: '#db2777', linen: '#fdf2f8', trousers: '#500724', boots: '#f472b6', hat: '#ec4899', hatband: '#fdf2f8', belt: '#f9a8d4' },
    extras: ['santa_cap', 'heart_pendant', 'sneaker_soles'],
  },
  {
    file: '14_kadir.glb',
    id: 'kaan',
    skin: '#e8b88f',
    parts: { hair: 'hair_tousled', beard: 'beard_short', hat: 'hat_beanie', top: 'top_long', bottom: 'bottom_shorts', boots: 'boots_low' },
    colors: { hair: '#18181b', shirt: '#27272a', linen: '#dc2626', trousers: '#09090b', boots: '#dc2626', hat: '#18181b', hatband: '#dc2626', scarf: '#dc2626' },
    extras: ['parkour_sash', 'sneaker_soles'],
  },
  {
    file: '15_merve.glb',
    id: 'cemre',
    skin: '#f2c8ad',
    parts: { hair: 'hair_long', top: 'top_long', bottom: 'bottom_trousers', boots: 'boots_low' },
    colors: { hair: '#5a2a14', shirt: '#059669', linen: '#fef08a', trousers: '#064e3b', boots: '#10b981', hatband: '#059669' },
    extras: ['headphones', 'ribbon_band', 'sneaker_soles'],
  },
  {
    file: '16_selin.glb',
    id: 'ece',
    skin: '#f4cab0',
    parts: { hair: 'hair_bun', top: 'top_long', bottom: 'bottom_shorts', boots: 'boots_low' },
    colors: { hair: '#1e1b4b', shirt: '#9333ea', linen: '#e879f9', trousers: '#09090b', boots: '#c084fc', hat: '#9333ea', hatband: '#e879f9' },
    extras: ['neon_visor', 'sneaker_soles'],
  },
  {
    file: '17_burak.glb',
    id: 'burak',
    skin: '#e7b98f',
    parts: { hair: 'hair_short', top: 'top_tunic', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#271e18', shirt: '#1d4ed8', linen: '#f8fafc', trousers: '#0f172a', boots: '#38bdf8', belt: '#f8fafc', hat: '#1e3a8a', hatband: '#f8fafc' },
    extras: ['captain_cap', 'epaulets', 'sneaker_soles'],
  },
  {
    file: '18_elif.glb',
    id: 'elif',
    skin: '#f3c9ae',
    parts: { hair: 'hair_ponytail', hat: 'hat_beanie', top: 'top_tee', bottom: 'bottom_shorts', boots: 'boots_low' },
    colors: { hair: '#6b3e26', shirt: '#1e3a8a', linen: '#facc15', trousers: '#0f172a', boots: '#eab308', hat: '#1e3a8a', hatband: '#facc15', belt: '#facc15' },
    extras: ['sport_whistle', 'sneaker_soles'],
  },
  {
    file: '19_yusuf.glb',
    id: 'arda',
    skin: '#e6b78d',
    parts: { hair: 'hair_tousled', beard: 'beard_long', top: 'top_tunic', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#1f1612', shirt: '#7f1d1d', linen: '#facc15', trousers: '#1c1917', boots: '#f59e0b', belt: '#facc15', hat: '#facc15', cape: '#991b1b' },
    extras: ['royal_crown', 'royal_cape', 'sneaker_soles'],
  },
  {
    file: '20_cansu.glb',
    id: 'melis',
    skin: '#f4cbb0',
    parts: { hair: 'hair_long', top: 'top_tunic', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#3d2214', shirt: '#ea580c', linen: '#fde047', trousers: '#431407', boots: '#f59e0b', belt: '#fde047', hatband: '#ea580c' },
    extras: ['ribbon_band', 'gold_medallion', 'sneaker_soles'],
  },
  {
    file: '21_kerem.glb',
    id: 'kerem',
    skin: '#e9ba92',
    parts: { hair: 'hair_tousled', beard: 'beard_short', hat: 'hat_beanie', top: 'top_long', bottom: 'bottom_trousers', boots: 'boots_tall', back: 'back_pack' },
    colors: { hair: '#171311', shirt: '#18181b', linen: '#ef4444', trousers: '#09090b', boots: '#dc2626', hat: '#18181b', hatband: '#ef4444', pack: '#b91c1c' },
    extras: ['sneaker_soles'],
  },
  {
    file: '22_esra.glb',
    id: 'esra',
    skin: '#f5cdb3',
    parts: { hair: 'hair_long', top: 'top_tunic', bottom: 'bottom_trousers', boots: 'boots_tall' },
    colors: { hair: '#784e2e', shirt: '#0284c7', linen: '#e0f2fe', trousers: '#0c4a6e', boots: '#7dd3fc', hat: '#0284c7', hatband: '#f0f9ff', scarf: '#bae6fd', belt: '#e0f2fe' },
    extras: ['earmuffs', 'winter_scarf', 'sneaker_soles'],
  },
];

function makeMaterial(name, hex, roughness = 0.62, metalness = 0.04, opts = {}) {
  return new THREE.MeshStandardMaterial({
    name,
    color: new THREE.Color(hex),
    roughness,
    metalness,
    ...opts,
  });
}

function attachSculptedExtras(spec, bones) {
  const head = bones.get('head');
  const chest = bones.get('chest');
  const footL = bones.get('footl');
  const footR = bones.get('footr');
  if (!head || !chest) return;

  const colors = spec.colors;
  const matCache = new Map();
  const getMat = (name, hex, r = 0.56, m = 0.05, opts = {}) => {
    const key = `${name}_${hex}`;
    if (!matCache.has(key)) {
      matCache.set(key, makeMaterial(name, hex, r, m, opts));
    }
    return matCache.get(key);
  };

  for (const ex of spec.extras) {
    if (ex === 'santa_cap' || ex === 'mini_santa_cap') {
      const s = ex === 'mini_santa_cap' ? 0.68 : 1.0;
      const hatMat = getMat('hat', colors.hat || '#dc2626', 0.64, 0.03);
      const brimMat = getMat('hatband', colors.hatband || '#f8fafc', 0.72, 0.02);

      const capGroup = new THREE.Group();
      capGroup.name = 'HatSanta';
      capGroup.position.set(0, ex === 'mini_santa_cap' ? 0.86 : 0.78, -0.02);
      capGroup.scale.setScalar(s);

      // Puffy curved fur brim
      const brim = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.11, 14, 28), brimMat);
      brim.rotation.x = Math.PI / 2;
      capGroup.add(brim);

      // Curved sculpted Santa cone using TubeGeometry along droopy arc
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.02, 0),
        new THREE.Vector3(0.03, 0.32, -0.05),
        new THREE.Vector3(0.14, 0.54, -0.22),
        new THREE.Vector3(0.28, 0.44, -0.44),
      ]);
      const segs = 20;
      const radSegs = 18;
      const frames = curve.computeFrenetFrames(segs, false);
      const pos = [];
      const uvs = [];
      const idx = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const p = curve.getPointAt(t);
        const r = Math.max(0.025, 0.45 * Math.pow(1 - t, 0.85));
        const N = frames.normals[i];
        const B = frames.binormals[i];
        for (let j = 0; j <= radSegs; j++) {
          const a = (j / radSegs) * Math.PI * 2;
          const ca = -Math.cos(a);
          const sa = Math.sin(a);
          pos.push(
            p.x + r * (ca * N.x + sa * B.x),
            p.y + r * (ca * N.y + sa * B.y),
            p.z + r * (ca * N.z + sa * B.z),
          );
          uvs.push(j / radSegs, t);
        }
      }
      for (let i = 0; i < segs; i++) {
        for (let j = 0; j < radSegs; j++) {
          const a = i * (radSegs + 1) + j;
          const b = (i + 1) * (radSegs + 1) + j;
          const c = (i + 1) * (radSegs + 1) + j + 1;
          const d = i * (radSegs + 1) + j + 1;
          idx.push(a, b, d, b, c, d);
        }
      }
      const coneGeo = new THREE.BufferGeometry();
      coneGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      coneGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      coneGeo.setIndex(idx);
      coneGeo.computeVertexNormals();
      const cone = new THREE.Mesh(coneGeo, hatMat);
      capGroup.add(cone);

      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), brimMat);
      pom.position.set(0.28, 0.44, -0.45);
      capGroup.add(pom);

      head.add(capGroup);
    } else if (ex === 'winter_scarf') {
      const scarfMat = getMat('scarf', colors.scarf || '#dc2626', 0.68, 0.02);
      const trimMat = getMat('linen', colors.linen || '#f8fafc', 0.66, 0.02);
      const scarfGroup = new THREE.Group();
      scarfGroup.name = 'Scarf';
      scarfGroup.position.set(0, 0.25, 0.01);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 14, 24), scarfMat);
      collar.rotation.x = Math.PI / 2 + 0.08;
      scarfGroup.add(collar);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.035, 10, 24), trimMat);
      ring.rotation.x = Math.PI / 2 + 0.08;
      ring.position.set(0, 0.04, 0.02);
      scarfGroup.add(ring);

      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 8, 12), scarfMat);
      tail.position.set(0.16, -0.18, 0.24);
      tail.rotation.set(-0.22, 0, 0.24);
      scarfGroup.add(tail);

      chest.add(scarfGroup);
    } else if (ex === 'beetle_shell') {
      const shellMat = getMat('shell', colors.shell || '#5a240e', 0.26, 0.14);
      const trimMat = getMat('belt', colors.belt || '#f59e0b', 0.35, 0.55);

      const shellGroup = new THREE.Group();
      shellGroup.name = 'BeetleShell';
      shellGroup.position.set(0, 0.0, -0.25);

      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), shellMat);
      dome.scale.set(0.95, 1.18, 0.72);
      shellGroup.add(dome);

      const seam = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.035, 10, 22, Math.PI), trimMat);
      seam.rotation.y = Math.PI / 2;
      seam.scale.set(0.75, 1.18, 1.0);
      shellGroup.add(seam);

      chest.add(shellGroup);
    } else if (ex === 'beetle_antennae') {
      const antMat = getMat('collar', colors.linen || '#dc2626', 0.35, 0.12);
      const tipMat = getMat('belt', '#facc15', 0.25, 0.5);
      for (const side of [-1, 1]) {
        const antGroup = new THREE.Group();
        antGroup.name = side < 0 ? 'Ant_L' : 'Ant_R';
        antGroup.position.set(side * 0.18, 0.85, 0.18);
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(side * 0.08, 0.24, 0.1),
          new THREE.Vector3(side * 0.18, 0.44, 0.22),
        ]);
        const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.034, 10, false), antMat);
        antGroup.add(stem);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), tipMat);
        bulb.position.set(side * 0.18, 0.44, 0.22);
        antGroup.add(bulb);
        head.add(antGroup);
      }
    } else if (ex === 'captain_cap') {
      const capMat = getMat('hat', colors.hat || '#0369a1', 0.5, 0.1);
      const trimMat = getMat('hatband', colors.hatband || '#f8fafc', 0.45, 0.12);
      const visorMat = getMat('visor', '#0f172a', 0.25, 0.4);
      const g = new THREE.Group();
      g.name = 'HatCap';
      g.position.set(0, 0.82, 0.02);

      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.14, 22), trimMat);
      g.add(band);

      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.5, 0.2, 22), capMat);
      crown.position.y = 0.15;
      g.add(crown);

      const peak = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.06, 18, 1, false, -Math.PI * 0.45, Math.PI * 0.9), visorMat);
      peak.position.set(0, -0.04, 0.34);
      peak.rotation.x = 0.15;
      g.add(peak);

      head.add(g);
    } else if (ex === 'aviators' || ex === 'round_glasses') {
      const isAv = ex === 'aviators';
      const frameMat = getMat('glasses_frame', isAv ? '#d97706' : '#18181b', 0.25, 0.75);
      const lensMat = getMat('visor', isAv ? '#0f172a' : '#bae6fd', 0.12, 0.3, {
        transparent: true,
        opacity: isAv ? 0.78 : 0.32,
      });
      const g = new THREE.Group();
      g.name = 'Glasses';
      g.position.set(0, 0.46, 0.465);

      const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.08, 6, 8), frameMat);
      bridge.rotation.z = Math.PI / 2;
      bridge.position.y = 0.02;
      g.add(bridge);

      for (const side of [-1, 1]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(isAv ? 0.115 : 0.105, 0.018, 10, 20), frameMat);
        rim.position.set(side * 0.155, 0, 0);
        if (isAv) rim.scale.set(1.06, 0.88, 1);
        g.add(rim);

        const lens = new THREE.Mesh(new THREE.CircleGeometry(isAv ? 0.105 : 0.095, 18), lensMat);
        lens.position.set(side * 0.155, 0, 0.005);
        if (isAv) lens.scale.set(1.06, 0.88, 1);
        g.add(lens);
      }
      head.add(g);
    } else if (ex === 'neon_visor') {
      const frameMat = getMat('glasses_frame', '#0f172a', 0.3, 0.6);
      const visorMat = getMat('visor', '#e879f9', 0.15, 0.25, {
        emissive: new THREE.Color('#c026d3'),
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.82,
      });
      const g = new THREE.Group();
      g.name = 'GlassesVisor';
      g.position.set(0, 0.46, 0.04);

      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.535, 0.535, 0.17, 24, 1, true, -Math.PI * 0.36, Math.PI * 0.72), visorMat);
      g.add(wrap);

      const band = new THREE.Mesh(new THREE.TorusGeometry(0.525, 0.028, 10, 28), frameMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.07;
      g.add(band);

      head.add(g);
    } else if (ex === 'headphones') {
      const cupMat = getMat('hatband', colors.linen || '#fef08a', 0.32, 0.28);
      const padMat = getMat('hat', colors.shirt || '#059669', 0.55, 0.08);
      const g = new THREE.Group();
      g.name = 'Headphones';
      g.position.set(0, 0.48, 0.02);

      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.042, 12, 24, Math.PI), cupMat);
      arc.position.y = 0.02;
      g.add(arc);

      for (const side of [-1, 1]) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 16), padMat);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(side * 0.55, -0.02, 0);
        g.add(cup);
      }
      head.add(g);
    } else if (ex === 'earmuffs') {
      const muffMat = getMat('hatband', colors.hatband || '#f0fdfa', 0.78, 0.02);
      const bandMat = getMat('hat', colors.hat || '#0f766e', 0.55, 0.06);
      const g = new THREE.Group();
      g.name = 'Earmuffs';
      g.position.set(0, 0.48, 0.02);

      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.032, 10, 24, Math.PI), bandMat);
      g.add(arc);

      for (const side of [-1, 1]) {
        const muff = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), muffMat);
        muff.scale.set(0.68, 1.0, 0.92);
        muff.position.set(side * 0.54, -0.02, 0);
        g.add(muff);
      }
      head.add(g);
    } else if (ex === 'ribbon_band') {
      const bandMat = getMat('hatband', colors.hatband || '#f43f5e', 0.52, 0.05);
      const g = new THREE.Group();
      g.name = 'HairAcc';
      g.position.set(0, 0.72, 0.02);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.045, 10, 24), bandMat);
      band.rotation.x = Math.PI / 2 - 0.18;
      g.add(band);
      head.add(g);
    } else if (ex === 'hair_bow') {
      const bowMat = getMat('hatband', '#f43f5e', 0.45, 0.08);
      const g = new THREE.Group();
      g.name = 'HairAccBow';
      g.position.set(0.26, 0.78, -0.22);
      g.rotation.z = -0.3;
      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), bowMat);
        wing.scale.set(1.2, 0.75, 0.55);
        wing.position.x = s * 0.09;
        g.add(wing);
      }
      head.add(g);
    } else if (ex === 'royal_crown') {
      const goldMat = getMat('hat', '#facc15', 0.25, 0.75);
      const gemMat = getMat('visor', '#ef4444', 0.18, 0.25);
      const g = new THREE.Group();
      g.name = 'HatCrown';
      g.position.set(0, 0.88, 0);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.16, 16), goldMat);
      g.add(ring);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 8), goldMat);
        spike.position.set(Math.cos(a) * 0.34, 0.15, Math.sin(a) * 0.34);
        g.add(spike);
      }
      const gem = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), gemMat);
      gem.position.set(0, 0.02, 0.36);
      g.add(gem);
      head.add(g);
    } else if (ex === 'royal_cape') {
      const capeMat = getMat('cape', colors.cape || '#991b1b', 0.65, 0.04);
      const cape = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.75, 0.06), capeMat);
      cape.name = 'Cape';
      cape.position.set(0, -0.18, -0.29);
      cape.rotation.x = 0.18;
      chest.add(cape);
    } else if (ex === 'lightning_badge' || ex === 'gold_medallion' || ex === 'silver_pendant' || ex === 'heart_pendant' || ex === 'sport_whistle') {
      const badgeColor =
        ex === 'silver_pendant'
          ? '#e2e8f0'
          : ex === 'heart_pendant'
            ? '#f43f5e'
            : '#facc15';
      const badgeMat = getMat('belt', badgeColor, 0.25, 0.65);
      const badge = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), badgeMat);
      badge.scale.set(1.0, 1.2, 0.45);
      badge.position.set(ex === 'lightning_badge' ? 0.16 : 0, 0.12, 0.27);
      chest.add(badge);
    } else if (ex === 'parkour_sash' || ex === 'epaulets') {
      const accentMat = getMat('linen', colors.linen || '#dc2626', 0.5, 0.1);
      if (ex === 'epaulets') {
        for (const s of [-1, 1]) {
          const pad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.22), accentMat);
          pad.position.set(s * 0.34, 0.28, 0);
          chest.add(pad);
        }
      } else {
        const sash = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.045, 10, 24), accentMat);
        sash.rotation.set(0.55, 0.2, 0.75);
        sash.position.set(0, 0.02, 0);
        chest.add(sash);
      }
    } else if (ex === 'sneaker_soles' && footL && footR) {
      // Chunky Subway Surfers white/light sneaker platform sole rim under feet
      const soleMat = getMat('linen', '#f8fafc', 0.52, 0.04);
      for (const foot of [footL, footR]) {
        const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.18, 6, 12), soleMat);
        sole.rotation.x = Math.PI / 2;
        sole.scale.set(1.05, 1.0, 0.34);
        sole.position.set(0, -0.08, 0.06);
        foot.add(sole);
      }
    }
  }
}

async function buildCharacterGlb(spec) {
  const bodyGltf = await loadGlb(path.join(CHAR_DIR, 'Body.glb'));
  const root = bodyGltf.scene;
  const rigRoot = root.getObjectByName('Rig_Medium') || root;

  const bones = new Map();
  const bodyMeshes = [];
  let skeleton = null;

  root.traverse((o) => {
    if (o.isBone) {
      bones.set(o.name, o);
      bones.set(sanitize(o.name), o);
    }
    if (o.isSkinnedMesh) {
      o.frustumCulled = false;
      o.castShadow = true;
      o.receiveShadow = false;
      bodyMeshes.push(o);
      if (!skeleton) skeleton = o.skeleton;
    }
  });

  // Apply skin color & base eye/hair/mouth colors to Body meshes
  for (const m of bodyMeshes) {
    m.material = m.material.clone();
    const matName = m.material.name.toLowerCase();
    if (matName === 'skin') {
      m.material.color.set(spec.skin);
      m.material.roughness = 0.62;
    } else if (matName === 'hair' && spec.colors.hair) {
      m.material.color.set(spec.colors.hair);
    } else if (matName === 'eyeshine') {
      m.material.color.set('#ffffff');
      m.material.roughness = 0.2;
    }
  }

  // Hide covered skin regions
  const hiddenSkins = new Set();
  for (const partId of Object.values(spec.parts)) {
    for (const h of HIDE_RULES[partId] || []) {
      hiddenSkins.add(h);
    }
  }
  for (const m of bodyMeshes) {
    if (hiddenSkins.has(m.name)) {
      m.removeFromParent();
    }
  }

  // Load & bind modular parts
  for (const [slot, partId] of Object.entries(spec.parts)) {
    const partGltf = await loadGlb(path.join(CHAR_DIR, 'parts', `${partId}.glb`));
    partGltf.scene.traverse((o) => {
      if (!o.isSkinnedMesh) return;
      const mappedBones = o.skeleton.bones.map(
        (b) => bones.get(b.name) || bones.get(sanitize(b.name)) || skeleton.bones[0],
      );
      const mat = o.material.clone();
      const matKey = mat.name.toLowerCase();
      if (spec.colors[matKey]) {
        mat.color.set(spec.colors[matKey]);
      } else if (matKey === 'collar' && spec.colors.linen) {
        mat.color.set(spec.colors.linen);
      }
      mat.roughness = matKey === 'boots' ? 0.52 : 0.62;
      mat.metalness = matKey === 'belt' ? 0.25 : 0.04;

      const mesh = new THREE.SkinnedMesh(o.geometry, mat);
      mesh.name = o.name || `${slot}_${partId}`;
      mesh.bind(new THREE.Skeleton(mappedBones, o.skeleton.boneInverses), o.bindMatrix);
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      rigRoot.add(mesh);
    });
  }

  // Add curvy sculpted 3D-printed accessories directly to skeleton bones
  attachSculptedExtras(spec, bones);

  // Build 9 clean clips mapped to characterLoader.ts CLIP_PATTERN_BY_STATE
  const boneSet = new Set(Array.from(bones.keys()));
  const clips = [
    buildFilteredClip('Idle_A', 'Idle', boneSet),
    buildFilteredClip('Walking_A', 'Walk', boneSet),
    buildFilteredClip('Running_B', 'Run', boneSet),
    buildFilteredClip('Waving', 'Wave', boneSet),
    buildFilteredClip('Jump_Idle', 'Jump', boneSet),
    buildFilteredClip('Crouching', 'Slide', boneSet, { hipsYOffset: -0.24 }),
    buildSynthesizedPoseClip(
      'Skate',
      1.1,
      {
        hips: [0.06, 0.68, 0.02],
        spine: [0.12, -0.22, -0.04],
        chest: [0.1, -0.38, -0.05],
        head: [-0.08, -0.1, 0.04],
        upperarml: [0.15, 0.0, -0.95],
        lowerarml: [0.35, 0.0, -0.25],
        upperarmr: [-0.15, 0.0, 0.95],
        lowerarmr: [0.35, 0.0, 0.25],
        upperlegl: [-0.35, 0.15, -0.14],
        lowerlegl: [0.58, 0, 0],
        upperlegr: [0.18, -0.2, 0.16],
        lowerlegr: [0.46, 0, 0],
      },
      -0.08,
      { bone: 'chest', dz: 0.08, dy: 0.08, hipBob: 0.03 },
    ),
    buildFilteredClip('Cheering', 'Joy', boneSet),
    buildFilteredClip('Cheering', 'Dance', boneSet),
  ];

  // Export binary GLB
  const glbBuffer = await new Promise((resolve, reject) => {
    exporter.parse(
      root,
      (res) => resolve(Buffer.from(res)),
      reject,
      { binary: true, animations: clips },
    );
  });

  const outPath = path.join(OUT_DIR, spec.file);
  fs.writeFileSync(outPath, glbBuffer);
  return { file: spec.file, bytes: glbBuffer.length };
}

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const spec of CHAR_SPECS) {
  const res = await buildCharacterGlb(spec);
  console.log(`Built ${res.file}: ${(res.bytes / 1024).toFixed(1)} KB`);
}
