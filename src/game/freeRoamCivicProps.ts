import * as THREE from 'three';
import type { AnimatedVehicleRig } from './freeRoamProps';
import type { ProceduralTexturePack } from './textures';
import {
  enableShadows,
  getTexMat,
  getToonTexMat,
  makeMat,
  makeToonMat,
  SHARED_GEO,
} from './threeHelpers';

export type HatayCivicKind =
  | 'belediye'
  | 'ptt'
  | 'itfaiye'
  | 'hastane'
  | 'polis_karakol'
  | 'jandarma';

export type ShopKioskKind = 'giyim' | 'ayakkabi' | 'kafe' | 'baharat' | 'kitap';

export interface ShopKioskSpec {
  kind: ShopKioskKind;
  title: string;
  subtitle: string;
  bgHex: string;
  accentHex: string;
}

export type EmergencyVehicleKind =
  | 'police'
  | 'jandarma'
  | 'ambulance'
  | 'fire_truck'
  | 'ptt_van'
  | 'yunus';

export interface EmergencyVehicleRig extends AnimatedVehicleRig {
  emergencyKind?: EmergencyVehicleKind;
  lightbarA?: THREE.Mesh;
  lightbarB?: THREE.Mesh;
}

export interface FootPatrolOfficer {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  torso: THREE.Group;
  waypoints: THREE.Vector3[];
  waypointIdx: number;
  pos: THREE.Vector3;
  yaw: number;
  walkPhase: number;
  speed: number;
  label: string;
}

function makeSignMesh(
  textures: ProceduralTexturePack,
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  textHex: string,
  w: number,
  h: number,
): THREE.Group {
  const holder = new THREE.Group();
  const frame = new THREE.Mesh(SHARED_GEO.box, makeToonMat(0x1e293b));
  frame.scale.set(w + 0.18, h + 0.16, 0.14);
  holder.add(frame);

  const tex = textures.makeSignTex(title, subtitle, bgHex, accentHex, textHex);
  const faceMat = new THREE.MeshBasicMaterial({ map: tex });
  const front = new THREE.Mesh(SHARED_GEO.plane, faceMat);
  front.scale.set(w, h, 1);
  front.position.z = 0.078;
  holder.add(front);

  const back = new THREE.Mesh(SHARED_GEO.plane, faceMat);
  back.scale.set(w, h, 1);
  back.rotation.y = Math.PI;
  back.position.z = -0.078;
  holder.add(back);

  return holder;
}

/**
 * Hatay & Antakya'nın resmi kamu kurum binaları (Büyükşehir Belediyesi, PTT, İtfaiye, 112 Acil, Polis, Jandarma)
 */
