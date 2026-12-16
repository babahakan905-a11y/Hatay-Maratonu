import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { ProceduralTexturePack } from './textures';
import {
  enableShadows,
  getTexMat,
  getToonTexMat,
  makeMat,
  makeToonMat,
  normalizeBoxUVs,
  SHARED_GEO,
} from './threeHelpers';

export interface InstancedBuildingGeos {
  masonryGeo: THREE.BufferGeometry;
  cumbaGeo: THREE.BufferGeometry;
  roofGeo: THREE.BufferGeometry;
  awningGeo: THREE.BufferGeometry;
}

export interface AnimatedVehicleRig {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  bodySlot: THREE.Group;
  kind: 'dolmus' | 'taxi' | 'sedan' | 'suv' | 'pickup';
  paintHex?: number;
}

function prepPart(
  geo: THREE.BufferGeometry,
  sx: number,
  sy: number,
  sz: number,
  px: number,
  py: number,
  pz: number,
  ry = 0,
): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.scale(sx, sy, sz);
  if (ry !== 0) g.rotateY(ry);
  g.translate(px, py, pz);
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) normalizeBoxUVs(g, false);
  return g;
}

/**
 * 2 KM Antakya şehir dokusu için kutu görünümden tamamen arındırılmış,
 * çok parçalı cumbalı taş ev + kiremit çatı + tente geometrileri.
 * Her parça [x: -0.5..0.5, y: 0..1.26, z: -0.5..0.5] birim uzayında hizalıdır;
 * böylece tek bir bina matrisiyle 4 InstancedMesh katmanı kusursuz oturur.
 */
export function createInstancedAntakyaBuildingGeos(): InstancedBuildingGeos {
  // 1. Stone & Plaster Main Masonry + Corner Pilasters + Chimney + Parapet Cornice
  const masonryParts: THREE.BufferGeometry[] = [
    // Ana alt/üst taş gövde
    prepPart(SHARED_GEO.roundedBox, 0.96, 0.96, 0.92, 0, 0.48, 0),
    // Taş subasman kaidesi
    prepPart(SHARED_GEO.box, 1.02, 0.09, 0.98, 0, 0.045, 0),
    // Üst çatı silmesi / korniş
    prepPart(SHARED_GEO.box, 1.03, 0.055, 0.99, 0, 0.955, 0),
    // Taş baca
    prepPart(SHARED_GEO.box, 0.12, 0.28, 0.12, 0.28, 1.08, -0.22),
  ];
  for (const cx of [-0.47, 0.47]) {
    for (const cz of [-0.45, 0.45]) {
      masonryParts.push(prepPart(SHARED_GEO.box, 0.08, 0.95, 0.08, cx, 0.475, cz));
    }
  }

  // 2. Cantilevered Timber Cumba Bay Window + Support Corbels + Side Balcony
  const cumbaParts: THREE.BufferGeometry[] = [
    // Ön cumbalı çıkma
    prepPart(SHARED_GEO.roundedBox, 0.62, 0.41, 0.18, 0, 0.72, 0.51),
    // Cumba altı ahşap konsol payandalar
    prepPart(SHARED_GEO.box, 0.07, 0.14, 0.15, -0.22, 0.48, 0.49),
    prepPart(SHARED_GEO.box, 0.07, 0.14, 0.15, 0, 0.48, 0.49),
    prepPart(SHARED_GEO.box, 0.07, 0.14, 0.15, 0.22, 0.48, 0.49),
    // Yan balkon döşemesi & korkuluğu
    prepPart(SHARED_GEO.box, 0.14, 0.04, 0.46, 0.52, 0.52, 0),
    prepPart(SHARED_GEO.box, 0.03, 0.11, 0.46, 0.58, 0.59, 0),
    // Giriş kemer çerçevesi
    prepPart(SHARED_GEO.box, 0.28, 0.34, 0.06, 0, 0.19, 0.47),
  ];

  // 3. Pitched 4-Sided Terracotta Hip Roof + Cumba Mini Roof
  const roofBase = SHARED_GEO.pyramidRoof.index
    ? SHARED_GEO.pyramidRoof.toNonIndexed()
    : SHARED_GEO.pyramidRoof.clone();
  roofBase.rotateY(Math.PI / 4);
  normalizeBoxUVs(roofBase, false);

  const mainRoof = roofBase.clone();
  mainRoof.scale(0.84, 0.29, 0.82);
  mainRoof.translate(0, 1.12, 0);

  const cumbaRoof = roofBase.clone();
  cumbaRoof.scale(0.5, 0.12, 0.19);
  cumbaRoof.translate(0, 0.97, 0.51);

  const roofParts: THREE.BufferGeometry[] = [mainRoof, cumbaRoof];

  // 4. Ground Shopfront Striped Awning + Upper Shuttered Window Frames
  const awningParts: THREE.BufferGeometry[] = [
    // Zemin esnaf tentesi
    prepPart(SHARED_GEO.roundedBox, 0.72, 0.07, 0.22, 0, 0.41, 0.53),
    // Cumbalı üst pencere kepenk/kasaları
    prepPart(SHARED_GEO.box, 0.16, 0.2, 0.04, -0.14, 0.74, 0.6),
    prepPart(SHARED_GEO.box, 0.16, 0.2, 0.04, 0.14, 0.74, 0.6),
    // Arka pencere kepenkleri
    prepPart(SHARED_GEO.box, 0.16, 0.2, 0.04, -0.18, 0.74, -0.46),
    prepPart(SHARED_GEO.box, 0.16, 0.2, 0.04, 0.18, 0.74, -0.46),
  ];

  const masonryGeo = mergeGeometries(masonryParts, false);
  const cumbaGeo = mergeGeometries(cumbaParts, false);
  const roofGeo = mergeGeometries(roofParts, false);
  const awningGeo = mergeGeometries(awningParts, false);

  for (const arr of [masonryParts, cumbaParts, roofParts, awningParts]) {
    for (const g of arr) g.dispose();
  }
  roofBase.dispose();

  return { masonryGeo, cumbaGeo, roofGeo, awningGeo };
}

