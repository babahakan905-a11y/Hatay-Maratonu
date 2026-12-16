import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { buildCharacterById } from './characterFactory';
import { computeSpeakingGesturePose } from './npcDialogue';
import {
  createProceduralTexturePack,
  type ProceduralTexturePack,
} from './textures';
import {
  getToonGradientMap,
  OUTFIT_ACCENT_STYLES,
  type CharacterAnimationState,
  type CharacterRig,
  type ExternalCharacterController,
} from './threeHelpers';
import { CHARACTERS, type CharacterId, type OutfitId } from './types';

export const CHARACTER_VARLIKLAR_DIR = 'varlıklar/';
export const CHARACTER_VARLIKLAR_ASCII_DIR = 'varliklar/';
export const CHARACTER_MODELLER_DIR = 'modeller/karakterler/';
export const CHARACTER_MODELS_DIR = 'models/characters/';

/** Standart manifest arama sırası (web/APK köküne göre göreli yollar; 'www/' öneki kullanılmaz) */
export const MANIFEST_SEARCH_CANDIDATES: ReadonlyArray<{
  manifestUrl: string;
  modelBaseDirs: readonly string[];
}> = [
  {
    manifestUrl: './models/characters/manifest.json',
    modelBaseDirs: ['./models/characters/', './modeller/karakterler/', './varlıklar/'],
  },
  {
    manifestUrl: './modeller/karakter/manifest.json',
    modelBaseDirs: ['./modeller/karakterler/', './modeller/karakter/', './models/characters/'],
  },
  {
    manifestUrl: './modeller/karakterler/manifest.json',
    modelBaseDirs: ['./modeller/karakterler/', './models/characters/'],
  },
  {
    manifestUrl: './varlıklar/manifest.json',
    modelBaseDirs: ['./varlıklar/', './models/characters/', './modeller/karakterler/'],
  },
];

export const CHARACTER_MANIFEST_URL = MANIFEST_SEARCH_CANDIDATES[0].manifestUrl;

/**
 * 22 oyun karakteri için yeni Drive paketinden alınan 22 benzersiz .glb dosya eşlemesi
 * (01_hakan.glb ... 22_esra.glb).
 */
export const CHARACTER_GLB_FILENAMES: Record<CharacterId, string> = {
  hakan: '01_hakan.glb',
  furkan: '02_furkan.glb',
  hamdi: '03_avci_bocek_faruk.glb',
  can: '04_mert.glb',
  mehmet: '05_mehmet.glb',
  derya: '06_ayse.glb',
  emre: '07_emre.glb',
  oguz: '08_ahmet.glb',
  mustafa: '09_mustafa.glb',
  busra: '10_busra.glb',
  rumeysa: '11_rumeysa.glb',
  zeynep: '12_zeynep.glb',
  hatice: '13_hatice.glb',
  kaan: '14_kadir.glb',
  cemre: '15_merve.glb',
  ece: '16_selin.glb',
  burak: '17_burak.glb',
  elif: '18_elif.glb',
  arda: '19_yusuf.glb',
  melis: '20_cansu.glb',
  kerem: '21_kerem.glb',
  esra: '22_esra.glb',
};

export interface GlbNormalizationConfig {
  /** Standart koşucu yüksekliği (metre) */
  targetHeight: number;
  /** Ayak tabanı zemin yüksekliği */
  groundY: number;
  /** Standart +Z bakan .glb modellerini -Z koşu yönüne çeviren Y rotasyonu */
  forwardRotationY: number;
  castShadow: boolean;
  receiveShadow: boolean;
}

export const STANDARD_CHARACTER_GLB_CONFIG: GlbNormalizationConfig = {
  targetHeight: 2.02,
  groundY: 0,
  forwardRotationY: Math.PI,
  castShadow: true,
  receiveShadow: false,
};

export interface CharacterManifestEntryObject {
  file?: string;
  dosya?: string;
  url?: string;
  targetHeight?: number;
  forwardRotationY?: number;
}

export type CharacterManifestEntry = string | CharacterManifestEntryObject;

export interface CharacterModelsManifest {
  characters?: Partial<Record<string, CharacterManifestEntry>>;
  karakterler?: Partial<Record<string, CharacterManifestEntry>>;
  files?: string[];
  dosyalar?: string[];
}

export interface GltfLoaderLike {
  loadAsync?: (url: string) => Promise<GLTF>;
  parseAsync: (data: ArrayBuffer | string, path: string) => Promise<GLTF>;
}

export interface LoadCharacterOptions {
  /** Mevcut motor dokularını paylaşmak için (gereksiz canvas dokusu üretmez) */
  textures?: ProceduralTexturePack;
  /** Sahne üzerinde zaten hazırlanmış yedek rig varsa direkt bunun üzerine bağlar */
  targetRig?: CharacterRig;
  /** Ortak scale, zemin hizası ve koşu yönü ayarlarını özelleştirmek için */
  normalization?: Partial<GlbNormalizationConfig>;
  /** İsteğe bağlı özel GLTFLoader örneği (ör. test veya Draco/KTX2 desteği) */
  gltfLoader?: GltfLoaderLike;
  /** İsteğe bağlı özel fetch fonksiyonu */
  fetchFn?: typeof fetch;
  /** Manifest dosyası boş/yoksa da doğrudan aday .glb yollarını dene */
  probeWithoutManifest?: boolean;
  /** Doğrudan bilinen bir manifest haritası enjekte etmek için */
  manifestOverride?: CharacterModelsManifest | null;
  /** Asenkron yükleme bittiğinde motor dispose edildiyse bağlantıyı iptal eder */
  shouldAbort?: () => boolean;
  /** Çizgi film tarzında keskin cel-shading (MeshToonMaterial) görünümü uygular */
  cartoonToon?: boolean;
}

export interface CharacterLoadStatus {
  charId: CharacterId;
  charName: string;
  source: 'glb' | 'procedural_fallback';
  modelUrl: string | null;
  manifestUrl: string | null;
  clipCount: number;
  reason: string;
  attemptedUrls: string[];
}

export interface CharacterLoadResult extends CharacterLoadStatus {
  rig: CharacterRig;
}

let cachedFallbackTextures: ProceduralTexturePack | null = null;
let sharedGltfLoader: GLTFLoader | null = null;
let cachedManifestLookupPromise: Promise<ManifestLookupResult> | null = null;
let cachedThreeDPrintBump: THREE.CanvasTexture | null = null;

function getThreeDPrintLayerBump(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  if (cachedThreeDPrintBump) return cachedThreeDPrintBump;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? '#969696' : '#6c6c6c';
    ctx.fillRect(0, y, 64, 1);
  }
  // Subtle handcrafted clay micro-speckle
  for (let i = 0; i < 96; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect((i * 17) % 62, (i * 29) % 62, 2, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.needsUpdate = true;
  cachedThreeDPrintBump = tex;
  return tex;
}

function applyHandcrafted3DPrintFinish(
  mat: THREE.MeshStandardMaterial,
  hasUv = true,
): void {
  const n = mat.name.toLowerCase();
  mat.envMapIntensity = 0.78;
  if (
    !hasUv ||
    n === 'eyes' ||
    n === 'eyeshine' ||
    n === 'visor' ||
    mat.transparent ||
    mat.bumpMap ||
    mat.normalMap
  ) {
    return;
  }
  const layerBump = getThreeDPrintLayerBump();
  if (layerBump) {
    mat.bumpMap = layerBump;
    mat.bumpScale = 0.008;
    mat.needsUpdate = true;
  }
}

interface ManifestLookupResult {
  manifest: CharacterModelsManifest | null;
  manifestUrl: string | null;
  modelBaseDirs: readonly string[];
  diagnostic: string;
}

/**
 * Vite derleme zamanı .glb paketi (src/assets/characters/*.glb doğrudan bundle edilir).
 * APK / dist / dev derlemelerinde yol sorunu yaşamamak için birincil kaynak olarak kullanılır.
 * Node test ortamında güvenle {} döner.
 */
function getBundledCharacterGlbLoaders(): Record<string, () => Promise<string>> {
  const merged: Record<string, () => Promise<string>> = {};
  try {
    Object.assign(
      merged,
      import.meta.glob('../assets/characters/*.glb', {
        query: '?url',
        import: 'default',
      }) as Record<string, () => Promise<string>>,
    );
  } catch {
    // Node/tsx ortamında yoksay
  }
  try {
    Object.assign(
      merged,
      import.meta.glob('/models/characters/*.glb', {
        query: '?url',
        import: 'default',
      }) as Record<string, () => Promise<string>>,
    );
  } catch {
    // Node/tsx ortamında yoksay
  }
  try {
    Object.assign(
      merged,
      import.meta.glob('/modeller/karakterler/*.glb', {
        query: '?url',
        import: 'default',
      }) as Record<string, () => Promise<string>>,
    );
  } catch {
    // Node/tsx ortamında yoksay
  }
  return merged;
}

export function normalizeTurkishSlug(value: string, separator: '_' | '-' = '_'): string {
  return value
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, separator)
    .replace(new RegExp(`^${separator}+|${separator}+$`, 'g'), '');
}

/**
 * Karakter ID, görünen ad ve eşlenen .glb dosya köküne göre aranacak olası isimler.
 */
export function getCharacterGlbCandidateNames(charId: CharacterId): string[] {
  const char = CHARACTERS.find((c) => c.id === charId);
  const candidates: string[] = [charId];

  const mappedFile = CHARACTER_GLB_FILENAMES[charId];
  if (mappedFile) {
    const fileStem = mappedFile
      .replace(/\.glb$/i, '')
      .replace(/^\d+[_-]?/, '');
    if (fileStem && !candidates.includes(fileStem)) {
      candidates.push(fileStem);
    }
  }

  if (char) {
    const underscoreSlug = normalizeTurkishSlug(char.name, '_');
    const hyphenSlug = normalizeTurkishSlug(char.name, '-');
    if (underscoreSlug && !candidates.includes(underscoreSlug)) {
      candidates.push(underscoreSlug);
    }
    if (hyphenSlug && !candidates.includes(hyphenSlug)) {
      candidates.push(hyphenSlug);
    }
    const parts = underscoreSlug.split('_').filter(Boolean);
    const lastWord = parts[parts.length - 1];
    if (lastWord && !candidates.includes(lastWord)) {
      candidates.push(lastWord);
    }
  }

  return candidates;
}

/**
 * Karakter için olası .glb dosya adları (örn: ['01_hakan.glb', 'hakan.glb']).
 */
export function getCharacterGlbCandidateFiles(charId: CharacterId): string[] {
  const files: string[] = [];
  const numbered = CHARACTER_GLB_FILENAMES[charId];
  if (numbered) {
    files.push(numbered);
  }
  for (const name of getCharacterGlbCandidateNames(charId)) {
    const plain = `${name}.glb`;
    if (!files.includes(plain)) {
      files.push(plain);
    }
  }
  return files;
}

function getOrCreateSharedTextures(): ProceduralTexturePack {
  if (!cachedFallbackTextures) {
    cachedFallbackTextures = createProceduralTexturePack(1);
  }
  return cachedFallbackTextures;
}

function getOrCreateGltfLoader(custom?: GltfLoaderLike): GltfLoaderLike {
  if (custom) return custom;
  if (!sharedGltfLoader) {
    sharedGltfLoader = new GLTFLoader();
  }
  return sharedGltfLoader;
}