export function buildHatayCivicLandmark(
  kind: HatayCivicKind,
  textures: ProceduralTexturePack,
): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = getToonTexMat(
    textures,
    'civic_limestone',
    () =>
      new THREE.MeshToonMaterial({
        map: textures.habibiStoneTex,
        color: 0xedd9b8,
      }),
  );
  const marbleMat = getTexMat(
    textures,
    'civic_marble',
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.marbleTex,
        normalMap: textures.marbleNormal,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: textures.marbleRough,
        color: 0xffffff,
        roughness: 0.58,
        metalness: 0.04,
        envMapIntensity: 0.45,
      }),
  );
  const roofMat = getToonTexMat(
    textures,
    'civic_roof',
    () =>
      new THREE.MeshToonMaterial({
        map: textures.roofTileTex,
        color: 0xffffff,
      }),
  );
  const glassMat = makeMat(0x38bdf8, 0.12, 0.45, {
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.18,
  });
  const darkSlateMat = makeToonMat(0x1e293b);

  if (kind === 'belediye') {
    // HATAY BÜYÜKŞEHİR BELEDİYESİ (Anıtsal Sütunlu Belediye Sarayı)
    const plinth = new THREE.Mesh(SHARED_GEO.box, marbleMat);
    plinth.scale.set(17.6, 0.7, 11.4);
    plinth.position.y = 0.35;
    group.add(plinth);

    const body = new THREE.Mesh(SHARED_GEO.roundedBox, stoneMat);
    body.scale.set(16.2, 9.2, 9.8);
    body.position.set(0, 5.2, -0.4);
    group.add(body);

    // Cam cephe sıraları
    for (const fy of [3.2, 6.2]) {
      for (const fx of [-5.8, -3.4, 3.4, 5.8]) {
        const win = new THREE.Mesh(SHARED_GEO.box, glassMat);
        win.scale.set(1.6, 1.85, 0.14);
        win.position.set(fx, fy, 4.52);
        group.add(win);
      }
    }

    // 4 Sütunlu Giriş Portikosu & Kubbe Taç
    for (const cx of [-2.4, -0.9, 0.9, 2.4]) {
      const col = new THREE.Mesh(SHARED_GEO.cylinder, marbleMat);
      col.scale.set(0.32, 6.8, 0.32);
      col.position.set(cx, 4.0, 5.2);
      group.add(col);
    }
    const pediment = new THREE.Mesh(SHARED_GEO.box, marbleMat);
    pediment.scale.set(6.4, 1.0, 1.6);
    pediment.position.set(0, 7.8, 4.9);
    group.add(pediment);

    const dome = new THREE.Mesh(SHARED_GEO.sphere, makeToonMat(0x9a3412));
    dome.scale.set(2.4, 1.6, 2.4);
    dome.position.set(0, 10.1, 0);
    group.add(dome);

    const door = new THREE.Mesh(SHARED_GEO.box, makeToonMat(0x451a03));
    door.scale.set(2.4, 3.2, 0.25);
    door.position.set(0, 2.2, 4.5);
    group.add(door);

    const sign = makeSignMesh(
      textures,
      'HATAY BÜYÜKŞEHİR BELEDİYESİ',
      'T.C. HATAY · HİZMET BİNASI',
      '#7f1d1d',
      '#fbbf24',
      '#ffffff',
      11.5,
      2.2,
    );
    sign.position.set(0, 10.2, 4.7);
    group.add(sign);

    // Ön iki Türk Bayrağı & Hatay Flaması
    const flagMat = getTexMat(
      textures,
      'civic_tr_flag',
      () => new THREE.MeshStandardMaterial({ map: textures.turkishFlagTex, side: THREE.DoubleSide }),
    );
    for (const fx of [-6.8, 6.8]) {
      const pole = new THREE.Mesh(SHARED_GEO.cylinder, makeToonMat(0x94a3b8));
      pole.scale.set(0.08, 7.6, 0.08);
      pole.position.set(fx, 3.8, 5.8);
      group.add(pole);
      const flag = new THREE.Mesh(SHARED_GEO.plane, flagMat);
      flag.scale.set(2.1, 1.35, 1);
      flag.position.set(fx + 1.05, 6.8, 5.8);
      group.add(flag);
    }
  } else if (kind === 'ptt') {
    // PTT ANTAKYA MERKEZ BİNASI (Sarı-Lacivert Kurumsal Mimari + Posta Kutusu)
    const pttYellow = makeToonMat(0xfacc15);
    const pttNavy = makeToonMat(0x1e3a8a);

    const body = new THREE.Mesh(SHARED_GEO.roundedBox, stoneMat);
    body.scale.set(11.4, 6.6, 8.2);
    body.position.set(0, 3.3, 0);
    group.add(body);

    const fascia = new THREE.Mesh(SHARED_GEO.box, pttYellow);
    fascia.scale.set(11.8, 1.05, 8.5);
    fascia.position.set(0, 4.4, 0);
    group.add(fascia);

    const topTrim = new THREE.Mesh(SHARED_GEO.box, pttNavy);
    topTrim.scale.set(11.8, 0.55, 8.5);
    topTrim.position.set(0, 6.75, 0);
    group.add(topTrim);

    const counterWin = new THREE.Mesh(SHARED_GEO.box, glassMat);
    counterWin.scale.set(7.2, 2.2, 0.15);
    counterWin.position.set(0, 1.7, 4.12);
    group.add(counterWin);

    // Sarı Posta Kutusu & Kargo Girişi
    const postBox = new THREE.Mesh(SHARED_GEO.roundedBox, pttYellow);
    postBox.scale.set(0.65, 1.45, 0.55);
    postBox.position.set(-4.6, 0.72, 4.6);
    group.add(postBox);
    const postCap = new THREE.Mesh(SHARED_GEO.box, pttNavy);
    postCap.scale.set(0.72, 0.2, 0.62);
    postCap.position.set(-4.6, 1.48, 4.6);
    group.add(postCap);

    const sign = makeSignMesh(
      textures,
      'PTT ANTAKYA MERKEZ',
      'POSTA · KARGO · BANKA',
      '#1e3a8a',
      '#facc15',
      '#facc15',
      9.4,
      2.0,
    );
    sign.position.set(0, 5.55, 4.35);
    group.add(sign);
  } else if (kind === 'itfaiye') {
    // HATAY BÜYÜKŞEHİR İTFAİYESİ 110 (Çift Garajlı + Yangın Gözetleme Kulesi)
    const fireRed = makeToonMat(0xdc2626);

    const hall = new THREE.Mesh(SHARED_GEO.roundedBox, stoneMat);
    hall.scale.set(13.6, 6.8, 9.2);
    hall.position.set(-1.2, 3.4, 0);
    group.add(hall);

    const redBand = new THREE.Mesh(SHARED_GEO.box, fireRed);
    redBand.scale.set(14.0, 0.9, 9.5);
    redBand.position.set(-1.2, 6.6, 0);
    group.add(redBand);

    // İtfaiye Garaj Kapıları
    for (const bx of [-4.2, 1.4]) {
      const bayFrame = new THREE.Mesh(SHARED_GEO.box, fireRed);
      bayFrame.scale.set(4.2, 4.0, 0.3);
      bayFrame.position.set(bx, 2.0, 4.62);
      group.add(bayFrame);

      const bayShutter = new THREE.Mesh(SHARED_GEO.box, makeToonMat(0x94a3b8));
      bayShutter.scale.set(3.5, 3.4, 0.34);
      bayShutter.position.set(bx, 1.75, 4.64);
      group.add(bayShutter);
    }

    // Hortum & Gözetleme Kulesi
    const tower = new THREE.Mesh(SHARED_GEO.roundedBox, fireRed);
    tower.scale.set(3.2, 12.2, 3.2);
    tower.position.set(6.4, 6.1, -1.6);
    group.add(tower);

    const sirenBeacon = new THREE.Mesh(
      SHARED_GEO.sphere,
      makeMat(0xef4444, 0.1, 0.1, { emissive: 0xef4444, emissiveIntensity: 1.4 }),
    );
    sirenBeacon.scale.setScalar(0.45);
    sirenBeacon.position.set(6.4, 12.5, -1.6);
    group.add(sirenBeacon);

    const sign = makeSignMesh(
      textures,
      'HATAY İTFAİYESİ · 110',
      'BÜYÜKŞEHİR İTFAİYE MERKEZİ',
      '#991b1b',
      '#fef08a',
      '#ffffff',
      10.6,
      2.1,
    );
    sign.position.set(-1.2, 5.4, 4.82);
    group.add(sign);
  } else if (kind === 'hastane') {
    // 112 ACİL SAĞLIK İSTASYONU / ANTAKYA KLİNİK
    const medWhite = getTexMat(
      textures,
      'civic_hospital_plaster',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.plasterWallTex,
          normalMap: textures.plasterWallNormal,
          normalScale: new THREE.Vector2(0.5, 0.5),
          color: 0xd6e1eb,
          roughness: 0.72,
          metalness: 0.02,
          envMapIntensity: 0.4,
        }),
    );
    const medRed = makeToonMat(0xdc2626);
    const medBlue = makeToonMat(0x0284c7);

    const body = new THREE.Mesh(SHARED_GEO.roundedBox, medWhite);
    body.scale.set(13.2, 7.2, 9.0);
    body.position.set(0, 3.6, 0);
    group.add(body);

    const stripe = new THREE.Mesh(SHARED_GEO.box, medBlue);
    stripe.scale.set(13.5, 0.85, 9.2);
    stripe.position.set(0, 4.2, 0);
    group.add(stripe);

    // Kızılay Hilal Amblemi (çatı üstü + cephe)
    const badgeBack = new THREE.Mesh(SHARED_GEO.box, medWhite);
    badgeBack.scale.set(2.4, 2.4, 0.3);
    badgeBack.position.set(0, 8.2, 4.2);
    group.add(badgeBack);

    const crossV = new THREE.Mesh(SHARED_GEO.box, medRed);
    crossV.scale.set(0.5, 1.5, 0.36);
    crossV.position.set(0, 8.2, 4.22);
    group.add(crossV);
    const crossH = new THREE.Mesh(SHARED_GEO.box, medRed);
    crossH.scale.set(1.5, 0.5, 0.36);
    crossH.position.set(0, 8.2, 4.22);
    group.add(crossH);

    const canopy = new THREE.Mesh(SHARED_GEO.box, medBlue);
    canopy.scale.set(5.4, 0.4, 3.2);
    canopy.position.set(0, 3.1, 5.8);
    group.add(canopy);

    const sign = makeSignMesh(
      textures,
      '112 ACİL SAĞLIK · HASTANE',
      'ANTAKYA ACİL TIP İSTASYONU',
      '#0369a1',
      '#ffffff',
      '#ffffff',
      10.8,
      2.0,
    );
    sign.position.set(0, 5.65, 4.68);
    group.add(sign);
  } else {
    // POLİS MERKEZİ 155 veya JANDARMA KOMUTANLIĞI 156
    const isPolis = kind === 'polis_karakol';
    const accentMat = makeToonMat(isPolis ? 0x1d4ed8 : 0x991b1b);
    const trimMat = makeToonMat(isPolis ? 0xcbd5e1 : 0x475569);

    const body = new THREE.Mesh(SHARED_GEO.roundedBox, stoneMat);
    body.scale.set(11.4, 6.8, 8.6);
    body.position.set(0, 3.4, 0);
    group.add(body);

    const roof = new THREE.Mesh(SHARED_GEO.pyramidRoof, roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(9.2, 2.2, 7.2);
    roof.position.set(0, 7.8, 0);
    group.add(roof);

    const band = new THREE.Mesh(SHARED_GEO.box, accentMat);
    band.scale.set(11.7, 0.85, 8.9);
    band.position.set(0, 4.1, 0);
    group.add(band);

    // Nöbetçi Kulübesi
    const booth = new THREE.Mesh(SHARED_GEO.roundedBox, trimMat);
    booth.scale.set(1.4, 2.4, 1.4);
    booth.position.set(4.5, 1.2, 4.9);
    group.add(booth);

    const beacon = new THREE.Mesh(
      SHARED_GEO.sphere,
      makeMat(isPolis ? 0x3b82f6 : 0xef4444, 0.1, 0.1, {
        emissive: isPolis ? 0x2563eb : 0xdc2626,
        emissiveIntensity: 1.3,
      }),
    );
    beacon.scale.setScalar(0.32);
    beacon.position.set(0, 6.9, 4.4);
    group.add(beacon);

    const entrance = new THREE.Mesh(SHARED_GEO.box, darkSlateMat);
    entrance.scale.set(2.4, 2.8, 0.25);
    entrance.position.set(0, 1.4, 4.35);
    group.add(entrance);

    const sign = makeSignMesh(
      textures,
      isPolis ? 'ANTAKYA POLİS MERKEZİ · 155' : 'HATAY JANDARMA · 156',
      isPolis ? 'HATAY İL EMNİYET MÜDÜRLÜĞÜ' : 'ASAYİŞ & DEVRIYE KOMUTANLIĞI',
      isPolis ? '#1e3a8a' : '#7f1d1d',
      isPolis ? '#60a5fa' : '#f8fafc',
      '#ffffff',
      10.2,
      2.0,
    );
    sign.position.set(0, 5.45, 4.5);
    group.add(sign);
  }

  enableShadows(group, false, true);
  return group;
}