/**
 * Antakya merkez & yeni mahalleler için 4-7 katlı ticari/konut apartman geometrisi.
 * Alt katta dükkan vitrini & sundurma, üst katlarda kat balkonları,
 * çatıda teras kulesi + güneş enerjisi su deposuyla şehir silüeti oluşturur.
 */
export function createInstancedCityMidriseGeos(): InstancedBuildingGeos {
  const masonryParts: THREE.BufferGeometry[] = [
    // Zemin kat ticari kaide
    prepPart(SHARED_GEO.box, 1.0, 0.22, 0.96, 0, 0.11, 0),
    // Ana çok katlı gövde
    prepPart(SHARED_GEO.roundedBox, 0.94, 0.78, 0.9, 0, 0.61, 0),
    // Üst kat korniş silmesi
    prepPart(SHARED_GEO.box, 1.01, 0.05, 0.96, 0, 1.0, 0),
    // Çatı asansör/merdiven dairesi
    prepPart(SHARED_GEO.box, 0.36, 0.13, 0.34, -0.1, 1.085, -0.08),
  ];

  const cumbaParts: THREE.BufferGeometry[] = [
    // 3 kat ön balkon döşeme ve korkuluk bandı
    prepPart(SHARED_GEO.box, 0.82, 0.035, 0.14, 0, 0.36, 0.49),
    prepPart(SHARED_GEO.box, 0.82, 0.06, 0.025, 0, 0.405, 0.55),
    prepPart(SHARED_GEO.box, 0.82, 0.035, 0.14, 0, 0.58, 0.49),
    prepPart(SHARED_GEO.box, 0.82, 0.06, 0.025, 0, 0.625, 0.55),
    prepPart(SHARED_GEO.box, 0.82, 0.035, 0.14, 0, 0.8, 0.49),
    prepPart(SHARED_GEO.box, 0.82, 0.06, 0.025, 0, 0.845, 0.55),
    // Arka cephe balkonları
    prepPart(SHARED_GEO.box, 0.7, 0.035, 0.12, 0, 0.46, -0.49),
    prepPart(SHARED_GEO.box, 0.7, 0.035, 0.12, 0, 0.74, -0.49),
    // Köşe taşıyıcı kolonlar
    prepPart(SHARED_GEO.box, 0.07, 0.99, 0.07, -0.46, 0.495, 0.44),
    prepPart(SHARED_GEO.box, 0.07, 0.99, 0.07, 0.46, 0.495, 0.44),
    prepPart(SHARED_GEO.box, 0.07, 0.99, 0.07, -0.46, 0.495, -0.44),
    prepPart(SHARED_GEO.box, 0.07, 0.99, 0.07, 0.46, 0.495, -0.44),
    // Zemin giriş sundurma saçağı
    prepPart(SHARED_GEO.box, 0.34, 0.04, 0.18, 0, 0.23, 0.52),
  ];

  const roofBase = SHARED_GEO.pyramidRoof.index
    ? SHARED_GEO.pyramidRoof.toNonIndexed()
    : SHARED_GEO.pyramidRoof.clone();
  roofBase.rotateY(Math.PI / 4);
  normalizeBoxUVs(roofBase, false);

  const towerRoof = roofBase.clone();
  towerRoof.scale(0.32, 0.1, 0.3);
  towerRoof.translate(-0.1, 1.19, -0.08);

  const mainFlatRoof = prepPart(SHARED_GEO.box, 0.92, 0.04, 0.88, 0, 1.02, 0);
  const solarTank = prepPart(SHARED_GEO.cylinder, 0.09, 0.14, 0.09, 0.22, 1.1, 0.16);
  const roofParts: THREE.BufferGeometry[] = [towerRoof, mainFlatRoof, solarTank];

  const awningParts: THREE.BufferGeometry[] = [
    // Zemin esnaf/kafe ön tentesi
    prepPart(SHARED_GEO.roundedBox, 0.86, 0.065, 0.22, 0, 0.21, 0.54),
    // Yan dükkan tentesi
    prepPart(SHARED_GEO.roundedBox, 0.18, 0.06, 0.62, 0.52, 0.21, 0),
  ];

  const masonryGeo = mergeGeometries(masonryParts, false);
  const cumbaGeo = mergeGeometries(cumbaParts, false);
  const roofGeo = mergeGeometries(roofParts, false);
  const awningGeo = mergeGeometries(awningParts, false);

  for (const arr of [masonryParts, cumbaParts, roofParts, awningParts]) {
    for (const g of arr) g.dispose();
  }
  roofBase.dispose();

  return { masonryGeo, cumbaGeo, roofGeo, awningGeo };
}