function manifestHasEntries(manifest: CharacterModelsManifest | null): boolean {
  if (!manifest) return false;
  const charCount =
    Object.keys(manifest.characters ?? {}).length +
    Object.keys(manifest.karakterler ?? {}).length;
  const fileCount =
    (Array.isArray(manifest.files) ? manifest.files.length : 0) +
    (Array.isArray(manifest.dosyalar) ? manifest.dosyalar.length : 0);
  return charCount > 0 || fileCount > 0;
}

async function fetchManifestAt(
  activeFetch: typeof fetch,
  url: string,
): Promise<{ manifest: CharacterModelsManifest | null; error?: string }> {
  try {
    let res: Response;
    try {
      res = await activeFetch(url, { cache: 'no-cache' });
    } catch {
      res = await activeFetch(url);
    }
    if (!res.ok && res.status !== 0) {
      return { manifest: null, error: `${url}: HTTP ${res.status}` };
    }
    const ct = (res.headers?.get('content-type') ?? '').toLowerCase();
    if (ct.includes('text/html')) {
      return { manifest: null, error: `${url}: HTML döndü (404 yedeği)` };
    }
    const data = (await res.json()) as CharacterModelsManifest;
    if (!data || typeof data !== 'object') {
      return { manifest: null, error: `${url}: Geçersiz JSON` };
    }
    return { manifest: data };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { manifest: null, error: `${url}: ${msg}` };
  }
}

async function loadCharacterManifest(
  fetchFn?: typeof fetch,
  manifestOverride?: CharacterModelsManifest | null,
): Promise<ManifestLookupResult> {
  if (manifestOverride !== undefined) {
    if (!manifestOverride) {
      return {
        manifest: null,
        manifestUrl: null,
        modelBaseDirs: MANIFEST_SEARCH_CANDIDATES[0].modelBaseDirs,
        diagnostic: 'Manifest devre dışı (manifestOverride: null)',
      };
    }
    return {
      manifest: manifestOverride,
      manifestUrl: 'manifestOverride',
      modelBaseDirs: MANIFEST_SEARCH_CANDIDATES[0].modelBaseDirs,
      diagnostic: 'Manifest bellekten okundu',
    };
  }

  const activeFetch =
    fetchFn ??
    (typeof globalThis.fetch === 'function' ? globalThis.fetch : undefined);
  if (!activeFetch || typeof window === 'undefined') {
    return {
      manifest: null,
      manifestUrl: null,
      modelBaseDirs: MANIFEST_SEARCH_CANDIDATES[0].modelBaseDirs,
      diagnostic: 'Tarayıcı fetch ortamı yok (Node/headless)',
    };
  }

  if (!cachedManifestLookupPromise) {
    cachedManifestLookupPromise = (async () => {
      const errors: string[] = [];
      let emptyManifestResult: ManifestLookupResult | null = null;

      for (const candidate of MANIFEST_SEARCH_CANDIDATES) {
        const res = await fetchManifestAt(activeFetch, candidate.manifestUrl);
        if (res.manifest) {
          if (manifestHasEntries(res.manifest)) {
            return {
              manifest: res.manifest,
              manifestUrl: candidate.manifestUrl,
              modelBaseDirs: candidate.modelBaseDirs,
              diagnostic: `Manifest okundu: ${candidate.manifestUrl}`,
            };
          }
          if (!emptyManifestResult) {
            emptyManifestResult = {
              manifest: res.manifest,
              manifestUrl: candidate.manifestUrl,
              modelBaseDirs: candidate.modelBaseDirs,
              diagnostic: `Manifest boş (${candidate.manifestUrl})`,
            };
          }
        } else if (res.error) {
          errors.push(res.error);
        }
      }

      if (emptyManifestResult) {
        return emptyManifestResult;
      }
      return {
        manifest: null,
        manifestUrl: null,
        modelBaseDirs: MANIFEST_SEARCH_CANDIDATES[0].modelBaseDirs,
        diagnostic: `manifest.json bulunamadı (${errors.join(' | ')})`,
      };
    })();
  }

  return cachedManifestLookupPromise;
}

function resolveCandidateFromUrlList(
  charId: CharacterId,
  entries: Array<{ key: string; url: string }>,
): string | null {
  const candidates = getCharacterGlbCandidateNames(charId);
  const exactNumbered = CHARACTER_GLB_FILENAMES[charId]?.toLowerCase();

  if (exactNumbered) {
    const exactMatch = entries.find((entry) => {
      const baseName =
        (entry.key.replace(/\\/g, '/').split('/').pop() ?? entry.key).toLowerCase();
      return baseName === exactNumbered;
    });
    if (exactMatch) return exactMatch.url;
  }

  for (const cand of candidates) {
    const candSlug = normalizeTurkishSlug(cand, '_');
    const match = entries.find((entry) => {
      const rawBase =
        (entry.key.replace(/\\/g, '/').split('/').pop() ?? entry.key).toLowerCase();
      const stemWithExt = normalizeTurkishSlug(
        rawBase.replace(/\.(glb|gltf)$/i, ''),
        '_',
      );
      const stemWithoutPrefix = stemWithExt.replace(/^\d+[_-]?/, '');
      return (
        stemWithExt === candSlug ||
        stemWithoutPrefix === candSlug ||
        rawBase === `${cand}.glb` ||
        rawBase === `${cand}.gltf`
      );
    });
    if (match) return match.url;
  }
  return null;
}

interface ResolvedCharacterSource {
  urls: string[];
  manifestUrl: string | null;
  configOverrides?: Partial<GlbNormalizationConfig>;
}

function buildPublicAssetUrls(
  rawFile: string,
  baseDirs: readonly string[],
): string[] {
  if (
    rawFile.startsWith('./') ||
    rawFile.startsWith('/') ||
    rawFile.startsWith('http://') ||
    rawFile.startsWith('https://') ||
    rawFile.startsWith('data:')
  ) {
    return [rawFile];
  }
  const hasExt = rawFile.endsWith('.glb') || rawFile.endsWith('.gltf');
  const fileName = hasExt ? rawFile : `${rawFile}.glb`;
  return Array.from(new Set(baseDirs.map((dir) => `${dir}${fileName}`)));
}

async function resolveCharacterGlbSource(
  charId: CharacterId,
  options?: LoadCharacterOptions,
): Promise<{
  resolved: ResolvedCharacterSource | null;
  manifestUrl: string | null;
  diagnostic: string;
}> {
  const candidates = getCharacterGlbCandidateNames(charId);
  const usingTestOverrides =
    options?.manifestOverride !== undefined || options?.fetchFn !== undefined;

  let bundledFallbackUrl: string | null = null;
  if (!usingTestOverrides) {
    const bundledLoaders = getBundledCharacterGlbLoaders();
    const bundledKeys = Object.keys(bundledLoaders);
    if (bundledKeys.length > 0) {
      const matchedKey = resolveCandidateFromUrlList(
        charId,
        bundledKeys.map((key) => ({ key, url: key })),
      );
      if (matchedKey) {
        try {
          const resolvedUrl = await bundledLoaders[matchedKey]();
          if (resolvedUrl) {
            bundledFallbackUrl = resolvedUrl;
          }
        } catch {
          // Diğer kaynaklara devam et
        }
      }
    }
  }

  const manifestLookup = await loadCharacterManifest(
    options?.fetchFn,
    options?.manifestOverride,
  );
  const { manifest, manifestUrl, modelBaseDirs, diagnostic } = manifestLookup;

  const withBundledPrimary = (urls: string[]): string[] =>
    bundledFallbackUrl ? Array.from(new Set([bundledFallbackUrl, ...urls])) : urls;

  if (bundledFallbackUrl && (!manifest || !manifestHasEntries(manifest))) {
    const mappedFile = CHARACTER_GLB_FILENAMES[charId] ?? `${charId}.glb`;
    return {
      resolved: {
        urls: [bundledFallbackUrl, `./models/characters/${mappedFile}`],
        manifestUrl: 'vite-bundle',
      },
      manifestUrl: 'vite-bundle',
      diagnostic: `Derlenmiş Vite paketi: ${mappedFile}`,
    };
  }

  if (manifest) {
    const charMap: Record<string, CharacterManifestEntry | undefined> = {
      ...(manifest.karakterler ?? {}),
      ...(manifest.characters ?? {}),
    };

    for (const cand of candidates) {
      const entry = charMap[cand];
      if (!entry) continue;
      if (typeof entry === 'string') {
        return {
          resolved: {
            urls: withBundledPrimary(buildPublicAssetUrls(entry, modelBaseDirs)),
            manifestUrl: bundledFallbackUrl ? 'vite-bundle' : manifestUrl,
          },
          manifestUrl: bundledFallbackUrl ? 'vite-bundle' : manifestUrl,
          diagnostic: `Manifest/Paket kaydı bulundu (${cand} -> ${entry})`,
        };
      }
      const rawFile = entry.url ?? entry.file ?? entry.dosya;
      if (rawFile) {
        return {
          resolved: {
            urls: withBundledPrimary(buildPublicAssetUrls(rawFile, modelBaseDirs)),
            manifestUrl: bundledFallbackUrl ? 'vite-bundle' : manifestUrl,
            configOverrides: {
              ...(typeof entry.targetHeight === 'number'
                ? { targetHeight: entry.targetHeight }
                : {}),
              ...(typeof entry.forwardRotationY === 'number'
                ? { forwardRotationY: entry.forwardRotationY }
                : {}),
            },
          },
          manifestUrl: bundledFallbackUrl ? 'vite-bundle' : manifestUrl,
          diagnostic: `Manifest nesne kaydı bulundu (${cand} -> ${rawFile})`,
        };
      }
    }

    const fileList = [
      ...(Array.isArray(manifest.files) ? manifest.files : []),
      ...(Array.isArray(manifest.dosyalar) ? manifest.dosyalar : []),
    ];
    if (fileList.length > 0) {
      const matchedFile = resolveCandidateFromUrlList(
        charId,
        fileList.map((f) => ({ key: f, url: f })),
      );
      if (matchedFile) {
        return {
          resolved: {
            urls: withBundledPrimary(buildPublicAssetUrls(matchedFile, modelBaseDirs)),
            manifestUrl: bundledFallbackUrl ? 'vite-bundle' : manifestUrl,
          },
          manifestUrl: bundledFallbackUrl ? 'vite-bundle' : manifestUrl,
          diagnostic: `Manifest dosya listesi eşleşti (${matchedFile})`,
        };
      }
    }

    if (bundledFallbackUrl) {
      return {
        resolved: {
          urls: [bundledFallbackUrl],
          manifestUrl: 'vite-bundle',
        },
        manifestUrl: 'vite-bundle',
        diagnostic: `Derlenmiş Vite paketinden yüklendi`,
      };
    }

    if (!options?.probeWithoutManifest) {
      return {
        resolved: null,
        manifestUrl,
        diagnostic: `${manifestUrl ?? 'manifest.json'} içinde "${charId}" için .glb tanımı yok`,
      };
    }
  }

  if (options?.probeWithoutManifest) {
    const primaryFile =
      CHARACTER_GLB_FILENAMES[charId] ?? `${candidates[0]}.glb`;
    const urls = withBundledPrimary(
      Array.from(
        new Set([
          ...MANIFEST_SEARCH_CANDIDATES[0].modelBaseDirs.map(
            (dir) => `${dir}${primaryFile}`,
          ),
          ...MANIFEST_SEARCH_CANDIDATES[1].modelBaseDirs.map(
            (dir) => `${dir}${primaryFile}`,
          ),
        ]),
      ),
    );
    return {
      resolved: { urls, manifestUrl },
      manifestUrl,
      diagnostic: `Doğrudan yol deneniyor: ${urls[0]}`,
    };
  }

  return {
    resolved: null,
    manifestUrl,
    diagnostic,
  };
}