/**
 * 6 Şubat Hatay Anıtı — Unutmadık (Saat 04:17 Anıtsal Taş Anıt & Zeytin Dalı Fenerleri)
 */
export function buildFeb6HatayMemorial(textures: ProceduralTexturePack): THREE.Group {
  const group = new THREE.Group();
  const marbleMat = getTexMat(
    textures,
    'memorial_marble',
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.marbleTex,
        normalMap: textures.marbleNormal,
        normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: textures.marbleRough,
        color: 0xffffff,
        roughness: 0.56,
        metalness: 0.04,
        envMapIntensity: 0.46,
      }),
  );
  const darkStoneMat = makeToonMat(0x334155);
  const goldMat = makeMat(0xfbbf24, 0.25, 0.72, {
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
  });

  const base = new THREE.Mesh(SHARED_GEO.cylinder, darkStoneMat);
  base.scale.set(4.8, 0.5, 4.8);
  base.position.y = 0.25;
  group.add(base);

  const step = new THREE.Mesh(SHARED_GEO.cylinder, marbleMat);
  step.scale.set(3.8, 0.45, 3.8);
  step.position.y = 0.7;
  group.add(step);

  for (const px of [-1.35, 1.35]) {
    const pillar = new THREE.Mesh(SHARED_GEO.roundedBox, marbleMat);
    pillar.scale.set(0.9, 6.2, 0.9);
    pillar.position.set(px, 3.8, 0);
    group.add(pillar);
  }

  const archTop = new THREE.Mesh(SHARED_GEO.roundedBox, darkStoneMat);
  archTop.scale.set(3.9, 0.85, 1.1);
  archTop.position.set(0, 7.1, 0);
  group.add(archTop);

  const memorialPanel = new THREE.Mesh(
    SHARED_GEO.plane,
    new THREE.MeshBasicMaterial({ map: textures.memorialFeb6Tex }),
  );
  memorialPanel.scale.set(2.3, 3.2, 1);
  memorialPanel.position.set(0, 3.8, 0.12);
  group.add(memorialPanel);

  const clock = new THREE.Mesh(
    SHARED_GEO.cylinder,
    new THREE.MeshBasicMaterial({ map: textures.clockDialTex }),
  );
  clock.rotation.x = Math.PI / 2;
  clock.scale.set(0.55, 0.14, 0.55);
  clock.position.set(0, 6.05, 0.2);
  group.add(clock);

  const flame = new THREE.Mesh(SHARED_GEO.sphere, goldMat);
  flame.scale.set(0.32, 0.48, 0.32);
  flame.position.set(0, 7.9, 0);
  group.add(flame);

  const sign = makeSignMesh(
    textures,
    '6 ŞUBAT HATAY ANITI · 04:17',
    'UNUTMADIK · YENİDEN DOĞUŞ',
    '#1c1917',
    '#fbbf24',
    '#fef3c7',
    7.2,
    1.6,
  );
  sign.position.set(0, 1.55, 2.8);
  group.add(sign);

  enableShadows(group, false, true);
  return group;
}