function createCartoonSedanBodyGeo(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-2.05, 0.26);
  shape.lineTo(2.05, 0.26);
  shape.quadraticCurveTo(2.18, 0.3, 2.16, 0.68);
  shape.lineTo(1.22, 0.88);
  shape.quadraticCurveTo(0.84, 1.44, 0.42, 1.48);
  shape.lineTo(-0.56, 1.48);
  shape.quadraticCurveTo(-1.02, 1.42, -1.36, 0.92);
  shape.lineTo(-2.08, 0.84);
  shape.quadraticCurveTo(-2.16, 0.6, -2.05, 0.26);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.68,
    bevelEnabled: true,
    bevelThickness: 0.11,
    bevelSize: 0.09,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  geo.rotateY(-Math.PI / 2);
  normalizeBoxUVs(geo, true);
  return geo;
}

function createCartoonPickupBodyGeo(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-2.15, 0.3);
  shape.lineTo(2.15, 0.3);
  shape.lineTo(2.15, 0.88);
  shape.lineTo(1.25, 0.98);
  shape.lineTo(0.88, 1.62);
  shape.lineTo(-0.18, 1.62);
  shape.lineTo(-0.22, 0.92);
  shape.lineTo(-2.12, 0.92);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.72,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.08,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.center();
  geo.rotateY(-Math.PI / 2);
  normalizeBoxUVs(geo, true);
  return geo;
}

let cachedSedanBodyGeo: THREE.ExtrudeGeometry | null = null;
let cachedPickupBodyGeo: THREE.ExtrudeGeometry | null = null;