function isValidGlbOrGltfBuffer(
  buffer: ArrayBuffer,
  contentType: string,
): { ok: boolean; error?: string } {
  const ct = contentType.toLowerCase();
  if (ct.includes('text/html') || ct.includes('application/xhtml')) {
    return { ok: false, error: 'HTML döndü (dosya sunucuda/APK içinde bulunamadı)' };
  }
  if (buffer.byteLength < 12) {
    return { ok: false, error: `Dosya çok kısa (${buffer.byteLength} bayt)` };
  }
  const view = new Uint8Array(buffer, 0, 4);
  const isBinaryGlb =
    view[0] === 0x67 &&
    view[1] === 0x6c &&
    view[2] === 0x54 &&
    view[3] === 0x46;
  if (isBinaryGlb) return { ok: true };

  const headText = new TextDecoder()
    .decode(new Uint8Array(buffer, 0, Math.min(32, buffer.byteLength)))
    .trimStart();
  if (headText.startsWith('{')) return { ok: true };

  return { ok: false, error: 'Geçersiz GLB/GLTF dosya başlığı' };
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if (!mat) continue;
        const stdMat = mat as THREE.MeshStandardMaterial;
        stdMat.map?.dispose();
        stdMat.normalMap?.dispose();
        stdMat.roughnessMap?.dispose();
        stdMat.metalnessMap?.dispose();
        stdMat.emissiveMap?.dispose();
        mat.dispose();
      }
    }
  });
}

/**
 * Modelin içindeki yüz/göz/burun/ayakkabı/at kuyruğu/arka saç düğümlerine bakarak
 * modelin zaten -Z'ye mi yoksa +Z'ye mi baktığını tespit eder.
 */
function detectModelForwardRotationY(
  modelRoot: THREE.Object3D,
  fallbackRotationY: number,
): number {
  const frontCues = [
    'Beard',
    'Mustache',
    'HairAcc',
    'HatBrim',
    'Glasses',
    'Shoe_L',
    'Shoe_R',
  ];
  for (const name of frontCues) {
    const obj = modelRoot.getObjectByName(name);
    if (obj && Math.abs(obj.position.z) > 0.005) {
      if (obj.position.z < -0.005) return 0;
      if (obj.position.z > 0.005) return Math.PI;
    }
  }
  const backCues = ['Ponytail', 'HairBack', 'HairBun', 'Backpack', 'Cape'];
  for (const name of backCues) {
    const obj = modelRoot.getObjectByName(name);
    if (obj && Math.abs(obj.position.z) > 0.005) {
      if (obj.position.z > 0.005) return 0;
      if (obj.position.z < -0.005) return Math.PI;
    }
  }

  modelRoot.updateMatrixWorld(true);
  const modelBox = new THREE.Box3().setFromObject(modelRoot);
  const modelCenterZ = modelBox.isEmpty() ? 0 : modelBox.getCenter(new THREE.Vector3()).z;

  const faceNameRe = /(?:face_eyes|face_mouth|face_brows|eye_l|eye_r|glasses|aviators|moustache|mustache|visor)(?:_\d+)?$/i;
  const backNameRe = /(?:hair_bow|hairbow|ponytail|hairback|hairbun|backpack|beetle_shell|cape)(?:_\d+)?$/i;
  let namedFrontDelta = 0;
  let namedFrontCount = 0;
  let namedBackDelta = 0;
  let namedBackCount = 0;

  const footBone =
    modelRoot.getObjectByName('FootL') ??
    modelRoot.getObjectByName('Foot.L') ??
    modelRoot.getObjectByName('FootR') ??
    modelRoot.getObjectByName('Foot.R') ??
    null;
  let feetMeshBox: THREE.Box3 | null = null;

  let shoeZSum = 0;
  let shoeCount = 0;
  let faceFeatureZSum = 0;
  let faceFeatureCount = 0;

  modelRoot.traverse((child) => {
    if (child === modelRoot) return;
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const box = new THREE.Box3().setFromObject(mesh);
    if (box.isEmpty()) return;
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    if (faceNameRe.test(child.name)) {
      namedFrontDelta += center.z - modelCenterZ;
      namedFrontCount += 1;
    } else if (backNameRe.test(child.name)) {
      namedBackDelta += center.z - modelCenterZ;
      namedBackCount += 1;
    }

    if (/_(?:Feet|Pants)(?:_\d+)?$/i.test(child.name) || /_Feet/i.test(child.name)) {
      if (!/_Pants/i.test(child.name)) {
        if (!feetMeshBox) feetMeshBox = box.clone();
        else feetMeshBox.union(box);
      }
    }

    // Ayakkabı küreleri (yer seviyesinde, hafif yanlarda)
    if (center.y < 0.16 && Math.abs(center.x) > 0.04 && Math.abs(center.z) > 0.015) {
      shoeZSum += center.z;
      shoeCount += 1;
    }
    // Göz/burun gibi küçük yüz detayları (kafa yüksekliğinde, öne taşan; arka aksesuarlar hariç)
    if (
      !backNameRe.test(child.name) &&
      center.y > 1.35 &&
      Math.max(size.x, size.y, size.z) < 0.14 &&
      Math.abs(center.z) > 0.14
    ) {
      faceFeatureZSum += center.z;
      faceFeatureCount += 1;
    }
  });

  if (namedFrontCount > 0) {
    return namedFrontDelta >= 0 ? Math.PI : 0;
  }
  if (namedBackCount > 0) {
    return namedBackDelta <= 0 ? Math.PI : 0;
  }
  if (footBone && feetMeshBox) {
    const ankleWorldPos = new THREE.Vector3();
    footBone.getWorldPosition(ankleWorldPos);
    const feetCenterZ = (feetMeshBox as THREE.Box3).getCenter(new THREE.Vector3()).z;
    const toeDelta = feetCenterZ - ankleWorldPos.z;
    if (Math.abs(toeDelta) > 0.015) {
      return toeDelta >= 0 ? Math.PI : 0;
    }
  }
  if (faceFeatureCount > 0) {
    return faceFeatureZSum >= 0 ? Math.PI : 0;
  }
  if (shoeCount > 0) {
    return shoeZSum >= 0 ? Math.PI : 0;
  }

  return fallbackRotationY;
}

/**
 * Yüklenen her .glb karakter modeline ortak ölçek (scale),
 * ayak tabanı zemin hizası (y = 0) ve koşu yönü (-Z) uygular.
 */
export function normalizeAndOrientGlbModel(
  modelRoot: THREE.Object3D,
  overrides?: Partial<GlbNormalizationConfig>,
): THREE.Group {
  const forwardRotationY =
    overrides?.forwardRotationY !== undefined
      ? overrides.forwardRotationY
      : detectModelForwardRotationY(
          modelRoot,
          STANDARD_CHARACTER_GLB_CONFIG.forwardRotationY,
        );

  const cfg: GlbNormalizationConfig = {
    ...STANDARD_CHARACTER_GLB_CONFIG,
    ...overrides,
    forwardRotationY,
  };

  modelRoot.position.set(0, 0, 0);
  modelRoot.rotation.set(0, 0, 0);
  modelRoot.scale.set(1, 1, 1);

  const mountGroup = new THREE.Group();
  mountGroup.name = 'glbNormalizedRoot';
  mountGroup.rotation.y = cfg.forwardRotationY;
  mountGroup.add(modelRoot);

  mountGroup.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = cfg.castShadow;
      mesh.receiveShadow = cfg.receiveShadow;
      if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
        mesh.frustumCulled = false;
      }
    }
  });

  mountGroup.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(mountGroup);
  const rawSize = rawBox.getSize(new THREE.Vector3());
  if (
    rawBox.isEmpty() ||
    !Number.isFinite(rawSize.y) ||
    rawSize.y <= 0.001
  ) {
    throw new Error('Geçersiz veya boş .glb karakter geometrisi');
  }

  // KayKit Rig_Medium modellerinde uzun şapka/anten/taç yüzünden gövde boyu küçülmesin
  let referenceHeight = rawSize.y;
  const hasKayKitHead = Boolean(modelRoot.getObjectByName('skin_head'));
  if (hasKayKitHead) {
    const headgearRe = /^(?:HatSanta|HatCrown|HatCap|Ant_L|Ant_R|hat_beanie|hat_cap)/i;
    const bodyBox = new THREE.Box3();
    mountGroup.traverse((child) => {
      const m = child as THREE.Mesh;
      if (!m.isMesh) return;
      let cur: THREE.Object3D | null = m;
      let isHeadgear = false;
      while (cur && cur !== mountGroup) {
        if (headgearRe.test(cur.name)) {
          isHeadgear = true;
          break;
        }
        cur = cur.parent;
      }
      if (!isHeadgear) {
        bodyBox.expandByObject(m);
      }
    });
    if (!bodyBox.isEmpty()) {
      const bSizeY = bodyBox.getSize(new THREE.Vector3()).y;
      if (Number.isFinite(bSizeY) && bSizeY > 0.5) {
        referenceHeight = bSizeY;
      }
    }
  }

  const uniformScale = cfg.targetHeight / referenceHeight;
  mountGroup.scale.setScalar(uniformScale);
  mountGroup.updateMatrixWorld(true);

  const alignedBox = new THREE.Box3().setFromObject(mountGroup);
  const alignedCenter = alignedBox.getCenter(new THREE.Vector3());
  mountGroup.position.set(
    -alignedCenter.x,
    cfg.groundY - alignedBox.min.y,
    -alignedCenter.z,
  );
  mountGroup.updateMatrixWorld(true);

  return mountGroup;
}

const CLIP_PATTERN_BY_STATE: Record<CharacterAnimationState, RegExp[]> = {
  run: [/run|sprint|jog|dash|kos/i, /walk|march|yuru/i],
  walk: [/walk|march|yuru/i, /run|sprint|jog/i],
  idle: [/idle|stand|breath|dur|bekle/i, /walk/i],
  jump: [/jump|leap|air|zipla/i, /run|idle/i],
  slide: [/slide|crouch|roll|duck|kay/i, /run|idle/i],
  skate: [/skate|board|surf|kaykay/i, /idle|run/i],
  joy: [/jump|cheer|joy|celebrate|sevin/i, /dance|idle/i],
  dance: [/dance|groove|dans/i, /idle/i],
  wave: [/wave|greet|hello|selam/i, /idle/i],
  talk: [/idle|stand|breath|dur|bekle/i, /walk/i],
};

interface ArticulatedGlbRig {
  hasJoints: boolean;
  waistPivot: THREE.Group;
  neckPivot: THREE.Group;
  armLPivot: THREE.Group;
  elbowLPivot: THREE.Group;
  armRPivot: THREE.Group;
  elbowRPivot: THREE.Group;
  legLPivot: THREE.Group;
  kneeLPivot: THREE.Group;
  legRPivot: THREE.Group;
  kneeRPivot: THREE.Group;
  antL: THREE.Object3D | null;
  antR: THREE.Object3D | null;
  antLRestRotX: number;
  antRRestRotX: number;
}

const HEAD_ATTACHMENT_NAMES = new Set<string>([
  'Head',
  'HairTop',
  'HatBrim',
  'HatTop',
  'Beard',
  'Mustache',
  'HairBack',
  'HairBun',
  'HairAcc',
  'HairL',
  'HairR',
  'Ponytail',
  'Glasses',
  'Ant_L',
  'Ant_R',
]);

