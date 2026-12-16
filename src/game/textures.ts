import * as THREE from 'three';
import {
  OBSTACLE_WARNING_SIGNS,
  type ObstacleWarningSignSpec,
} from './rules';
import {
  CHARACTERS,
  type CharacterId,
  type MonumentKind,
  type OutfitId,
  type RegionId,
  type SkateboardSkinId,
} from './types';

export interface CharacterTextureSet {
  fabricTex: THREE.CanvasTexture;
  pantsTex: THREE.CanvasTexture;
  shoeTex: THREE.CanvasTexture;
  faceTex: THREE.CanvasTexture;
}

export interface OutfitTexturePair {
  fabricTex: THREE.CanvasTexture;
  pantsTex: THREE.CanvasTexture;
}

export interface ProceduralTexturePack {
  // Roads, Sidewalks & Water
  stoneRoadTex: THREE.CanvasTexture;
  stoneRoadBump: THREE.CanvasTexture;
  stoneRoadNormal: THREE.Texture;
  stoneRoadRough: THREE.Texture;
  asphaltRoadTex: THREE.CanvasTexture;
  asphaltRoadBump: THREE.CanvasTexture;
  asphaltRoadNormal: THREE.Texture;
  asphaltRoadRough: THREE.Texture;
  boulevardAsphaltTex: THREE.CanvasTexture;
  intersectionAsphaltTex: THREE.CanvasTexture;
  crosswalkTex: THREE.CanvasTexture;
  coastalTileTex: THREE.CanvasTexture;
  coastalTileBump: THREE.CanvasTexture;
  coastalTileNormal: THREE.Texture;
  coastalTileRough: THREE.Texture;
  sidewalkTex: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  sidewalkNormal: THREE.Texture;
  sidewalkRough: THREE.Texture;
  groundSidewalkTex: THREE.CanvasTexture;
  groundSidewalkBump: THREE.CanvasTexture;
  seaWaterTex: THREE.CanvasTexture;
  seaWaterBump: THREE.CanvasTexture;

  // Architecture, Overpasses, Underpasses & Landmarks
  habibiStoneTex: THREE.CanvasTexture;
  stoneWallBump: THREE.CanvasTexture;
  stoneWallNormal: THREE.Texture;
  stoneWallRough: THREE.Texture;
  plasterWallTex: THREE.CanvasTexture;
  plasterWallNormal: THREE.Texture;
  woodTimberTex: THREE.CanvasTexture;
  woodTimberNormal: THREE.Texture;
  terrainGroundTex: THREE.CanvasTexture;
  terrainGroundNormal: THREE.Texture;
  parkGrassTex: THREE.CanvasTexture;
  overpassDeckTex: THREE.CanvasTexture;
  overpassDeckNormal: THREE.Texture;
  overpassDeckRough: THREE.Texture;
  concreteNormal: THREE.Texture;
  concreteRough: THREE.Texture;
  underpassWallTex: THREE.CanvasTexture;
  underpassNormal: THREE.Texture;
  underpassRough: THREE.Texture;
  brickOvenTex: THREE.CanvasTexture;
  clockDialTex: THREE.CanvasTexture;
  leadDomeTex: THREE.CanvasTexture;
  antakyaHouseTex: THREE.CanvasTexture;
  iskenderunFacadeTex: THREE.CanvasTexture;
  roofTileTex: THREE.CanvasTexture;
  roofTileBump: THREE.CanvasTexture;
  roofTileNormal: THREE.Texture;
  roofTileRough: THREE.Texture;
  marbleTex: THREE.CanvasTexture;
  marbleNormal: THREE.Texture;
  marbleRough: THREE.Texture;
  snowTex: THREE.CanvasTexture;
  snowNormal: THREE.Texture;
  turkishFlagTex: THREE.CanvasTexture;

  // Nature
  palmBarkTex: THREE.CanvasTexture;
  palmBarkBump: THREE.CanvasTexture;
  palmLeafTex: THREE.CanvasTexture;
  oliveBarkTex: THREE.CanvasTexture;
  taxiSignTex: THREE.CanvasTexture;
  taxiStripeTex: THREE.CanvasTexture;

  // Obstacles, Vehicles & Collectibles
  woodBarrierTex: THREE.CanvasTexture;
  woodBarrierBump: THREE.CanvasTexture;
  stripedAwningTex: THREE.CanvasTexture;
  greenBlockTex: THREE.CanvasTexture;
  greenBlockBump: THREE.CanvasTexture;
  ovenFireTex: THREE.CanvasTexture;
  kunefeTex: THREE.CanvasTexture;
  copperTex: THREE.CanvasTexture;
  steelTex: THREE.CanvasTexture;
  dolmusBodyAntakyaTex: THREE.CanvasTexture;
  dolmusBodyIskenderunTex: THREE.CanvasTexture;
  dolmusMetalNormal: THREE.Texture;
  dolmusMetalRough: THREE.Texture;
  dolmusGrilleTex: THREE.CanvasTexture;
  dolmusPlateTex: THREE.CanvasTexture;
  policeColormapTex: THREE.CanvasTexture;
  jandarmaColormapTex: THREE.CanvasTexture;
  ambulanceColormapTex: THREE.CanvasTexture;
  firetruckColormapTex: THREE.CanvasTexture;
  pttColormapTex: THREE.CanvasTexture;
  taxiColormapTex: THREE.CanvasTexture;
  dolmusAntakyaColormapTex: THREE.CanvasTexture;
  dolmusIskenderunColormapTex: THREE.CanvasTexture;
  getVehicleColormapTex: (
    cell: 'c6r1' | 'c4r1' | 'c3r1',
    paintHex: number,
    trimTopHex?: string,
    trimBotHex?: string,
  ) => THREE.CanvasTexture;
  signAntakyaTex: THREE.CanvasTexture;
  signIskenderunTex: THREE.CanvasTexture;
  bazaarSignTex: THREE.CanvasTexture;
  obstacleWarningSignTextures: THREE.CanvasTexture[];
  coinTex: THREE.CanvasTexture;
  coinBump: THREE.CanvasTexture;
  meatTex: THREE.CanvasTexture;
  meatBump: THREE.CanvasTexture;
  snowFlakeTex: THREE.CanvasTexture;
  speedPadTex: THREE.CanvasTexture;
  contactShadowTex: THREE.CanvasTexture;

  // Shared Fabric Bump & Per-Character Textures
  fabricBump: THREE.CanvasTexture;
  scarfStripeTex: THREE.CanvasTexture;
  beetleShellTex: THREE.CanvasTexture;
  skateboardDeckTex: THREE.CanvasTexture;
  skateboardDeckTextures: Record<SkateboardSkinId, THREE.CanvasTexture>;
  outfitTextures: Record<Exclude<OutfitId, 'holiday_knit'>, OutfitTexturePair>;
  producerPurpleTex: THREE.CanvasTexture;
  welcomeHatayBannerTex: THREE.CanvasTexture;
  hataysporEmblemTex: THREE.CanvasTexture;
  memorialFeb6Tex: THREE.CanvasTexture;
  civilizationsMuralTex: THREE.CanvasTexture;
  benHatayliyimTex: THREE.CanvasTexture;
  characterTextures: Record<CharacterId, CharacterTextureSet>;

  // 3D Monument Nameplate Textures
  monumentSigns: Record<MonumentKind, THREE.CanvasTexture>;
  cafeSignTex: THREE.CanvasTexture;
  workshopSignTex: THREE.CanvasTexture;
  makeSignTex: (
    title: string,
    subtitle: string,
    bgHex: string,
    accentHex: string,
    textHex?: string,
  ) => THREE.CanvasTexture;

  dispose: () => void;
}