function addVehicleWheel(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  radius: number,
): THREE.Object3D {
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(x, y, z);

  const tireMat = makeToonMat(0x18181b);
  const rimMat = makeMat(0x94a3b8, 0.28, 0.72);
  const capMat = makeMat(0x475569, 0.35, 0.65);

  const tire = new THREE.Mesh(SHARED_GEO.cylinder, tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.scale.set(radius, 0.24, radius);
  wheelPivot.add(tire);

  const rim = new THREE.Mesh(SHARED_GEO.cylinder, rimMat);
  rim.rotation.z = Math.PI / 2;
  rim.scale.set(radius * 0.58, 0.255, radius * 0.58);
  wheelPivot.add(rim);

  const hub = new THREE.Mesh(SHARED_GEO.cylinder, capMat);
  hub.rotation.z = Math.PI / 2;
  hub.scale.set(radius * 0.22, 0.27, radius * 0.22);
  wheelPivot.add(hub);

  parent.add(wheelPivot);
  return wheelPivot;
}

/**
 * Antakya açık dünyası için çizgi film tarzı hareketli araç modelleri:
 * - Sarı Hatay Taksisi (`taxi`)
 * - Sivil Çizgi Film Otomobil (`sedan`)
 * - Çarşı Esnaf Kamyoneti (`pickup`)
 */
export function buildCartoonCityVehicle(
  kind: 'taxi' | 'sedan' | 'suv' | 'pickup',
  textures: ProceduralTexturePack,
  paintHex = 0x2563eb,
): AnimatedVehicleRig {
  const group = new THREE.Group();
  const bodySlot = new THREE.Group();
  group.add(bodySlot);
  const wheels: THREE.Object3D[] = [];

  if (!cachedSedanBodyGeo) cachedSedanBodyGeo = createCartoonSedanBodyGeo();
  if (!cachedPickupBodyGeo) cachedPickupBodyGeo = createCartoonPickupBodyGeo();

  const effectiveColor = kind === 'taxi' ? 0xf59e0b : paintHex;
  const bodyMat = makeToonMat(effectiveColor);
  const trimMat = makeToonMat(0x1f2937);
  const glassMat = makeMat(0x1e293b, 0.16, 0.45);
  const headlightMat = makeMat(0xfef08a, 0.2, 0.1, {
    emissive: 0xfde047,
    emissiveIntensity: 0.8,
  });
  const taillightMat = makeMat(0xef4444, 0.25, 0.1, {
    emissive: 0xdc2626,
    emissiveIntensity: 0.72,
  });
  const plateMat = getTexMat(
    textures,
    'vehicle_plate',
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.dolmusPlateTex,
        color: 0xffffff,
        roughness: 0.5,
      }),
  );

  // Yumuşak yer gölgesi
  const shadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowTex,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(SHARED_GEO.plane, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(2.5, 4.9, 1);
  shadow.position.set(0, 0.03, 0);
  group.add(shadow);

  if (kind === 'pickup') {
    const hull = new THREE.Mesh(cachedPickupBodyGeo, bodyMat);
    hull.position.set(0, 0.96, 0);
    bodySlot.add(hull);

    // Arka kasada renkli Antakya zeytin/biber sandıkları
    const crateA = new THREE.Mesh(SHARED_GEO.roundedBox, makeToonMat(0x15803d));
    crateA.scale.set(0.68, 0.44, 0.75);
    crateA.position.set(-0.36, 1.12, -1.15);
    bodySlot.add(crateA);

    const crateB = new THREE.Mesh(SHARED_GEO.roundedBox, makeToonMat(0xc2410c));
    crateB.scale.set(0.68, 0.44, 0.75);
    crateB.position.set(0.38, 1.12, -1.35);
    bodySlot.add(crateB);

    const windshield = new THREE.Mesh(SHARED_GEO.roundedBox, glassMat);
    windshield.scale.set(1.48, 0.48, 0.08);
    windshield.position.set(0, 1.32, 0.96);
    windshield.rotation.x = -0.34;
    bodySlot.add(windshield);
  } else {
    const hull = new THREE.Mesh(cachedSedanBodyGeo, bodyMat);
    hull.position.set(0, 0.88, 0);
    bodySlot.add(hull);

    // Ön & arka cam + yan cam şeridi
    const fGlass = new THREE.Mesh(SHARED_GEO.roundedBox, glassMat);
    fGlass.scale.set(1.46, 0.46, 0.1);
    fGlass.position.set(0, 1.24, 0.88);
    fGlass.rotation.x = -0.52;
    bodySlot.add(fGlass);

    const rGlass = new THREE.Mesh(SHARED_GEO.roundedBox, glassMat);
    rGlass.scale.set(1.42, 0.42, 0.1);
    rGlass.position.set(0, 1.22, -0.98);
    rGlass.rotation.x = 0.48;
    bodySlot.add(rGlass);

    const sideGlass = new THREE.Mesh(SHARED_GEO.roundedBox, glassMat);
    sideGlass.scale.set(1.78, 0.36, 1.28);
    sideGlass.position.set(0, 1.22, -0.05);
    bodySlot.add(sideGlass);
  }

  // Ön / arka tampon & plakalar (+Z yönü aracın önüdür)
  for (const bz of [2.15, -2.14]) {
    const bumper = new THREE.Mesh(SHARED_GEO.roundedBox, trimMat);
    bumper.scale.set(1.86, 0.22, 0.18);
    bumper.position.set(0, 0.36, bz);
    bodySlot.add(bumper);

    const plate = new THREE.Mesh(SHARED_GEO.plane, plateMat);
    plate.scale.set(0.54, 0.14, 1);
    plate.position.set(0, 0.38, bz + (bz > 0 ? 0.1 : -0.1));
    if (bz < 0) plate.rotation.y = Math.PI;
    bodySlot.add(plate);
  }

  // Farlar & arka stoplar
  for (const lx of [-0.66, 0.66]) {
    const headL = new THREE.Mesh(SHARED_GEO.roundedBox, headlightMat);
    headL.scale.set(0.28, 0.16, 0.08);
    headL.position.set(lx, 0.64, 2.16);
    bodySlot.add(headL);

    const tailL = new THREE.Mesh(SHARED_GEO.roundedBox, taillightMat);
    tailL.scale.set(0.28, 0.15, 0.08);
    tailL.position.set(lx, 0.66, -2.14);
    bodySlot.add(tailL);
  }

  if (kind === 'taxi') {
    const stripeMat = getToonTexMat(
      textures,
      'taxi_stripe',
      () =>
        new THREE.MeshToonMaterial({
          map: textures.taxiStripeTex,
          color: 0xffffff,
        }),
    );
    for (const sx of [-0.94, 0.94]) {
      const band = new THREE.Mesh(SHARED_GEO.plane, stripeMat);
      band.scale.set(2.4, 0.16, 1);
      band.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      band.position.set(sx, 0.72, -0.02);
      bodySlot.add(band);
    }

    const signMat = getTexMat(
      textures,
      'taxi_roof_sign',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.taxiSignTex,
          color: 0xffffff,
          emissive: 0xfacc15,
          emissiveMap: textures.taxiSignTex,
          emissiveIntensity: 0.48,
          roughness: 0.35,
        }),
    );
    const roofBeacon = new THREE.Mesh(SHARED_GEO.roundedBox, signMat);
    roofBeacon.scale.set(0.72, 0.24, 0.3);
    roofBeacon.position.set(0, 1.62, 0.08);
    bodySlot.add(roofBeacon);
  }

  for (const wx of [-0.88, 0.88]) {
    for (const wz of [1.28, -1.28]) {
      wheels.push(addVehicleWheel(bodySlot, wx, 0.34, wz, 0.34));
    }
  }

  enableShadows(group, true, true);
  return { group, wheels, bodySlot, kind, paintHex: effectiveColor };
}