function getLocalBoxInModel(
  modelRoot: THREE.Object3D,
  obj: THREE.Object3D,
): THREE.Box3 {
  const box = new THREE.Box3().setFromObject(obj);
  if (box.isEmpty()) return box;
  const invRoot = new THREE.Matrix4().copy(modelRoot.matrixWorld).invert();
  box.applyMatrix4(invRoot);
  return box;
}

/**
 * Hem tek parça (`Arm_L`/`Leg_L`) hem de iki segmentli (`ArmLU`+`ArmLL`, `LegLU`+`LegLL`)
 * GLB karakterlerini temiz bel, boyun, omuz, dirsek, kalça ve diz pivotlarına bağlar.
 * Yüz, göz, burun, saç, at kuyruğu, gözlük ve şapka parçaları boyun pivotuna;
 * ayakkabılar diz pivotuna kilitlenir.
 */
function buildArticulatedGlbRig(modelRoot: THREE.Object3D): ArticulatedGlbRig {
  modelRoot.updateMatrixWorld(true);

  const armLU = modelRoot.getObjectByName('ArmLU') ?? modelRoot.getObjectByName('Arm_L') ?? null;
  const armLL = modelRoot.getObjectByName('ArmLL') ?? null;
  const armRU = modelRoot.getObjectByName('ArmRU') ?? modelRoot.getObjectByName('Arm_R') ?? null;
  const armRL = modelRoot.getObjectByName('ArmRL') ?? null;
  const legLU = modelRoot.getObjectByName('LegLU') ?? modelRoot.getObjectByName('Leg_L') ?? null;
  const legLL = modelRoot.getObjectByName('LegLL') ?? null;
  const legRU = modelRoot.getObjectByName('LegRU') ?? modelRoot.getObjectByName('Leg_R') ?? null;
  const legRL = modelRoot.getObjectByName('LegRL') ?? null;

  const antL = modelRoot.getObjectByName('Ant_L') ?? null;
  const antR = modelRoot.getObjectByName('Ant_R') ?? null;

  const waistPivot = new THREE.Group();
  waistPivot.name = 'glbWaistPivot';
  const neckPivot = new THREE.Group();
  neckPivot.name = 'glbNeckPivot';
  const armLPivot = new THREE.Group();
  armLPivot.name = 'glbArmLPivot';
  const elbowLPivot = new THREE.Group();
  elbowLPivot.name = 'glbElbowLPivot';
  const armRPivot = new THREE.Group();
  armRPivot.name = 'glbArmRPivot';
  const elbowRPivot = new THREE.Group();
  elbowRPivot.name = 'glbElbowRPivot';
  const legLPivot = new THREE.Group();
  legLPivot.name = 'glbLegLPivot';
  const kneeLPivot = new THREE.Group();
  kneeLPivot.name = 'glbKneeLPivot';
  const legRPivot = new THREE.Group();
  legRPivot.name = 'glbLegRPivot';
  const kneeRPivot = new THREE.Group();
  kneeRPivot.name = 'glbKneeRPivot';

  const namedLimbs = new Set<THREE.Object3D>(
    [armLU, armLL, armRU, armRL, legLU, legLL, legRU, legRL].filter(
      (n): n is THREE.Object3D => n !== null,
    ),
  );

  // Eğer önceden hiyerarşik kemikler/çocuklar varsa dokunma; sadece düz parça sahnelerini rigle
  const meshNodes: THREE.Object3D[] = [];
  for (const child of [...modelRoot.children]) {
    if (child instanceof THREE.Group && child.name.startsWith('glb')) continue;
    if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
      return {
        hasJoints: false,
        waistPivot,
        neckPivot,
        armLPivot,
        elbowLPivot,
        armRPivot,
        elbowRPivot,
        legLPivot,
        kneeLPivot,
        legRPivot,
        kneeRPivot,
        antL: null,
        antR: null,
        antLRestRotX: 0,
        antRRestRotX: 0,
      };
    }
    meshNodes.push(child);
  }

  const hasJoints = Boolean(armLU || armRU || legLU || legRU || modelRoot.getObjectByName('Body'));
  if (!hasJoints) {
    return {
      hasJoints: false,
      waistPivot,
      neckPivot,
      armLPivot,
      elbowLPivot,
      armRPivot,
      elbowRPivot,
      legLPivot,
      kneeLPivot,
      legRPivot,
      kneeRPivot,
      antL: null,
      antR: null,
      antLRestRotX: 0,
      antRRestRotX: 0,
    };
  }

  // Kalan parçaları (gövde, kafa, ayakkabı) mekansal konum ve isimle sınıflandır
  const torsoNodes: THREE.Object3D[] = [];
  const headNodes: THREE.Object3D[] = [];
  let shoeL: THREE.Object3D | null = modelRoot.getObjectByName('Shoe_L') ?? null;
  let shoeR: THREE.Object3D | null = modelRoot.getObjectByName('Shoe_R') ?? null;

  const boxByNode = new Map<THREE.Object3D, THREE.Box3>();
  const centerByNode = new Map<THREE.Object3D, THREE.Vector3>();
  for (const node of meshNodes) {
    const b = getLocalBoxInModel(modelRoot, node);
    boxByNode.set(node, b);
    centerByNode.set(node, b.isEmpty() ? node.position.clone() : b.getCenter(new THREE.Vector3()));
  }

  for (const node of meshNodes) {
    if (namedLimbs.has(node) || node === shoeL || node === shoeR) continue;
    const c = centerByNode.get(node)!;
    const isFootHeight = c.y < 0.16 && Math.abs(c.x) > 0.04;
    if (isFootHeight && !shoeL && c.x < 0) {
      shoeL = node;
      continue;
    }
    if (isFootHeight && !shoeR && c.x > 0) {
      shoeR = node;
      continue;
    }
    if (HEAD_ATTACHMENT_NAMES.has(node.name) || c.y >= 1.335) {
      headNodes.push(node);
    } else if (node.name === 'Body' || c.y >= 0.72) {
      torsoNodes.push(node);
    } else {
      torsoNodes.push(node);
    }
  }

  const legRef = legLU ?? legRU;
  const legBox = legRef ? boxByNode.get(legRef) : null;
  const legLLBox = legLL ? boxByNode.get(legLL) : null;
  const armRef = armLU ?? armRU;
  const armBox = armRef ? boxByNode.get(armRef) : null;
  const armLLBox = armLL ? boxByNode.get(armLL) : null;

  const hipY = legBox && !legBox.isEmpty() ? legBox.max.y - 0.02 : 0.77;
  const kneeY =
    legLLBox && !legLLBox.isEmpty() && legBox && !legBox.isEmpty()
      ? (legBox.min.y + legLLBox.max.y) * 0.5
      : hipY - 0.34;
  const waistY = hipY + 0.01;
  const neckY = 1.34;
  const shoulderY =
    armBox && !armBox.isEmpty() ? armBox.max.y - 0.03 : waistY + 0.46;
  const elbowY =
    armLLBox && !armLLBox.isEmpty() && armBox && !armBox.isEmpty()
      ? (armBox.min.y + armLLBox.max.y) * 0.5
      : shoulderY - 0.22;

  waistPivot.position.set(0, waistY, 0);
  modelRoot.add(waistPivot);

  neckPivot.position.set(0, neckY - waistY, 0);
  waistPivot.add(neckPivot);

  const armLCenter = armLU ? centerByNode.get(armLU)! : new THREE.Vector3(-0.305, shoulderY, 0);
  armLPivot.position.set(armLCenter.x * 0.88, shoulderY - waistY, 0);
  waistPivot.add(armLPivot);
  const armLLCenter = armLL ? centerByNode.get(armLL)! : new THREE.Vector3(-0.35, elbowY, 0);
  elbowLPivot.position.set(
    armLLCenter.x - armLPivot.position.x,
    elbowY - shoulderY,
    0,
  );
  armLPivot.add(elbowLPivot);

  const armRCenter = armRU ? centerByNode.get(armRU)! : new THREE.Vector3(0.305, shoulderY, 0);
  armRPivot.position.set(armRCenter.x * 0.88, shoulderY - waistY, 0);
  waistPivot.add(armRPivot);
  const armRLCenter = armRL ? centerByNode.get(armRL)! : new THREE.Vector3(0.35, elbowY, 0);
  elbowRPivot.position.set(
    armRLCenter.x - armRPivot.position.x,
    elbowY - shoulderY,
    0,
  );
  armRPivot.add(elbowRPivot);

  const legLCenter = legLU ? centerByNode.get(legLU)! : new THREE.Vector3(-0.11, hipY, 0);
  legLPivot.position.set(legLCenter.x, hipY, 0);
  modelRoot.add(legLPivot);
  kneeLPivot.position.set(0, kneeY - hipY, 0);
  legLPivot.add(kneeLPivot);

  const legRCenter = legRU ? centerByNode.get(legRU)! : new THREE.Vector3(0.11, hipY, 0);
  legRPivot.position.set(legRCenter.x, hipY, 0);
  modelRoot.add(legRPivot);
  kneeRPivot.position.set(0, kneeY - hipY, 0);
  legRPivot.add(kneeRPivot);

  modelRoot.updateMatrixWorld(true);

  for (const tNode of torsoNodes) waistPivot.attach(tNode);
  for (const hNode of headNodes) neckPivot.attach(hNode);

  if (armLU) armLPivot.attach(armLU);
  if (armLL) elbowLPivot.attach(armLL);
  if (armRU) armRPivot.attach(armRU);
  if (armRL) elbowRPivot.attach(armRL);

  if (legLU) legLPivot.attach(legLU);
  if (legLL) kneeLPivot.attach(legLL);
  else if (shoeL) legLPivot.attach(shoeL);
  if (legLL && shoeL) kneeLPivot.attach(shoeL);

  if (legRU) legRPivot.attach(legRU);
  if (legRL) kneeRPivot.attach(legRL);
  else if (shoeR) legRPivot.attach(shoeR);
  if (legRL && shoeR) kneeRPivot.attach(shoeR);

  return {
    hasJoints: true,
    waistPivot,
    neckPivot,
    armLPivot,
    elbowLPivot,
    armRPivot,
    elbowRPivot,
    legLPivot,
    kneeLPivot,
    legRPivot,
    kneeRPivot,
    antL,
    antR,
    antLRestRotX: antL ? antL.rotation.x : 0,
    antRRestRotX: antR ? antR.rotation.x : 0,
  };
}

/**
 * Yüklenen .glb içindeki animasyon kliplerini (varsa) oynatır;
 * klip yoksa iki segmentli eklem hiyerarşisini oyunun koşu/zıplama/kayma/kaykay/menü
 * pozlarına göre doğal ve akıcı biçimde hareketlendirir.
 */