/**
 * Bulvar üstü Hatay / Hatayspor / Medeniyetler Şehri süslemeli kemer & pankartı
 */
export function buildHatayStreetGarlandArch(
  textures: ProceduralTexturePack,
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = getToonTexMat(
    textures,
    'arch_stone_pillar',
    () => new THREE.MeshToonMaterial({ map: textures.habibiStoneTex, color: 0xe6cb9e }),
  );
  const steelMat = makeToonMat(0x1e293b);

  for (const sx of [-8.6, 8.6]) {
    const col = new THREE.Mesh(SHARED_GEO.roundedBox, stoneMat);
    col.scale.set(1.1, 6.8, 1.1);
    col.position.set(sx, 3.4, 0);
    group.add(col);

    const bulb = new THREE.Mesh(
      SHARED_GEO.sphere,
      makeMat(0xfef08a, 0.15, 0.1, { emissive: 0xfbbf24, emissiveIntensity: 1.0 }),
    );
    bulb.scale.setScalar(0.36);
    bulb.position.set(sx, 7.1, 0);
    group.add(bulb);
  }

  const beam = new THREE.Mesh(SHARED_GEO.box, steelMat);
  beam.scale.set(18.0, 0.35, 0.35);
  beam.position.set(0, 6.6, 0);
  group.add(beam);

  const banner = makeSignMesh(textures, title, subtitle, bgHex, accentHex, '#ffffff', 12.6, 2.2);
  banner.position.set(0, 6.2, 0);
  group.add(banner);

  // Süsleme fenerleri
  const lanternMat = makeMat(0xfef08a, 0.2, 0.1, {
    emissive: 0xf59e0b,
    emissiveIntensity: 0.95,
  });
  for (const lx of [-7.0, -4.5, 4.5, 7.0]) {
    const orb = new THREE.Mesh(SHARED_GEO.sphere, lanternMat);
    orb.scale.setScalar(0.24);
    orb.position.set(lx, 5.9, 0);
    group.add(orb);
  }

  return group;
}

/**
 * Antakya Cadde & Çarşı Dükkanları (Giyim, Ayakkabıcı, Kafe, Künefe, Baharat, Kitabevi)
 */
export function buildAntakyaShopKiosk(
  spec: ShopKioskSpec,
  textures: ProceduralTexturePack,
): THREE.Group {
  const group = new THREE.Group();
  const wallMat = getToonTexMat(
    textures,
    'shop_wall',
    () => new THREE.MeshToonMaterial({ map: textures.habibiStoneTex, color: 0xebd3ad }),
  );
  const awningMat = getToonTexMat(
    textures,
    'shop_awning',
    () => new THREE.MeshToonMaterial({ map: textures.stripedAwningTex, color: 0xffffff }),
  );
  const woodMat = makeToonMat(0x78350f);
  const glassMat = makeMat(0xbae6fd, 0.12, 0.35, {
    emissive: 0xfef3c7,
    emissiveIntensity: 0.22,
  });

  const body = new THREE.Mesh(SHARED_GEO.roundedBox, wallMat);
  body.scale.set(6.4, 4.1, 4.2);
  body.position.set(0, 2.05, 0);
  group.add(body);

  const roof = new THREE.Mesh(SHARED_GEO.box, makeToonMat(0x9a3412));
  roof.scale.set(6.8, 0.32, 4.6);
  roof.position.set(0, 4.22, 0);
  group.add(roof);

  const win = new THREE.Mesh(SHARED_GEO.box, glassMat);
  win.scale.set(4.8, 2.0, 0.14);
  win.position.set(0, 1.35, 2.08);
  group.add(win);

  const awning = new THREE.Mesh(SHARED_GEO.roundedBox, awningMat);
  awning.scale.set(6.2, 0.32, 1.35);
  awning.position.set(0, 2.65, 2.55);
  awning.rotation.x = 0.24;
  group.add(awning);

  const sign = makeSignMesh(
    textures,
    spec.title,
    spec.subtitle,
    spec.bgHex,
    spec.accentHex,
    '#fffbeb',
    5.8,
    1.28,
  );
  sign.position.set(0, 3.58, 2.2);
  group.add(sign);

  // Kategoriye özel 3D dükkan içi & önü vitrin objeleri
  if (spec.kind === 'giyim') {
    for (const [mx, col] of [
      [-1.5, 0xdc2626],
      [0, 0x0284c7],
      [1.5, 0xd97706],
    ] as Array<[number, number]>) {
      const torso = new THREE.Mesh(SHARED_GEO.cylinder, makeToonMat(col));
      torso.scale.set(0.32, 1.15, 0.22);
      torso.position.set(mx, 1.25, 2.35);
      group.add(torso);
      const stand = new THREE.Mesh(SHARED_GEO.cylinder, woodMat);
      stand.scale.set(0.08, 0.65, 0.08);
      stand.position.set(mx, 0.35, 2.35);
      group.add(stand);
    }
  } else if (spec.kind === 'ayakkabi') {
    const shelf = new THREE.Mesh(SHARED_GEO.box, woodMat);
    shelf.scale.set(4.2, 0.14, 0.75);
    shelf.position.set(0, 0.95, 2.42);
    group.add(shelf);
    for (const [sx, col] of [
      [-1.4, 0x7c2d12],
      [-0.45, 0x1e293b],
      [0.45, 0xdc2626],
      [1.4, 0xf59e0b],
    ] as Array<[number, number]>) {
      const shoe = new THREE.Mesh(SHARED_GEO.roundedBox, makeToonMat(col));
      shoe.scale.set(0.42, 0.2, 0.28);
      shoe.position.set(sx, 1.12, 2.42);
      group.add(shoe);
    }
  } else if (spec.kind === 'kafe') {
    for (const tx of [-1.6, 1.6]) {
      const top = new THREE.Mesh(SHARED_GEO.cylinder, woodMat);
      top.scale.set(0.7, 0.08, 0.7);
      top.position.set(tx, 0.78, 3.25);
      group.add(top);
      const leg = new THREE.Mesh(SHARED_GEO.cylinder, makeToonMat(0x1e293b));
      leg.scale.set(0.07, 0.78, 0.07);
      leg.position.set(tx, 0.39, 3.25);
      group.add(leg);
    }
  } else if (spec.kind === 'baharat') {
    for (const [bx, col] of [
      [-1.5, 0x991b1b],
      [-0.5, 0xd97706],
      [0.5, 0x15803d],
      [1.5, 0xb45309],
    ] as Array<[number, number]>) {
      const sack = new THREE.Mesh(SHARED_GEO.sphere, makeToonMat(col));
      sack.scale.set(0.38, 0.48, 0.38);
      sack.position.set(bx, 0.45, 2.48);
      group.add(sack);
    }
  } else {
    const rack = new THREE.Mesh(SHARED_GEO.box, woodMat);
    rack.scale.set(3.2, 1.35, 0.36);
    rack.position.set(0, 0.85, 2.38);
    group.add(rack);
  }

  enableShadows(group, false, true);
  return group;
}