/**
 * Açık kaynak Kenney 3D araç (.glb) meshlerini Antakya/Hatay metalik boya haritası,
 * 31 HTY 01 plaka, döner tekerlekler ve taksi/pikap ekipmanlarıyla giydirir.
 */
export function buildCityVehicleWithGlb(
  kind: 'taxi' | 'sedan' | 'suv' | 'pickup',
  glbClone: THREE.Group,
  textures: ProceduralTexturePack,
  paintHex = 0x2563eb,
): { bodyGroup: THREE.Group; wheels: THREE.Object3D[] } {
  const bodyGroup = new THREE.Group();
  glbClone.scale.set(1.42, 1.48, 1.56);
  glbClone.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(glbClone);
  const rawCenter = rawBox.getCenter(new THREE.Vector3());
  glbClone.position.set(-rawCenter.x, -rawBox.min.y, -rawCenter.z);
  glbClone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(glbClone);

  const colormap =
    kind === 'taxi'
      ? textures.taxiColormapTex
      : kind === 'pickup'
        ? textures.getVehicleColormapTex('c3r1', paintHex)
        : kind === 'suv'
          ? textures.getVehicleColormapTex('c4r1', paintHex)
          : textures.getVehicleColormapTex('c6r1', paintHex);

  const wheels: THREE.Object3D[] = [];
  glbClone.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (child.name.toLowerCase().includes('wheel')) {
      wheels.push(child);
    }
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const cloned = mats.map((m) => {
      if (!m) return m;
      const std = m.clone() as THREE.MeshStandardMaterial;
      std.map = colormap;
      std.color.setHex(0xffffff);
      std.normalMap = textures.dolmusMetalNormal;
      std.normalScale = new THREE.Vector2(0.28, 0.28);
      std.roughnessMap = textures.dolmusMetalRough;
      std.roughness = 0.48;
      std.metalness = 0.18;
      std.envMapIntensity = 0.42;
      std.needsUpdate = true;
      return std;
    });
    mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
  });
  bodyGroup.add(glbClone);

  const plateMat = getTexMat(
    textures,
    'vehicle_plate_glb',
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.dolmusPlateTex,
        color: 0xffffff,
        roughness: 0.6,
        metalness: 0.08,
      }),
  );
  const frontPlate = new THREE.Mesh(SHARED_GEO.plane, plateMat);
  frontPlate.scale.set(0.56, 0.15, 1);
  frontPlate.position.set(0, 0.44, box.max.z + 0.018);
  bodyGroup.add(frontPlate);

  const rearPlate = new THREE.Mesh(SHARED_GEO.plane, plateMat);
  rearPlate.scale.set(0.56, 0.15, 1);
  rearPlate.rotation.y = Math.PI;
  rearPlate.position.set(0, 0.44, box.min.z - 0.018);
  bodyGroup.add(rearPlate);

  if (kind === 'taxi') {
    const stripeMat = getTexMat(
      textures,
      'taxi_stripe_pbr',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.taxiStripeTex,
          color: 0xffffff,
          roughness: 0.45,
          metalness: 0.14,
        }),
    );
    for (const dir of [-1, 1]) {
      const band = new THREE.Mesh(SHARED_GEO.plane, stripeMat);
      band.scale.set(1.85, 0.16, 1);
      band.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      band.position.set(dir * (box.max.x + 0.014), 0.72, -0.05);
      bodyGroup.add(band);
    }

    const signMat = getTexMat(
      textures,
      'taxi_roof_sign',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.taxiSignTex,
          color: 0xffffff,
          emissive: 0xfacc15,
          emissiveMap: textures.taxiSignTex,
          emissiveIntensity: 0.42,
          roughness: 0.38,
        }),
    );
    const roofBeacon = new THREE.Mesh(SHARED_GEO.roundedBox, signMat);
    roofBeacon.scale.set(0.68, 0.24, 0.28);
    roofBeacon.position.set(0, box.max.y - 0.06, 0.05);
    bodyGroup.add(roofBeacon);
  }

  if (kind === 'pickup') {
    const crateA = new THREE.Mesh(SHARED_GEO.roundedBox, makeToonMat(0x15803d));
    crateA.scale.set(0.6, 0.36, 0.62);
    crateA.position.set(-0.34, 0.96, box.min.z + 0.96);
    bodyGroup.add(crateA);

    const crateB = new THREE.Mesh(SHARED_GEO.roundedBox, makeToonMat(0xc2410c));
    crateB.scale.set(0.6, 0.36, 0.62);
    crateB.position.set(0.34, 0.96, box.min.z + 0.88);
    bodyGroup.add(crateB);
  }

  enableShadows(bodyGroup, true, true);
  return { bodyGroup, wheels };
}

/**
 * 34m genişliğindeki Asi Nehri üzerinde kemerli taş ayaklı tam boy köprü
 */