export function createGlbAnimationController(
  mountGroup: THREE.Group,
  modelRoot: THREE.Object3D,
  clips: readonly THREE.AnimationClip[],
  sourceUrl: string,
): ExternalCharacterController {
  const validClips = clips.filter(
    (clip) => clip && clip.tracks && clip.tracks.length > 0,
  );
  const baseMountY = mountGroup.position.y;
  const baseMountScale = mountGroup.scale.y;
  const baseForwardRotY = mountGroup.rotation.y;

  // modelRoot lokal uzayında: -Z bakan model (rotY=0) -> dir = +1; +Z bakan model (rotY=Math.PI) -> dir = -1
  const dir = Math.abs(baseForwardRotY) > Math.PI * 0.5 ? -1 : 1;

  const eyeBlinkPivot = modelRoot.getObjectByName('EyeBlinkPivot') ?? null;
  const mouthSmilePivot = modelRoot.getObjectByName('MouthSmilePivot') ?? null;
  const browsPivot = modelRoot.getObjectByName('BrowsPivot') ?? null;
  const baseMouthY = mouthSmilePivot ? mouthSmilePivot.position.y : 0;
  const baseBrowY = browsPivot ? browsPivot.position.y : 0;
  let faceTimer = 0;
  let talkTimer = 0;
  let wasTalking = false;
  let greetingBlinkTimer = 0;

  const updateFacialExpression = (safeDt: number, state: CharacterAnimationState) => {
    faceTimer += safeDt;
    const isTalking = state === 'talk';
    if (isTalking && !wasTalking) {
      talkTimer = 0;
      greetingBlinkTimer = 0.18;
    }
    wasTalking = isTalking;
    if (isTalking) {
      talkTimer += safeDt;
    } else {
      talkTimer = 0;
    }
    if (greetingBlinkTimer > 0) {
      greetingBlinkTimer = Math.max(0, greetingBlinkTimer - safeDt);
    }

    const speechPose = isTalking ? computeSpeakingGesturePose(talkTimer, 1.0) : null;

    let blinkClose = 0;
    if (eyeBlinkPivot) {
      if (greetingBlinkTimer > 0) {
        blinkClose = Math.sin((greetingBlinkTimer / 0.18) * Math.PI);
      } else if (isTalking) {
        // Frequent natural conversational blinks every ~1.65s while speaking
        const tCycle = faceTimer % 3.3;
        if (tCycle >= 1.35 && tCycle <= 1.52) {
          blinkClose = Math.sin(((tCycle - 1.35) / 0.17) * Math.PI);
        } else if (tCycle >= 2.95 && tCycle <= 3.11) {
          blinkClose = Math.sin(((tCycle - 2.95) / 0.16) * Math.PI);
        }
      } else {
        // Natural blink every ~2.85s with occasional friendly double-blink
        const cycle = faceTimer % 5.7;
        if (cycle >= 2.55 && cycle <= 2.71) {
          blinkClose = Math.sin(((cycle - 2.55) / 0.16) * Math.PI);
        } else if (cycle >= 5.15 && cycle <= 5.29) {
          blinkClose = Math.sin(((cycle - 5.15) / 0.14) * Math.PI);
        } else if (cycle >= 5.36 && cycle <= 5.5) {
          blinkClose = Math.sin(((cycle - 5.36) / 0.14) * Math.PI);
        }
      }
      const blinkScaleY = Math.max(0.06, 1 - 0.94 * blinkClose);
      eyeBlinkPivot.scale.set(1 + (1 - blinkScaleY) * 0.05, blinkScaleY, 1);
      if (browsPivot) {
        const smileLift = speechPose
          ? 0.65 + speechPose.mouthOpen * 0.7
          : 0.5 + 0.5 * Math.sin(faceTimer * 1.35);
        browsPivot.position.y =
          baseBrowY + smileLift * 0.008 - (1 - blinkScaleY) * 0.005;
      }
    }
    if (mouthSmilePivot) {
      if (speechPose) {
        mouthSmilePivot.scale.set(
          1.12 + speechPose.mouthOpen * 0.18,
          0.92 + speechPose.mouthOpen * 1.15,
          1,
        );
        mouthSmilePivot.position.y = baseMouthY + speechPose.mouthOpen * 0.007;
      } else {
        const smilePulse = 0.5 + 0.5 * Math.sin(faceTimer * 1.35);
        const isWarmPose = state === 'idle' || state === 'joy' || state === 'wave';
        const baseScale = isWarmPose ? 1.1 : 1.03;
        mouthSmilePivot.scale.set(
          baseScale + smilePulse * 0.08,
          baseScale + smilePulse * 0.14,
          1,
        );
        mouthSmilePivot.position.y = baseMouthY + smilePulse * 0.004;
      }
    }
  };

  if (validClips.length === 0) {
    const rigJoints = buildArticulatedGlbRig(modelRoot);
    let phase = 0;

    return {
      active: true,
      sourceUrl,
      clipCount: 0,
      mountGroup,
      update: (dt, state, timeScale = 1) => {
        const safeDt = Math.min(Math.max(dt, 0), 0.1);
        updateFacialExpression(safeDt, state);
        if (timeScale <= 0 && state === 'idle') {
          mountGroup.position.y = baseMountY;
          mountGroup.rotation.set(0, baseForwardRotY, 0);
          if (rigJoints.hasJoints) {
            rigJoints.waistPivot.rotation.set(0, 0, 0);
            rigJoints.neckPivot.rotation.set(0, 0, 0);
            rigJoints.armLPivot.rotation.set(0, 0, -0.08);
            rigJoints.armRPivot.rotation.set(0, 0, 0.08);
            rigJoints.elbowLPivot.rotation.set(dir * 0.16, 0, 0);
            rigJoints.elbowRPivot.rotation.set(dir * 0.16, 0, 0);
            rigJoints.legLPivot.rotation.set(0, 0, 0);
            rigJoints.legRPivot.rotation.set(0, 0, 0);
            rigJoints.kneeLPivot.rotation.set(0, 0, 0);
            rigJoints.kneeRPivot.rotation.set(0, 0, 0);
          }
          return;
        }
        const pace =
          state === 'run'
            ? 14.4
            : state === 'walk'
              ? 7.6
              : state === 'dance'
                ? 6.6
                : 3.8;
        phase += safeDt * Math.max(0.45, timeScale) * pace;
        const swing = Math.sin(phase);
        const doubleBounce = Math.abs(swing);

        if (!rigJoints.hasJoints) {
          if (state === 'run' || state === 'walk') {
            mountGroup.position.y = baseMountY + doubleBounce * (state === 'run' ? 0.08 : 0.045);
            mountGroup.rotation.z = swing * (state === 'run' ? 0.045 : 0.025);
            mountGroup.rotation.y = baseForwardRotY + swing * 0.04;
          } else if (state === 'joy') {
            mountGroup.position.y = baseMountY + Math.max(0, swing) * 0.12;
            mountGroup.rotation.z = 0;
            mountGroup.rotation.y = baseForwardRotY;
          } else {
            mountGroup.position.y = baseMountY + (Math.sin(phase * 0.8) * 0.5 + 0.5) * 0.015;
            mountGroup.rotation.z = 0;
            mountGroup.rotation.y = baseForwardRotY + Math.sin(phase * 0.4) * 0.06;
          }
          return;
        }

        const {
          waistPivot,
          neckPivot,
          armLPivot,
          elbowLPivot,
          armRPivot,
          elbowRPivot,
          legLPivot,
          kneeLPivot,
          legRPivot,
          kneeRPivot,
          antL,
          antR,
          antLRestRotX,
          antRRestRotX,
        } = rigJoints;

        // dir = +1 (-Z facing): leanForward = -0.18, swingForward = +angle, kneeBend = -angle, elbowBend = +angle
        // dir = -1 (+Z facing): leanForward = +0.18, swingForward = -angle, kneeBend = +angle, elbowBend = -angle
        if (state === 'run' || state === 'walk') {
          const isRun = state === 'run';
          const legAmp = isRun ? 0.86 : 0.52;
          const armAmp = isRun ? 0.88 : 0.48;

          mountGroup.position.y = baseMountY + doubleBounce * (isRun ? 0.075 : 0.038);
          mountGroup.rotation.z = -swing * (isRun ? 0.032 : 0.018);
          mountGroup.rotation.y = baseForwardRotY;

          waistPivot.rotation.set(
            dir * (isRun ? -0.18 : -0.07),
            swing * (isRun ? 0.14 : 0.07),
            swing * 0.03,
          );
          neckPivot.rotation.set(
            dir * (isRun ? 0.13 : 0.05),
            -swing * (isRun ? 0.1 : 0.05),
            0,
          );

          legLPivot.rotation.set(dir * (swing * legAmp + 0.05), 0, 0);
          legRPivot.rotation.set(dir * (-swing * legAmp + 0.05), 0, 0);

          const kneeBendL = isRun
            ? Math.max(0.06, (1 - Math.cos(phase - 0.55)) * 0.55)
            : Math.max(0.04, (1 - Math.cos(phase - 0.5)) * 0.3);
          const kneeBendR = isRun
            ? Math.max(0.06, (1 + Math.cos(phase - 0.55)) * 0.55)
            : Math.max(0.04, (1 + Math.cos(phase - 0.5)) * 0.3);
          kneeLPivot.rotation.set(-dir * kneeBendL, 0, 0);
          kneeRPivot.rotation.set(-dir * kneeBendR, 0, 0);

          armLPivot.rotation.set(dir * (-swing * armAmp + 0.06), 0, -0.1);
          armRPivot.rotation.set(dir * (swing * armAmp + 0.06), 0, 0.1);

          const elbowL = isRun ? 0.55 + Math.max(0, -swing) * 0.35 : 0.28;
          const elbowR = isRun ? 0.55 + Math.max(0, swing) * 0.35 : 0.28;
          elbowLPivot.rotation.set(dir * elbowL, 0, 0);
          elbowRPivot.rotation.set(dir * elbowR, 0, 0);

          if (antL && antR) {
            antL.rotation.x = antLRestRotX + Math.sin(phase * 1.5) * 0.22;
            antR.rotation.x = antRRestRotX - Math.sin(phase * 1.5) * 0.22;
          }
        } else if (state === 'jump') {
          mountGroup.position.y = baseMountY;
          mountGroup.rotation.z = 0;
          mountGroup.rotation.y = baseForwardRotY;

          waistPivot.rotation.set(dir * -0.08, 0, 0);
          neckPivot.rotation.set(dir * 0.06, 0, 0);

          armLPivot.rotation.set(dir * 1.95, 0, -0.24);
          armRPivot.rotation.set(dir * 1.95, 0, 0.24);
          elbowLPivot.rotation.set(dir * 0.35, 0, 0);
          elbowRPivot.rotation.set(dir * 0.35, 0, 0);

          legLPivot.rotation.set(dir * 0.65, 0, 0);
          legRPivot.rotation.set(dir * -0.32, 0, 0);
          kneeLPivot.rotation.set(-dir * 0.85, 0, 0);
          kneeRPivot.rotation.set(-dir * 0.45, 0, 0);

          if (antL && antR) {
            antL.rotation.x = antLRestRotX - 0.18;
            antR.rotation.x = antRRestRotX - 0.18;
          }
        } else if (state === 'slide') {
          mountGroup.position.y = baseMountY - 0.42 * baseMountScale;
          mountGroup.rotation.z = 0;
          mountGroup.rotation.y = baseForwardRotY;

          waistPivot.rotation.set(dir * 0.46, 0, 0);
          neckPivot.rotation.set(dir * -0.34, 0, 0);

          armLPivot.rotation.set(dir * -0.32, 0, -0.74);
          armRPivot.rotation.set(dir * -0.32, 0, 0.74);
          elbowLPivot.rotation.set(dir * 0.22, 0, 0);
          elbowRPivot.rotation.set(dir * 0.22, 0, 0);

          legLPivot.rotation.set(dir * 1.15, 0, 0);
          legRPivot.rotation.set(dir * -0.22, 0, 0);
          kneeLPivot.rotation.set(-dir * 0.12, 0, 0);
          kneeRPivot.rotation.set(-dir * 0.95, 0, 0);
        } else if (state === 'skate') {
          mountGroup.position.y = baseMountY + Math.sin(phase * 0.7) * 0.022;
          mountGroup.rotation.z = Math.sin(phase * 0.6) * 0.03;
          mountGroup.rotation.y = baseForwardRotY;

          waistPivot.rotation.set(dir * -0.14, 0.42, 0);
          neckPivot.rotation.set(dir * 0.08, -0.42, 0);

          armLPivot.rotation.set(dir * 0.18, 0, -0.58);
          armRPivot.rotation.set(dir * -0.18, 0, 0.58);
          elbowLPivot.rotation.set(dir * 0.42, 0, 0);
          elbowRPivot.rotation.set(dir * 0.42, 0, 0);

          legLPivot.rotation.set(dir * 0.28, 0, -0.08);
          legRPivot.rotation.set(dir * -0.22, 0, 0.08);
          kneeLPivot.rotation.set(-dir * 0.42, 0, 0);
          kneeRPivot.rotation.set(-dir * 0.38, 0, 0);
        } else if (state === 'joy') {
          const hop = Math.max(0, swing);
          mountGroup.position.y = baseMountY + hop * 0.14;
          mountGroup.rotation.z = 0;
          mountGroup.rotation.y = baseForwardRotY;

          waistPivot.rotation.set(dir * -0.08, Math.sin(phase * 0.5) * 0.1, 0);
          neckPivot.rotation.set(dir * 0.06, 0, 0);

          armLPivot.rotation.set(dir * (2.05 + hop * 0.22), 0, -0.28);
          armRPivot.rotation.set(dir * (2.05 + hop * 0.22), 0, 0.28);
          elbowLPivot.rotation.set(dir * 0.24, 0, 0);
          elbowRPivot.rotation.set(dir * 0.24, 0, 0);

          legLPivot.rotation.set(dir * (hop * 0.35), 0, 0);
          legRPivot.rotation.set(dir * (-hop * 0.18), 0, 0);
          kneeLPivot.rotation.set(-dir * (hop * 0.45), 0, 0);
          kneeRPivot.rotation.set(-dir * (hop * 0.2), 0, 0);
        } else if (state === 'wave') {
          mountGroup.position.y = baseMountY + doubleBounce * 0.026;
          mountGroup.rotation.z = 0;
          mountGroup.rotation.y = baseForwardRotY + Math.sin(phase * 0.45) * 0.1;

          waistPivot.rotation.set(dir * -0.04, 0.08, 0);
          neckPivot.rotation.set(dir * 0.04, -0.06, Math.sin(phase * 0.6) * 0.06);

          armLPivot.rotation.set(dir * -0.05, 0, -0.14);
          armRPivot.rotation.set(dir * 2.15, 0, 0.3 + Math.sin(phase * 2.3) * 0.25);
          elbowLPivot.rotation.set(dir * 0.22, 0, 0);
          elbowRPivot.rotation.set(dir * 0.2, 0, 0);

          legLPivot.rotation.set(dir * 0.04, 0, 0);
          legRPivot.rotation.set(dir * -0.04, 0, 0);
          kneeLPivot.rotation.set(0, 0, 0);
          kneeRPivot.rotation.set(0, 0, 0);
        } else if (state === 'dance') {
          mountGroup.position.y = baseMountY + doubleBounce * 0.052;
          mountGroup.rotation.z = Math.sin(phase * 0.5) * 0.052;
          mountGroup.rotation.y = baseForwardRotY + Math.sin(phase * 0.5) * 0.14;

          waistPivot.rotation.set(dir * -0.06, Math.sin(phase * 0.5) * 0.22, Math.sin(phase * 0.5) * 0.06);
          neckPivot.rotation.set(dir * 0.04, -Math.sin(phase * 0.5) * 0.14, 0);

          armLPivot.rotation.set(dir * (1.2 + swing * 0.5), 0, -0.32);
          armRPivot.rotation.set(dir * (1.2 - swing * 0.5), 0, 0.32);
          elbowLPivot.rotation.set(dir * 0.45, 0, 0);
          elbowRPivot.rotation.set(dir * 0.45, 0, 0);

          legLPivot.rotation.set(dir * (swing * 0.26), 0, 0);
          legRPivot.rotation.set(dir * (-swing * 0.26), 0, 0);
          kneeLPivot.rotation.set(-dir * Math.max(0, swing) * 0.35, 0, 0);
          kneeRPivot.rotation.set(-dir * Math.max(0, -swing) * 0.35, 0, 0);
        } else if (state === 'talk') {
          const pose = computeSpeakingGesturePose(talkTimer, 1.0);
          mountGroup.position.y = baseMountY + (Math.sin(phase * 0.9) * 0.5 + 0.5) * 0.016;
          mountGroup.rotation.z = 0;
          mountGroup.rotation.y = baseForwardRotY + pose.chestYawY * 0.5;

          waistPivot.rotation.set(dir * -0.03, pose.chestYawY, 0);
          neckPivot.rotation.set(dir * pose.headNodX, pose.headYawY, 0);

          armLPivot.rotation.set(dir * -pose.leftArmX * 0.9, 0, -0.18 + pose.leftArmZ);
          armRPivot.rotation.set(dir * -pose.rightArmX * 0.95, 0, 0.18 + pose.rightArmZ);
          elbowLPivot.rotation.set(dir * (0.65 + Math.abs(pose.leftElbowZ) * 0.55), 0, 0);
          elbowRPivot.rotation.set(dir * (0.72 + Math.abs(pose.rightElbowZ) * 0.55), 0, 0);
          legLPivot.rotation.set(0, 0, 0);
          legRPivot.rotation.set(0, 0, 0);
          kneeLPivot.rotation.set(0, 0, 0);
          kneeRPivot.rotation.set(0, 0, 0);

          if (antL && antR) {
            antL.rotation.x = antLRestRotX + pose.headNodX * 1.4;
            antR.rotation.x = antRRestRotX - pose.headNodX * 1.4;
          }
        } else {
          // idle
          const breath = Math.sin(phase * 0.8);
          mountGroup.position.y = baseMountY + (breath * 0.5 + 0.5) * 0.015;
          mountGroup.rotation.z = 0;
          mountGroup.rotation.y = baseForwardRotY + Math.sin(phase * 0.4) * 0.06;

          waistPivot.rotation.set(dir * (-0.02 + breath * 0.02), 0, 0);
          neckPivot.rotation.set(0, Math.sin(phase * 0.35) * 0.08, 0);

          armLPivot.rotation.set(dir * (breath * 0.06), 0, -0.08);
          armRPivot.rotation.set(dir * (-breath * 0.06), 0, 0.08);
          elbowLPivot.rotation.set(dir * 0.16, 0, 0);
          elbowRPivot.rotation.set(dir * 0.16, 0, 0);
          legLPivot.rotation.set(0, 0, 0);
          legRPivot.rotation.set(0, 0, 0);
          kneeLPivot.rotation.set(0, 0, 0);
          kneeRPivot.rotation.set(0, 0, 0);

          if (antL && antR) {
            antL.rotation.x = antLRestRotX + breath * 0.12;
            antR.rotation.x = antRRestRotX - breath * 0.12;
          }
        }
      },
      dispose: () => {
        disposeObjectTree(mountGroup);
      },
    };
  }

  const mixer = new THREE.AnimationMixer(modelRoot);
  const actionByState = new Map<CharacterAnimationState, THREE.AnimationAction>();

  const findClipForState = (state: CharacterAnimationState): THREE.AnimationClip => {
    const patterns = CLIP_PATTERN_BY_STATE[state];
    for (const pattern of patterns) {
      const matched = validClips.find((clip) => pattern.test(clip.name));
      if (matched) return matched;
    }
    return validClips[0];
  };

  const getActionForState = (state: CharacterAnimationState): THREE.AnimationAction => {
    let cached = actionByState.get(state);
    if (!cached) {
      const clip = findClipForState(state);
      cached = mixer.clipAction(clip);
      cached.enabled = true;
      cached.setLoop(THREE.LoopRepeat, Infinity);
      actionByState.set(state, cached);
    }
    return cached;
  };

  let currentState: CharacterAnimationState = 'idle';
  let currentAction = getActionForState('idle');
  currentAction.play();

  // Conversational upper-body bones for expressive speaking gestures overlaid cleanly onto Idle clip
  const chestBone = modelRoot.getObjectByName('chest') ?? null;
  const headBone = modelRoot.getObjectByName('head') ?? null;
  const upperArmLBone = modelRoot.getObjectByName('upperarml') ?? null;
  const lowerArmLBone = modelRoot.getObjectByName('lowerarml') ?? null;
  const handLBone = modelRoot.getObjectByName('handl') ?? null;
  const upperArmRBone = modelRoot.getObjectByName('upperarmr') ?? null;
  const lowerArmRBone = modelRoot.getObjectByName('lowerarmr') ?? null;
  const handRBone = modelRoot.getObjectByName('handr') ?? null;

  const talkBones = [
    chestBone,
    headBone,
    upperArmLBone,
    lowerArmLBone,
    handLBone,
    upperArmRBone,
    lowerArmRBone,
    handRBone,
  ];
  const restQuatByBone = new Map<THREE.Object3D, THREE.Quaternion>();
  for (const bone of talkBones) {
    if (bone) restQuatByBone.set(bone, bone.quaternion.clone());
  }
  const quatTrackedBonesByClip = new Map<THREE.AnimationClip, Set<string>>();
  for (const clip of validClips) {
    const tracked = new Set<string>();
    for (const track of clip.tracks) {
      if (/\.quaternion$/i.test(track.name)) {
        tracked.add(track.name.replace(/\.quaternion$/i, ''));
      }
    }
    quatTrackedBonesByClip.set(clip, tracked);
  }

  const talkQuat = new THREE.Quaternion();
  const talkEuler = new THREE.Euler();
  let talkBlend = 0;
  let hadTalkOverlay = false;

  return {
    active: true,
    sourceUrl,
    clipCount: validClips.length,
    mountGroup,
    update: (dt, state, timeScale = 1) => {
      const safeDt = Math.min(Math.max(dt, 0), 0.1);
      updateFacialExpression(safeDt, state);
      if (state !== currentState) {
        const nextAction = getActionForState(state);
        if (nextAction !== currentAction) {
          nextAction.reset();
          nextAction.setEffectiveTimeScale(1);
          nextAction.setEffectiveWeight(1);
          nextAction.play();
          if (timeScale <= 0 && state === 'idle') {
            currentAction.stop();
          } else {
            const fadeDur = state === 'slide' || state === 'jump' ? 0.075 : 0.14;
            currentAction.crossFadeTo(nextAction, fadeDur, true);
          }
          currentAction = nextAction;
        }
        currentState = state;
      }
      if (timeScale <= 0 && state === 'idle') {
        currentAction.time = 0;
        mixer.update(0);
        return;
      }
      const effectiveScale = state === 'run' ? Math.max(0.65, timeScale) : Math.max(0, timeScale);
      mixer.update(safeDt * effectiveScale);

      const trackedBones = quatTrackedBonesByClip.get(currentAction.getClip());
      const restoreUntracked = () => {
        for (const bone of talkBones) {
          if (!bone) continue;
          if (!trackedBones?.has(bone.name)) {
            const restQ = restQuatByBone.get(bone);
            if (restQ) bone.quaternion.copy(restQ);
          }
        }
      };

      const targetTalkBlend = state === 'talk' ? 1 : 0;
      talkBlend += (targetTalkBlend - talkBlend) * (1 - Math.exp(-10.5 * safeDt));
      if (talkBlend > 0.01) {
        hadTalkOverlay = true;
        restoreUntracked();
        const pose = computeSpeakingGesturePose(talkTimer > 0 ? talkTimer : faceTimer, talkBlend);
        if (chestBone) {
          talkEuler.set(0, pose.chestYawY, 0);
          chestBone.quaternion.premultiply(talkQuat.setFromEuler(talkEuler));
        }
        if (headBone) {
          talkEuler.set(pose.headNodX, pose.headYawY, 0);
          headBone.quaternion.premultiply(talkQuat.setFromEuler(talkEuler));
        }
        if (upperArmLBone) {
          talkEuler.set(pose.leftArmX, 0.08 * talkBlend, pose.leftArmZ);
          upperArmLBone.quaternion.premultiply(talkQuat.setFromEuler(talkEuler));
        }
        if (upperArmRBone) {
          talkEuler.set(pose.rightArmX, -0.08 * talkBlend, pose.rightArmZ);
          upperArmRBone.quaternion.premultiply(talkQuat.setFromEuler(talkEuler));
        }
        if (lowerArmLBone) {
          talkEuler.set(0, 0, pose.leftElbowZ * 0.72);
          lowerArmLBone.quaternion.multiply(talkQuat.setFromEuler(talkEuler));
        }
        if (lowerArmRBone) {
          talkEuler.set(0, 0, pose.rightElbowZ * 0.72);
          lowerArmRBone.quaternion.multiply(talkQuat.setFromEuler(talkEuler));
        }
        if (handLBone) {
          talkEuler.set(0.18 * talkBlend, pose.leftHandTwist, 0);
          handLBone.quaternion.multiply(talkQuat.setFromEuler(talkEuler));
        }
        if (handRBone) {
          talkEuler.set(0.18 * talkBlend, pose.rightHandTwist, 0);
          handRBone.quaternion.multiply(talkQuat.setFromEuler(talkEuler));
        }
      } else if (hadTalkOverlay) {
        hadTalkOverlay = false;
        restoreUntracked();
      }
    },
    dispose: () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(modelRoot);
      disposeObjectTree(mountGroup);
    },
  };
}