/**
 * Acil Durum, Güvenlik & Kamu Araçları (Polis 155, Jandarma 156, 112 Ambulans, Hatay İtfaiye 110, PTT Kargo)
 */
export function buildEmergencyCartoonVehicle(
  kind: 'police' | 'jandarma' | 'ambulance' | 'fire_truck' | 'ptt_van',
  textures: ProceduralTexturePack,
): EmergencyVehicleRig {
  const group = new THREE.Group();
  const bodySlot = new THREE.Group();
  group.add(bodySlot);

  const shadow = new THREE.Mesh(
    SHARED_GEO.plane,
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(2.8, 5.4, 1);
  shadow.position.set(0, 0.03, 0);
  group.add(shadow);

  const tireMat = makeToonMat(0x18181b);
  const rimMat = makeMat(0xe2e8f0, 0.25, 0.78);
  const glassMat = makeMat(0x1e293b, 0.14, 0.45);
  const headMat = makeMat(0xfef9c3, 0.1, 0.1, { emissive: 0xfef08a, emissiveIntensity: 1.0 });
  const tailMat = makeMat(0xef4444, 0.2, 0.1, { emissive: 0xdc2626, emissiveIntensity: 0.8 });

  const wheels: THREE.Object3D[] = [];
  const zOffsets = kind === 'fire_truck' ? [-1.85, 1.75] : [-1.36, 1.36];
  const wheelR = kind === 'fire_truck' ? 0.42 : 0.35;
  for (const wx of [-0.94, 0.94]) {
    for (const wz of zOffsets) {
      const wp = new THREE.Group();
      wp.position.set(wx, wheelR, wz);
      const tire = new THREE.Mesh(SHARED_GEO.cylinder, tireMat);
      tire.rotation.z = Math.PI / 2;
      tire.scale.set(wheelR, 0.26, wheelR);
      wp.add(tire);
      const rim = new THREE.Mesh(SHARED_GEO.cylinder, rimMat);
      rim.rotation.z = Math.PI / 2;
      rim.scale.set(wheelR * 0.56, 0.28, wheelR * 0.56);
      wp.add(rim);
      bodySlot.add(wp);
      wheels.push(wp);
    }
  }

  let lightbarA: THREE.Mesh | undefined;
  let lightbarB: THREE.Mesh | undefined;

  if (kind === 'fire_truck') {
    const redMat = makeToonMat(0xdc2626);
    const silverMat = makeMat(0x94a3b8, 0.3, 0.68);
    const cab = new THREE.Mesh(SHARED_GEO.roundedBox, redMat);
    cab.scale.set(2.15, 1.7, 1.85);
    cab.position.set(0, 1.25, 1.55);
    bodySlot.add(cab);

    const rearBox = new THREE.Mesh(SHARED_GEO.roundedBox, redMat);
    rearBox.scale.set(2.15, 1.65, 3.35);
    rearBox.position.set(0, 1.22, -1.1);
    bodySlot.add(rearBox);

    const stripe = new THREE.Mesh(SHARED_GEO.box, makeToonMat(0xcbd5e1));
    stripe.scale.set(2.2, 0.26, 4.9);
    stripe.position.set(0, 1.0, 0.2);
    bodySlot.add(stripe);

    // Merdiven & Su Tankı
    const ladder = new THREE.Mesh(SHARED_GEO.box, silverMat);
    ladder.scale.set(0.75, 0.2, 3.6);
    ladder.position.set(0, 2.22, -0.8);
    bodySlot.add(ladder);

    const wGlass = new THREE.Mesh(SHARED_GEO.box, glassMat);
    wGlass.scale.set(1.8, 0.65, 0.12);
    wGlass.position.set(0, 1.55, 2.46);
    bodySlot.add(wGlass);

    const sign = makeSignMesh(textures, 'İTFAİYE 110', 'HATAY BÜYÜKŞEHİR', '#991b1b', '#fef08a', '#ffffff', 2.4, 0.52);
    sign.rotation.y = Math.PI / 2;
    sign.position.set(1.12, 1.52, -1.1);
    bodySlot.add(sign);

    lightbarA = new THREE.Mesh(
      SHARED_GEO.box,
      makeMat(0xef4444, 0.1, 0.1, { emissive: 0xef4444, emissiveIntensity: 1.4 }),
    );
    lightbarA.scale.set(0.6, 0.22, 0.35);
    lightbarA.position.set(-0.4, 2.22, 1.8);
    bodySlot.add(lightbarA);

    lightbarB = new THREE.Mesh(
      SHARED_GEO.box,
      makeMat(0x3b82f6, 0.1, 0.1, { emissive: 0x3b82f6, emissiveIntensity: 1.4 }),
    );
    lightbarB.scale.set(0.6, 0.22, 0.35);
    lightbarB.position.set(0.4, 2.22, 1.8);
    bodySlot.add(lightbarB);
  } else {
    const baseHex =
      kind === 'ptt_van'
        ? 0xeab308
        : kind === 'jandarma'
          ? 0x2b3b4e
          : kind === 'ambulance'
            ? 0xb7c8da
            : 0x1e40af;
    const stripeHex =
      kind === 'ptt_van'
        ? 0x1e3a8a
        : kind === 'jandarma'
          ? 0xdc2626
          : kind === 'ambulance'
            ? 0xef4444
            : 0x1d4ed8;
    const labelTitle =
      kind === 'ptt_van'
        ? 'PTT KARGO'
        : kind === 'jandarma'
          ? 'JANDARMA 156'
          : kind === 'ambulance'
            ? '112 AMBULANS'
            : 'POLİS 155';

    const hull = new THREE.Mesh(SHARED_GEO.roundedBox, makeToonMat(baseHex));
    hull.scale.set(1.9, kind === 'ambulance' || kind === 'ptt_van' ? 1.55 : 1.05, 4.25);
    hull.position.set(0, kind === 'ambulance' || kind === 'ptt_van' ? 1.08 : 0.85, 0);
    bodySlot.add(hull);

    if (kind === 'police' || kind === 'jandarma') {
      const cabin = new THREE.Mesh(SHARED_GEO.roundedBox, makeToonMat(baseHex));
      cabin.scale.set(1.62, 0.62, 2.05);
      cabin.position.set(0, 1.52, -0.15);
      bodySlot.add(cabin);
    }

    const livery = new THREE.Mesh(SHARED_GEO.box, makeToonMat(stripeHex));
    livery.scale.set(1.96, 0.26, 4.1);
    livery.position.set(0, 0.96, 0);
    bodySlot.add(livery);

    const fWin = new THREE.Mesh(SHARED_GEO.box, glassMat);
    fWin.scale.set(1.5, 0.48, 0.12);
    fWin.position.set(0, 1.52, kind === 'ambulance' || kind === 'ptt_van' ? 2.1 : 0.9);
    bodySlot.add(fWin);

    for (const sx of [-0.99, 0.99]) {
      const s = makeSignMesh(
        textures,
        labelTitle,
        'HATAY',
        kind === 'ptt_van' ? '#1e3a8a' : kind === 'jandarma' ? '#7f1d1d' : kind === 'ambulance' ? '#b91c1c' : '#1d4ed8',
        '#fbbf24',
        '#ffffff',
        2.1,
        0.48,
      );
      s.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      s.position.set(sx, 1.26, -0.1);
      bodySlot.add(s);
    }

    if (kind !== 'ptt_van') {
      const barY = kind === 'ambulance' ? 1.94 : 1.9;
      lightbarA = new THREE.Mesh(
        SHARED_GEO.box,
        makeMat(0xef4444, 0.1, 0.1, { emissive: 0xef4444, emissiveIntensity: 1.4 }),
      );
      lightbarA.scale.set(0.48, 0.18, 0.28);
      lightbarA.position.set(-0.28, barY, 0.1);
      bodySlot.add(lightbarA);

      lightbarB = new THREE.Mesh(
        SHARED_GEO.box,
        makeMat(0x3b82f6, 0.1, 0.1, { emissive: 0x3b82f6, emissiveIntensity: 1.4 }),
      );
      lightbarB.scale.set(0.48, 0.18, 0.28);
      lightbarB.position.set(0.28, barY, 0.1);
      bodySlot.add(lightbarB);
    }
  }

  for (const lx of [-0.62, 0.62]) {
    const hl = new THREE.Mesh(SHARED_GEO.box, headMat);
    hl.scale.set(0.28, 0.18, 0.08);
    hl.position.set(lx, 0.72, kind === 'fire_truck' ? 2.48 : 2.13);
    bodySlot.add(hl);

    const tl = new THREE.Mesh(SHARED_GEO.box, tailMat);
    tl.scale.set(0.28, 0.18, 0.08);
    tl.position.set(lx, 0.74, kind === 'fire_truck' ? -2.78 : -2.13);
    bodySlot.add(tl);
  }

  enableShadows(group, false, true);
  return { group, wheels, bodySlot, kind: 'sedan', emergencyKind: kind, lightbarA, lightbarB };
}

/**
 * Polis 155, Jandarma 156, 112 Ambulans, Hatay İtfaiye 110 ve PTT Kargo araçlarını
 * gerçek 3D Kenney açık kaynak .glb meshleri + Türk emniyet/kamu dokularıyla giydirir.
 */
export function hydrateEmergencyVehicleWithGlb(
  rig: EmergencyVehicleRig,
  kind: 'police' | 'jandarma' | 'ambulance' | 'fire_truck' | 'ptt_van',
  glbClone: THREE.Group,
  textures: ProceduralTexturePack,
): void {
  for (const w of rig.wheels) {
    if (w.parent && w.parent !== rig.bodySlot) {
      w.parent.remove(w);
    }
  }
  rig.bodySlot.clear();

  const scaleTuple: [number, number, number] =
    kind === 'fire_truck'
      ? [1.46, 1.56, 1.72]
      : kind === 'ambulance' || kind === 'ptt_van'
        ? [1.42, 1.5, 1.62]
        : [1.4, 1.46, 1.56];
  glbClone.scale.set(...scaleTuple);
  glbClone.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(glbClone);
  const rawCenter = rawBox.getCenter(new THREE.Vector3());
  glbClone.position.set(-rawCenter.x, -rawBox.min.y, -rawCenter.z);
  glbClone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(glbClone);

  const colormap =
    kind === 'police'
      ? textures.policeColormapTex
      : kind === 'jandarma'
        ? textures.jandarmaColormapTex
        : kind === 'ambulance'
          ? textures.ambulanceColormapTex
          : kind === 'fire_truck'
            ? textures.firetruckColormapTex
            : textures.pttColormapTex;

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
      std.metalness = 0.16;
      std.envMapIntensity = 0.42;
      std.needsUpdate = true;
      return std;
    });
    mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
  });
  rig.bodySlot.add(glbClone);

  const labelTitle =
    kind === 'police'
      ? 'POLİS 155'
      : kind === 'jandarma'
        ? 'JANDARMA 156'
        : kind === 'ambulance'
          ? '112 AMBULANS'
          : kind === 'fire_truck'
            ? 'İTFAİYE 110'
            : 'PTT KARGO';
  const labelSub =
    kind === 'police'
      ? 'HATAY EMNİYET'
      : kind === 'jandarma'
        ? 'ASAYİŞ DEVRIYE'
        : kind === 'ambulance'
          ? 'ACİL SAĞLIK'
          : kind === 'fire_truck'
            ? 'HATAY BÜYÜKŞEHİR'
            : 'POSTA · KARGO';
  const bgHex =
    kind === 'police'
      ? '#1e3a8a'
      : kind === 'jandarma'
        ? '#7f1d1d'
        : kind === 'ambulance'
          ? '#b91c1c'
          : kind === 'fire_truck'
            ? '#991b1b'
            : '#1e3a8a';

  const sideMat = new THREE.MeshStandardMaterial({
    map: textures.makeSignTex(labelTitle, labelSub, bgHex, '#fbbf24', '#ffffff'),
    color: 0xffffff,
    roughness: 0.46,
    metalness: 0.12,
  });
  for (const dir of [-1, 1]) {
    const board = new THREE.Mesh(SHARED_GEO.plane, sideMat);
    board.scale.set(
      kind === 'fire_truck' || kind === 'ptt_van' || kind === 'ambulance' ? 2.15 : 1.75,
      0.42,
      1,
    );
    board.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    board.position.set(
      dir * (box.max.x + 0.016),
      kind === 'fire_truck' || kind === 'ambulance' || kind === 'ptt_van' ? 1.05 : 0.72,
      kind === 'fire_truck' ? -0.35 : -0.1,
    );
    rig.bodySlot.add(board);
  }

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
  const fPlate = new THREE.Mesh(SHARED_GEO.plane, plateMat);
  fPlate.scale.set(0.58, 0.16, 1);
  fPlate.position.set(0, 0.44, box.max.z + 0.018);
  rig.bodySlot.add(fPlate);

  const rPlate = new THREE.Mesh(SHARED_GEO.plane, plateMat);
  rPlate.scale.set(0.58, 0.16, 1);
  rPlate.rotation.y = Math.PI;
  rPlate.position.set(0, 0.44, box.min.z - 0.018);
  rig.bodySlot.add(rPlate);

  if (kind !== 'ptt_van') {
    const barY = box.max.y + 0.06;
    const barZ = kind === 'fire_truck' ? box.max.z * 0.44 : 0.06;
    const lightbarA = new THREE.Mesh(
      SHARED_GEO.roundedBox,
      makeMat(0xef4444, 0.1, 0.1, { emissive: 0xef4444, emissiveIntensity: 1.5 }),
    );
    lightbarA.scale.set(0.46, 0.16, 0.24);
    lightbarA.position.set(-0.26, barY, barZ);
    rig.bodySlot.add(lightbarA);

    const lightbarB = new THREE.Mesh(
      SHARED_GEO.roundedBox,
      makeMat(0x3b82f6, 0.1, 0.1, { emissive: 0x3b82f6, emissiveIntensity: 1.5 }),
    );
    lightbarB.scale.set(0.46, 0.16, 0.24);
    lightbarB.position.set(0.26, barY, barZ);
    rig.bodySlot.add(lightbarB);

    rig.lightbarA = lightbarA;
    rig.lightbarB = lightbarB;
  } else {
    rig.lightbarA = undefined;
    rig.lightbarB = undefined;
  }

  rig.wheels = wheels;
  enableShadows(rig.bodySlot, true, true);
}