export function buildFullAsiArchBridge(textures: ProceduralTexturePack): THREE.Group {
  const group = new THREE.Group();

  const stoneMat = getToonTexMat(
    textures,
    'bridge_toon_stone',
    () =>
      new THREE.MeshToonMaterial({
        map: textures.habibiStoneTex,
        normalMap: textures.stoneWallNormal,
        normalScale: new THREE.Vector2(0.5, 0.5),
        color: 0xf0d6b3,
      }),
  );
  const darkTrimMat = makeToonMat(0x9b8262);
  const deckRoadMat = getTexMat(
    textures,
    'bridge_asphalt_deck',
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.boulevardAsphaltTex,
        color: 0xffffff,
        roughness: 0.92,
        metalness: 0.02,
      }),
  );
  const walkMat = getToonTexMat(
    textures,
    'bridge_sidewalk',
    () =>
      new THREE.MeshToonMaterial({
        map: textures.sidewalkTex,
        color: 0xe6d6bc,
      }),
  );
  const lampGlowMat = makeMat(0xfef08a, 0.15, 0.1, {
    emissive: 0xfbbf24,
    emissiveIntensity: 1.0,
  });

  // Ana köprü döşeme gövdesi (44m boy x 15m en)
  const masonryDeck = new THREE.Mesh(SHARED_GEO.roundedBox, stoneMat);
  masonryDeck.scale.set(46, 0.85, 15.2);
  masonryDeck.position.set(0, 0.42, 0);
  group.add(masonryDeck);

  // Asfalt yol yüzeyi (Doğu-Batı X ekseninde akıcı şerit çizgileriyle)
  const deckGeo = new THREE.PlaneGeometry(10.6, 46.2);
  deckGeo.rotateX(-Math.PI / 2);
  deckGeo.rotateY(Math.PI / 2);
  const deckUv = deckGeo.attributes.uv;
  const deckTileV = 46.2 / (18 * 12);
  for (let i = 0; i < deckUv.count; i++) {
    deckUv.setXY(i, deckUv.getX(i), deckUv.getY(i) * deckTileV);
  }
  deckUv.needsUpdate = true;
  const roadTop = new THREE.Mesh(deckGeo, deckRoadMat);
  roadTop.position.set(0, 0.86, 0);
  roadTop.receiveShadow = true;
  group.add(roadTop);

  // Her iki köprü ucuna bulvara yumuşak geçiş rampası
  for (const dir of [-1, 1]) {
    const rampGeo = new THREE.PlaneGeometry(10.6, 5.4);
    rampGeo.rotateX(-Math.PI / 2);
    rampGeo.rotateY(Math.PI / 2);
    const rampUv = rampGeo.attributes.uv;
    for (let i = 0; i < rampUv.count; i++) {
      rampUv.setXY(i, rampUv.getX(i), rampUv.getY(i) * (5.4 / (18 * 12)));
    }
    rampUv.needsUpdate = true;
    const ramp = new THREE.Mesh(rampGeo, deckRoadMat);
    ramp.position.set(dir * 25.7, 0.605, 0);
    ramp.rotation.z = dir < 0 ? 0.094 : -0.094;
    ramp.receiveShadow = true;
    group.add(ramp);
  }

  // Sağ & sol kaldırım + korkuluk taş duvarı
  for (const sz of [-6.4, 6.4]) {
    const walk = new THREE.Mesh(SHARED_GEO.box, walkMat);
    walk.scale.set(46.2, 0.18, 2.2);
    walk.position.set(0, 0.9, sz);
    group.add(walk);

    const parapet = new THREE.Mesh(SHARED_GEO.roundedBox, stoneMat);
    parapet.scale.set(46, 0.92, 0.62);
    parapet.position.set(0, 1.36, sz + Math.sign(sz) * 0.92);
    group.add(parapet);

    const cap = new THREE.Mesh(SHARED_GEO.box, darkTrimMat);
    cap.scale.set(46.2, 0.14, 0.78);
    cap.position.set(0, 1.84, sz + Math.sign(sz) * 0.92);
    group.add(cap);
  }

  // Nehir içi taş köprü ayakları + kemer takozları + köprü fenerleri
  for (const px of [-17, -6, 6, 17]) {
    const pier = new THREE.Mesh(SHARED_GEO.roundedBox, stoneMat);
    pier.scale.set(2.8, 2.2, 16.4);
    pier.position.set(px, -0.5, 0);
    group.add(pier);

    for (const lz of [-7.32, 7.32]) {
      const pillar = new THREE.Mesh(SHARED_GEO.box, darkTrimMat);
      pillar.scale.set(1.1, 1.45, 1.0);
      pillar.position.set(px, 1.55, lz);
      group.add(pillar);

      const post = new THREE.Mesh(SHARED_GEO.cylinder, makeToonMat(0x1e293b));
      post.scale.set(0.08, 1.75, 0.08);
      post.position.set(px, 3.05, lz);
      group.add(post);

      const lantern = new THREE.Mesh(SHARED_GEO.sphere, lampGlowMat);
      lantern.scale.setScalar(0.24);
      lantern.position.set(px, 3.95, lz);
      group.add(lantern);
    }
  }

  // Yan taş kemer süslemeleri
  for (const ax of [-11.5, 0, 11.5]) {
    for (const sz of [-7.55, 7.55]) {
      const archRing = new THREE.Mesh(SHARED_GEO.torus, darkTrimMat);
      archRing.scale.set(5.4, 2.4, 0.7);
      archRing.position.set(ax, -0.35, sz);
      group.add(archRing);
    }
  }

  enableShadows(group, false, true);
  return group;
}