interface GlbOutfitPalette {
  primary: number;
  secondary: number;
  accent: number;
  pants: number;
  boots: number;
}

const OUTFIT_GLB_PALETTES: Record<Exclude<OutfitId, 'holiday_knit'>, GlbOutfitPalette> = {
  winter_parka: { primary: 0x1e3a8a, secondary: 0xbae6fd, accent: 0x38bdf8, pants: 0x0f172a, boots: 0x1e293b },
  street_track: { primary: 0x18181b, secondary: 0x2dd4bf, accent: 0x06b6d4, pants: 0x27272a, boots: 0x0f172a },
  royal_gold: { primary: 0x581c87, secondary: 0xfde047, accent: 0xf59e0b, pants: 0x1e102e, boots: 0x4c1d95 },
  antakya_velvet: { primary: 0x9f1239, secondary: 0xfef3c7, accent: 0xfb7185, pants: 0x3f0c1d, boots: 0x451a03 },
  harbiye_emerald: { primary: 0x065f46, secondary: 0xa7f3d0, accent: 0x34d399, pants: 0x064e3b, boots: 0x1f2937 },
  iskenderun_navy: { primary: 0x0c4a6e, secondary: 0xf8fafc, accent: 0x0ea5e9, pants: 0x0f172a, boots: 0x1e293b },
  kunefe_amber: { primary: 0x9a3412, secondary: 0xfde047, accent: 0xfb923c, pants: 0x431407, boots: 0x29150a },
  amanos_carbon: { primary: 0x111827, secondary: 0xef4444, accent: 0xf87171, pants: 0x09090b, boots: 0x18181b },
  snow_crystal: { primary: 0x0369a1, secondary: 0xf0f9ff, accent: 0x7dd3fc, pants: 0x0c4a6e, boots: 0xe0f2fe },
  asi_sunset: { primary: 0xbe185d, secondary: 0xfcd34d, accent: 0xf43f5e, pants: 0x500724, boots: 0x3b0764 },
  midnight_neon: { primary: 0x1e1b4b, secondary: 0xc084fc, accent: 0xfacc15, pants: 0x09090b, boots: 0x312e81 },
};

