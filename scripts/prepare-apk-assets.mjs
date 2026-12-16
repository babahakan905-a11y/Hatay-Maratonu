import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_MODELS_DIR = path.join(ROOT, 'public', 'models');
const SRC_ASSETS_DIR = path.join(ROOT, 'src', 'assets');
const DIST_DIR = path.join(ROOT, 'dist');
const WWW_DIR = path.join(ROOT, 'www');
const ANDROID_PUBLIC_DIR = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'public');

const CHARACTER_GLBS = [
  '01_hakan.glb',
  '02_furkan.glb',
  '03_avci_bocek_faruk.glb',
  '04_mert.glb',
  '05_mehmet.glb',
  '06_ayse.glb',
  '07_emre.glb',
  '08_ahmet.glb',
  '09_mustafa.glb',
  '10_busra.glb',
  '11_rumeysa.glb',
  '12_zeynep.glb',
  '13_hatice.glb',
  '14_kadir.glb',
  '15_merve.glb',
  '16_selin.glb',
  '17_burak.glb',
  '18_elif.glb',
  '19_yusuf.glb',
  '20_cansu.glb',
  '21_kerem.glb',
  '22_esra.glb',
];

const NPC_GLBS = ['police.glb', 'police_dog.glb'];
const WORLD_GLBS = [
  'dolmus_van.glb',
  'tree_stylized.glb',
  'lantern_stylized.glb',
  'police_car.glb',
  'ambulance_van.glb',
  'fire_truck.glb',
  'taxi_car.glb',
  'sedan_car.glb',
  'suv_car.glb',
  'pickup_truck.glb',
  'delivery_van.glb',
];

const MUSIC_FILES = [
  '01_antakya_gece_yuruyusu.m4a',
  '02_yeni_yil_kosusu.m4a',
  '03_hatay_sabahi.m4a',
  '04_iskenderun_sahil_rüzgari.m4a',
  '05_kis_sokaklari_ritmi.m4a',
  '06_carsi_enerjisi.m4a',
];

function assertGlb(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Eksik GLB dosyasi: ${filePath}`);
  }
  const head = fs.readFileSync(filePath).subarray(0, 4).toString('ascii');
  if (head !== 'glTF') {
    throw new Error(`Gecersiz GLB basligi (${head}): ${filePath}`);
  }
}

function verifyModelsTree(modelsDir, label, requireManifest = true) {
  if (requireManifest) {
    const manifestPath = path.join(modelsDir, 'characters', 'manifest.json');
    if (!fs.existsSync(manifestPath)) {
      throw new Error(`[${label}] Eksik manifest.json: ${manifestPath}`);
    }
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (manifest.version !== 2 || Object.keys(manifest.characters ?? {}).length !== 22) {
      throw new Error(`[${label}] Gecersiz manifest surumu veya karakter sayisi: ${manifestPath}`);
    }
  }
  for (const file of CHARACTER_GLBS) {
    assertGlb(path.join(modelsDir, 'characters', file));
  }
  for (const file of NPC_GLBS) {
    assertGlb(path.join(modelsDir, 'npc', file));
  }
  for (const file of WORLD_GLBS) {
    assertGlb(path.join(modelsDir, 'world', file));
  }
  return CHARACTER_GLBS.length + NPC_GLBS.length + WORLD_GLBS.length;
}

function verifyAudioTree(assetsDir, label) {
  const audioDir = path.join(assetsDir, 'aistudio');
  if (!fs.existsSync(audioDir)) {
    throw new Error(`[${label}] Eksik muzik klasoru: ${audioDir}`);
  }
  const existing = fs.readdirSync(audioDir);
  const m4aCount = existing.filter((f) => f.toLowerCase().endsWith('.m4a')).length;
  if (m4aCount < MUSIC_FILES.length) {
    throw new Error(`[${label}] Eksik .m4a muzik dosyasi (${m4aCount}/${MUSIC_FILES.length}): ${audioDir}`);
  }
  return m4aCount;
}

function syncPublicModelsToSrcAssets() {
  for (const sub of ['characters', 'npc', 'world']) {
    const srcDir = path.join(PUBLIC_MODELS_DIR, sub);
    const dstDir = path.join(SRC_ASSETS_DIR, sub);
    fs.mkdirSync(dstDir, { recursive: true });
    for (const entry of fs.readdirSync(srcDir)) {
      if (entry.toLowerCase().endsWith('.glb')) {
        fs.copyFileSync(path.join(srcDir, entry), path.join(dstDir, entry));
      }
    }
  }
}

const args = new Set(process.argv.slice(2));
const syncSource = args.has('--sync') || args.has('--all');
const verifySource = args.has('--verify-source') || args.has('--all');
const verifyWeb = args.has('--verify-web') || args.has('--all');
const verifyAndroid = args.has('--verify-android') || args.has('--all');
const exportFlagIdx = process.argv.indexOf('--export-glb');

if (syncSource) {
  syncPublicModelsToSrcAssets();
  console.log('OK: public/models -> src/assets esitlendi.');
}

if (verifySource || (!verifyWeb && !verifyAndroid && exportFlagIdx === -1)) {
  const count = verifyModelsTree(PUBLIC_MODELS_DIR, 'public/models', true);
  verifyModelsTree(SRC_ASSETS_DIR, 'src/assets', false);
  const audioCount = verifyAudioTree(path.join(ROOT, 'public', 'assets'), 'public/assets');
  console.log(`OK [source]: ${count} GLB + manifest.json + ${audioCount} ses dogrulandi.`);
}

if (verifyWeb) {
  const distCount = verifyModelsTree(path.join(DIST_DIR, 'models'), 'dist/models');
  const wwwCount = verifyModelsTree(path.join(WWW_DIR, 'models'), 'www/models');
  const wwwAudio = verifyAudioTree(path.join(WWW_DIR, 'assets'), 'www/assets');
  console.log(`OK [web/www]: dist=${distCount} GLB, www=${wwwCount} GLB, www_audio=${wwwAudio}`);
}

if (verifyAndroid) {
  const androidCount = verifyModelsTree(path.join(ANDROID_PUBLIC_DIR, 'models'), 'android/assets/public/models');
  const androidAudio = verifyAudioTree(path.join(ANDROID_PUBLIC_DIR, 'assets'), 'android/assets/public/assets');
  console.log(`OK [android]: ${androidCount} GLB + manifest.json + ${androidAudio} ses APK paketine hazir.`);
}

if (exportFlagIdx !== -1) {
  const outArg = process.argv[exportFlagIdx + 1];
  const exportDir = path.resolve(ROOT, outArg || 'exported-models');
  fs.rmSync(exportDir, { recursive: true, force: true });
  fs.cpSync(PUBLIC_MODELS_DIR, exportDir, { recursive: true });
  const exportedCount = verifyModelsTree(exportDir, 'exported-models');
  console.log(`OK [export]: ${exportedCount} GLB + manifest.json -> ${exportDir}`);
}