/**
 * Motorlu Yunus Polisi (3D Çizgi Film Yunus Polis Memuru + Polis Motosikleti + Çakar)
 */
export function buildYunusPoliceMotorcycle(
  textures: ProceduralTexturePack,
): EmergencyVehicleRig {
  const group = new THREE.Group();
  const bodySlot = new THREE.Group();
  group.add(bodySlot);

  const shadow = new THREE.Mesh(
    SHARED_GEO.plane,
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(1.3, 2.6, 1);
  shadow.position.set(0, 0.03, 0);
  group.add(shadow);

  const tireMat = makeToonMat(0x18181b);
  const navyMat = makeToonMat(0x1e3a8a);
  const metalSilverMat = getTexMat(
    textures,
    'yunus_moto_metal',
    () =>
      new THREE.MeshStandardMaterial({
        map: textures.steelTex,
        color: 0xb6c4d4,
        roughness: 0.36,
        metalness: 0.55,
        envMapIntensity: 0.48,
      }),
  );
  const helmetMat = makeMat(0xcbd5e1, 0.28, 0.35);
  const visorMat = makeMat(0x0f172a, 0.12, 0.55);
  const redJacketMat = makeToonMat(0xdc2626);
  const skinMat = makeToonMat(0xf1c27d);

  const wheels: THREE.Object3D[] = [];
  for (const wz of [-0.76, 0.78]) {
    const wp = new THREE.Group();
    wp.position.set(0, 0.34, wz);
    const tire = new THREE.Mesh(SHARED_GEO.cylinder, tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.scale.set(0.34, 0.16, 0.34);
    wp.add(tire);
    group.add(wp);
    wheels.push(wp);
  }

  // Motosiklet gövdesi & çantalar
  const chassis = new THREE.Mesh(SHARED_GEO.roundedBox, metalSilverMat);
  chassis.scale.set(0.46, 0.44, 1.65);
  chassis.position.set(0, 0.62, 0);
  bodySlot.add(chassis);

  const fairing = new THREE.Mesh(SHARED_GEO.roundedBox, navyMat);
  fairing.scale.set(0.56, 0.55, 0.65);
  fairing.position.set(0, 0.85, 0.62);
  bodySlot.add(fairing);

  const windscreen = new THREE.Mesh(
    SHARED_GEO.box,
    makeMat(0xbae6fd, 0.1, 0.3, { transparent: true, opacity: 0.75 }),
  );
  windscreen.scale.set(0.46, 0.42, 0.06);
  windscreen.position.set(0, 1.18, 0.76);
  windscreen.rotation.x = -0.35;
  bodySlot.add(windscreen);

  for (const px of [-0.34, 0.34]) {
    const pannier = new THREE.Mesh(SHARED_GEO.roundedBox, metalSilverMat);
    pannier.scale.set(0.22, 0.36, 0.58);
    pannier.position.set(px, 0.66, -0.52);
    bodySlot.add(pannier);
  }

  // Yunus Polis Sürücüsü (Kasklı & Bordo-Lacivert Montlu)
  const riderTorso = new THREE.Mesh(SHARED_GEO.roundedBox, redJacketMat);
  riderTorso.scale.set(0.48, 0.62, 0.34);
  riderTorso.position.set(0, 1.24, -0.05);
  riderTorso.rotation.x = 0.22;
  bodySlot.add(riderTorso);

  const riderFace = new THREE.Mesh(SHARED_GEO.sphere, skinMat);
  riderFace.scale.setScalar(0.19);
  riderFace.position.set(0, 1.72, 0.06);
  bodySlot.add(riderFace);

  const helmet = new THREE.Mesh(SHARED_GEO.sphere, helmetMat);
  helmet.scale.set(0.24, 0.23, 0.25);
  helmet.position.set(0, 1.76, 0.04);
  bodySlot.add(helmet);

  const helmetVisor = new THREE.Mesh(SHARED_GEO.roundedBox, visorMat);
  helmetVisor.scale.set(0.32, 0.11, 0.12);
  helmetVisor.position.set(0, 1.74, 0.21);
  bodySlot.add(helmetVisor);

  for (const ax of [-0.26, 0.26]) {
    const arm = new THREE.Mesh(SHARED_GEO.roundedBox, navyMat);
    arm.scale.set(0.14, 0.46, 0.14);
    arm.position.set(ax, 1.22, 0.28);
    arm.rotation.x = -0.95;
    bodySlot.add(arm);
  }

  // Arka Çakar Direği
  const pole = new THREE.Mesh(SHARED_GEO.cylinder, makeToonMat(0x334155));
  pole.scale.set(0.03, 0.75, 0.03);
  pole.position.set(0, 1.15, -0.82);
  bodySlot.add(pole);

  const lightbarA = new THREE.Mesh(
    SHARED_GEO.sphere,
    makeMat(0x3b82f6, 0.1, 0.1, { emissive: 0x3b82f6, emissiveIntensity: 1.5 }),
  );
  lightbarA.scale.setScalar(0.11);
  lightbarA.position.set(-0.08, 1.55, -0.82);
  bodySlot.add(lightbarA);

  const lightbarB = new THREE.Mesh(
    SHARED_GEO.sphere,
    makeMat(0xef4444, 0.1, 0.1, { emissive: 0xef4444, emissiveIntensity: 1.5 }),
  );
  lightbarB.scale.setScalar(0.11);
  lightbarB.position.set(0.08, 1.55, -0.82);
  bodySlot.add(lightbarB);

  enableShadows(group, false, true);
  return { group, wheels, bodySlot, kind: 'sedan', emergencyKind: 'yunus', lightbarA, lightbarB };
}

/**
 * Yaya Devriye Gezen Polis, Jandarma ve Zabıta 3D Çizgi Film Memuru
 */
export function buildPatrolOfficerMesh(
  role: 'polis' | 'jandarma' | 'zabita',
  waypoints: THREE.Vector3[],
  label: string,
): FootPatrolOfficer {
  const group = new THREE.Group();
  const uniHex = role === 'polis' ? 0x1d4ed8 : role === 'jandarma' ? 0x334155 : 0x0f766e;
  const trimHex = role === 'polis' ? 0x93c5fd : role === 'jandarma' ? 0xdc2626 : 0xfacc15;
  const uniMat = makeToonMat(uniHex);
  const pantsMat = makeToonMat(0x0f172a);
  const skinMat = makeToonMat(0xf1c27d);
  const trimMat = makeToonMat(trimHex);

  const torso = new THREE.Group();
  torso.position.set(0, 0.92, 0);
  group.add(torso);

  const chest = new THREE.Mesh(SHARED_GEO.roundedBox, uniMat);
  chest.scale.set(0.52, 0.62, 0.32);
  chest.position.y = 0.25;
  torso.add(chest);

  const vestStripe = new THREE.Mesh(SHARED_GEO.box, trimMat);
  vestStripe.scale.set(0.54, 0.12, 0.34);
  vestStripe.position.y = 0.22;
  torso.add(vestStripe);

  const head = new THREE.Mesh(SHARED_GEO.sphere, skinMat);
  head.scale.setScalar(0.22);
  head.position.y = 0.78;
  torso.add(head);

  const cap = new THREE.Mesh(SHARED_GEO.cylinder, uniMat);
  cap.scale.set(0.24, 0.12, 0.24);
  cap.position.y = 0.96;
  torso.add(cap);

  const visor = new THREE.Mesh(SHARED_GEO.box, makeToonMat(0x020617));
  visor.scale.set(0.26, 0.04, 0.16);
  visor.position.set(0, 0.91, 0.19);
  torso.add(visor);

  const makeLimb = (x: number, y: number, w: number, h: number, mat: THREE.Material) => {
    const piv = new THREE.Group();
    piv.position.set(x, y, 0);
    const m = new THREE.Mesh(SHARED_GEO.roundedBox, mat);
    m.scale.set(w, h, w);
    m.position.y = -h * 0.45;
    piv.add(m);
    return piv;
  };

  const leftArm = makeLimb(-0.34, 0.5, 0.15, 0.52, uniMat);
  const rightArm = makeLimb(0.34, 0.5, 0.15, 0.52, uniMat);
  torso.add(leftArm, rightArm);

  const leftLeg = makeLimb(-0.14, 0.85, 0.18, 0.82, pantsMat);
  const rightLeg = makeLimb(0.14, 0.85, 0.18, 0.82, pantsMat);
  group.add(leftLeg, rightLeg);

  const startPos = waypoints[0].clone();
  group.position.copy(startPos);
  enableShadows(group, false, true);

  return {
    group,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    torso,
    waypoints,
    waypointIdx: 1 % waypoints.length,
    pos: startPos,
    yaw: 0,
    walkPhase: Math.random() * 6,
    speed: 2.35,
    label,
  };
}