/**
 * Antakya taş meydan çeşmesi
 */
export function buildAntakyaStoneFountain(textures: ProceduralTexturePack): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = getToonTexMat(
    textures,
    'fountain_stone',
    () =>
      new THREE.MeshToonMaterial({
        map: textures.habibiStoneTex,
        color: 0xfff3dc,
      }),
  );
  const waterMat = makeMat(0x38bdf8, 0.12, 0.35, {
    emissive: 0x0284c7,
    emissiveIntensity: 0.25,
  });
  const brassMat = makeMat(0xf59e0b, 0.28, 0.75);

  const basin = new THREE.Mesh(SHARED_GEO.octaCylinder, stoneMat);
  basin.scale.set(2.3, 0.75, 2.3);
  basin.position.set(0, 0.38, 0);
  group.add(basin);

  const pool = new THREE.Mesh(SHARED_GEO.cylinder, waterMat);
  pool.scale.set(2.02, 0.08, 2.02);
  pool.position.set(0, 0.74, 0);
  group.add(pool);

  const column = new THREE.Mesh(SHARED_GEO.octaCylinder, stoneMat);
  column.scale.set(0.45, 2.2, 0.45);
  column.position.set(0, 1.4, 0);
  group.add(column);

  const upperBowl = new THREE.Mesh(SHARED_GEO.octaCylinder, stoneMat);
  upperBowl.scale.set(1.05, 0.28, 1.05);
  upperBowl.position.set(0, 1.75, 0);
  group.add(upperBowl);

  const finial = new THREE.Mesh(SHARED_GEO.sphere, brassMat);
  finial.scale.setScalar(0.24);
  finial.position.set(0, 2.6, 0);
  group.add(finial);

  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const spout = new THREE.Mesh(SHARED_GEO.cylinder, brassMat);
    spout.rotation.z = Math.PI / 2;
    spout.scale.set(0.05, 0.32, 0.05);
    spout.position.set(Math.cos(a) * 0.42, 1.32, Math.sin(a) * 0.42);
    spout.rotation.y = -a;
    group.add(spout);
  }

  enableShadows(group, false, true);
  return group;
}

/**
 * Uzun Çarşı Künefe & Baharat Sokak Arabası
 */