type SemanticOutfitSlot =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'pants'
  | 'boots'
  | 'shell';

function resolveMaterialOutfitSlot(matName: string): SemanticOutfitSlot | null {
  const n = matName.toLowerCase();
  if (n === 'shirt' || n === 'cape' || n === 'hat') return 'primary';
  if (n === 'collar' || n === 'cuff' || n === 'scarf' || n === 'hatband' || n === 'linen' || n === 'tie') return 'secondary';
  if (n === 'pack' || n === 'belt' || n === 'glasses_frame' || n === 'visor') return 'accent';
  if (n === 'trousers') return 'pants';
  if (n === 'boots') return 'boots';
  if (n === 'shell') return 'shell';
  return null;
}

/**
 * Yüklenen GLTF sahnesini normalize edip mevcut CharacterRig üzerine bağlar;
 * böylece kaykay, mıknatıs halkası, kalkan, aura ve market kostümleri çalışmaya devam eder.
 */
export function attachGlbToCharacterRig(
  rig: CharacterRig,
  gltfScene: THREE.Object3D,
  clips: readonly THREE.AnimationClip[],
  sourceUrl: string,
  normalizationOverrides?: Partial<GlbNormalizationConfig>,
  cartoonToon = false,
): ExternalCharacterController {
  const mountGroup = normalizeAndOrientGlbModel(gltfScene, normalizationOverrides);

  // Semantik materyalleri kaydet ve çizgi film PBR / cel-shading görünümünü ayarla
  const savedMaterials = new Map<
    THREE.MeshStandardMaterial | THREE.MeshToonMaterial,
    {
      slot: SemanticOutfitSlot;
      color: number;
      emissive: number;
      emissiveIntensity: number;
    }
  >();

  mountGroup.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const hasUv = Boolean(mesh.geometry?.attributes?.uv);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const nextMats: THREE.Material[] = [];
    let replaced = false;

    for (const mat of mats) {
      if (!mat) {
        nextMats.push(mat);
        continue;
      }
      if (!(mat as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
        nextMats.push(mat);
        continue;
      }
      const stdMat = mat as THREE.MeshStandardMaterial;
      const lowerName = stdMat.name.toLowerCase();
      let activeMat: THREE.MeshStandardMaterial | THREE.MeshToonMaterial = stdMat;

      if (
        cartoonToon &&
        lowerName !== 'eyes' &&
        lowerName !== 'eyeshine' &&
        lowerName !== 'visor' &&
        lowerName !== 'glasses_lens' &&
        !stdMat.transparent
      ) {
        const toon = new THREE.MeshToonMaterial({
          name: stdMat.name,
          color: stdMat.color.clone(),
          map: stdMat.map,
          normalMap: stdMat.normalMap,
          normalScale: stdMat.normalScale ? stdMat.normalScale.clone() : new THREE.Vector2(1, 1),
          bumpMap: stdMat.bumpMap,
          bumpScale: stdMat.bumpScale,
          emissive: stdMat.emissive.clone(),
          emissiveIntensity: stdMat.emissiveIntensity,
          emissiveMap: stdMat.emissiveMap,
          gradientMap: getToonGradientMap(),
          side: stdMat.side,
        });
        stdMat.dispose();
        activeMat = toon;
        replaced = true;
      } else {
        applyHandcrafted3DPrintFinish(stdMat, hasUv);
      }

      nextMats.push(activeMat);
      const slot = resolveMaterialOutfitSlot(activeMat.name);
      if (slot && !savedMaterials.has(activeMat)) {
        savedMaterials.set(activeMat, {
          slot,
          color: activeMat.color.getHex(),
          emissive: activeMat.emissive.getHex(),
          emissiveIntensity: activeMat.emissiveIntensity,
        });
      }
    }

    if (replaced) {
      mesh.material = Array.isArray(mesh.material) ? nextMats : nextMats[0];
    }
  });

  const controller = createGlbAnimationController(
    mountGroup,
    gltfScene,
    clips,
    sourceUrl,
  );

  const prevApplyOutfit = rig.applyOutfit;
  rig.applyOutfit = (outfitId: OutfitId) => {
    prevApplyOutfit(outfitId);
    if (outfitId === 'holiday_knit') {
      for (const [mat, orig] of savedMaterials) {
        mat.color.setHex(orig.color);
        mat.emissive.setHex(orig.emissive);
        mat.emissiveIntensity = orig.emissiveIntensity;
        mat.needsUpdate = true;
      }
      return;
    }

    const pal = OUTFIT_GLB_PALETTES[outfitId];
    const accentMeta = OUTFIT_ACCENT_STYLES[outfitId];
    if (!pal) return;

    for (const [mat, orig] of savedMaterials) {
      if (orig.slot === 'primary') {
        mat.color.setHex(pal.primary);
      } else if (orig.slot === 'secondary') {
        mat.color.setHex(pal.secondary);
      } else if (orig.slot === 'accent') {
        mat.color.setHex(pal.accent);
      } else if (orig.slot === 'pants') {
        mat.color.setHex(pal.pants);
      } else if (orig.slot === 'boots') {
        mat.color.setHex(pal.boots);
      } else if (orig.slot === 'shell') {
        // Avcı Böcek Faruk parlak kabuğunu kostüm tonuna hafifçe harmanla
        const origColor = new THREE.Color(orig.color);
        const targetTint = new THREE.Color(pal.primary);
        mat.color.copy(origColor).lerp(targetTint, 0.48);
      }

      if (
        (outfitId === 'midnight_neon' || outfitId === 'royal_gold') &&
        (orig.slot === 'secondary' || orig.slot === 'accent')
      ) {
        mat.emissive.setHex(accentMeta.accent);
        mat.emissiveIntensity = outfitId === 'midnight_neon' ? 0.35 : 0.16;
      } else {
        mat.emissive.setHex(orig.emissive);
        mat.emissiveIntensity = orig.emissiveIntensity;
      }
      mat.needsUpdate = true;
    }
  };

  rig.externalModel?.dispose();
  rig.visual.clear();
  rig.visual.add(mountGroup);
  rig.externalModel = controller;

  return controller;
}

/**
 * Merkezi Karakter Yükleyicisi:
 * 1) Derlenmiş Vite varlıklarını (`src/assets/characters/*.glb`) ve manifest.json yollarını
 *    ("characters", "karakterler", "files", "dosyalar") kontrol eder.
 * 2) .glb dosyasını GLTFLoader ile yükler; bulunamazsa veya hata verirse oyunu durdurmaz,
 *    mevcut kod içi karakteri yedek (fallback) olarak döndürür ve başarısızlık nedenini raporlar.
 */