function makeCanvas(
  w: number,
  h: number,
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTex(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTex(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  // Linear NoColorSpace for bump/roughness maps
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function getBundledPbrTextureLoaders(): Record<string, () => Promise<string>> {
  try {
    return import.meta.glob('../assets/textures/pbr/*.jpg', {
      query: '?url',
      import: 'default',
    }) as Record<string, () => Promise<string>>;
  } catch {
    return {};
  }
}

export function createProceduralTexturePack(
  maxAnisotropy: number,
): ProceduralTexturePack {
  const anisotropy = Math.max(1, Math.min(16, maxAnisotropy));
  const allTextures: THREE.Texture[] = [];
  let disposed = false;
  const track = <T extends THREE.Texture>(t: T): T => {
    allTextures.push(t);
    return t;
  };

  const pbrLoaders = getBundledPbrTextureLoaders();
  const resolvePbrUrl = async (filename: string): Promise<string | null> => {
    if (typeof window === 'undefined' || typeof Image === 'undefined') return null;
    const key = Object.keys(pbrLoaders).find((k) =>
      k.toLowerCase().endsWith(`/${filename.toLowerCase()}`),
    );
    if (!key) return null;
    try {
      return (await pbrLoaders[key]()) || null;
    } catch {
      return null;
    }
  };

  const createPbrDataTexture = (
    filename: string,
    kind: 'normal' | 'rough',
    repeatX = 1,
    repeatY = 1,
  ): THREE.Texture => {
    const [canvas, ctx] = makeCanvas(512, 512);
    ctx.fillStyle = kind === 'normal' ? '#8080ff' : '#cccccc';
    ctx.fillRect(0, 0, 512, 512);
    const tex = finalizeDataTex(canvas, anisotropy, repeatX, repeatY);
    track(tex);

    void resolvePbrUrl(filename).then((url) => {
      if (!url || disposed || typeof Image === 'undefined') return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        const freshCtx = canvas.getContext('2d');
        if (!freshCtx) return;
        freshCtx.drawImage(img, 0, 0, 512, 512);
        tex.needsUpdate = true;
      };
      img.src = url;
    });
    return tex;
  };

  const enhanceCanvasWithPbrDiffuse = (
    filename: string,
    canvas: HTMLCanvasElement,
    tex: THREE.CanvasTexture,
    onImageLoaded: (img: HTMLImageElement, ctx: CanvasRenderingContext2D) => void,
  ) => {
    void resolvePbrUrl(filename).then((url) => {
      if (!url || disposed || typeof Image === 'undefined') return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (disposed) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        onImageLoaded(img, ctx);
        tex.needsUpdate = true;
      };
      img.src = url;
    });
  };

  /** Antakya / Hatay kültürel taş-zeytin-kiremit geometrik kamuflaj deseni */
  const drawAntakyaCamoPattern = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    mode: 'antakya' | 'iskenderun' = 'antakya',
    alpha = 0.88,
  ) => {
    const palette =
      mode === 'antakya'
        ? ['#d8b98b', '#556b43', '#a64d2b', '#46382d', '#e5cba4']
        : ['#1e40af', '#0284c7', '#cbd5e1', '#0f766e', '#e2d4b7'];
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.globalAlpha = alpha;
    const step = 28;
    for (let py = y - step; py < y + h + step; py += step) {
      for (let px = x - step; px < x + w + step; px += step) {
        const hash = Math.abs((px * 13 + py * 31) | 0);
        ctx.fillStyle = palette[hash % palette.length];
        ctx.beginPath();
        ctx.moveTo(px + ((hash >> 2) % 10), py);
        ctx.lineTo(px + step + 6, py + ((hash >> 3) % 8));
        ctx.lineTo(px + step - 4, py + step + 5);
        ctx.lineTo(px - 5, py + step - ((hash >> 1) % 7));
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  };

  /** Hatay mozaik elmas bordür şeridi */
  const drawHatayMosaicStrip = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    vertical = false,
    accentHex = '#d97706',
  ) => {
    ctx.save();
    ctx.fillStyle = 'rgba(42, 28, 18, 0.72)';
    ctx.fillRect(x, y, w, h);
    if (vertical) {
      const cell = Math.max(12, w);
      for (let sy = y; sy < y + h; sy += cell) {
        const idx = Math.floor(sy / cell);
        ctx.fillStyle = idx % 2 === 0 ? accentHex : '#f3e1c2';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.5, sy + 2);
        ctx.lineTo(x + w - 2, sy + cell * 0.5);
        ctx.lineTo(x + w * 0.5, sy + cell - 2);
        ctx.lineTo(x + 2, sy + cell * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      const cell = Math.max(12, h);
      for (let sx = x; sx < x + w; sx += cell) {
        const idx = Math.floor(sx / cell);
        ctx.fillStyle = idx % 2 === 0 ? accentHex : '#f3e1c2';
        ctx.beginPath();
        ctx.moveTo(sx + cell * 0.5, y + 2);
        ctx.lineTo(sx + cell - 2, y + h * 0.5);
        ctx.lineTo(sx + cell * 0.5, y + h - 2);
        ctx.lineTo(sx + 2, y + h * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  };
  const fillRoundRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => {
    const rad = Math.min(r, w * 0.45, h * 0.45);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
    ctx.fill();
  };
  const strokeRoundRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ) => {
    const rad = Math.min(r, w * 0.45, h * 0.45);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
    ctx.stroke();
  };

  // 1. Antakya Stylized Cartoon Rounded Cobblestone Road with Crisp Dark Mortar Joints
  const [aRoadC, aRoadCtx] = makeCanvas(512, 512);
  const [aRoadBC, aRoadBCtx] = makeCanvas(512, 512);
  aRoadCtx.fillStyle = '#33251c'; // deep warm cartoon mortar bed
  aRoadCtx.fillRect(0, 0, 512, 512);
  aRoadBCtx.fillStyle = '#181818';
  aRoadBCtx.fillRect(0, 0, 512, 512);

  const rows = 14;
  const cols = 10;
  const cellW = 512 / cols;
  const cellH = 512 / rows;
  const stonePalette = [
    [228, 196, 152],
    [212, 177, 134],
    [194, 158, 118],
    [152, 140, 128],
    [236, 212, 174],
  ];
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cellW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const hash = ((r * 41 + c * 67 + r * c * 7) & 255);
      const pal = stonePalette[hash % stonePalette.length];
      const jitter = ((hash >> 3) % 16) - 8;
      const sx = c * cellW + offset + 3.2;
      const sy = r * cellH + 3.2;
      const sw = cellW - 6.4;
      const sh = cellH - 6.4;

      // Soft contact shadow under cobblestone edge
      aRoadCtx.fillStyle = 'rgba(28, 18, 12, 0.36)';
      fillRoundRect(aRoadCtx, sx - 1, sy + 1.5, sw + 2, sh + 1.5, 8);

      // Stylized painterly stone body gradient
      const sg = aRoadCtx.createLinearGradient(sx, sy, sx, sy + sh);
      sg.addColorStop(0, `rgb(${Math.min(255, pal[0] + jitter + 14)}, ${Math.min(255, pal[1] + jitter + 12)}, ${Math.min(255, pal[2] + jitter + 10)})`);
      sg.addColorStop(1, `rgb(${Math.max(0, pal[0] + jitter - 12)}, ${Math.max(0, pal[1] + jitter - 14)}, ${Math.max(0, pal[2] + jitter - 16)})`);
      aRoadCtx.fillStyle = sg;
      fillRoundRect(aRoadCtx, sx, sy, sw, sh, 8);

      // Crisp cartoon highlight rim & subtle outline
      aRoadCtx.fillStyle = 'rgba(255, 250, 236, 0.3)';
      fillRoundRect(aRoadCtx, sx + 3, sy + 2, sw - 6, 5, 3);
      aRoadCtx.strokeStyle = 'rgba(42, 28, 18, 0.28)';
      aRoadCtx.lineWidth = 1.6;
      strokeRoundRect(aRoadCtx, sx, sy, sw, sh, 8);

      // Subtle hand-painted mineral flecks
      aRoadCtx.fillStyle = 'rgba(65, 46, 30, 0.14)';
      fillRoundRect(aRoadCtx, sx + (hash % 20) + 6, sy + ((hash >> 2) % 12) + 8, 7, 4, 2);

      const bVal = 196 + (hash % 46);
      aRoadBCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      fillRoundRect(aRoadBCtx, sx, sy, sw, sh, 8);
      aRoadBCtx.fillStyle = 'rgb(248,248,248)';
      fillRoundRect(aRoadBCtx, sx + 3, sy + 2, sw - 6, 5, 3);
    }
  }
  const drawAntakyaRoadOverlays = (ctx: CanvasRenderingContext2D) => {
    // Antakya mozaik ve kesme taş kaldırım bordür kamuflajı
    drawAntakyaCamoPattern(ctx, 0, 0, 28, 512, 'antakya', 0.52);
    drawAntakyaCamoPattern(ctx, 484, 0, 28, 512, 'antakya', 0.52);
    drawHatayMosaicStrip(ctx, 26, 0, 12, 512, true, '#c2410c');
    drawHatayMosaicStrip(ctx, 474, 0, 12, 512, true, '#c2410c');
    // Şerit çizgileri
    ctx.fillStyle = 'rgba(255, 246, 224, 0.92)';
    for (let y = 14; y < 512; y += 64) {
      fillRoundRect(ctx, 167, y, 10, 36, 4);
      fillRoundRect(ctx, 335, y, 10, 36, 4);
    }
  };
  drawAntakyaRoadOverlays(aRoadCtx);
  const stoneRoadTex = track(finalizeColorTex(aRoadC, anisotropy, 1, 2));
  const stoneRoadBump = track(finalizeDataTex(aRoadBC, anisotropy, 1, 2));
  const stoneRoadNormal = createPbrDataTexture('cobble_nor.jpg', 'normal', 1, 2);
  const stoneRoadRough = createPbrDataTexture('cobble_rough.jpg', 'rough', 1, 2);
  enhanceCanvasWithPbrDiffuse('cobble_diff.jpg', aRoadC, stoneRoadTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    // Antakya sıcak sarı kesme taş harmanlaması
    ctx.fillStyle = 'rgba(214, 178, 126, 0.28)';
    ctx.fillRect(0, 0, 512, 512);
    drawAntakyaRoadOverlays(ctx);
  });

  // 1b. Modern Antakya / Harbiye Asphalt Road (Poly Haven asphalt_02 + Antakya Camo Shoulders)
  const [asC, asCtx] = makeCanvas(512, 512);
  const [asBC, asBCtx] = makeCanvas(512, 512);
  const drawAsphaltOverlays = (ctx: CanvasRenderingContext2D) => {
    // Yol kenarlarında sıcak Antakya taşı & mozaik kamuflaj banketleri
    drawAntakyaCamoPattern(ctx, 0, 0, 30, 512, 'antakya', 0.72);
    drawAntakyaCamoPattern(ctx, 482, 0, 30, 512, 'antakya', 0.72);
    drawHatayMosaicStrip(ctx, 28, 0, 10, 512, true, '#d97706');
    drawHatayMosaicStrip(ctx, 474, 0, 10, 512, true, '#d97706');
    // Kenar çizgisi + orta kesikli şerit çizgileri
    ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.fillRect(42, 0, 5, 512);
    ctx.fillRect(465, 0, 5, 512);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
    for (let y = 14; y < 512; y += 64) {
      fillRoundRect(ctx, 167, y, 10, 36, 4);
      fillRoundRect(ctx, 335, y, 10, 36, 4);
    }
  };
  asCtx.fillStyle = '#3c4047';
  asCtx.fillRect(0, 0, 512, 512);
  asBCtx.fillStyle = '#808080';
  asBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 650; i++) {
    const x = (i * 53) % 508;
    const y = (i * 89) % 508;
    asCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.12)';
    asCtx.fillRect(x, y, 4, 4);
    asBCtx.fillStyle = i % 2 === 0 ? '#989898' : '#646464';
    asBCtx.fillRect(x, y, 3, 3);
  }
  drawAsphaltOverlays(asCtx);
  const asphaltRoadTex = track(finalizeColorTex(asC, anisotropy, 1, 2));
  const asphaltRoadBump = track(finalizeDataTex(asBC, anisotropy, 1, 2));
  const asphaltRoadNormal = createPbrDataTexture('asphalt_nor.jpg', 'normal', 1, 2);
  const asphaltRoadRough = createPbrDataTexture('asphalt_rough.jpg', 'rough', 1, 2);
  enhanceCanvasWithPbrDiffuse('asphalt_diff.jpg', asC, asphaltRoadTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(64, 58, 52, 0.22)';
    ctx.fillRect(0, 0, 512, 512);
    drawAsphaltOverlays(ctx);
  });

  // 1c. Wide Two-Way Antakya Boulevard Asphalt (Deep Charcoal Black Tarmac + Yellow Double Centerline)
  const [baC, baCtx] = makeCanvas(512, 512);
  const drawBoulevardOverlays = (ctx: CanvasRenderingContext2D) => {
    // Koyu füme bordür kenarlıkları
    ctx.fillStyle = '#3b4250';
    ctx.fillRect(0, 0, 18, 512);
    ctx.fillRect(494, 0, 18, 512);
    ctx.fillStyle = '#20242c';
    ctx.fillRect(18, 0, 5, 512);
    ctx.fillRect(489, 0, 5, 512);
    // Parlak beyaz kenar çizgileri
    ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
    ctx.fillRect(34, 0, 7, 512);
    ctx.fillRect(471, 0, 7, 512);
    // Çift sarı orta refüj çizgisi
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(247, 0, 6, 512);
    ctx.fillRect(259, 0, 6, 512);
    // Kesikli şerit çizgileri
    ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
    for (let y = 18; y < 512; y += 64) {
      fillRoundRect(ctx, 138, y, 7, 32, 3);
      fillRoundRect(ctx, 367, y, 7, 32, 3);
    }
  };
  baCtx.fillStyle = '#111419';
  baCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 360; i++) {
    baCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.22)';
    baCtx.fillRect((i * 61) % 508, (i * 97) % 508, 6, 6);
  }
  drawBoulevardOverlays(baCtx);
  const boulevardAsphaltTex = track(finalizeColorTex(baC, anisotropy, 1, 12));
  enhanceCanvasWithPbrDiffuse('asphalt_dark_diff.jpg', baC, boulevardAsphaltTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(10, 12, 16, 0.74)';
    ctx.fillRect(0, 0, 512, 512);
    drawBoulevardOverlays(ctx);
  });

  // 1c-2. Clean Intersection Asphalt Pad (matching deep charcoal black tarmac)
  const [iaC, iaCtx] = makeCanvas(256, 256);
  iaCtx.fillStyle = '#111419';
  iaCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) {
    iaCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.2)';
    iaCtx.fillRect((i * 43) % 252, (i * 71) % 252, 5, 5);
  }
  const intersectionAsphaltTex = track(finalizeColorTex(iaC, anisotropy));
  enhanceCanvasWithPbrDiffuse('asphalt_dark_diff.jpg', iaC, intersectionAsphaltTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 256, 256);
    ctx.fillStyle = 'rgba(10, 12, 16, 0.74)';
    ctx.fillRect(0, 0, 256, 256);
  });

  // 1d. Boulevard Zebra Crosswalk Texture
  const [cwC, cwCtx] = makeCanvas(256, 256);
  cwCtx.fillStyle = '#111419';
  cwCtx.fillRect(0, 0, 256, 256);
  for (let x = 18; x < 238; x += 34) {
    cwCtx.fillStyle = '#f8fafc';
    fillRoundRect(cwCtx, x, 28, 20, 200, 4);
  }
  cwCtx.fillStyle = 'rgba(251, 191, 36, 0.88)';
  cwCtx.fillRect(0, 8, 256, 8);
  cwCtx.fillRect(0, 240, 256, 8);
  const crosswalkTex = track(finalizeColorTex(cwC, anisotropy));
  enhanceCanvasWithPbrDiffuse('asphalt_dark_diff.jpg', cwC, crosswalkTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 256, 256);
    for (let x = 18; x < 238; x += 34) {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
      fillRoundRect(ctx, x, 28, 20, 200, 4);
    }
    ctx.fillStyle = 'rgba(251, 191, 36, 0.88)';
    ctx.fillRect(0, 8, 256, 8);
    ctx.fillRect(0, 240, 256, 8);
  });

  // 2. İskenderun Stylized Cartoon Interlocking Coastal Stone & Terracotta Paving
  const [iRoadC, iRoadCtx] = makeCanvas(512, 512);
  const [iRoadBC, iRoadBCtx] = makeCanvas(512, 512);
  iRoadCtx.fillStyle = '#293548';
  iRoadCtx.fillRect(0, 0, 512, 512);
  iRoadBCtx.fillStyle = '#202020';
  iRoadBCtx.fillRect(0, 0, 512, 512);

  for (let r = 0; r < 16; r++) {
    const off = (r % 2) * 24;
    for (let c = -1; c < 12; c++) {
      const hash = (r * 31 + c * 47) & 255;
      const isTerracotta = (r + c) % 4 === 0;
      const v = 108 + (hash % 26);
      const px = c * 48 + off + 2.5;
      const py = r * 32 + 2.5;
      iRoadCtx.fillStyle = isTerracotta
        ? `rgb(${184 + (hash % 22)}, ${88 + (hash % 18)}, ${68 + (hash % 14)})`
        : `rgb(${v + 18}, ${v + 28}, ${v + 40})`;
      fillRoundRect(iRoadCtx, px, py, 43, 27, 6);
      iRoadCtx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      fillRoundRect(iRoadCtx, px + 3, py + 2, 37, 4, 2);
      iRoadCtx.strokeStyle = 'rgba(15, 23, 42, 0.26)';
      iRoadCtx.lineWidth = 1.4;
      strokeRoundRect(iRoadCtx, px, py, 43, 27, 6);

      iRoadBCtx.fillStyle = `rgb(${200 + (hash % 40)},${200 + (hash % 40)},${200 + (hash % 40)})`;
      fillRoundRect(iRoadBCtx, px, py, 43, 27, 6);
    }
  }
  const drawCoastalRoadOverlays = (ctx: CanvasRenderingContext2D) => {
    drawAntakyaCamoPattern(ctx, 0, 0, 24, 512, 'iskenderun', 0.58);
    drawAntakyaCamoPattern(ctx, 488, 0, 24, 512, 'iskenderun', 0.58);
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(25, 0, 6, 512);
    ctx.fillRect(481, 0, 6, 512);
    ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
    for (let y = 12; y < 512; y += 64) {
      fillRoundRect(ctx, 167, y, 10, 36, 4);
      fillRoundRect(ctx, 335, y, 10, 36, 4);
    }
  };
  drawCoastalRoadOverlays(iRoadCtx);
  const coastalTileTex = track(finalizeColorTex(iRoadC, anisotropy, 1, 2));
  const coastalTileBump = track(finalizeDataTex(iRoadBC, anisotropy, 1, 2));
  const coastalTileNormal = createPbrDataTexture('parke_nor.jpg', 'normal', 1, 2);
  const coastalTileRough = createPbrDataTexture('parke_rough.jpg', 'rough', 1, 2);
  enhanceCanvasWithPbrDiffuse('parke_diff.jpg', iRoadC, coastalTileTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(20, 78, 120, 0.18)';
    ctx.fillRect(0, 0, 512, 512);
    drawCoastalRoadOverlays(ctx);
  });

  // 2b. Sidewalk Stylized Rounded Limestone Paving Texture
  const [swC, swCtx] = makeCanvas(256, 512);
  const [swBC, swBCtx] = makeCanvas(256, 512);
  swCtx.fillStyle = '#624f3e';
  swCtx.fillRect(0, 0, 256, 512);
  swBCtx.fillStyle = '#252525';
  swBCtx.fillRect(0, 0, 256, 512);
  for (let r = 0; r < 16; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c < 5; c++) {
      const hash = (r * 19 + c * 37) & 63;
      const tone = 212 + (hash % 22) - 11;
      const sx = c * 64 + off + 3;
      const sy = r * 32 + 3;
      swCtx.fillStyle = `rgb(${tone + 14}, ${tone}, ${tone - 22})`;
      fillRoundRect(swCtx, sx, sy, 58, 26, 5);
      swCtx.fillStyle = 'rgba(255,250,240,0.26)';
      fillRoundRect(swCtx, sx + 3, sy + 2, 52, 4, 2);
      swCtx.strokeStyle = 'rgba(72, 52, 34, 0.25)';
      swCtx.lineWidth = 1.4;
      strokeRoundRect(swCtx, sx, sy, 58, 26, 5);

      swBCtx.fillStyle = `rgb(${194 + (hash % 36)},${194 + (hash % 36)},${194 + (hash % 36)})`;
      fillRoundRect(swBCtx, sx, sy, 58, 26, 5);
    }
  }
  drawHatayMosaicStrip(swCtx, 0, 0, 14, 512, true, '#b45309');
  const sidewalkTex = track(finalizeColorTex(swC, anisotropy, 1, 4));
  const sidewalkBump = track(finalizeDataTex(swBC, anisotropy, 1, 4));
  const sidewalkNormal = createPbrDataTexture('sidewalk_nor.jpg', 'normal', 1, 4);
  const sidewalkRough = createPbrDataTexture('sidewalk_rough.jpg', 'rough', 1, 4);
  const [gswC, gswCtx] = makeCanvas(256, 512);
  gswCtx.drawImage(swC, 0, 0);
  const groundSidewalkTex = track(finalizeColorTex(gswC, anisotropy, 40, 60));
  const groundSidewalkBump = track(finalizeDataTex(swBC, anisotropy, 40, 60));
  enhanceCanvasWithPbrDiffuse('sidewalk_diff.jpg', swC, sidewalkTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 256, 512);
    ctx.fillStyle = 'rgba(196, 168, 132, 0.24)';
    ctx.fillRect(0, 0, 256, 512);
    drawHatayMosaicStrip(ctx, 0, 0, 14, 512, true, '#b45309');

    gswCtx.drawImage(img, 0, 0, 256, 512);
    gswCtx.fillStyle = 'rgba(192, 164, 128, 0.26)';
    gswCtx.fillRect(0, 0, 256, 512);
    groundSidewalkTex.needsUpdate = true;
  });

  // 3. Shimmering Wavy Mediterranean & Asi River Water (seaWaterTex + seaWaterBump)
  const [seaC, seaCtx] = makeCanvas(256, 256);
  const [seaBC, seaBCtx] = makeCanvas(256, 256);
  const seaGrad = seaCtx.createLinearGradient(0, 0, 256, 256);
  seaGrad.addColorStop(0, '#0369a1');
  seaGrad.addColorStop(0.5, '#0ea5e9');
  seaGrad.addColorStop(1, '#0284c7');
  seaCtx.fillStyle = seaGrad;
  seaCtx.fillRect(0, 0, 256, 256);
  seaBCtx.fillStyle = '#707070';
  seaBCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 95; i++) {
    const x = (i * 47) % 236;
    const y = (i * 73) % 248;
    const w = 22 + (i % 22);
    seaCtx.fillStyle =
      i % 3 === 0 ? 'rgba(255,255,255,0.36)' : 'rgba(186,230,253,0.24)';
    seaCtx.fillRect(x, y, w, 3);
    seaBCtx.fillStyle = i % 2 === 0 ? '#dcdcdc' : '#383838';
    seaBCtx.fillRect(x, y, w, 4);
  }
  const seaWaterTex = track(finalizeColorTex(seaC, anisotropy, 6, 12));
  const seaWaterBump = track(finalizeDataTex(seaBC, anisotropy, 6, 12));

  // 4. Stylized Cartoon Antakya Cut Ashlar Stone Blocks (habibiStoneTex + stoneWallBump)
  const [hsC, hsCtx] = makeCanvas(256, 256);
  const [hsBC, hsBCtx] = makeCanvas(256, 256);
  hsCtx.fillStyle = '#473321';
  hsCtx.fillRect(0, 0, 256, 256);
  hsBCtx.fillStyle = '#181818';
  hsBCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c < 5; c++) {
      const hash = (r * 23 + c * 19) & 63;
      const base = 184 + (hash % 24) - 12;
      const bx = c * 64 + off + 2.5;
      const by = r * 32 + 2.5;
      const sg = hsCtx.createLinearGradient(bx, by, bx, by + 27);
      sg.addColorStop(0, `rgb(${Math.min(255, base + 22)}, ${Math.min(255, base - 4)}, ${Math.max(0, base - 44)})`);
      sg.addColorStop(1, `rgb(${base + 4}, ${base - 20}, ${Math.max(0, base - 62)})`);
      hsCtx.fillStyle = sg;
      fillRoundRect(hsCtx, bx, by, 59, 27, 4);
      hsCtx.fillStyle = 'rgba(255, 240, 214, 0.16)';
      fillRoundRect(hsCtx, bx + 2, by + 2, 55, 4, 2);
      hsCtx.strokeStyle = 'rgba(48, 30, 16, 0.42)';
      hsCtx.lineWidth = 1.6;
      strokeRoundRect(hsCtx, bx, by, 59, 27, 4);

      const bv = 196 + (hash % 46);
      hsBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      fillRoundRect(hsBCtx, bx, by, 59, 27, 4);
    }
  }
  const habibiStoneTex = track(finalizeColorTex(hsC, anisotropy));
  const stoneWallBump = track(finalizeDataTex(hsBC, anisotropy));
  const stoneWallNormal = createPbrDataTexture('stone_wall_nor.jpg', 'normal', 1, 1);
  const stoneWallRough = createPbrDataTexture('stone_wall_rough.jpg', 'rough', 1, 1);
  enhanceCanvasWithPbrDiffuse('stone_wall_diff.jpg', hsC, habibiStoneTex, (img, ctx) => {
    ctx.save();
    ctx.globalAlpha = 0.48;
    ctx.drawImage(img, 0, 0, 256, 256);
    ctx.restore();
    // Zengin sıcak Antakya kesme sarı-kehribar taş dokusu (beyazlamaz)
    ctx.fillStyle = 'rgba(176, 132, 78, 0.22)';
    ctx.fillRect(0, 0, 256, 256);
  });

  // 4a-extra. Overpass Deck & Concrete PBR Maps + Underpass Tunnel Wall Textures with Antakya Camo
  const [odC, odCtx] = makeCanvas(512, 512);
  odCtx.fillStyle = '#374151';
  odCtx.fillRect(0, 0, 512, 512);
  const drawOverpassOverlays = (ctx: CanvasRenderingContext2D) => {
    drawAntakyaCamoPattern(ctx, 0, 0, 36, 512, 'antakya', 0.85);
    drawAntakyaCamoPattern(ctx, 476, 0, 36, 512, 'antakya', 0.85);
    drawHatayMosaicStrip(ctx, 34, 0, 14, 512, true, '#f59e0b');
    drawHatayMosaicStrip(ctx, 464, 0, 14, 512, true, '#f59e0b');
    ctx.fillStyle = 'rgba(255, 248, 225, 0.88)';
    for (let y = 16; y < 512; y += 64) {
      fillRoundRect(ctx, 251, y, 10, 34, 4);
    }
  };
  drawOverpassOverlays(odCtx);
  const overpassDeckTex = track(finalizeColorTex(odC, anisotropy, 1, 2));
  const overpassDeckNormal = createPbrDataTexture('asphalt_dark_nor.jpg', 'normal', 1, 2);
  const overpassDeckRough = createPbrDataTexture('asphalt_dark_rough.jpg', 'rough', 1, 2);
  enhanceCanvasWithPbrDiffuse('asphalt_dark_diff.jpg', odC, overpassDeckTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(72, 62, 54, 0.24)';
    ctx.fillRect(0, 0, 512, 512);
    drawOverpassOverlays(ctx);
  });

  const concreteNormal = createPbrDataTexture('concrete_nor.jpg', 'normal', 1, 1);
  const concreteRough = createPbrDataTexture('concrete_rough.jpg', 'rough', 1, 1);

  const [upC, upCtx] = makeCanvas(512, 256);
  upCtx.fillStyle = '#a6937c';
  upCtx.fillRect(0, 0, 512, 256);
  const drawUnderpassOverlays = (ctx: CanvasRenderingContext2D) => {
    // Alt geçit duvarında sıcak Antakya kesme taş + üst/alt mozaik kamuflaj kuşağı
    drawAntakyaCamoPattern(ctx, 0, 0, 512, 38, 'antakya', 0.78);
    drawAntakyaCamoPattern(ctx, 0, 212, 512, 44, 'antakya', 0.82);
    drawHatayMosaicStrip(ctx, 0, 36, 512, 14, false, '#b45309');
    drawHatayMosaicStrip(ctx, 0, 198, 512, 14, false, '#b45309');
  };
  drawUnderpassOverlays(upCtx);
  const underpassWallTex = track(finalizeColorTex(upC, anisotropy, 2, 1));
  const underpassNormal = createPbrDataTexture('underpass_nor.jpg', 'normal', 2, 1);
  const underpassRough = createPbrDataTexture('underpass_rough.jpg', 'rough', 2, 1);
  enhanceCanvasWithPbrDiffuse('underpass_diff.jpg', upC, underpassWallTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 256);
    ctx.fillStyle = 'rgba(206, 178, 140, 0.36)';
    ctx.fillRect(0, 0, 512, 256);
    drawUnderpassOverlays(ctx);
  });

  // 4b. Warm Stylized Fired Brick Masonry (brickOvenTex) & Clock Dial (clockDialTex)
  const [bkC, bkCtx] = makeCanvas(256, 256);
  bkCtx.fillStyle = '#4e3b2e';
  bkCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 12; r++) {
    const off = (r % 2) * 24;
    for (let c = -1; c < 7; c++) {
      const h = (r * 29 + c * 17) & 31;
      bkCtx.fillStyle =
        h % 3 === 0 ? '#9a3412' : h % 3 === 1 ? '#b45309' : '#c2410c';
      fillRoundRect(bkCtx, c * 48 + off + 2, r * 21.3 + 2, 44, 17, 4);
      bkCtx.fillStyle = 'rgba(255, 225, 185, 0.2)';
      fillRoundRect(bkCtx, c * 48 + off + 4, r * 21.3 + 3, 40, 3, 2);
    }
  }
  const brickOvenTex = track(finalizeColorTex(bkC, anisotropy));

  const [ckC, ckCtx] = makeCanvas(256, 256);
  ckCtx.fillStyle = '#fffbeb';
  ckCtx.fillRect(0, 0, 256, 256);
  ckCtx.strokeStyle = '#92400e';
  ckCtx.lineWidth = 14;
  ckCtx.beginPath();
  ckCtx.arc(128, 128, 114, 0, Math.PI * 2);
  ckCtx.stroke();
  ckCtx.strokeStyle = '#1e293b';
  ckCtx.lineWidth = 4;
  for (let h = 0; h < 12; h++) {
    const a = (h / 12) * Math.PI * 2;
    ckCtx.beginPath();
    ckCtx.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
    ckCtx.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102);
    ckCtx.stroke();
  }
  ckCtx.lineCap = 'round';
  ckCtx.lineWidth = 8;
  ckCtx.beginPath();
  ckCtx.moveTo(128, 128);
  ckCtx.lineTo(128, 64);
  ckCtx.moveTo(128, 128);
  ckCtx.lineTo(176, 148);
  ckCtx.stroke();
  ckCtx.fillStyle = '#b45309';
  ckCtx.beginPath();
  ckCtx.arc(128, 128, 10, 0, Math.PI * 2);
  ckCtx.fill();
  const clockDialTex = track(finalizeColorTex(ckC, anisotropy));
  clockDialTex.wrapS = THREE.ClampToEdgeWrapping;
  clockDialTex.wrapT = THREE.ClampToEdgeWrapping;

  // 5. Lead-Plated Ribbed Cartoon Dome Texture (leadDomeTex)
  const [domeC, domeCtx] = makeCanvas(256, 256);
  const dg = domeCtx.createLinearGradient(0, 0, 0, 256);
  dg.addColorStop(0, '#94a3b8');
  dg.addColorStop(0.55, '#64748b');
  dg.addColorStop(1, '#475569');
  domeCtx.fillStyle = dg;
  domeCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    domeCtx.fillStyle = x % 32 === 0 ? '#334155' : '#cbd5e1';
    domeCtx.fillRect(x, 0, 3, 256);
    domeCtx.fillStyle = 'rgba(241, 245, 249, 0.24)';
    domeCtx.fillRect(x + 3, 0, 4, 256);
  }
  for (let y = 0; y < 256; y += 32) {
    domeCtx.fillStyle = 'rgba(30, 41, 59, 0.3)';
    domeCtx.fillRect(0, y, 256, 2.5);
    domeCtx.fillStyle = 'rgba(248, 250, 252, 0.14)';
    domeCtx.fillRect(0, y + 3, 256, 2);
  }
  const leadDomeTex = track(finalizeColorTex(domeC, anisotropy));

  // 6. Traditional Stylized Antakya House Texture (Cut Ashlar Stone + Timber Cumba + Arched Shutters)
  const [ahC, ahCtx] = makeCanvas(256, 256);
  ahCtx.fillStyle = '#5c422a';
  ahCtx.fillRect(0, 128, 256, 128);
  for (let r = 4; r < 8; r++) {
    const off = (r % 2) * 32;
    for (let c = -1; c < 5; c++) {
      const b = 208 + ((r * 29 + c * 17) % 24) - 12;
      ahCtx.fillStyle = `rgb(${b + 18}, ${b - 4}, ${b - 42})`;
      fillRoundRect(ahCtx, c * 64 + off + 2, r * 32 + 2, 60, 28, 4);
      ahCtx.fillStyle = 'rgba(255, 248, 232, 0.22)';
      ahCtx.fillRect(c * 64 + off + 4, r * 32 + 3, 56, 3);
    }
  }
  // Upper half: warm plastered & carved timber-framed cumba
  ahCtx.fillStyle = '#f6e8d5';
  ahCtx.fillRect(0, 0, 256, 128);
  ahCtx.fillStyle = '#5c3a21';
  ahCtx.fillRect(0, 120, 256, 12);
  ahCtx.fillRect(0, 0, 256, 10);
  ahCtx.fillRect(10, 0, 12, 128);
  ahCtx.fillRect(234, 0, 12, 128);
  // Cartoon shuttered upper windows with arched tops & sky glass shine
  for (const wx of [42, 154]) {
    ahCtx.fillStyle = '#4a2e16';
    fillRoundRect(ahCtx, wx, 24, 60, 82, 10);
    ahCtx.fillStyle = '#1e3a5f';
    fillRoundRect(ahCtx, wx + 8, 32, 44, 64, 6);
    ahCtx.fillStyle = 'rgba(186, 230, 253, 0.42)';
    ahCtx.fillRect(wx + 12, 36, 12, 54);
    // Open carved timber shutters
    ahCtx.fillStyle = '#8b5a2b';
    fillRoundRect(ahCtx, wx - 10, 30, 14, 70, 3);
    fillRoundRect(ahCtx, wx + 56, 30, 14, 70, 3);
  }
  // Arched wooden street door
  ahCtx.fillStyle = '#3d2410';
  fillRoundRect(ahCtx, 96, 152, 64, 104, 24);
  ahCtx.fillStyle = '#784822';
  fillRoundRect(ahCtx, 102, 158, 52, 98, 20);
  const antakyaHouseTex = track(finalizeColorTex(ahC, anisotropy));
  enhanceCanvasWithPbrDiffuse('stone_wall_diff.jpg', ahC, antakyaHouseTex, (img, ctx) => {
    ctx.save();
    ctx.globalAlpha = 0.24;
    ctx.drawImage(img, 0, 0, 256, 256);
    ctx.restore();
  });

  // 7. İskenderun Stylized Mediterranean Facade
  const [ifC, ifCtx] = makeCanvas(256, 256);
  const drawIskenderunFacadeOverlay = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, 256, 24);
    ctx.fillRect(0, 232, 256, 24);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, 24, 256, 6);
    for (const wy of [44, 140]) {
      for (const wx of [32, 106, 180]) {
        ctx.fillStyle = '#1e3a5f';
        fillRoundRect(ctx, wx, wy, 46, 64, 7);
        ctx.fillStyle = '#5bb7e8';
        fillRoundRect(ctx, wx + 5, wy + 5, 36, 54, 4);
        ctx.fillStyle = 'rgba(236, 248, 255, 0.34)';
        ctx.fillRect(wx + 9, wy + 9, 8, 42);
        ctx.fillStyle = '#94a3b8';
        fillRoundRect(ctx, wx - 3, wy + 60, 52, 7, 3);
      }
    }
  };
  ifCtx.fillStyle = '#cfd9e3';
  ifCtx.fillRect(0, 0, 256, 256);
  drawIskenderunFacadeOverlay(ifCtx);
  const iskenderunFacadeTex = track(finalizeColorTex(ifC, anisotropy));
  enhanceCanvasWithPbrDiffuse('concrete_diff.jpg', ifC, iskenderunFacadeTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 256, 256);
    ctx.fillStyle = 'rgba(202, 214, 226, 0.42)';
    ctx.fillRect(0, 0, 256, 256);
    drawIskenderunFacadeOverlay(ctx);
  });

  // 8. Scalloped Cartoon Mediterranean Terracotta Roof Tiles (Poly Haven CC0 roof_tiles_14 + Stylized Seam)
  const [rtC, rtCtx] = makeCanvas(512, 512);
  const [rtBC, rtBCtx] = makeCanvas(256, 256);
  const drawRoofTilePattern = (ctx: CanvasRenderingContext2D, alpha = 1) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let y = 0; y < 512; y += 64) {
      const off = ((y / 64) % 2) * 32;
      for (let x = -32; x < 512; x += 64) {
        ctx.fillStyle = (x + y) % 128 === 0 ? '#c2410c' : '#b45309';
        fillRoundRect(ctx, x + off + 4, y + 4, 56, 56, 14);
        ctx.fillStyle = 'rgba(255, 224, 184, 0.24)';
        fillRoundRect(ctx, x + off + 8, y + 6, 48, 12, 6);
        ctx.strokeStyle = 'rgba(67, 20, 7, 0.42)';
        ctx.lineWidth = 2.6;
        strokeRoundRect(ctx, x + off + 4, y + 4, 56, 56, 14);
      }
    }
    ctx.restore();
  };
  rtCtx.fillStyle = '#8b2f10';
  rtCtx.fillRect(0, 0, 512, 512);
  drawRoofTilePattern(rtCtx, 1);
  rtBCtx.fillStyle = '#404040';
  rtBCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const off = ((y / 32) % 2) * 16;
    for (let x = -16; x < 256; x += 32) {
      rtBCtx.fillStyle = '#dcdcdc';
      fillRoundRect(rtBCtx, x + off + 2, y + 2, 28, 26, 8);
    }
  }
  const roofTileTex = track(finalizeColorTex(rtC, anisotropy, 2, 2));
  const roofTileBump = track(finalizeDataTex(rtBC, anisotropy, 2, 2));
  const roofTileNormal = createPbrDataTexture('roof_tiles_nor.jpg', 'normal', 2, 2);
  const roofTileRough = createPbrDataTexture('roof_tiles_rough.jpg', 'rough', 2, 2);
  enhanceCanvasWithPbrDiffuse('roof_tiles_diff.jpg', rtC, roofTileTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(194, 65, 12, 0.24)';
    ctx.fillRect(0, 0, 512, 512);
    drawRoofTilePattern(ctx, 0.28);
  });

  // 8b. Poly Haven CC0 Plastered Brick Wall, Timber Cumba Wood, Valley Ground & Harbiye Grass
  const [pwC, pwCtx] = makeCanvas(512, 512);
  pwCtx.fillStyle = '#d6c3a8';
  pwCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 48) {
    pwCtx.fillStyle = 'rgba(110, 82, 54, 0.18)';
    pwCtx.fillRect(0, y, 512, 3);
  }
  const plasterWallTex = track(finalizeColorTex(pwC, anisotropy, 2, 2));
  const plasterWallNormal = createPbrDataTexture('plaster_wall_nor.jpg', 'normal', 2, 2);
  enhanceCanvasWithPbrDiffuse('plaster_wall_diff.jpg', pwC, plasterWallTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(182, 152, 114, 0.22)';
    ctx.fillRect(0, 0, 512, 512);
  });

  const [wtC, wtCtx] = makeCanvas(512, 512);
  wtCtx.fillStyle = '#5c3a21';
  wtCtx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) {
    wtCtx.fillStyle = 'rgba(30, 18, 10, 0.32)';
    wtCtx.fillRect(x, 0, 4, 512);
  }
  const woodTimberTex = track(finalizeColorTex(wtC, anisotropy, 1, 1));
  const woodTimberNormal = createPbrDataTexture('wood_nor.jpg', 'normal', 1, 1);
  enhanceCanvasWithPbrDiffuse('wood_diff.jpg', wtC, woodTimberTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(110, 66, 34, 0.18)';
    ctx.fillRect(0, 0, 512, 512);
  });

  const [tgC, tgCtx] = makeCanvas(512, 512);
  tgCtx.fillStyle = '#bca47f';
  tgCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 400; i++) {
    tgCtx.fillStyle = i % 3 === 0 ? 'rgba(95, 118, 72, 0.18)' : 'rgba(138, 116, 86, 0.2)';
    tgCtx.fillRect((i * 71) % 500, (i * 43) % 500, 14, 12);
  }
  const terrainGroundTex = track(finalizeColorTex(tgC, anisotropy, 42, 42));
  const terrainGroundNormal = createPbrDataTexture('terrain_nor.jpg', 'normal', 42, 42);
  enhanceCanvasWithPbrDiffuse('terrain_diff.jpg', tgC, terrainGroundTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(184, 160, 126, 0.2)';
    ctx.fillRect(0, 0, 512, 512);
  });

  const [pgC, pgCtx] = makeCanvas(512, 512);
  pgCtx.fillStyle = '#4e7b44';
  pgCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 360; i++) {
    pgCtx.fillStyle = i % 2 === 0 ? 'rgba(134, 239, 172, 0.14)' : 'rgba(20, 83, 45, 0.18)';
    pgCtx.fillRect((i * 59) % 502, (i * 83) % 502, 12, 10);
  }
  const parkGrassTex = track(finalizeColorTex(pgC, anisotropy, 6, 6));
  enhanceCanvasWithPbrDiffuse('park_grass_diff.jpg', pgC, parkGrassTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(72, 134, 62, 0.22)';
    ctx.fillRect(0, 0, 512, 512);
  });

  // 9. Marble Travertine Tiles & Winter Snow PBR Maps (Poly Haven CC0 marble_tiles & snow_02)
  const [mbC, mbCtx] = makeCanvas(512, 512);
  const drawTravertineJoints = (ctx: CanvasRenderingContext2D, alpha = 0.28) => {
    ctx.save();
    ctx.strokeStyle = `rgba(92, 74, 54, ${alpha})`;
    ctx.lineWidth = 3;
    for (let y = 0; y < 512; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
      const off = ((y / 128) % 2) * 128;
      for (let x = off; x < 512; x += 256) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 128);
        ctx.stroke();
      }
    }
    ctx.restore();
  };
  mbCtx.fillStyle = '#dfd1bc';
  mbCtx.fillRect(0, 0, 512, 512);
  mbCtx.strokeStyle = 'rgba(138, 118, 94, 0.45)';
  mbCtx.lineWidth = 4;
  for (let i = 0; i < 16; i++) {
    mbCtx.beginPath();
    mbCtx.moveTo(0, i * 34);
    mbCtx.bezierCurveTo(170, i * 34 + 22, 340, i * 34 - 22, 512, i * 34 + 10);
    mbCtx.stroke();
  }
  drawTravertineJoints(mbCtx, 0.34);
  const marbleTex = track(finalizeColorTex(mbC, anisotropy, 2, 2));
  const marbleNormal = createPbrDataTexture('marble_tiles_nor.jpg', 'normal', 2, 2);
  const marbleRough = createPbrDataTexture('marble_tiles_rough.jpg', 'rough', 2, 2);
  enhanceCanvasWithPbrDiffuse('marble_tiles_diff.jpg', mbC, marbleTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(208, 186, 152, 0.32)';
    ctx.fillRect(0, 0, 512, 512);
    drawTravertineJoints(ctx, 0.24);
  });

  const [snwC, snwCtx] = makeCanvas(512, 512);
  snwCtx.fillStyle = '#cfdbe7';
  snwCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) {
    snwCtx.fillStyle = i % 2 === 0 ? 'rgba(232, 242, 252, 0.45)' : 'rgba(164, 184, 206, 0.32)';
    fillRoundRect(snwCtx, (i * 53) % 460, (i * 79) % 480, 64, 24, 12);
  }
  const snowTex = track(finalizeColorTex(snwC, anisotropy, 2, 2));
  const snowNormal = createPbrDataTexture('snow_nor.jpg', 'normal', 2, 2);
  enhanceCanvasWithPbrDiffuse('snow_diff.jpg', snwC, snowTex, (img, ctx) => {
    ctx.drawImage(img, 0, 0, 512, 512);
    ctx.fillStyle = 'rgba(200, 218, 236, 0.26)';
    ctx.fillRect(0, 0, 512, 512);
  });

  const [flC, flCtx] = makeCanvas(256, 160);
  flCtx.fillStyle = '#dc2626';
  flCtx.fillRect(0, 0, 256, 160);
  flCtx.fillStyle = '#ffffff';
  flCtx.beginPath();
  flCtx.arc(96, 80, 36, 0, Math.PI * 2);
  flCtx.fill();
  flCtx.fillStyle = '#dc2626';
  flCtx.beginPath();
  flCtx.arc(105, 80, 29, 0, Math.PI * 2);
  flCtx.fill();
  flCtx.fillStyle = '#ffffff';
  flCtx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / 5 - Math.PI / 10;
    const a2 = a1 + Math.PI / 5;
    const cx = 148;
    const cy = 80;
    if (i === 0) flCtx.moveTo(cx + Math.cos(a1) * 15, cy + Math.sin(a1) * 15);
    else flCtx.lineTo(cx + Math.cos(a1) * 15, cy + Math.sin(a1) * 15);
    flCtx.lineTo(cx + Math.cos(a2) * 6, cy + Math.sin(a2) * 6);
  }
  flCtx.closePath();
  flCtx.fill();
  const turkishFlagTex = track(finalizeColorTex(flC, anisotropy));
  turkishFlagTex.wrapS = THREE.ClampToEdgeWrapping;
  turkishFlagTex.wrapT = THREE.ClampToEdgeWrapping;

  // 10. Nature: Palm Bark (palmBarkTex + palmBarkBump), Palm Leaf, Olive Bark
  const [pbC, pbCtx] = makeCanvas(128, 256);
  const [pbBC, pbBCtx] = makeCanvas(128, 256);
  pbCtx.fillStyle = '#8b5a2b';
  pbCtx.fillRect(0, 0, 128, 256);
  pbBCtx.fillStyle = '#707070';
  pbBCtx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 16) {
    pbCtx.fillStyle = '#5c3a21';
    pbCtx.fillRect(0, y, 128, 4);
    pbCtx.fillStyle = '#a47141';
    pbCtx.fillRect(0, y + 4, 128, 6);
    pbBCtx.fillStyle = '#252525';
    pbBCtx.fillRect(0, y, 128, 4);
    pbBCtx.fillStyle = '#dcdcdc';
    pbBCtx.fillRect(0, y + 4, 128, 8);
  }
  const palmBarkTex = track(finalizeColorTex(pbC, anisotropy));
  const palmBarkBump = track(finalizeDataTex(pbBC, anisotropy));

  const [plC, plCtx] = makeCanvas(128, 128);
  plCtx.fillStyle = '#2e7d32';
  plCtx.fillRect(0, 0, 128, 128);
  plCtx.fillStyle = '#4caf50';
  plCtx.fillRect(60, 0, 8, 128);
  for (let y = 8; y < 128; y += 12) {
    plCtx.strokeStyle = '#1b5e20';
    plCtx.lineWidth = 2;
    plCtx.beginPath();
    plCtx.moveTo(64, y);
    plCtx.lineTo(4, y + 10);
    plCtx.moveTo(64, y);
    plCtx.lineTo(124, y + 10);
    plCtx.stroke();
  }
  const palmLeafTex = track(finalizeColorTex(plC, anisotropy));

  const [obC, obCtx] = makeCanvas(128, 256);
  obCtx.fillStyle = '#6f5e4d';
  obCtx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 40; i++) {
    obCtx.fillStyle = i % 2 === 0 ? '#4e4135' : '#8b7b6a';
    obCtx.fillRect((i * 19) % 116, (i * 31) % 230, 8, 26);
  }
  const oliveBarkTex = track(finalizeColorTex(obC, anisotropy));

  // 11. Obstacles & Collectibles: Wood Barrier + Knots + Hazard Stripes
  const [wbC, wbCtx] = makeCanvas(256, 128);
  const [wbBC, wbBCtx] = makeCanvas(256, 128);
  wbCtx.fillStyle = '#925d2d';
  wbCtx.fillRect(0, 0, 256, 128);
  wbBCtx.fillStyle = '#909090';
  wbBCtx.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 6) {
    wbCtx.fillStyle = y % 12 === 0 ? 'rgba(60,34,14,0.35)' : 'rgba(180,120,60,0.25)';
    wbCtx.fillRect(0, y, 256, 3);
    wbBCtx.fillStyle = y % 12 === 0 ? '#505050' : '#c0c0c0';
    wbBCtx.fillRect(0, y, 256, 3);
  }
  // Yellow-black warning diagonal stripe band across center
  wbCtx.save();
  wbCtx.beginPath();
  wbCtx.rect(0, 44, 256, 40);
  wbCtx.clip();
  wbCtx.fillStyle = '#f59e0b';
  wbCtx.fillRect(0, 44, 256, 40);
  wbCtx.fillStyle = '#18181b';
  for (let x = -40; x < 300; x += 32) {
    wbCtx.beginPath();
    wbCtx.moveTo(x, 44);
    wbCtx.lineTo(x + 16, 44);
    wbCtx.lineTo(x + 36, 84);
    wbCtx.lineTo(x + 20, 84);
    wbCtx.closePath();
    wbCtx.fill();
  }
  wbCtx.restore();
  const woodBarrierTex = track(finalizeColorTex(wbC, anisotropy));
  const woodBarrierBump = track(finalizeDataTex(wbBC, anisotropy));

  // 11b. Crisp Red-White Striped Bazaar Awning & Barrier Cloth (stripedAwningTex)
  const [awC, awCtx] = makeCanvas(256, 128);
  for (let x = 0; x < 256; x += 32) {
    awCtx.fillStyle = (x / 32) % 2 === 0 ? '#dc2626' : '#fff8ed';
    awCtx.fillRect(x, 0, 32, 128);
    awCtx.fillStyle = 'rgba(0,0,0,0.08)';
    awCtx.fillRect(x + 29, 0, 3, 128);
  }
  awCtx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  awCtx.fillRect(0, 0, 256, 14);
  awCtx.fillStyle = 'rgba(60, 12, 12, 0.28)';
  awCtx.fillRect(0, 114, 256, 14);
  const stripedAwningTex = track(finalizeColorTex(awC, anisotropy, 2, 1));

  // 11c. Green Stacked Market Block / Crate Texture (greenBlockTex + greenBlockBump)
  const [gbC, gbCtx] = makeCanvas(256, 256);
  const [gbBC, gbBCtx] = makeCanvas(256, 256);
  gbCtx.fillStyle = '#15803d';
  gbCtx.fillRect(0, 0, 256, 256);
  gbBCtx.fillStyle = '#757575';
  gbBCtx.fillRect(0, 0, 256, 256);
  // Crisp crate planks & recessed inner slats
  gbCtx.fillStyle = '#166534';
  gbCtx.fillRect(14, 14, 228, 228);
  gbBCtx.fillStyle = '#484848';
  gbBCtx.fillRect(14, 14, 228, 228);
  for (let row = 0; row < 4; row++) {
    const sy = 22 + row * 54;
    gbCtx.fillStyle = row % 2 === 0 ? '#22c55e' : '#16a34a';
    gbCtx.fillRect(22, sy, 212, 44);
    gbCtx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    gbCtx.fillRect(22, sy, 212, 5);
    gbCtx.fillStyle = 'rgba(5, 46, 22, 0.32)';
    gbCtx.fillRect(22, sy + 39, 212, 5);
    gbBCtx.fillStyle = '#d4d4d4';
    gbBCtx.fillRect(22, sy, 212, 44);
  }
  // Outer bevel frame & corner reinforcement ribs
  gbCtx.strokeStyle = '#14532d';
  gbCtx.lineWidth = 14;
  gbCtx.strokeRect(7, 7, 242, 242);
  gbCtx.fillStyle = '#86efac';
  gbCtx.fillRect(18, 118, 220, 20);
  gbCtx.fillStyle = '#15803d';
  gbCtx.fillRect(22, 122, 212, 12);
  const greenBlockTex = track(finalizeColorTex(gbC, anisotropy));
  const greenBlockBump = track(finalizeDataTex(gbBC, anisotropy));

  // 11d. Künefe Oven Front Ember & Fire Glow Texture (ovenFireTex)
  const [ofC, ofCtx] = makeCanvas(256, 160);
  const fireGrad = ofCtx.createRadialGradient(128, 108, 12, 128, 96, 128);
  fireGrad.addColorStop(0, '#fef08a');
  fireGrad.addColorStop(0.32, '#fb923c');
  fireGrad.addColorStop(0.68, '#ea580c');
  fireGrad.addColorStop(1, '#7f1d1d');
  ofCtx.fillStyle = fireGrad;
  ofCtx.fillRect(0, 0, 256, 160);
  // Stylized glowing flame tongues & bright embers
  for (let i = 0; i < 7; i++) {
    const fx = 28 + i * 33;
    const fh = 58 + (i % 3) * 24;
    ofCtx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
    ofCtx.beginPath();
    ofCtx.moveTo(fx - 16, 148);
    ofCtx.quadraticCurveTo(fx - 6, 148 - fh * 0.7, fx, 148 - fh);
    ofCtx.quadraticCurveTo(fx + 6, 148 - fh * 0.7, fx + 16, 148);
    ofCtx.closePath();
    ofCtx.fill();
  }
  // Dark iron grate bars across lower oven opening
  ofCtx.fillStyle = 'rgba(24, 12, 8, 0.85)';
  ofCtx.fillRect(0, 134, 256, 26);
  for (let gx = 28; gx <= 228; gx += 40) {
    ofCtx.fillRect(gx, 24, 8, 136);
  }
  const ovenFireTex = track(finalizeColorTex(ofC, anisotropy));
  ovenFireTex.wrapS = THREE.ClampToEdgeWrapping;
  ovenFireTex.wrapT = THREE.ClampToEdgeWrapping;

  // Künefe Golden Shredded Kadayıf + Pistachio + Copper
  const [kfC, kfCtx] = makeCanvas(128, 128);
  kfCtx.fillStyle = '#d97706';
  kfCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 180; i++) {
    kfCtx.strokeStyle = i % 2 === 0 ? '#fbbf24' : '#b45309';
    kfCtx.lineWidth = 2;
    const x = (i * 23) % 128;
    const y = (i * 41) % 128;
    kfCtx.beginPath();
    kfCtx.moveTo(x, y);
    kfCtx.lineTo(x + 14, y + ((i % 5) - 2) * 4);
    kfCtx.stroke();
  }
  const kunefeTex = track(finalizeColorTex(kfC, anisotropy));

  const [cpC, cpCtx] = makeCanvas(128, 128);
  const cpG = cpCtx.createLinearGradient(0, 0, 128, 128);
  cpG.addColorStop(0, '#f59e0b');
  cpG.addColorStop(0.5, '#b45309');
  cpG.addColorStop(1, '#fbbf24');
  cpCtx.fillStyle = cpG;
  cpCtx.fillRect(0, 0, 128, 128);
  const copperTex = track(finalizeColorTex(cpC, anisotropy));

  const [stC, stCtx] = makeCanvas(128, 128);
  const stG = stCtx.createLinearGradient(0, 0, 128, 0);
  stG.addColorStop(0, '#cbd5e1');
  stG.addColorStop(0.5, '#f8fafc');
  stG.addColorStop(1, '#94a3b8');
  stCtx.fillStyle = stG;
  stCtx.fillRect(0, 0, 128, 128);
  const steelTex = track(finalizeColorTex(stC, anisotropy));

  // Dolmuş Livery Body (Antakya & İskenderun Cultural Camouflage + Painted Metal PBR), Radiator Grille, Plate & Signs
  const makeDolmusBody = (
    upperHex: string,
    lowerHex: string,
    stripeHex: string,
    badgeBg: string,
    badgeFg: string,
    label: string,
    camoMode: 'antakya' | 'iskenderun',
  ) => {
    const [dc, dCtx] = makeCanvas(512, 256);
    const drawLivery = (ctx: CanvasRenderingContext2D, metalImg?: HTMLImageElement) => {
      ctx.fillStyle = upperHex;
      ctx.fillRect(0, 0, 512, 114);
      ctx.fillStyle = 'rgba(30, 41, 59, 0.14)';
      ctx.fillRect(0, 0, 512, 16);

      // Antakya / Akdeniz kültürel kamuflaj alt gövde kaplaması
      const lg = ctx.createLinearGradient(0, 160, 0, 256);
      lg.addColorStop(0, lowerHex);
      lg.addColorStop(1, '#1e293b');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 160, 512, 96);
      drawAntakyaCamoPattern(ctx, 0, 160, 512, 96, camoMode, 0.56);

      // Bel hattı ve Hatay mozaik kamuflaj kuşağı
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 108, 512, 10);
      ctx.fillStyle = stripeHex;
      ctx.fillRect(0, 118, 512, 42);
      drawHatayMosaicStrip(ctx, 0, 118, 116, 42, false, badgeFg);
      drawHatayMosaicStrip(ctx, 396, 118, 116, 42, false, badgeFg);

      if (metalImg) {
        ctx.save();
        ctx.globalAlpha = 0.14;
        ctx.drawImage(metalImg, 0, 0, 512, 256);
        ctx.restore();
      }

      // Panel & kapı hatları
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      for (const sx of [108, 256, 404]) {
        ctx.fillRect(sx, 22, 4, 214);
      }

      // Belirgin ANTAKYA - ÇARŞI / İSKENDERUN - SAHİL yan tabelası
      ctx.fillStyle = badgeBg;
      ctx.fillRect(116, 121, 280, 36);
      ctx.strokeStyle = badgeFg;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(119, 124, 274, 30);
      ctx.fillStyle = badgeFg;
      ctx.font = 'bold 21px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 256, 139);
    };

    drawLivery(dCtx);
    const tex = track(finalizeColorTex(dc, anisotropy));
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    enhanceCanvasWithPbrDiffuse('metal_diff.jpg', dc, tex, (img, ctx) => {
      drawLivery(ctx, img);
    });
    return tex;
  };

  const dolmusBodyAntakyaTex = makeDolmusBody(
    '#d9b583',
    '#b45309',
    '#dc2626',
    '#1c1917',
    '#fde047',
    'ANTAKYA - ÇARŞI',
    'antakya',
  );
  const dolmusBodyIskenderunTex = makeDolmusBody(
    '#9ec4df',
    '#075985',
    '#0284c7',
    '#0f172a',
    '#38bdf8',
    'İSKENDERUN - SAHİL',
    'iskenderun',
  );
  const dolmusMetalNormal = createPbrDataTexture('metal_nor.jpg', 'normal', 2, 1);
  const dolmusMetalRough = createPbrDataTexture('metal_rough.jpg', 'rough', 2, 1);

  // Kenney Car Kit 8x4 GLB Colormap Texture Factory (flipY = false matches glTF UV origin!)
  type PaletteCellOverride = Partial<Record<string, [string, string]>>;
  const paintVehicleColormap = (
    overrides: PaletteCellOverride,
  ): THREE.CanvasTexture => {
    const [vc, vctx] = makeCanvas(512, 512);
    const baseGrid: Array<Array<[string, string]>> = [
      [
        ['#93c5fd', '#60a5fa'],
        ['#a78bfa', '#7c3aed'],
        ['#f472b6', '#db2777'],
        ['#18181b', '#09090b'],
        ['#18181b', '#09090b'],
        ['#18181b', '#09090b'],
        ['#18181b', '#09090b'],
        ['#18181b', '#09090b'],
      ],
      [
        ['#9a5b3c', '#7c452b'],
        ['#d4a373', '#b88354'],
        ['#e6cbb0', '#cca987'],
        ['#22c55e', '#15803d'],
        ['#facc15', '#d97706'],
        ['#fb923c', '#ea580c'],
        ['#ef4444', '#b91c1c'],
        ['#3b82f6', '#1d4ed8'],
      ],
      [
        ['#c8ae90', '#a98c6e'],
        ['#2d333d', '#1f242c'],
        ['#1c1f26', '#111318'], // c2r2: tires & bumpers
        ['#222b38', '#151c26'], // c3r2: tinted windshield & grilles
        ['#525b6b', '#3d4554'], // c4r2: dark metal
        ['#94a3b8', '#64748b'], // c5r2: alloy rims
        ['#94a3b8', '#64748b'], // c6r2: brushed metallic trim (never flat white!)
        ['#d97745', '#b45328'],
      ],
      [
        ['#fef3c7', '#fde047'], // c0r3: warm headlights
        ['#fbbf24', '#d97706'], // c1r3: amber blinkers
        ['#ef4444', '#991b1b'], // c2r3: taillights / red siren
        ['#3b82f6', '#1d4ed8'], // c3r3: blue siren / trim
        ['#2dd4bf', '#0f766e'],
        ['#a78bfa', '#6d28d9'],
        ['#eab308', '#ca8a04'],
        ['#f472b6', '#be185d'],
      ],
    ];

    const renderCells = (ctx: CanvasRenderingContext2D, metalImg?: HTMLImageElement) => {
      const cw = 64;
      const ch = 128;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 8; c++) {
          const key = `c${c}r${r}`;
          const [cLeft, cRight] = overrides[key] ?? baseGrid[r][c];
          ctx.fillStyle = cLeft;
          ctx.fillRect(c * cw, r * ch, cw * 0.5, ch);
          ctx.fillStyle = cRight;
          ctx.fillRect(c * cw + cw * 0.5, r * ch, cw * 0.5, ch);
        }
      }
      if (metalImg) {
        ctx.save();
        ctx.globalAlpha = 0.14;
        ctx.drawImage(metalImg, 0, 0, 512, 512);
        ctx.restore();
      }
    };

    renderCells(vctx);
    const tex = track(finalizeColorTex(vc, anisotropy));
    tex.flipY = false;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    enhanceCanvasWithPbrDiffuse('metal_diff.jpg', vc, tex, (img, ctx) => {
      renderCells(ctx, img);
    });
    return tex;
  };

  const policeColormapTex = paintVehicleColormap({
    c6r2: ['#1e40af', '#1e3a8a'], // Emniyet Polis koyu metalik mavi gövde
    c3r2: ['#243040', '#16202c'], // Koyu füme cam & jant içi
    c2r2: ['#14171d', '#0b0d11'],
  });
  const jandarmaColormapTex = paintVehicleColormap({
    c4r1: ['#2b3b4e', '#1c2836'], // Jandarma koyu lacivert-antrasit gövde
    c6r2: ['#b91c1c', '#7f1d1d'], // Kırmızı şerit detayı
    c5r2: ['#94a3b8', '#64748b'],
  });
  const ambulanceColormapTex = paintVehicleColormap({
    c6r2: ['#b7c8da', '#96aec4'], // Sedef gümüş-gri ambulans gövdesi (parlayıp beyazlamaz)
    c6r1: ['#dc2626', '#991b1b'], // Acil kırmızı kuşak
    c5r2: ['#94a3b8', '#64748b'],
  });
  const firetruckColormapTex = paintVehicleColormap({
    c6r1: ['#dc2626', '#991b1b'], // Hatay İtfaiye koyu kırmızısı
    c6r2: ['#94a3b8', '#64748b'], // Metal merdiven & ekipman
    c5r2: ['#cbd5e1', '#64748b'],
  });
  const pttColormapTex = paintVehicleColormap({
    c3r1: ['#eab308', '#ca8a04'], // PTT altın sarısı kabin
    c6r2: ['#1e3a8a', '#172554'], // PTT lacivert kargo kasası
    c5r2: ['#94a3b8', '#64748b'],
  });
  const taxiColormapTex = paintVehicleColormap({
    c4r1: ['#f59e0b', '#d97706'], // Hatay taksi sarısı
    c6r2: ['#fde047', '#eab308'], // Tavan taksi tabelası & çıta
    c5r2: ['#94a3b8', '#64748b'],
  });
  const dolmusAntakyaColormapTex = paintVehicleColormap({
    c7r1: ['#cf8d40', '#9f5b1e'], // Antakya safran-bakır dolmuş gövdesi
    c6r2: ['#b89b6e', '#8c7046'],
    c5r2: ['#94a3b8', '#64748b'],
  });
  const dolmusIskenderunColormapTex = paintVehicleColormap({
    c7r1: ['#0284c7', '#0369a1'], // İskenderun Akdeniz mavisi dolmuş gövdesi
    c6r2: ['#93b2cc', '#64839e'],
    c5r2: ['#94a3b8', '#64748b'],
  });

  const vehicleColormapCache = new Map<string, THREE.CanvasTexture>();
  const shadeHex = (hex: number, factor: number): string => {
    const r = Math.min(240, Math.max(12, Math.round(((hex >> 16) & 255) * factor)));
    const g = Math.min(240, Math.max(12, Math.round(((hex >> 8) & 255) * factor)));
    const b = Math.min(240, Math.max(12, Math.round((hex & 255) * factor)));
    return `rgb(${r},${g},${b})`;
  };
  const getVehicleColormapTex = (
    cell: 'c6r1' | 'c4r1' | 'c3r1',
    paintHex: number,
    trimTopHex = '#94a3b8',
    trimBotHex = '#64748b',
  ): THREE.CanvasTexture => {
    const key = `${cell}|${paintHex.toString(16)}|${trimTopHex}|${trimBotHex}`;
    const existing = vehicleColormapCache.get(key);
    if (existing) return existing;
    const tex = paintVehicleColormap({
      [cell]: [shadeHex(paintHex, 1.0), shadeHex(paintHex, 0.76)],
      c6r2: [trimTopHex, trimBotHex],
      c5r2: ['#94a3b8', '#64748b'],
    });
    vehicleColormapCache.set(key, tex);
    return tex;
  };

  // Dolmuş Front Radiator Grille Texture
  const [grC, grCtx] = makeCanvas(256, 128);
  grCtx.fillStyle = '#1e293b';
  grCtx.fillRect(0, 0, 256, 128);
  grCtx.strokeStyle = '#64748b';
  grCtx.lineWidth = 8;
  grCtx.strokeRect(4, 4, 248, 120);
  for (let y = 20; y <= 104; y += 20) {
    grCtx.fillStyle = '#0f172a';
    grCtx.fillRect(18, y - 5, 220, 12);
    grCtx.fillStyle = '#94a3b8';
    grCtx.fillRect(20, y - 2, 216, 4);
  }
  grCtx.fillStyle = '#f59e0b';
  grCtx.beginPath();
  grCtx.arc(128, 64, 18, 0, Math.PI * 2);
  grCtx.fill();
  grCtx.fillStyle = '#1e293b';
  grCtx.beginPath();
  grCtx.arc(128, 64, 10, 0, Math.PI * 2);
  grCtx.fill();
  const dolmusGrilleTex = track(finalizeColorTex(grC, anisotropy));
  dolmusGrilleTex.wrapS = THREE.ClampToEdgeWrapping;
  dolmusGrilleTex.wrapT = THREE.ClampToEdgeWrapping;
  dolmusGrilleTex.needsUpdate = true;

  // Turkish License Plate Texture (31 HTY 01)
  const [plC2, plCtx2] = makeCanvas(256, 64);
  plCtx2.fillStyle = '#cfd6df';
  plCtx2.fillRect(0, 0, 256, 64);
  plCtx2.strokeStyle = '#1f2937';
  plCtx2.lineWidth = 5;
  plCtx2.strokeRect(3, 3, 250, 58);
  plCtx2.fillStyle = '#1d4ed8';
  plCtx2.fillRect(6, 6, 36, 52);
  plCtx2.fillStyle = '#ffffff';
  plCtx2.font = 'bold 17px sans-serif';
  plCtx2.textAlign = 'center';
  plCtx2.textBaseline = 'middle';
  plCtx2.fillText('TR', 24, 34);
  plCtx2.fillStyle = '#111827';
  plCtx2.font = 'bold 31px sans-serif';
  plCtx2.fillText('31 HTY 01', 148, 34);
  const dolmusPlateTex = track(finalizeColorTex(plC2, anisotropy));

  // Hatay Taxi Checkered Band + Roof TAKSİ Sign
  const [txC, txCtx] = makeCanvas(256, 64);
  txCtx.fillStyle = '#facc15';
  txCtx.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 32) {
    txCtx.fillStyle = '#18181b';
    txCtx.fillRect(x, 0, 16, 32);
    txCtx.fillRect(x + 16, 32, 16, 32);
  }
  const taxiStripeTex = track(finalizeColorTex(txC, anisotropy, 2, 1));

  const [tsC, tsCtx] = makeCanvas(256, 96);
  tsCtx.fillStyle = '#fde047';
  tsCtx.fillRect(0, 0, 256, 96);
  tsCtx.strokeStyle = '#18181b';
  tsCtx.lineWidth = 8;
  tsCtx.strokeRect(4, 4, 248, 88);
  tsCtx.fillStyle = '#18181b';
  tsCtx.font = '900 48px "Outfit", sans-serif';
  tsCtx.textAlign = 'center';
  tsCtx.textBaseline = 'middle';
  tsCtx.fillText('TAKSİ', 128, 50);
  const taxiSignTex = track(finalizeColorTex(tsC, anisotropy));
  taxiSignTex.wrapS = THREE.ClampToEdgeWrapping;
  taxiSignTex.wrapT = THREE.ClampToEdgeWrapping;
  dolmusPlateTex.wrapS = THREE.ClampToEdgeWrapping;
  dolmusPlateTex.wrapT = THREE.ClampToEdgeWrapping;
  dolmusPlateTex.needsUpdate = true;

  const makeDestSign = (label: string, bg: string, fg: string) => {
    const [c, ctx] = makeCanvas(320, 72);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 320, 72);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 312, 64);
    ctx.fillStyle = fg;
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 160, 37);
    const tex = track(finalizeColorTex(c, anisotropy));
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  };

  const signAntakyaTex = makeDestSign('ANTAKYA - ÇARŞI', '#1e293b', '#fbbf24');
  const signIskenderunTex = makeDestSign(
    'İSKENDERUN - SAHİL',
    '#0f172a',
    '#38bdf8',
  );
  const bazaarSignTex = makeDestSign('UZUN ÇARŞI', '#5c2d16', '#fde68a');

  // Varied Error / Warning / Roadblock Obstacle Sign Textures (used on barriers & overhead signs)
  const makeObstacleWarningTex = (
    spec: ObstacleWarningSignSpec,
  ): THREE.CanvasTexture => {
    const [c, ctx] = makeCanvas(512, 160);
    ctx.fillStyle = spec.bgHex;
    ctx.fillRect(0, 0, 512, 160);

    // Top & bottom diagonal hazard caution bands
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 512, 18);
    ctx.rect(0, 142, 512, 18);
    ctx.clip();
    ctx.fillStyle = spec.accentHex;
    ctx.fillRect(0, 0, 512, 160);
    ctx.fillStyle = '#0f172a';
    for (let sx = -32; sx < 544; sx += 28) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 14, 0);
      ctx.lineTo(sx - 2, 160);
      ctx.lineTo(sx - 16, 160);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Inner metallic border
    ctx.strokeStyle = spec.accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 22, 496, 116);

    // Left triangular warning icon badge
    ctx.fillStyle = spec.accentHex;
    ctx.beginPath();
    ctx.moveTo(46, 46);
    ctx.lineTo(74, 100);
    ctx.lineTo(18, 100);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 46, 79);

    // Primary error / warning headline
    ctx.fillStyle = spec.textHex;
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.title, 282, 66, 404);

    // Secondary warning subline
    ctx.fillStyle = spec.accentHex;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(spec.subtitle, 282, 108, 404);

    const tex = track(finalizeColorTex(c, anisotropy));
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  };
  const obstacleWarningSignTextures = OBSTACLE_WARNING_SIGNS.map(
    makeObstacleWarningTex,
  );

  // Coin Texture + Relief Bump Map
  const [cnC, cnCtx] = makeCanvas(128, 128);
  const [cnBC, cnBCtx] = makeCanvas(128, 128);
  cnCtx.fillStyle = '#f59e0b';
  cnCtx.fillRect(0, 0, 128, 128);
  cnCtx.beginPath();
  cnCtx.arc(64, 64, 54, 0, Math.PI * 2);
  cnCtx.fillStyle = '#fbbf24';
  cnCtx.fill();
  cnCtx.lineWidth = 6;
  cnCtx.strokeStyle = '#fef08a';
  cnCtx.stroke();
  // Star emblem in center
  cnCtx.fillStyle = '#fef08a';
  cnCtx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? 30 : 12;
    if (i === 0) cnCtx.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    else cnCtx.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
  }
  cnCtx.closePath();
  cnCtx.fill();

  cnBCtx.fillStyle = '#505050';
  cnBCtx.fillRect(0, 0, 128, 128);
  cnBCtx.strokeStyle = '#ffffff';
  cnBCtx.lineWidth = 8;
  cnBCtx.beginPath();
  cnBCtx.arc(64, 64, 52, 0, Math.PI * 2);
  cnBCtx.stroke();
  cnBCtx.fillStyle = '#ffffff';
  cnBCtx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? 30 : 12;
    if (i === 0) cnBCtx.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    else cnBCtx.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
  }
  cnBCtx.closePath();
  cnBCtx.fill();
  const coinTex = track(finalizeColorTex(cnC, anisotropy));
  const coinBump = track(finalizeDataTex(cnBC, anisotropy));

  // Grilled Kebab / Meat Skewer Texture + Bump Relief
  const [mtC, mtCtx] = makeCanvas(128, 128);
  const [mtBC, mtBCtx] = makeCanvas(128, 128);
  mtCtx.fillStyle = '#8c2f16';
  mtCtx.fillRect(0, 0, 128, 128);
  mtBCtx.fillStyle = '#686868';
  mtBCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 64; i++) {
    const rx = (i * 19) % 116;
    const ry = (i * 29) % 116;
    mtCtx.fillStyle = i % 3 === 0 ? '#c2410c' : i % 3 === 1 ? '#7c2d12' : '#431407';
    mtCtx.fillRect(rx, ry, 18, 10);
    mtBCtx.fillStyle = i % 2 === 0 ? '#dcdcdc' : '#303030';
    mtBCtx.fillRect(rx, ry, 18, 10);
  }
  mtCtx.fillStyle = 'rgba(251, 191, 36, 0.42)';
  for (let i = 0; i < 28; i++) {
    mtCtx.fillRect((i * 31) % 120, (i * 43) % 120, 4, 4);
  }
  const meatTex = track(finalizeColorTex(mtC, anisotropy));
  const meatBump = track(finalizeDataTex(mtBC, anisotropy));

  // Soft Radial Snowflake Particle Sprite Texture
  const [snC, snCtx] = makeCanvas(64, 64);
  const snGrad = snCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  snGrad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  snGrad.addColorStop(0.45, 'rgba(240, 249, 255, 0.85)');
  snGrad.addColorStop(1, 'rgba(240, 249, 255, 0.0)');
  snCtx.fillStyle = snGrad;
  snCtx.fillRect(0, 0, 64, 64);
  const snowFlakeTex = track(finalizeColorTex(snC, 1));
  snowFlakeTex.wrapS = THREE.ClampToEdgeWrapping;
  snowFlakeTex.wrapT = THREE.ClampToEdgeWrapping;

  // Speed Pad & Contact Shadow
  const [padC, pCtx] = makeCanvas(128, 256);
  pCtx.fillStyle = '#0f172a';
  pCtx.fillRect(0, 0, 128, 256);
  pCtx.strokeStyle = '#38bdf8';
  pCtx.lineWidth = 6;
  pCtx.strokeRect(4, 4, 120, 248);
  for (let y = 50; y <= 210; y += 64) {
    pCtx.strokeStyle = y === 114 ? '#fbbf24' : '#38bdf8';
    pCtx.lineWidth = 14;
    pCtx.lineCap = 'round';
    pCtx.lineJoin = 'round';
    pCtx.beginPath();
    pCtx.moveTo(26, y + 26);
    pCtx.lineTo(64, y - 16);
    pCtx.lineTo(102, y + 26);
    pCtx.stroke();
  }
  const speedPadTex = track(finalizeColorTex(padC, anisotropy));

  const [shC, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
  shGrad.addColorStop(0, 'rgba(15, 10, 5, 0.62)');
  shGrad.addColorStop(0.55, 'rgba(15, 10, 5, 0.28)');
  shGrad.addColorStop(1, 'rgba(15, 10, 5, 0.0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadowTex = track(finalizeColorTex(shC, 1));
  contactShadowTex.wrapS = THREE.ClampToEdgeWrapping;
  contactShadowTex.wrapT = THREE.ClampToEdgeWrapping;

  // 12. Shared Woven Fabric Bump Map & Per-Character Fabric / Pants / Shoe / Face Textures
  const [fbC, fbCtx] = makeCanvas(128, 128);
  fbCtx.fillStyle = '#808080';
  fbCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      fbCtx.fillStyle = (x + y) % 8 === 0 ? '#a8a8a8' : '#585858';
      fbCtx.fillRect(x, y, 2, 2);
    }
  }
  const fabricBump = track(finalizeDataTex(fbC, anisotropy, 2, 2));

  // Festive Red-White Striped Scarf & Glossy Chestnut Beetle Shell Textures
  const [sfC, sfCtx] = makeCanvas(128, 128);
  for (let y = 0; y < 128; y += 32) {
    sfCtx.fillStyle = y % 64 === 0 ? '#dc2626' : '#f8fafc';
    sfCtx.fillRect(0, y, 128, 32);
    sfCtx.fillStyle = 'rgba(0,0,0,0.06)';
    sfCtx.fillRect(0, y + 28, 128, 4);
  }
  sfCtx.fillStyle = '#fbbf24';
  sfCtx.fillRect(0, 62, 128, 4);
  const scarfStripeTex = track(finalizeColorTex(sfC, anisotropy, 2, 2));

  const [btC, btCtx] = makeCanvas(256, 256);
  const btGrad = btCtx.createRadialGradient(110, 90, 14, 128, 128, 150);
  btGrad.addColorStop(0, '#7c3f1d');
  btGrad.addColorStop(0.55, '#4a210c');
  btGrad.addColorStop(1, '#261005');
  btCtx.fillStyle = btGrad;
  btCtx.fillRect(0, 0, 256, 256);
  // Subtle wing-case center seam & curved carapace segment lines
  btCtx.fillStyle = 'rgba(20, 8, 2, 0.55)';
  btCtx.fillRect(125, 0, 6, 256);
  btCtx.strokeStyle = 'rgba(255, 210, 170, 0.16)';
  btCtx.lineWidth = 3;
  for (const sy of [64, 128, 192]) {
    btCtx.beginPath();
    btCtx.moveTo(12, sy);
    btCtx.quadraticCurveTo(128, sy + 18, 244, sy);
    btCtx.stroke();
  }
  const beetleShellTex = track(finalizeColorTex(btC, anisotropy));

  const makeCharacterTextures = (
    id: CharacterId,
    baseHex: string,
    accentHex: string,
    pantsHex: string,
    shoeHex: string,
    hasBeard = false,
    isFemale = false,
    irisHex = '#3f2a1d',
  ): CharacterTextureSet => {
    // Festive Winter Sweater / Coat Fabric + Snowflake & Holiday Knit Pattern
    const [fc, fctx] = makeCanvas(256, 256);
    fctx.fillStyle = baseHex;
    fctx.fillRect(0, 0, 256, 256);
    fctx.fillStyle = 'rgba(255,255,255,0.07)';
    for (let y = 0; y < 256; y += 4) {
      fctx.fillRect(0, y, 256, 1);
    }
    fctx.fillStyle = 'rgba(0,0,0,0.09)';
    for (let x = 0; x < 256; x += 6) {
      fctx.fillRect(x, 0, 1, 256);
    }

    if (id === 'hamdi') {
      // Glossy caramel-chestnut front thorax & cozy winter stripe
      const g = fctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#6b3417');
      g.addColorStop(0.55, '#52250e');
      g.addColorStop(1, '#361607');
      fctx.fillStyle = g;
      fctx.fillRect(0, 0, 256, 256);
      fctx.strokeStyle = 'rgba(255, 224, 190, 0.22)';
      fctx.lineWidth = 4;
      for (const y of [76, 132, 188]) {
        fctx.beginPath();
        fctx.moveTo(20, y);
        fctx.quadraticCurveTo(128, y + 16, 236, y);
        fctx.stroke();
      }
    } else {
      // Natural wool/fleece sweater knit gradient without harsh seam bars on limbs
      const torsoGrad = fctx.createLinearGradient(0, 0, 0, 256);
      torsoGrad.addColorStop(0, 'rgba(255,255,255,0.14)');
      torsoGrad.addColorStop(0.5, 'rgba(0,0,0,0)');
      torsoGrad.addColorStop(1, 'rgba(0,0,0,0.2)');
      fctx.fillStyle = torsoGrad;
      fctx.fillRect(0, 0, 256, 256);

      // Fine vertical knit ribs & soft heather weave
      for (let rx = 0; rx < 256; rx += 6) {
        fctx.fillStyle =
          rx % 12 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
        fctx.fillRect(rx, 0, 2, 256);
      }
      // Subtle winter diamond flecks (soft opacity so they enrich knit without puppet stripes)
      fctx.fillStyle =
        id === 'emre' ? 'rgba(250, 204, 21, 0.25)' : 'rgba(255, 255, 255, 0.16)';
      for (let sy = 44; sy <= 200; sy += 78) {
        for (let sx = 24; sx < 246; sx += 44) {
          fctx.beginPath();
          fctx.moveTo(sx, sy - 6);
          fctx.lineTo(sx + 5, sy);
          fctx.lineTo(sx, sy + 6);
          fctx.lineTo(sx - 5, sy);
          fctx.closePath();
          fctx.fill();
        }
      }
    }
    const fabricTex = track(finalizeColorTex(fc, anisotropy));

    // Clean woven denim / athletic jogger texture without joint-ring borders
    const [pc, pctx] = makeCanvas(128, 128);
    pctx.fillStyle = pantsHex;
    pctx.fillRect(0, 0, 128, 128);
    const pantsGrad = pctx.createLinearGradient(0, 0, 128, 0);
    pantsGrad.addColorStop(0, 'rgba(0,0,0,0.14)');
    pantsGrad.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    pantsGrad.addColorStop(1, 'rgba(0,0,0,0.14)');
    pctx.fillStyle = pantsGrad;
    pctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 128; i += 4) {
      pctx.fillStyle =
        i % 8 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.045)';
      pctx.fillRect(i, 0, 1, 128);
    }
    const pantsTex = track(finalizeColorTex(pc, anisotropy));

    // Sneaker / Winter Boot texture with toe guard, laces, heel counter & sole stripe
    const [sc, sctx] = makeCanvas(128, 128);
    sctx.fillStyle = shoeHex;
    sctx.fillRect(0, 0, 128, 128);
    sctx.fillStyle = 'rgba(0,0,0,0.18)';
    sctx.fillRect(0, 0, 128, 22);
    sctx.fillStyle = '#f8fafc';
    sctx.fillRect(0, 96, 128, 32); // crisp white sole band
    sctx.fillStyle = 'rgba(255,255,255,0.22)';
    sctx.fillRect(10, 68, 108, 24);
    sctx.strokeStyle = '#ffffff';
    sctx.lineWidth = 4;
    for (let ly = 32; ly <= 72; ly += 13) {
      sctx.beginPath();
      sctx.moveTo(34, ly);
      sctx.lineTo(94, ly);
      sctx.stroke();
    }
    const shoeTex = track(finalizeColorTex(sc, anisotropy));

    // Expressive Natural Face Texture (mapped cleanly to front facePatch)
    const [fac, factx] = makeCanvas(256, 256);
    factx.fillStyle = id === 'hamdi' ? '#633015' : '#f1c29b';
    factx.fillRect(0, 0, 256, 256);
    if (id !== 'hamdi') {
      const faceShade = factx.createRadialGradient(128, 118, 24, 128, 128, 145);
      faceShade.addColorStop(0, 'rgba(255, 240, 224, 0.24)');
      faceShade.addColorStop(1, 'rgba(180, 110, 74, 0.18)');
      factx.fillStyle = faceShade;
      factx.fillRect(0, 0, 256, 256);
    }
    // Warm rosy cheeks
    factx.fillStyle =
      id === 'hamdi' ? 'rgba(248, 113, 113, 0.35)' : 'rgba(239, 108, 108, 0.24)';
    factx.beginPath();
    factx.arc(54, 146, 22, 0, Math.PI * 2);
    factx.arc(202, 146, 22, 0, Math.PI * 2);
    factx.fill();

    if (id !== 'hamdi') {
      // Natural tapered eyebrows
      factx.strokeStyle = '#1f1916';
      factx.lineWidth = 9;
      factx.lineCap = 'round';
      factx.beginPath();
      factx.moveTo(56, 66);
      factx.quadraticCurveTo(78, 56, 102, 64);
      factx.moveTo(154, 64);
      factx.quadraticCurveTo(178, 56, 200, 66);
      factx.stroke();
      // Natural Eyes (almond sclera + warm iris + pupil + glint + lash line)
      for (const ex of [78, 178]) {
        factx.fillStyle = '#ffffff';
        factx.beginPath();
        factx.ellipse(ex, 98, 22, 17, 0, 0, Math.PI * 2);
        factx.fill();
        factx.fillStyle = isFemale ? irisHex : '#3f2a1d';
        factx.beginPath();
        factx.arc(ex, 98, 11, 0, Math.PI * 2);
        factx.fill();
        factx.fillStyle = '#0f172a';
        factx.beginPath();
        factx.arc(ex, 98, 5.5, 0, Math.PI * 2);
        factx.fill();
        factx.fillStyle = '#ffffff';
        factx.beginPath();
        factx.arc(ex + 3.5, 93, 3.2, 0, Math.PI * 2);
        factx.fill();
        factx.strokeStyle = '#1c1917';
        factx.lineWidth = isFemale ? 4.5 : 3.5;
        factx.beginPath();
        factx.arc(ex, 98, 20, Math.PI * 1.15, Math.PI * 1.85);
        factx.stroke();
      }
      // Subtle nose bridge shadow
      factx.fillStyle = 'rgba(165, 96, 60, 0.25)';
      factx.beginPath();
      factx.ellipse(128, 134, 8, 10, 0, 0, Math.PI * 2);
      factx.fill();
    }

    // Beard for Furkan or confident warm smile
    if (hasBeard) {
      factx.fillStyle = '#241b17';
      factx.beginPath();
      factx.arc(128, 176, 74, 0, Math.PI);
      factx.fill();
    }
    factx.strokeStyle =
      hasBeard || id === 'hamdi'
        ? '#fff7ed'
        : isFemale
          ? '#be185d'
          : '#9a3412';
    factx.lineWidth = isFemale ? 6 : 7;
    factx.lineCap = 'round';
    factx.beginPath();
    factx.arc(128, id === 'hamdi' ? 156 : 162, 26, 0.22, Math.PI - 0.22);
    factx.stroke();

    const faceTex = track(finalizeColorTex(fac, anisotropy));
    faceTex.wrapS = THREE.ClampToEdgeWrapping;
    faceTex.wrapT = THREE.ClampToEdgeWrapping;

    return { fabricTex, pantsTex, shoeTex, faceTex };
  };

  const femaleIrisPalette: Partial<Record<CharacterId, string>> = {
    busra: '#4c1d95',
    rumeysa: '#0f766e',
    zeynep: '#6b21a8',
    hatice: '#9d174d',
    elif: '#1e3a8a',
    melis: '#b45309',
    esra: '#0369a1',
    ece: '#7e22ce',
    derya: '#be123c',
    cemre: '#059669',
  };

  const characterTextures = Object.fromEntries(
    CHARACTERS.map((char) => [
      char.id,
      makeCharacterTextures(
        char.id,
        char.id === 'hamdi' ? '#52250e' : char.accentColor,
        char.secondaryColor,
        char.pantsColor,
        char.shoeColor,
        char.id === 'furkan' || char.id === 'mehmet',
        char.gender === 'female',
        femaleIrisPalette[char.id] ?? '#3f2a1d',
      ),
    ]),
  ) as Record<CharacterId, CharacterTextureSet>;

  // 13. High-Contrast Crisp 3D Monument Nameplate Signboards
  const makeMonumentSign = (title: string, bg: string, border: string) => {
    const [c, ctx] = makeCanvas(640, 144);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 640, 144);
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 628, 132);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, 608, 112);

    let fontSize = 44;
    ctx.font = `900 ${fontSize}px sans-serif`;
    while (ctx.measureText(title).width > 568 && fontSize > 26) {
      fontSize -= 2;
      ctx.font = `900 ${fontSize}px sans-serif`;
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillText(title, 322, 75);
    ctx.fillStyle = '#fffbeb';
    ctx.fillText(title, 320, 72);
    const tex = track(finalizeColorTex(c, anisotropy));
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  const monumentSigns: Record<MonumentKind, THREE.CanvasTexture> = {
    habibi_neccar: makeMonumentSign('HABİBİ NECCAR CAMİİ', '#1c120c', '#fbbf24'),
    ulu_camii: makeMonumentSign('ANTAKYA ULU CAMİİ', '#1c120c', '#f59e0b'),
    kaptan_pasa: makeMonumentSign('KAPTAN MEHMET PAŞA CAMİİ', '#082f49', '#38bdf8'),
    uzun_carsi: makeMonumentSign('UZUN ÇARŞI', '#3a1608', '#fde047'),
    meclis_binasi: makeMonumentSign('HATAY MECLİS BİNASI', '#291009', '#fde68a'),
    ataturk_aniti: makeMonumentSign('ATATÜRK ANITI', '#5a1111', '#fef08a'),
    st_pierre: makeMonumentSign('ST. PİERRE KİLİSESİ', '#291c14', '#fcd34d'),
    antakya_evi: makeMonumentSign('TARİHİ ANTAKYA EVİ', '#381e12', '#fdba74'),
  };

  const cafeSignTex = makeMonumentSign('ASİ KAFE & ÇAY BAHÇESİ', '#0f2936', '#7dd3fc');
  const workshopSignTex = makeMonumentSign('ESNAF & KÜNEFE ATÖLYESİ', '#3b1708', '#fb923c');

  // 14. Sporty Skateboard Deck Texture (skateboardDeckTex)
  const [skC, skCtx] = makeCanvas(128, 256);
  skCtx.fillStyle = '#1e1b4b';
  skCtx.fillRect(0, 0, 128, 256);
  // Grip tape grain
  for (let i = 0; i < 420; i++) {
    skCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.22)';
    skCtx.fillRect((i * 37) % 126, (i * 59) % 254, 2, 2);
  }
  // Neon purple & cyan racing stripes down center + star emblem
  skCtx.fillStyle = '#9b30ff';
  skCtx.fillRect(14, 0, 10, 256);
  skCtx.fillRect(104, 0, 10, 256);
  skCtx.fillStyle = '#38bdf8';
  skCtx.fillRect(56, 20, 16, 216);
  skCtx.fillStyle = '#facc15';
  skCtx.beginPath();
  skCtx.arc(64, 128, 18, 0, Math.PI * 2);
  skCtx.fill();
  const skateboardDeckTex = track(finalizeColorTex(skC, anisotropy));
  skateboardDeckTex.wrapS = THREE.ClampToEdgeWrapping;
  skateboardDeckTex.wrapT = THREE.ClampToEdgeWrapping;

  // 14b. Additional Market Skateboard Deck Skins (flame, frost, royal)
  const makeSkateDeckTex = (
    bgHex: string,
    stripeA: string,
    stripeB: string,
    emblemHex: string,
    mode: 'flame' | 'frost' | 'royal',
  ) => {
    const [c, ctx] = makeCanvas(128, 256);
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 360; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.22)';
      ctx.fillRect((i * 41) % 126, (i * 63) % 254, 2, 2);
    }
    ctx.fillStyle = stripeA;
    ctx.fillRect(10, 0, 12, 256);
    ctx.fillRect(106, 0, 12, 256);
    ctx.fillStyle = stripeB;
    ctx.fillRect(54, 14, 20, 228);

    if (mode === 'flame') {
      for (let y = 24; y < 235; y += 36) {
        ctx.fillStyle = emblemHex;
        ctx.beginPath();
        ctx.moveTo(64, y - 16);
        ctx.lineTo(84, y + 10);
        ctx.lineTo(64, y + 4);
        ctx.lineTo(44, y + 10);
        ctx.closePath();
        ctx.fill();
      }
    } else if (mode === 'frost') {
      ctx.strokeStyle = emblemHex;
      ctx.lineWidth = 4;
      for (const cy of [64, 128, 192]) {
        ctx.beginPath();
        ctx.moveTo(40, cy);
        ctx.lineTo(88, cy);
        ctx.moveTo(64, cy - 22);
        ctx.lineTo(64, cy + 22);
        ctx.moveTo(48, cy - 16);
        ctx.lineTo(80, cy + 16);
        ctx.moveTo(80, cy - 16);
        ctx.lineTo(48, cy + 16);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = emblemHex;
      ctx.lineWidth = 4;
      ctx.strokeRect(26, 20, 76, 216);
      ctx.fillStyle = emblemHex;
      ctx.beginPath();
      ctx.moveTo(64, 96);
      ctx.lineTo(86, 128);
      ctx.lineTo(64, 160);
      ctx.lineTo(42, 128);
      ctx.closePath();
      ctx.fill();
    }
    const tex = track(finalizeColorTex(c, anisotropy));
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };

  const skateboardDeckTextures: Record<SkateboardSkinId, THREE.CanvasTexture> = {
    classic: skateboardDeckTex,
    flame: makeSkateDeckTex('#451a03', '#f97316', '#ef4444', '#fde047', 'flame'),
    frost: makeSkateDeckTex('#082f49', '#38bdf8', '#e0f2fe', '#ffffff', 'frost'),
    royal: makeSkateDeckTex('#2e1065', '#facc15', '#9b30ff', '#fde047', 'royal'),
    emerald_dash: makeSkateDeckTex('#064e3b', '#34d399', '#a7f3d0', '#ffffff', 'frost'),
    sunset_wave: makeSkateDeckTex('#881337', '#fb7185', '#f97316', '#fde047', 'flame'),
    neon_cyber: makeSkateDeckTex('#1e1b4b', '#e879f9', '#22d3ee', '#ffffff', 'royal'),
    copper_kunefe: makeSkateDeckTex('#7c2d12', '#fbbf24', '#d97706', '#fef08a', 'royal'),
    marine_turbo: makeSkateDeckTex('#0f172a', '#0ea5e9', '#f8fafc', '#38bdf8', 'frost'),
    crimson_hawk: makeSkateDeckTex('#18181b', '#ef4444', '#991b1b', '#fca5a5', 'flame'),
    obsidian_pro: makeSkateDeckTex('#09090b', '#e2e8f0', '#475569', '#ffffff', 'royal'),
    hatay_legend: makeSkateDeckTex('#3b0764', '#fde047', '#c084fc', '#fef08a', 'royal'),
  };

  // 14c. Market Outfit Fabric & Pants Texture Sets
  const makeOutfitPair = (
    topHex: string,
    stripeHex: string,
    pantsHex: string,
    pantsStripeHex: string,
    pattern: 'parka' | 'track' | 'royal',
  ): OutfitTexturePair => {
    const [tc, tctx] = makeCanvas(256, 256);
    tctx.fillStyle = topHex;
    tctx.fillRect(0, 0, 256, 256);
    const tGrad = tctx.createLinearGradient(0, 0, 0, 256);
    tGrad.addColorStop(0, 'rgba(255,255,255,0.16)');
    tGrad.addColorStop(0.55, 'rgba(0,0,0,0)');
    tGrad.addColorStop(1, 'rgba(0,0,0,0.25)');
    tctx.fillStyle = tGrad;
    tctx.fillRect(0, 0, 256, 256);

    if (pattern === 'parka') {
      // Quilted horizontal puffer baffles + frost trim
      tctx.strokeStyle = 'rgba(15, 23, 42, 0.38)';
      tctx.lineWidth = 4;
      for (let y = 32; y < 256; y += 36) {
        tctx.beginPath();
        tctx.moveTo(0, y);
        tctx.lineTo(256, y);
        tctx.stroke();
      }
      tctx.fillStyle = stripeHex;
      tctx.fillRect(120, 0, 16, 256);
    } else if (pattern === 'track') {
      // Sporty racing bands down sleeves/torso
      tctx.fillStyle = stripeHex;
      tctx.fillRect(18, 0, 18, 256);
      tctx.fillRect(220, 0, 18, 256);
      tctx.fillStyle = 'rgba(255,255,255,0.22)';
      tctx.fillRect(42, 0, 6, 256);
      tctx.fillRect(208, 0, 6, 256);
    } else {
      // Royal Hatay gold diamond brocade weave
      tctx.strokeStyle = stripeHex;
      tctx.lineWidth = 3;
      for (let y = 36; y <= 220; y += 52) {
        for (let x = 32; x < 240; x += 52) {
          tctx.beginPath();
          tctx.moveTo(x, y - 12);
          tctx.lineTo(x + 12, y);
          tctx.lineTo(x, y + 12);
          tctx.lineTo(x - 12, y);
          tctx.closePath();
          tctx.stroke();
        }
      }
      tctx.fillStyle = stripeHex;
      tctx.fillRect(0, 114, 256, 12);
    }
    const fabricTex = track(finalizeColorTex(tc, anisotropy));

    const [pc, pctx] = makeCanvas(128, 128);
    pctx.fillStyle = pantsHex;
    pctx.fillRect(0, 0, 128, 128);
    pctx.fillStyle = pantsStripeHex;
    pctx.fillRect(10, 0, 10, 128);
    pctx.fillRect(108, 0, 10, 128);
    const pantsTex = track(finalizeColorTex(pc, anisotropy));
    return { fabricTex, pantsTex };
  };

  const outfitTextures: Record<
    Exclude<OutfitId, 'holiday_knit'>,
    OutfitTexturePair
  > = {
    winter_parka: makeOutfitPair('#1e3a8a', '#bae6fd', '#0f172a', '#38bdf8', 'parka'),
    street_track: makeOutfitPair('#18181b', '#2dd4bf', '#27272a', '#2dd4bf', 'track'),
    royal_gold: makeOutfitPair('#581c87', '#fde047', '#1e102e', '#f59e0b', 'royal'),
    antakya_velvet: makeOutfitPair('#9f1239', '#fef3c7', '#3f0c1d', '#fb7185', 'royal'),
    harbiye_emerald: makeOutfitPair('#065f46', '#a7f3d0', '#064e3b', '#34d399', 'parka'),
    iskenderun_navy: makeOutfitPair('#0c4a6e', '#f8fafc', '#0f172a', '#0ea5e9', 'parka'),
    kunefe_amber: makeOutfitPair('#9a3412', '#fde047', '#431407', '#fb923c', 'royal'),
    amanos_carbon: makeOutfitPair('#111827', '#ef4444', '#09090b', '#f87171', 'track'),
    snow_crystal: makeOutfitPair('#0369a1', '#f0f9ff', '#0c4a6e', '#7dd3fc', 'parka'),
    asi_sunset: makeOutfitPair('#be185d', '#fcd34d', '#500724', '#f43f5e', 'track'),
    midnight_neon: makeOutfitPair('#1e1b4b', '#c084fc', '#09090b', '#facc15', 'royal'),
  };

  // 15. High-Contrast Purple "Yapımcı HAKAN GÜL" Wall Mural Texture
  const [prC, prCtx] = makeCanvas(1024, 256);
  prCtx.fillStyle = '#f7efe3'; // light warm stone-plaster wall plaque backing
  prCtx.fillRect(0, 0, 1024, 256);
  // Subtle stucco grain so it feels painted on stone wall
  for (let i = 0; i < 240; i++) {
    prCtx.fillStyle =
      i % 2 === 0 ? 'rgba(180, 155, 125, 0.14)' : 'rgba(255, 255, 255, 0.25)';
    prCtx.fillRect((i * 73) % 1010, (i * 47) % 244, 14, 10);
  }
  // Crisp outer & inner purple trim frame
  prCtx.strokeStyle = '#6b21a8';
  prCtx.lineWidth = 14;
  prCtx.strokeRect(10, 10, 1004, 236);
  prCtx.strokeStyle = '#9b30ff';
  prCtx.lineWidth = 4;
  prCtx.strokeRect(24, 24, 976, 208);

  const producerTitle = 'Yapımcı HAKAN GÜL';
  let pFont = 88;
  prCtx.font = `900 ${pFont}px "Outfit", "Plus Jakarta Sans", sans-serif`;
  while (prCtx.measureText(producerTitle).width > 910 && pFont > 48) {
    pFont -= 2;
    prCtx.font = `900 ${pFont}px "Outfit", "Plus Jakarta Sans", sans-serif`;
  }
  prCtx.textAlign = 'center';
  prCtx.textBaseline = 'middle';
  // Deep shadow & crisp edge outline + vibrant #9b30ff purple fill
  prCtx.fillStyle = 'rgba(36, 10, 62, 0.35)';
  prCtx.fillText(producerTitle, 517, 134);
  prCtx.lineJoin = 'round';
  prCtx.strokeStyle = '#3b0764';
  prCtx.lineWidth = 10;
  prCtx.strokeText(producerTitle, 512, 128);
  prCtx.fillStyle = '#9b30ff';
  prCtx.fillText(producerTitle, 512, 128);
  const producerPurpleTex = track(finalizeColorTex(prC, anisotropy));
  producerPurpleTex.wrapS = THREE.ClampToEdgeWrapping;
  producerPurpleTex.wrapT = THREE.ClampToEdgeWrapping;

  // 16. Opening Welcome Banner: "Kadim Şehrimiz Hatay'a Hoşgeldiniz"
  const [whC, whCtx] = makeCanvas(1280, 320);
  const whGrad = whCtx.createLinearGradient(0, 0, 1280, 320);
  whGrad.addColorStop(0, '#580c1f');
  whGrad.addColorStop(0.5, '#881337');
  whGrad.addColorStop(1, '#580c1f');
  whCtx.fillStyle = whGrad;
  whCtx.fillRect(0, 0, 1280, 320);
  // Subtle geometric Hatay mosaic border tiles along top & bottom
  for (let x = 0; x < 1280; x += 32) {
    whCtx.fillStyle = (x / 32) % 2 === 0 ? 'rgba(251, 191, 36, 0.28)' : 'rgba(255, 255, 255, 0.14)';
    whCtx.fillRect(x + 2, 10, 26, 16);
    whCtx.fillRect(x + 2, 294, 26, 16);
  }
  whCtx.strokeStyle = '#fbbf24';
  whCtx.lineWidth = 8;
  strokeRoundRect(whCtx, 14, 14, 1252, 292, 26);
  whCtx.strokeStyle = '#fef3c7';
  whCtx.lineWidth = 3;
  strokeRoundRect(whCtx, 26, 26, 1228, 268, 20);
  // Decorative side stars
  whCtx.fillStyle = '#fde047';
  whCtx.font = '900 44px sans-serif';
  whCtx.textAlign = 'center';
  whCtx.textBaseline = 'middle';
  whCtx.fillText('★', 84, 160);
  whCtx.fillText('★', 1196, 160);
  // Line 1 & Line 2
  whCtx.font = '800 54px "Outfit", "Plus Jakarta Sans", sans-serif';
  whCtx.strokeStyle = '#2a040e';
  whCtx.lineWidth = 9;
  whCtx.strokeText('Kadim Şehrimiz', 640, 104);
  whCtx.fillStyle = '#fde68a';
  whCtx.fillText('Kadim Şehrimiz', 640, 104);

  whCtx.font = '900 78px "Outfit", "Plus Jakarta Sans", sans-serif';
  whCtx.strokeStyle = '#2a040e';
  whCtx.lineWidth = 12;
  whCtx.strokeText("Hatay'a Hoşgeldiniz", 640, 204);
  whCtx.fillStyle = '#ffffff';
  whCtx.fillText("Hatay'a Hoşgeldiniz", 640, 204);
  const welcomeHatayBannerTex = track(finalizeColorTex(whC, anisotropy));
  welcomeHatayBannerTex.wrapS = THREE.ClampToEdgeWrapping;
  welcomeHatayBannerTex.wrapT = THREE.ClampToEdgeWrapping;

  // 17. Hatayspor Bordo-Beyaz Crest & Banner Texture
  const [hstC, hstCtx] = makeCanvas(512, 512);
  // Bordo-Beyaz vertical stripes backing
  for (let i = 0; i < 8; i++) {
    hstCtx.fillStyle = i % 2 === 0 ? '#7f1d1d' : '#f8fafc';
    hstCtx.fillRect(i * 64, 0, 64, 512);
  }
  // Outer golden border
  hstCtx.strokeStyle = '#fbbf24';
  hstCtx.lineWidth = 16;
  hstCtx.strokeRect(8, 8, 496, 496);
  // Central Bordo-Beyaz shield
  hstCtx.save();
  hstCtx.beginPath();
  hstCtx.moveTo(256, 72);
  hstCtx.lineTo(410, 120);
  hstCtx.lineTo(392, 315);
  hstCtx.quadraticCurveTo(350, 412, 256, 446);
  hstCtx.quadraticCurveTo(162, 412, 120, 315);
  hstCtx.lineTo(102, 120);
  hstCtx.closePath();
  hstCtx.fillStyle = '#881337';
  hstCtx.fill();
  hstCtx.lineWidth = 12;
  hstCtx.strokeStyle = '#fbbf24';
  hstCtx.stroke();
  hstCtx.clip();
  // Diagonal white band + vertical burgundy accent inside shield
  hstCtx.fillStyle = '#ffffff';
  for (let s = 0; s < 5; s++) {
    if (s % 2 === 1) {
      hstCtx.fillRect(102 + s * 62, 72, 62, 380);
    }
  }
  hstCtx.restore();
  // Top crimson ribbon with bold HATAYSPOR
  hstCtx.fillStyle = '#4c0519';
  fillRoundRect(hstCtx, 58, 178, 396, 98, 22);
  hstCtx.strokeStyle = '#fde047';
  hstCtx.lineWidth = 5;
  strokeRoundRect(hstCtx, 58, 178, 396, 98, 22);
  hstCtx.fillStyle = '#ffffff';
  hstCtx.font = '900 56px "Outfit", "Plus Jakarta Sans", sans-serif';
  hstCtx.textAlign = 'center';
  hstCtx.textBaseline = 'middle';
  hstCtx.fillText('HATAYSPOR', 256, 228);
  // Star & year 1967 at bottom of shield
  hstCtx.fillStyle = '#fde047';
  hstCtx.font = '900 42px sans-serif';
  hstCtx.fillText('★  1967  ★', 256, 336);
  hstCtx.fillStyle = '#ffffff';
  hstCtx.strokeStyle = '#4c0519';
  hstCtx.lineWidth = 6;
  hstCtx.font = '800 30px "Outfit", sans-serif';
  hstCtx.strokeText('BORDO BEYAZ', 256, 390);
  hstCtx.fillText('BORDO BEYAZ', 256, 390);
  const hataysporEmblemTex = track(finalizeColorTex(hstC, anisotropy));
  hataysporEmblemTex.wrapS = THREE.ClampToEdgeWrapping;
  hataysporEmblemTex.wrapT = THREE.ClampToEdgeWrapping;

  // 18. Commemorative Wall Mural: "6 ŞUBAT 2023 Depremi Sonrası Hatay Küllerinden Bir Kez Daha Doğuyor"
  const [m6C, m6Ctx] = makeCanvas(1280, 340);
  const m6Grad = m6Ctx.createLinearGradient(0, 0, 1280, 340);
  m6Grad.addColorStop(0, '#fdf6e7');
  m6Grad.addColorStop(0.5, '#f6e7cc');
  m6Grad.addColorStop(1, '#fdf6e7');
  m6Ctx.fillStyle = m6Grad;
  m6Ctx.fillRect(0, 0, 1280, 340);
  // Subtle limestone grain
  for (let i = 0; i < 260; i++) {
    m6Ctx.fillStyle = i % 2 === 0 ? 'rgba(155, 130, 95, 0.13)' : 'rgba(255, 255, 255, 0.28)';
    m6Ctx.fillRect((i * 83) % 1264, (i * 53) % 326, 16, 10);
  }
  // Rising sun & stylized golden phoenix glow behind center text
  const sunG = m6Ctx.createRadialGradient(640, 230, 18, 640, 230, 280);
  sunG.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
  sunG.addColorStop(1, 'rgba(245, 158, 11, 0)');
  m6Ctx.fillStyle = sunG;
  m6Ctx.fillRect(280, 20, 720, 300);

  m6Ctx.strokeStyle = '#7f1d1d';
  m6Ctx.lineWidth = 14;
  m6Ctx.strokeRect(10, 10, 1260, 320);
  m6Ctx.strokeStyle = '#d97706';
  m6Ctx.lineWidth = 4;
  m6Ctx.strokeRect(24, 24, 1232, 292);

  // Stylized rising phoenix wing / olive emblems on left and right
  for (const dir of [-1, 1]) {
    const cx = dir < 0 ? 92 : 1188;
    m6Ctx.fillStyle = '#b45309';
    for (let f = 0; f < 4; f++) {
      m6Ctx.beginPath();
      m6Ctx.ellipse(
        cx + dir * f * 8,
        205 - f * 30,
        26 - f * 3,
        10,
        dir * (-0.55 - f * 0.15),
        0,
        Math.PI * 2,
      );
      m6Ctx.fill();
    }
  }

  m6Ctx.textAlign = 'center';
  m6Ctx.textBaseline = 'middle';
  m6Ctx.font = '900 44px "Outfit", "Plus Jakarta Sans", sans-serif';
  m6Ctx.fillStyle = '#991b1b';
  m6Ctx.fillText('6 ŞUBAT 2023 DEPREMİ SONRASI', 640, 106);

  const rebirthLine = 'Hatay Küllerinden Bir Kez Daha Doğuyor';
  let rFont = 58;
  m6Ctx.font = `900 ${rFont}px "Outfit", "Plus Jakarta Sans", sans-serif`;
  while (m6Ctx.measureText(rebirthLine).width > 1060 && rFont > 38) {
    rFont -= 2;
    m6Ctx.font = `900 ${rFont}px "Outfit", "Plus Jakarta Sans", sans-serif`;
  }
  m6Ctx.lineJoin = 'round';
  m6Ctx.strokeStyle = '#fffbeb';
  m6Ctx.lineWidth = 8;
  m6Ctx.strokeText(rebirthLine, 640, 212);
  m6Ctx.fillStyle = '#1e293b';
  m6Ctx.fillText(rebirthLine, 640, 212);
  const memorialFeb6Tex = track(finalizeColorTex(m6C, anisotropy));
  memorialFeb6Tex.wrapS = THREE.ClampToEdgeWrapping;
  memorialFeb6Tex.wrapT = THREE.ClampToEdgeWrapping;

  // 19. "HATAY MEDENİYETLER ŞEHRİ" Cultural Wall Mural Texture
  const [cvC, cvCtx] = makeCanvas(1024, 280);
  cvCtx.fillStyle = '#0f3d3e';
  cvCtx.fillRect(0, 0, 1024, 280);
  for (let x = 0; x < 1024; x += 32) {
    cvCtx.fillStyle = (x / 32) % 2 === 0 ? '#d97706' : '#fef3c7';
    cvCtx.fillRect(x + 4, 12, 24, 12);
    cvCtx.fillRect(x + 4, 256, 24, 12);
  }
  cvCtx.strokeStyle = '#fbbf24';
  cvCtx.lineWidth = 10;
  strokeRoundRect(cvCtx, 14, 14, 996, 252, 22);
  cvCtx.textAlign = 'center';
  cvCtx.textBaseline = 'middle';
  cvCtx.fillStyle = '#fde68a';
  cvCtx.font = '900 54px "Outfit", "Plus Jakarta Sans", sans-serif';
  cvCtx.fillText('★  HATAY  ★', 512, 86);
  cvCtx.fillStyle = '#ffffff';
  cvCtx.strokeStyle = '#062c2d';
  cvCtx.lineWidth = 8;
  cvCtx.font = '900 68px "Outfit", "Plus Jakarta Sans", sans-serif';
  cvCtx.strokeText('MEDENİYETLER ŞEHRİ', 512, 184);
  cvCtx.fillText('MEDENİYETLER ŞEHRİ', 512, 184);
  const civilizationsMuralTex = track(finalizeColorTex(cvC, anisotropy));
  civilizationsMuralTex.wrapS = THREE.ClampToEdgeWrapping;
  civilizationsMuralTex.wrapT = THREE.ClampToEdgeWrapping;

  // 20. "BEN HATAYLIYIM" Pride Wall Mural Texture
  const [bhC, bhCtx] = makeCanvas(1024, 280);
  const bhGrad = bhCtx.createLinearGradient(0, 0, 1024, 0);
  bhGrad.addColorStop(0, '#7f1d1d');
  bhGrad.addColorStop(0.5, '#991b1b');
  bhGrad.addColorStop(1, '#7f1d1d');
  bhCtx.fillStyle = bhGrad;
  bhCtx.fillRect(0, 0, 1024, 280);
  // White horizontal Bordo-Beyaz sports accent stripes
  bhCtx.fillStyle = '#ffffff';
  bhCtx.fillRect(0, 24, 1024, 14);
  bhCtx.fillRect(0, 242, 1024, 14);
  bhCtx.strokeStyle = '#fbbf24';
  bhCtx.lineWidth = 8;
  bhCtx.strokeRect(12, 12, 1000, 256);

  bhCtx.textAlign = 'center';
  bhCtx.textBaseline = 'middle';
  bhCtx.fillStyle = '#fde047';
  bhCtx.font = '900 40px sans-serif';
  bhCtx.fillText('★', 88, 140);
  bhCtx.fillText('★', 936, 140);

  bhCtx.font = '900 88px "Outfit", "Plus Jakarta Sans", sans-serif';
  bhCtx.strokeStyle = '#450a0a';
  bhCtx.lineWidth = 12;
  bhCtx.strokeText('BEN HATAYLIYIM', 512, 144);
  bhCtx.fillStyle = '#ffffff';
  bhCtx.fillText('BEN HATAYLIYIM', 512, 144);
  const benHatayliyimTex = track(finalizeColorTex(bhC, anisotropy));
  benHatayliyimTex.wrapS = THREE.ClampToEdgeWrapping;
  benHatayliyimTex.wrapT = THREE.ClampToEdgeWrapping;

  const customSignCache = new Map<string, THREE.CanvasTexture>();
  const makeSignTex = (
    title: string,
    subtitle: string,
    bgHex: string,
    accentHex: string,
    textHex = '#fffbeb',
  ): THREE.CanvasTexture => {
    const key = `${title}|${subtitle}|${bgHex}|${accentHex}|${textHex}`;
    const existing = customSignCache.get(key);
    if (existing) return existing;

    const [sc, sctx] = makeCanvas(512, 160);
    sctx.fillStyle = bgHex;
    sctx.fillRect(0, 0, 512, 160);
    sctx.strokeStyle = accentHex;
    sctx.lineWidth = 8;
    sctx.strokeRect(8, 8, 496, 144);
    drawHatayMosaicStrip(sctx, 14, 14, 484, 12, false, accentHex);
    drawHatayMosaicStrip(sctx, 14, 134, 484, 12, false, accentHex);

    sctx.fillStyle = textHex;
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    const fontSize = title.length > 22 ? 28 : title.length > 15 ? 34 : 40;
    sctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
    sctx.fillText(title, 256, subtitle ? 64 : 82, 464);

    if (subtitle) {
      sctx.fillStyle = accentHex;
      sctx.font = '800 21px system-ui, -apple-system, sans-serif';
      sctx.fillText(subtitle, 256, 108, 464);
    }

    const tex = track(finalizeColorTex(sc, anisotropy));
    customSignCache.set(key, tex);
    return tex;
  };

  return {
    stoneRoadTex,
    stoneRoadBump,
    stoneRoadNormal,
    stoneRoadRough,
    asphaltRoadTex,
    asphaltRoadBump,
    asphaltRoadNormal,
    asphaltRoadRough,
    boulevardAsphaltTex,
    intersectionAsphaltTex,
    crosswalkTex,
    coastalTileTex,
    coastalTileBump,
    coastalTileNormal,
    coastalTileRough,
    sidewalkTex,
    sidewalkBump,
    sidewalkNormal,
    sidewalkRough,
    groundSidewalkTex,
    groundSidewalkBump,
    seaWaterTex,
    seaWaterBump,
    habibiStoneTex,
    stoneWallBump,
    stoneWallNormal,
    stoneWallRough,
    plasterWallTex,
    plasterWallNormal,
    woodTimberTex,
    woodTimberNormal,
    terrainGroundTex,
    terrainGroundNormal,
    parkGrassTex,
    overpassDeckTex,
    overpassDeckNormal,
    overpassDeckRough,
    concreteNormal,
    concreteRough,
    underpassWallTex,
    underpassNormal,
    underpassRough,
    brickOvenTex,
    clockDialTex,
    leadDomeTex,
    antakyaHouseTex,
    iskenderunFacadeTex,
    roofTileTex,
    roofTileBump,
    roofTileNormal,
    roofTileRough,
    marbleTex,
    marbleNormal,
    marbleRough,
    snowTex,
    snowNormal,
    turkishFlagTex,
    palmBarkTex,
    palmBarkBump,
    palmLeafTex,
    oliveBarkTex,
    taxiSignTex,
    taxiStripeTex,
    woodBarrierTex,
    woodBarrierBump,
    stripedAwningTex,
    greenBlockTex,
    greenBlockBump,
    ovenFireTex,
    kunefeTex,
    copperTex,
    steelTex,
    dolmusBodyAntakyaTex,
    dolmusBodyIskenderunTex,
    dolmusMetalNormal,
    dolmusMetalRough,
    dolmusGrilleTex,
    dolmusPlateTex,
    policeColormapTex,
    jandarmaColormapTex,
    ambulanceColormapTex,
    firetruckColormapTex,
    pttColormapTex,
    taxiColormapTex,
    dolmusAntakyaColormapTex,
    dolmusIskenderunColormapTex,
    getVehicleColormapTex,
    signAntakyaTex,
    signIskenderunTex,
    bazaarSignTex,
    obstacleWarningSignTextures,
    coinTex,
    coinBump,
    meatTex,
    meatBump,
    snowFlakeTex,
    speedPadTex,
    contactShadowTex,
    fabricBump,
    scarfStripeTex,
    beetleShellTex,
    skateboardDeckTex,
    skateboardDeckTextures,
    outfitTextures,
    producerPurpleTex,
    welcomeHatayBannerTex,
    hataysporEmblemTex,
    memorialFeb6Tex,
    civilizationsMuralTex,
    benHatayliyimTex,
    characterTextures,
    monumentSigns,
    cafeSignTex,
    workshopSignTex,
    makeSignTex,
    dispose: () => {
      disposed = true;
      allTextures.forEach((t) => t.dispose());
    },
  };
}

export function getRegionSignTexture(
  pack: ProceduralTexturePack,
  region: RegionId,
): THREE.CanvasTexture {
  return region === 'antakya' ? pack.signAntakyaTex : pack.signIskenderunTex;
}