export function buildKunefeSpiceCart(textures: ProceduralTexturePack): THREE.Group {
  const group = new THREE.Group();
  const woodMat = getToonTexMat(
    textures,
    'cart_wood',
    () =>
      new THREE.MeshToonMaterial({
        map: textures.woodTimberTex,
        color: 0xa16207,
      }),
  );
  const awningMat = getToonTexMat(
    textures,
    'cart_awning',
    () =>
      new THREE.MeshToonMaterial({
        map: textures.stripedAwningTex,
        color: 0xffffff,
      }),
  );
  const kunefeMat = getToonTexMat(
    textures,
    'cart_kunefe',
    () =>
      new THREE.MeshToonMaterial({
        map: textures.kunefeTex,
        color: 0xffffff,
      }),
  );
  const copperMat = makeMat(0xd97706, 0.28, 0.72);
  const wheelMat = makeToonMat(0x451a03);

  const counter = new THREE.Mesh(SHARED_GEO.roundedBox, woodMat);
  counter.scale.set(2.4, 0.96, 1.25);
  counter.position.set(0, 0.76, 0);
  group.add(counter);

  const tray = new THREE.Mesh(SHARED_GEO.cylinder, copperMat);
  tray.scale.set(0.55, 0.1, 0.55);
  tray.position.set(-0.45, 1.28, 0);
  group.add(tray);

  const kunefe = new THREE.Mesh(SHARED_GEO.cylinder, kunefeMat);
  kunefe.scale.set(0.46, 0.08, 0.46);
  kunefe.position.set(-0.45, 1.34, 0);
  group.add(kunefe);

  // Baharat kaseleri (pul biber, sumak, kekik)
  for (const [bx, col] of [
    [0.25, 0xdc2626],
    [0.62, 0x7f1d1d],
    [0.95, 0x15803d],
  ] as Array<[number, number]>) {
    const bowl = new THREE.Mesh(SHARED_GEO.hemiSphere, copperMat);
    bowl.rotation.x = Math.PI;
    bowl.scale.set(0.18, 0.12, 0.18);
    bowl.position.set(bx, 1.34, 0.18);
    group.add(bowl);

    const spice = new THREE.Mesh(SHARED_GEO.cone, makeToonMat(col));
    spice.scale.set(0.15, 0.16, 0.15);
    spice.position.set(bx, 1.37, 0.18);
    group.add(spice);
  }

  for (const px of [-1.08, 1.08]) {
    for (const pz of [-0.52, 0.52]) {
      const pole = new THREE.Mesh(SHARED_GEO.cylinder, woodMat);
      pole.scale.set(0.045, 1.4, 0.045);
      pole.position.set(px, 1.9, pz);
      group.add(pole);
    }
    const wheel = new THREE.Mesh(SHARED_GEO.cylinder, wheelMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.scale.set(0.32, 0.1, 0.32);
    wheel.position.set(px * 0.72, 0.32, 0.65);
    group.add(wheel);
  }

  const roof = new THREE.Mesh(SHARED_GEO.roundedBox, awningMat);
  roof.scale.set(2.7, 0.14, 1.65);
  roof.position.set(0, 2.6, 0);
  roof.rotation.x = 0.08;
  group.add(roof);

  enableShadows(group, false, true);
  return group;
}

/**
 * Harbiye Şelalesi kaya & akan su kümesi
 */
export function buildHarbiyeWaterfall(textures: ProceduralTexturePack): THREE.Group {
  const group = new THREE.Group();
  const rockMat = getToonTexMat(
    textures,
    'harbiye_rock',
    () =>
      new THREE.MeshToonMaterial({
        map: textures.habibiStoneTex,
        color: 0xa89f91,
      }),
  );
  const mossMat = makeToonMat(0x3f7a38);
  const waterMat = makeMat(0x38bdf8, 0.1, 0.25, {
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.88,
  });
  const foamMat = makeMat(0xbae6fd, 0.25, 0.05, {
    transparent: true,
    opacity: 0.82,
  });

  // Kaya basamakları
  const tiers: Array<[number, number, number, number, number, number]> = [
    [0, 1.8, -1.6, 8.2, 3.6, 4.2],
    [-1.2, 3.8, -2.5, 6.2, 2.8, 3.2],
    [1.6, 3.1, -2.1, 4.8, 2.4, 2.8],
  ];
  for (const [x, y, z, sx, sy, sz] of tiers) {
    const rock = new THREE.Mesh(SHARED_GEO.icosahedron, rockMat);
    rock.scale.set(sx * 0.55, sy * 0.55, sz * 0.55);
    rock.position.set(x, y, z);
    group.add(rock);

    const moss = new THREE.Mesh(SHARED_GEO.hemiSphere, mossMat);
    moss.scale.set(sx * 0.42, 0.45, sz * 0.42);
    moss.position.set(x, y + sy * 0.38, z);
    group.add(moss);
  }

  // Şelale su perdeleri
  for (const [fx, fw, fh, fz] of [
    [-0.9, 1.8, 4.5, -0.7],
    [1.3, 1.3, 3.4, -0.6],
  ]) {
    const cascade = new THREE.Mesh(SHARED_GEO.roundedBox, waterMat);
    cascade.scale.set(fw, fh, 0.4);
    cascade.position.set(fx, fh * 0.5, fz);
    cascade.rotation.x = 0.22;
    group.add(cascade);
  }

  // Alt havuz & köpük halkası
  const pool = new THREE.Mesh(SHARED_GEO.cylinder, waterMat);
  pool.scale.set(5.4, 0.14, 4.2);
  pool.position.set(0, 0.08, 1.1);
  group.add(pool);

  const foam = new THREE.Mesh(SHARED_GEO.torus, foamMat);
  foam.rotation.x = Math.PI / 2;
  foam.scale.set(2.2, 1.6, 0.45);
  foam.position.set(0.1, 0.16, 0.35);
  group.add(foam);

  enableShadows(group, false, true);
  return group;
}

/**
 * Antakya kordon & meydan bankı
 */
export function buildParkBench(textures: ProceduralTexturePack): THREE.Group {
  const group = new THREE.Group();
  const woodMat = getToonTexMat(
    textures,
    'bench_wood',
    () =>
      new THREE.MeshToonMaterial({
        map: textures.woodTimberTex,
        color: 0x92400e,
      }),
  );
  const ironMat = makeToonMat(0x1e293b);

  const seat = new THREE.Mesh(SHARED_GEO.roundedBox, woodMat);
  seat.scale.set(2.1, 0.1, 0.62);
  seat.position.set(0, 0.48, 0);
  group.add(seat);

  const back = new THREE.Mesh(SHARED_GEO.roundedBox, woodMat);
  back.scale.set(2.1, 0.46, 0.09);
  back.position.set(0, 0.78, -0.27);
  back.rotation.x = -0.14;
  group.add(back);

  for (const lx of [-0.88, 0.88]) {
    const leg = new THREE.Mesh(SHARED_GEO.box, ironMat);
    leg.scale.set(0.09, 0.48, 0.56);
    leg.position.set(lx, 0.24, 0);
    group.add(leg);
  }

  enableShadows(group, false, true);
  return group;
}