export async function loadCharacter(
  charId: CharacterId,
  options?: LoadCharacterOptions,
): Promise<CharacterLoadResult> {
  const charMeta = CHARACTERS.find((c) => c.id === charId);
  const charName = charMeta?.name ?? charId;
  const textures = options?.textures ?? getOrCreateSharedTextures();
  const fallbackRig =
    options?.targetRig ?? buildCharacterById(charId, textures);

  const attemptedUrls: string[] = [];

  try {
    const resolution = await resolveCharacterGlbSource(charId, options);
    const { resolved, manifestUrl, diagnostic } = resolution;

    if (!resolved || options?.shouldAbort?.()) {
      return {
        charId,
        charName,
        source: 'procedural_fallback',
        rig: fallbackRig,
        modelUrl: null,
        manifestUrl,
        clipCount: 0,
        reason: diagnostic,
        attemptedUrls,
      };
    }

    const loader = getOrCreateGltfLoader(options?.gltfLoader);
    const activeFetch =
      options?.fetchFn ??
      (typeof globalThis.fetch === 'function' ? globalThis.fetch : undefined);

    const failureReasons: string[] = [];

    for (const candidateUrl of resolved.urls) {
      if (options?.shouldAbort?.()) break;
      attemptedUrls.push(candidateUrl);

      let gltf: GLTF | null = null;
      try {
        if (options?.gltfLoader?.loadAsync && !options?.fetchFn) {
          gltf = await loader.loadAsync!(candidateUrl);
        } else if (activeFetch) {
          const response = await activeFetch(candidateUrl);
          if (!response.ok && response.status !== 0) {
            failureReasons.push(`HTTP ${response.status} (${candidateUrl})`);
            continue;
          }

          const contentType = response.headers?.get('content-type') ?? '';
          const buffer = await response.arrayBuffer();
          const check = isValidGlbOrGltfBuffer(buffer, contentType);
          if (!check.ok) {
            failureReasons.push(`${check.error} (${candidateUrl})`);
            continue;
          }

          const basePath = candidateUrl.slice(0, candidateUrl.lastIndexOf('/') + 1);
          gltf = await loader.parseAsync(buffer, basePath);
        } else {
          failureReasons.push(`Fetch mevcut değil (${candidateUrl})`);
          continue;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        failureReasons.push(`GLTFLoader hatası (${candidateUrl}): ${msg}`);
        continue;
      }

      if (!gltf || !gltf.scene || options?.shouldAbort?.()) {
        if (gltf?.scene) disposeObjectTree(gltf.scene);
        failureReasons.push(`Boş GLTF sahnesi (${candidateUrl})`);
        continue;
      }

      try {
        const controller = attachGlbToCharacterRig(
          fallbackRig,
          gltf.scene,
          gltf.animations ?? [],
          candidateUrl,
          {
            ...resolved.configOverrides,
            ...options?.normalization,
          },
          Boolean(options?.cartoonToon),
        );

        return {
          charId,
          charName,
          source: 'glb',
          rig: fallbackRig,
          modelUrl: candidateUrl,
          manifestUrl,
          clipCount: controller.clipCount,
          reason: `${charName}: ${candidateUrl} yüklendi`,
          attemptedUrls,
        };
      } catch (err) {
        disposeObjectTree(gltf.scene);
        const msg = err instanceof Error ? err.message : String(err);
        failureReasons.push(`Normalize hatası (${candidateUrl}): ${msg}`);
      }
    }

    return {
      charId,
      charName,
      source: 'procedural_fallback',
      rig: fallbackRig,
      modelUrl: null,
      manifestUrl,
      clipCount: 0,
      reason:
        failureReasons.length > 0
          ? failureReasons.join(' | ')
          : diagnostic,
      attemptedUrls,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      charId,
      charName,
      source: 'procedural_fallback',
      rig: fallbackRig,
      modelUrl: null,
      manifestUrl: null,
      clipCount: 0,
      reason: `Beklenmeyen yükleme hatası: ${msg}`,
      attemptedUrls,
    };
  }
}

export type ChaserAnimState = 'idle' | 'walk' | 'run' | 'attack';

export interface GlbChaserController {
  readonly mountGroup: THREE.Group;
  update: (dt: number, state: ChaserAnimState, timeScale?: number) => void;
  dispose: () => void;
}

export type WorldGlbKind =
  | 'dolmus_van'
  | 'tree_stylized'
  | 'lantern_stylized'
  | 'police_car'
  | 'ambulance_van'
  | 'fire_truck'
  | 'taxi_car'
  | 'sedan_car'
  | 'suv_car'
  | 'pickup_truck'
  | 'delivery_van';

const worldGlbCache = new Map<WorldGlbKind, Promise<THREE.Group | null>>();

function getBundledNpcAndWorldGlbLoaders(): Record<string, () => Promise<string>> {
  const merged: Record<string, () => Promise<string>> = {};
  try {
    Object.assign(
      merged,
      import.meta.glob('../assets/npc/*.glb', {
        query: '?url',
        import: 'default',
      }) as Record<string, () => Promise<string>>,
    );
  } catch {
    // Node/tsx ortamında yoksay
  }
  try {
    Object.assign(
      merged,
      import.meta.glob('../assets/world/*.glb', {
        query: '?url',
        import: 'default',
      }) as Record<string, () => Promise<string>>,
    );
  } catch {
    // Node/tsx ortamında yoksay
  }
  return merged;
}

async function fetchAndParseGlbAsset(
  bundledFilename: string,
  fallbackUrls: readonly string[],
  gltfLoader?: GltfLoaderLike,
  fetchFn?: typeof fetch,
): Promise<GLTF | null> {
  const urls: string[] = [];
  const bundled = getBundledNpcAndWorldGlbLoaders();
  const matchedKey = Object.keys(bundled).find((k) =>
    k.toLowerCase().endsWith(`/${bundledFilename.toLowerCase()}`),
  );
  if (matchedKey) {
    try {
      const bundledUrl = await bundled[matchedKey]();
      if (bundledUrl) urls.push(bundledUrl);
    } catch {
      // Devam et
    }
  }
  for (const url of fallbackUrls) {
    if (!urls.includes(url)) urls.push(url);
  }

  const loader = getOrCreateGltfLoader(gltfLoader);
  const activeFetch =
    fetchFn ??
    (typeof globalThis.fetch === 'function' ? globalThis.fetch : undefined);

  for (const url of urls) {
    try {
      if (gltfLoader?.loadAsync && !fetchFn) {
        return await loader.loadAsync!(url);
      }
      if (!activeFetch) continue;
      const res = await activeFetch(url);
      if (!res.ok && res.status !== 0) continue;
      const ct = res.headers?.get('content-type') ?? '';
      const buffer = await res.arrayBuffer();
      const check = isValidGlbOrGltfBuffer(buffer, ct);
      if (!check.ok) continue;
      const basePath = url.slice(0, url.lastIndexOf('/') + 1);
      return await loader.parseAsync(buffer, basePath);
    } catch {
      // Sıradaki URL'i dene
    }
  }
  return null;
}

function createGlbChaserController(
  mountGroup: THREE.Group,
  modelRoot: THREE.Object3D,
  clips: readonly THREE.AnimationClip[],
): GlbChaserController {
  const validClips = clips.filter((c) => c && c.tracks && c.tracks.length > 0);
  mountGroup.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (m && (m as THREE.MeshStandardMaterial).isMeshStandardMaterial) {
        applyHandcrafted3DPrintFinish(m as THREE.MeshStandardMaterial);
      }
    }
  });

  if (validClips.length === 0) {
    return {
      mountGroup,
      update: () => {},
      dispose: () => disposeObjectTree(mountGroup),
    };
  }

  const mixer = new THREE.AnimationMixer(modelRoot);
  const patternsByState: Record<ChaserAnimState, RegExp[]> = {
    run: [/gallop|run|sprint/i, /walk/i],
    walk: [/walk|trot/i, /run|gallop/i],
    attack: [/attack|bite|swing|catch/i, /gallop|run/i],
    idle: [/idle|stand/i, /walk/i],
  };

  const actionByState = new Map<ChaserAnimState, THREE.AnimationAction>();
  const getAction = (state: ChaserAnimState) => {
    let act = actionByState.get(state);
    if (!act) {
      let clip: THREE.AnimationClip | undefined;
      for (const re of patternsByState[state]) {
        clip = validClips.find((c) => re.test(c.name));
        if (clip) break;
      }
      act = mixer.clipAction(clip ?? validClips[0]);
      act.enabled = true;
      act.setLoop(THREE.LoopRepeat, Infinity);
      actionByState.set(state, act);
    }
    return act;
  };

  let currentState: ChaserAnimState = 'run';
  let currentAction = getAction('run');
  currentAction.play();

  return {
    mountGroup,
    update: (dt, state, timeScale = 1) => {
      const safeDt = Math.min(Math.max(dt, 0), 0.1);
      if (state !== currentState) {
        const nextAction = getAction(state);
        if (nextAction !== currentAction) {
          nextAction.reset();
          nextAction.setEffectiveTimeScale(1);
          nextAction.setEffectiveWeight(1);
          nextAction.play();
          currentAction.crossFadeTo(nextAction, 0.12, true);
          currentAction = nextAction;
        }
        currentState = state;
      }
      mixer.update(safeDt * Math.max(0.65, timeScale));
    },
    dispose: () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(modelRoot);
      disposeObjectTree(mountGroup);
    },
  };
}

export async function loadPoliceOfficerGlb(options?: {
  gltfLoader?: GltfLoaderLike;
  fetchFn?: typeof fetch;
  shouldAbort?: () => boolean;
}): Promise<GlbChaserController | null> {
  const gltf = await fetchAndParseGlbAsset(
    'police.glb',
    ['./models/npc/police.glb'],
    options?.gltfLoader,
    options?.fetchFn,
  );
  if (!gltf || !gltf.scene || options?.shouldAbort?.()) {
    if (gltf?.scene) disposeObjectTree(gltf.scene);
    return null;
  }
  const mountGroup = normalizeAndOrientGlbModel(gltf.scene, {
    targetHeight: 1.94,
    groundY: 0,
    forwardRotationY: Math.PI,
    castShadow: true,
    receiveShadow: false,
  });
  return createGlbChaserController(mountGroup, gltf.scene, gltf.animations ?? []);
}

export async function loadPoliceDogGlb(options?: {
  gltfLoader?: GltfLoaderLike;
  fetchFn?: typeof fetch;
  shouldAbort?: () => boolean;
}): Promise<GlbChaserController | null> {
  const gltf = await fetchAndParseGlbAsset(
    'police_dog.glb',
    ['./models/npc/police_dog.glb'],
    options?.gltfLoader,
    options?.fetchFn,
  );
  if (!gltf || !gltf.scene || options?.shouldAbort?.()) {
    if (gltf?.scene) disposeObjectTree(gltf.scene);
    return null;
  }
  const mountGroup = normalizeAndOrientGlbModel(gltf.scene, {
    targetHeight: 0.96,
    groundY: 0,
    forwardRotationY: Math.PI,
    castShadow: true,
    receiveShadow: false,
  });
  return createGlbChaserController(mountGroup, gltf.scene, gltf.animations ?? []);
}

export async function loadWorldGlbTemplate(
  kind: WorldGlbKind,
  options?: {
    gltfLoader?: GltfLoaderLike;
    fetchFn?: typeof fetch;
  },
): Promise<(() => THREE.Group) | null> {
  let promise = worldGlbCache.get(kind);
  if (!promise) {
    const filename = `${kind}.glb`;
    promise = fetchAndParseGlbAsset(
      filename,
      [`./models/world/${filename}`],
      options?.gltfLoader,
      options?.fetchFn,
    ).then((gltf) => {
      if (!gltf?.scene) return null;
      const root = new THREE.Group();
      root.name = `worldTemplate_${kind}`;
      root.add(gltf.scene);
      root.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.castShadow =
          kind !== 'tree_stylized' && kind !== 'lantern_stylized';
        mesh.receiveShadow = true;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (!m || !(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) continue;
          const std = m as THREE.MeshStandardMaterial;
          std.envMapIntensity = 0.45;
          if (std.map) {
            std.map.colorSpace = THREE.SRGBColorSpace;
            std.map.needsUpdate = true;
          }
        }
      });
      return root;
    });
    worldGlbCache.set(kind, promise);
  }
  const tpl = await promise;
  if (!tpl) return null;
  return () => SkeletonUtils.clone(tpl) as THREE.Group;
}

export function clearCharacterLoaderCaches(): void {
  cachedManifestLookupPromise = null;
  worldGlbCache.clear();
}

