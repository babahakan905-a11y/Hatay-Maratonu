import * as THREE from 'three';
import { buildCharacterById } from './characterFactory';
import { loadCharacter } from './characterLoader';
import {
  buildAntakyaShopKiosk,
  buildEmergencyCartoonVehicle,
  buildFeb6HatayMemorial,
  buildHatayCivicLandmark,
  buildHatayStreetGarlandArch,
  buildPatrolOfficerMesh,
  buildYunusPoliceMotorcycle,
  hydrateEmergencyVehicleWithGlb,
  type EmergencyVehicleRig,
  type FootPatrolOfficer,
  type HatayCivicKind,
  type ShopKioskSpec,
} from './freeRoamCivicProps';
import {
  buildAntakyaStoneFountain,
  buildCartoonCityVehicle,
  buildCityVehicleWithGlb,
  buildFullAsiArchBridge,
  buildHarbiyeWaterfall,
  buildKunefeSpiceCart,
  buildParkBench,
  createInstancedAntakyaBuildingGeos,
  createInstancedCityMidriseGeos,
  type AnimatedVehicleRig,
} from './freeRoamProps';
import {
  buildAntakyaBuilding,
  buildAntakyaCafePlaza,
  buildArtisanWorkshop,
  buildBougainvilleaWall,
  buildFestivePineTree,
  buildMeclisStoneBridge,
  buildMonumentModel,
  buildObstacleModel,
  buildOliveTree,
  buildStoneClockTower,
  buildStylizedDolmusWithVan,
  buildTurkishFlagPole,
  buildWaterfrontTerrace,
} from './models';
import { getDayPhaseInfo } from './rules';
import { computeSpeakingGesturePose } from './npcDialogue';
import type { ProceduralTexturePack } from './textures';
import {
  enableShadows,
  getTexMat,
  getToonTexMat,
  makeMat,
  makeToonMat,
  SHARED_GEO,
  type CharacterRig,
} from './threeHelpers';
import {
  CHARACTERS,
  FREE_ROAM_LANDMARKS,
  type CharacterId,
  type DayPhaseId,
  type FreeRoamLandmarkId,
  type FreeRoamLandmarkMeta,
  type FreeRoamNpcSummary,
  type FreeRoamWarpSpot,
  type NpcRoutineState,
  type OutfitId,
} from './types';

export interface WorldAabb {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface FreeRoamLandmarkSpot {
  meta: FreeRoamLandmarkMeta;
  center: THREE.Vector3;
  photoLookAt: THREE.Vector3;
  showcaseCamPos: THREE.Vector3;
  showcaseLookAt: THREE.Vector3;
  triggerRadius: number;
  ringMesh: THREE.Mesh;
}

export interface FreeRoamWarpLocation extends FreeRoamWarpSpot {
  spectatorPos: THREE.Vector3;
  spectatorYaw: number;
  playerGroundPos: THREE.Vector3;
}

interface NpcRoutineTargets {
  homePos: THREE.Vector3;
  homeYaw: number;
  workPos: THREE.Vector3;
  workYaw: number;
  cafeSeatIndex: number;
  strollWaypoints: THREE.Vector3[];
  photoSpotIndex: number;
  photoPos: THREE.Vector3;
  photoYaw: number;
}

export interface NpcAgent {
  id: CharacterId;
  name: string;
  rig: CharacterRig;
  shadow: THREE.Mesh;
  cameraProp: THREE.Group;
  flashMesh: THREE.Mesh;
  pos: THREE.Vector3;
  yaw: number;
  walkPhase: number;
  phaseOffset: number;
  speed: number;
  routine: NpcRoutineState;
  isMoving: boolean;
  isSeated: boolean;
  flashTimer: number;
  flashCooldown: number;
  statusText: string;
  districtTitle: string;
  targets: NpcRoutineTargets;
  waypointIdx: number;
}

export interface FreeRoamUpdateSummary {
  dayPhaseId: DayPhaseId;
  dayPhaseLabel: string;
  clockLabel: string;
  nearbyLandmark: FreeRoamLandmarkMeta | null;
  nearbyNpcMessage: string | null;
  activeNpcsCount: number;
  routineBreakdown: Record<NpcRoutineState, number>;
  showcaseShots: ReadonlyArray<{
    title: string;
    camPos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }>;
  npcsRoster: FreeRoamNpcSummary[];
  districtTitle: string;
}

const OUTFIT_ROTATION: readonly OutfitId[] = [
  'antakya_velvet',
  'kunefe_amber',
  'harbiye_emerald',
  'holiday_knit',
  'royal_gold',
  'street_track',
  'iskenderun_navy',
  'asi_sunset',
  'amanos_carbon',
  'winter_parka',
  'snow_crystal',
  'midnight_neon',
];

function lerpAngle(current: number, target: number, lambda: number, dt: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * (1 - Math.exp(-lambda * dt));
}

function resolveAntakyaDistrictTitle(pos: THREE.Vector3): string {
  if (pos.z > 420) return 'Harbiye Yaylası & Şelale Parkı';
  if (pos.z < -560) return 'Kuzey Bulvarı & Ulu Camii';
  if (pos.x > 290 && pos.z < -170) return 'St. Pierre Dağ Etekleri';
  if (pos.x < -140 && pos.z < -170) return 'Cumhuriyet Meydanı & Meclis';
  if (pos.x < -125 && pos.z >= -40) return 'Tarihi Antakya Evleri';
  if (pos.x > -115 && pos.x < -25) return 'Asi Nehri & Kordon Yolu';
  if (pos.x > 110 && pos.z > 40) return 'Habib-i Neccar Mahallesi';
  return 'Tarihi Uzun Çarşı & Merkez';
}

function buildMiniCameraProp(): { group: THREE.Group; flashMesh: THREE.Mesh } {
  const group = new THREE.Group();
  const bodyMat = makeMat(0x18181b, 0.35, 0.6);
  const lensMat = makeMat(0x38bdf8, 0.15, 0.85, {
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
  });
  const flashMat = makeMat(0xffffff, 0.1, 0.0, {
    emissive: 0xfef9c3,
    emissiveIntensity: 3.5,
    transparent: true,
    opacity: 0.9,
  });

  const body = new THREE.Mesh(SHARED_GEO.roundedBox, bodyMat);
  body.scale.set(0.14, 0.09, 0.07);
  group.add(body);

  const lens = new THREE.Mesh(SHARED_GEO.cylinder, lensMat);
  lens.rotation.x = Math.PI / 2;
  lens.scale.set(0.036, 0.055, 0.036);
  lens.position.set(0, 0, -0.045);
  group.add(lens);

  const flashMesh = new THREE.Mesh(SHARED_GEO.sphere, flashMat);
  flashMesh.scale.setScalar(0.11);
  flashMesh.position.set(0.03, 0.04, -0.07);
  flashMesh.visible = false;
  group.add(flashMesh);

  group.visible = false;
  return { group, flashMesh };
}

interface CityTrafficAgent {
  rig: EmergencyVehicleRig;
  waypoints: THREE.Vector3[];
  waypointIdx: number;
  speed: number;
  pos: THREE.Vector3;
  yaw: number;
}

export class AntakyaLivingWorld {
  public readonly root = new THREE.Group();
  public readonly showcaseVignetteGroup = new THREE.Group();
  public readonly colliders: WorldAabb[] = [];
  public readonly landmarks: FreeRoamLandmarkSpot[] = [];
  public readonly warpLocations: FreeRoamWarpLocation[] = [];
  public readonly warpSpotsMeta: FreeRoamWarpSpot[] = [];
  public readonly showcaseShots: Array<{
    title: string;
    camPos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }> = [];

  public readonly mapBounds = {
    minX: -940,
    maxX: 940,
    minZ: -1020,
    maxZ: 940,
  };

  private readonly textures: ProceduralTexturePack;
  private readonly cafeSeatsWorld: Array<{ pos: THREE.Vector3; yaw: number; cafeName: string }> =
    [];
  private readonly homeAnchors: Array<{ pos: THREE.Vector3; yaw: number }> = [];
  private readonly workAnchors: Array<{ pos: THREE.Vector3; yaw: number; label: string }> =
    [];
  private readonly npcs: NpcAgent[] = [];
  private readonly npcOutfitById = new Map<CharacterId, OutfitId>();
  private readonly trafficAgents: CityTrafficAgent[] = [];
  private readonly parkedCityRigs: AnimatedVehicleRig[] = [];
  private readonly parkedEmergencyRigs: EmergencyVehicleRig[] = [];
  private readonly footPatrols: FootPatrolOfficer[] = [];
  private readonly customExclusions: Array<[number, number, number, number]> = [];
  private readonly stylizedTreeSlots: THREE.Group[] = [];
  private readonly stylizedLanternSlots: THREE.Group[] = [];
  private readonly routineBreakdown: Record<NpcRoutineState, number> = {
    home: 0,
    work: 0,
    cafe: 0,
    stroll: 0,
    photo: 0,
  };
  private dayCycleTime = 0.22; // Late morning lively city routines
  private readonly dayCycleDurationSeconds = 125;
  private sirenPhase = 0;
  private controlledNpcId: CharacterId | null = null;
  private activeDialogue: {
    playerId: CharacterId;
    partnerId: CharacterId;
    speakerRole: 'player' | 'npc';
    talkPhase: number;
  } | null = null;
  private titleVignetteNpcs: NpcAgent[] = [];
  private riverMat: THREE.MeshStandardMaterial | null = null;
  private readonly _rayTarget = new THREE.Vector3();
  private disposed = false;

  constructor(textures: ProceduralTexturePack) {
    this.textures = textures;
    this.buildTwoKmCity(textures);
    this.buildCityTraffic(textures);
    this.buildAllRosterNpcs(textures);
    this.buildTitleShowcaseVignette(textures);
    void this.hydrateCharacterGlbModels(textures);
    this.root.visible = false;
    this.showcaseVignetteGroup.visible = true;
  }

  private buildTwoKmCity(textures: ProceduralTexturePack): void {
    const terrainMat = getTexMat(
      textures,
      'antakya_2km_terrain',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.terrainGroundTex,
          normalMap: textures.terrainGroundNormal,
          normalScale: new THREE.Vector2(0.5, 0.5),
          color: 0xe6d7be,
          roughness: 0.94,
          metalness: 0.02,
        }),
    );
    const parkGrassMat = getToonTexMat(
      textures,
      'antakya_2km_park_grass',
      () =>
        new THREE.MeshToonMaterial({
          map: textures.parkGrassTex,
          color: 0xdff7d4,
        }),
    );
    const asphaltMat = getTexMat(
      textures,
      'antakya_2km_asphalt',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.boulevardAsphaltTex,
          color: 0xffffff,
          roughness: 1.0,
          metalness: 0.0,
        }),
    );
    const intersectionMat = getTexMat(
      textures,
      'antakya_2km_intersection_asphalt',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.intersectionAsphaltTex,
          color: 0xffffff,
          roughness: 1.0,
          metalness: 0.0,
        }),
    );
    const crosswalkMat = getTexMat(
      textures,
      'antakya_2km_crosswalk',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.crosswalkTex,
          color: 0xffffff,
          roughness: 0.88,
          metalness: 0.02,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        }),
    );
    const stoneRoadMat = getTexMat(
      textures,
      'antakya_2km_stone_road',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.stoneRoadTex,
          color: 0xf7efe2,
          roughness: 0.86,
          metalness: 0.02,
        }),
    );
    const plazaMat = getTexMat(
      textures,
      'antakya_2km_plaza',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.sidewalkTex,
          normalMap: textures.sidewalkNormal,
          normalScale: new THREE.Vector2(0.45, 0.45),
          roughnessMap: textures.sidewalkRough,
          color: 0xdfd0b8,
          roughness: 0.86,
          metalness: 0.02,
          envMapIntensity: 0.42,
        }),
    );
    this.riverMat = getTexMat(
      textures,
      'antakya_2km_asi_river',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.seaWaterTex,
          bumpMap: textures.seaWaterBump,
          bumpScale: 0.08,
          color: 0x268ca3,
          roughness: 0.14,
          metalness: 0.36,
        }),
    );
    const embankmentMat = getToonTexMat(
      textures,
      'antakya_2km_embankment',
      () =>
        new THREE.MeshToonMaterial({
          map: textures.habibiStoneTex,
          color: 0xc9af8b,
        }),
    );
    const hillMat = makeToonMat(0x7c8e68);
    const hillSnowMat = getTexMat(
      textures,
      'antakya_2km_snow',
      () =>
        new THREE.MeshStandardMaterial({
          map: textures.snowTex,
          normalMap: textures.snowNormal,
          normalScale: new THREE.Vector2(0.45, 0.45),
          color: 0xdbe6f2,
          roughness: 0.72,
          metalness: 0.02,
          envMapIntensity: 0.38,
        }),
    );

    const makeTiledGroundGeo = (w: number, d: number, tileU: number, tileV: number): THREE.PlaneGeometry => {
      const geo = new THREE.PlaneGeometry(w, d);
      geo.rotateX(-Math.PI / 2);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, uv.getX(i) * tileU, uv.getY(i) * tileV);
      }
      uv.needsUpdate = true;
      return geo;
    };

    // 1. Continuous 2.3 KM x 2.3 KM Antakya Valley Base (sits cleanly below roads & water — zero z-fighting!)
    const ground = new THREE.Mesh(makeTiledGroundGeo(2300, 2300, 3, 3), terrainMat);
    ground.position.set(0, -0.14, -40);
    ground.receiveShadow = true;
    this.root.add(ground);

    // 2. Asi Nehri (2.1 KM North-South river channel at x = -88) + Bridge-aware Stepped Seawalls
    const river = new THREE.Mesh(makeTiledGroundGeo(34, 2150, 1, 22), this.riverMat);
    river.position.set(-88, -0.1, -40);
    river.receiveShadow = true;
    this.root.add(river);

    // Bridge-aware Green Promenade Lawns along West & East Asi Riverbanks (never overlapping bridge approaches)
    const riverBankSegments: Array<[number, number]> = [
      [-819, 222],
      [-520, 344],
      [-200, 264],
      [60, 224],
      [400, 424],
      [739, 222],
    ];
    for (const [segZ, segLen] of riverBankSegments) {
      for (const [gx, sx] of [
        [-118.5, 16],
        [-64.5, 8.5],
      ] as Array<[number, number]>) {
        const lawn = new THREE.Mesh(
          makeTiledGroundGeo(sx, segLen, Math.max(1, sx / 16), Math.max(1, segLen / 20)),
          parkGrassMat,
        );
        lawn.position.set(gx, 0.048, segZ);
        lawn.receiveShadow = true;
        this.root.add(lawn);
      }
    }
    // Harbiye Waterfall Park Lawn (strictly inside Harbiye block [117..208] x [630..735])
    const harbiyeLawn = new THREE.Mesh(
      makeTiledGroundGeo(86, 98, 4, 4),
      parkGrassMat,
    );
    harbiyeLawn.position.set(162, 0.052, 682);
    harbiyeLawn.receiveShadow = true;
    this.root.add(harbiyeLawn);

    // Bridge-aware river seawalls & railings (5 arched bridges sit at z = [-700, -340, -60, 180, 620])
    for (const bx of [-106, -70]) {
      for (const [segZ, segLen] of riverBankSegments) {
        const bank = new THREE.Mesh(SHARED_GEO.box, embankmentMat);
        bank.scale.set(2.8, 0.72, segLen);
        bank.position.set(bx, 0.24, segZ);
        this.root.add(bank);

        const railTop = new THREE.Mesh(SHARED_GEO.box, makeToonMat(0x334155));
        railTop.scale.set(0.18, 0.16, segLen);
        railTop.position.set(bx + (bx > -88 ? 0.8 : -0.8), 1.02, segZ);
        this.root.add(railTop);
      }
    }

    // 3. Zero-Overlap 2 KM City Street Grid (West Antakya + East Antakya)
    // All N-S road segments, E-W road segments, and intersection pads sit edge-to-edge at y = 0.00!
    const nsAvenues: Array<{ x: number; w: number }> = [
      { x: -465, w: 13 },
      { x: -355, w: 13 },
      { x: -235, w: 14 },
      { x: -135, w: 12 },
      { x: -54, w: 12 },
      { x: 0, w: 15.5 },
      { x: 110, w: 13 },
      { x: 215, w: 14 },
      { x: 330, w: 13 },
      { x: 445, w: 13 },
    ];
    const ewStreets: Array<{ z: number; w: number; hasBridge: boolean }> = [
      { z: -790, w: 12, hasBridge: false },
      { z: -700, w: 14, hasBridge: true },
      { z: -570, w: 12, hasBridge: false },
      { z: -455, w: 12, hasBridge: false },
      { z: -340, w: 14, hasBridge: true },
      { z: -200, w: 12, hasBridge: false },
      { z: -60, w: 14, hasBridge: true },
      { z: 60, w: 12, hasBridge: false },
      { z: 180, w: 14, hasBridge: true },
      { z: 325, w: 12, hasBridge: false },
      { z: 470, w: 12, hasBridge: false },
      { z: 620, w: 14, hasBridge: true },
      { z: 745, w: 12, hasBridge: false },
    ];

    const addRoadSegment = (
      cx: number,
      cz: number,
      width: number,
      length: number,
      isEastWest: boolean,
    ) => {
      if (length < 1.5) return;
      const repeatV = length / (18 * 12);
      const road = new THREE.Mesh(
        makeTiledGroundGeo(width, length, 1, repeatV),
        asphaltMat,
      );
      if (isEastWest) road.rotation.y = Math.PI / 2;
      road.position.set(cx, 0.0, cz);
      road.receiveShadow = true;
      this.root.add(road);
    };

    // North-South Avenue Segments sliced cleanly between East-West street edges
    const zMinWorld = -885;
    const zMaxWorld = 835;
    for (const ns of nsAvenues) {
      let cursorZ = zMinWorld;
      for (const ew of ewStreets) {
        const edgeStart = ew.z - ew.w * 0.5;
        const segLen = edgeStart - cursorZ;
        addRoadSegment(ns.x, cursorZ + segLen * 0.5, ns.w, segLen, false);
        cursorZ = ew.z + ew.w * 0.5;
      }
      const tailLen = zMaxWorld - cursorZ;
      addRoadSegment(ns.x, cursorZ + tailLen * 0.5, ns.w, tailLen, false);
    }

    // East-West Street Segments sliced cleanly between North-South avenue edges & river channel
    const westNs = nsAvenues.filter((a) => a.x < -100);
    const eastNs = nsAvenues.filter((a) => a.x > -70);
    for (const ew of ewStreets) {
      // West Antakya spans (-535 .. -129)
      let cursorX = -535;
      for (const ns of westNs) {
        const edgeX = ns.x - ns.w * 0.5;
        const segLen = edgeX - cursorX;
        addRoadSegment(cursorX + segLen * 0.5, ew.z, ew.w, segLen, true);
        cursorX = ns.x + ns.w * 0.5;
      }
      // West bridge connector (-129 .. -116) on bridge streets
      if (ew.hasBridge) {
        const connLen = -116 - cursorX;
        addRoadSegment(cursorX + connLen * 0.5, ew.z, ew.w, connLen, true);
      }

      // East Antakya spans (-60 .. +525)
      let eastCursor = ew.hasBridge ? -60 : eastNs[0].x + eastNs[0].w * 0.5;
      const startIdx = ew.hasBridge ? 0 : 1;
      for (let i = startIdx; i < eastNs.length; i++) {
        const ns = eastNs[i];
        const edgeX = ns.x - ns.w * 0.5;
        const segLen = edgeX - eastCursor;
        addRoadSegment(eastCursor + segLen * 0.5, ew.z, ew.w, segLen, true);
        eastCursor = ns.x + ns.w * 0.5;
      }
      const eastTail = 525 - eastCursor;
      addRoadSegment(eastCursor + eastTail * 0.5, ew.z, ew.w, eastTail, true);
    }

    // Intersection Asphalt Tiles (exact edge-to-edge match with zero overlap!)
    for (const ns of nsAvenues) {
      for (const ew of ewStreets) {
        const tile = new THREE.Mesh(
          makeTiledGroundGeo(ns.w, ew.w, 1, 1),
          intersectionMat,
        );
        tile.position.set(ns.x, 0.0, ew.z);
        tile.receiveShadow = true;
        this.root.add(tile);
      }
    }

    // Zebra Crosswalks at Major Boulevards (with polygonOffset — zero shimmer)
    const majorEwZ = [-700, -340, -60, 180, 620];
    const majorNsX = [-355, -235, -135, -54, 0, 110, 215, 330];
    for (const ez of majorEwZ) {
      for (const ix of majorNsX) {
        for (const dz of [-9.5, 9.5]) {
          const cw = new THREE.Mesh(SHARED_GEO.plane, crosswalkMat);
          cw.rotation.x = -Math.PI / 2;
          cw.scale.set(11.5, 3.4, 1);
          cw.position.set(ix, 0.025, ez + dz);
          this.root.add(cw);
        }
        for (const dx of [-9.5, 9.5]) {
          const cw = new THREE.Mesh(SHARED_GEO.plane, crosswalkMat);
          cw.rotation.x = -Math.PI / 2;
          cw.rotation.z = Math.PI / 2;
          cw.scale.set(11.5, 3.4, 1);
          cw.position.set(ix + dx, 0.025, ez);
          this.root.add(cw);
        }
      }
    }

    // City Block Sidewalk & Plaza Pads (Instanced across EVERY West & East block, zero overlap with roads!)
    const blockSpecs: Array<{
      cx: number;
      cz: number;
      w: number;
      d: number;
      isPark: boolean;
    }> = [];
    const xCols: Array<[number, number]> = [
      [-530, -471.5],
      [-458.5, -361.5],
      [-348.5, -242.0],
      [-228.0, -141.0],
      [-48.0, -7.75],
      [7.75, 103.5],
      [116.5, 208.0],
      [222.0, 323.5],
      [336.5, 438.5],
      [451.5, 520.0],
    ];
    const zRows: Array<[number, number]> = [];
    {
      let zCur = -880;
      for (const ew of ewStreets) {
        zRows.push([zCur, ew.z - ew.w * 0.5]);
        zCur = ew.z + ew.w * 0.5;
      }
      zRows.push([zCur, 830]);
    }
    xCols.forEach(([x0, x1], xi) => {
      zRows.forEach(([z0, z1], zi) => {
        const w = x1 - x0;
        const d = z1 - z0;
        if (w < 16 || d < 24) return;
        const cx = (x0 + x1) * 0.5;
        const cz = (z0 + z1) * 0.5;
        // Outer East/West foothill strips (except St. Pierre cliff plaza) stay natural green foothills with zero mountain-embedded buildings
        const isOuterFoothill = xi === 0 || xi === xCols.length - 1;
        const isPark =
          isOuterFoothill ||
          ((xi + zi * 3) % 9 === 2 &&
            w > 60 &&
            Math.abs(cz + 60) > 70 &&
            Math.abs(cz + 340) > 70 &&
            Math.abs(cz - 180) > 70);
        blockSpecs.push({ cx, cz, w, d, isPark });
      });
    });

    const sidewalkUnitGeo = makeTiledGroundGeo(1, 1, 5, 5);
    const blockSidewalkInst = new THREE.InstancedMesh(
      sidewalkUnitGeo,
      plazaMat,
      blockSpecs.length,
    );
    blockSidewalkInst.receiveShadow = true;
    const blockDummy = new THREE.Object3D();
    const parkBlocks: typeof blockSpecs = [];
    blockSpecs.forEach((b, idx) => {
      blockDummy.position.set(b.cx, 0.036, b.cz);
      blockDummy.scale.set(b.w, 1, b.d);
      blockDummy.updateMatrix();
      blockSidewalkInst.setMatrixAt(idx, blockDummy.matrix);
      if (b.isPark) parkBlocks.push(b);
    });
    this.root.add(blockSidewalkInst);

    if (parkBlocks.length > 0) {
      const parkInst = new THREE.InstancedMesh(
        makeTiledGroundGeo(1, 1, 3, 3),
        parkGrassMat,
        parkBlocks.length,
      );
      parkInst.receiveShadow = true;
      parkBlocks.forEach((pb, idx) => {
        blockDummy.position.set(pb.cx, 0.052, pb.cz);
        blockDummy.scale.set(Math.max(10, pb.w - 10), 1, Math.max(10, pb.d - 10));
        blockDummy.updateMatrix();
        parkInst.setMatrixAt(idx, blockDummy.matrix);
      });
      this.root.add(parkInst);
    }

    // Historic Cobblestone Bazaar Lane right inside Uzun Çarşı block (strictly between cross-streets)
    const carsiLane = new THREE.Mesh(makeTiledGroundGeo(11, 90, 1, 5), stoneRoadMat);
    carsiLane.position.set(18, 0.048, 0);
    carsiLane.receiveShadow = true;
    this.root.add(carsiLane);

    // 4. Five Full Arched Stone Bridges across the Asi River (connecting East & West Antakya)
    for (const bz of [620, 180, -60, -340, -700]) {
      const archBridge = buildFullAsiArchBridge(textures);
      archBridge.position.set(-88, -0.35, bz);
      this.root.add(archBridge);
    }

    // 5. Landmark Historic Monuments, Civic Institutions, Shopfronts & Living Plazas

    // A) Tarihi Uzun Çarşı Kemeri & Esnaf Atölyeleri (Block-aligned inside Uzun Çarşı Plaza)
    const carsiArch = buildMonumentModel('uzun_carsi', textures);
    carsiArch.position.set(0, 0, -96);
    this.root.add(carsiArch);
    this.colliders.push({ minX: -9.8, maxX: -7.9, minZ: -97.4, maxZ: -94.6 });
    this.colliders.push({ minX: 7.9, maxX: 9.8, minZ: -97.4, maxZ: -94.6 });
    this.customExclusions.push([-12, 12, -104, -88]);

    const centralWorkshop = buildArtisanWorkshop(textures);
    centralWorkshop.position.set(28, 0, -30);
    centralWorkshop.rotation.y = -Math.PI / 2;
    this.root.add(centralWorkshop);
    this.colliders.push({ minX: 23.8, maxX: 33.2, minZ: -36.5, maxZ: -23.5 });
    this.customExclusions.push([18, 38, -42, -18]);
    this.workAnchors.push(
      { pos: new THREE.Vector3(22.2, 0, -32.5), yaw: Math.PI / 2, label: 'Uzun Çarşı künefe ocağında' },
      { pos: new THREE.Vector3(22.2, 0, -28.5), yaw: Math.PI / 2, label: 'Uzun Çarşı bakır tezgâhında' },
      { pos: new THREE.Vector3(22.2, 0, -25.0), yaw: Math.PI / 2, label: 'Uzun Çarşı baharat dükkânında' },
    );

    const centralClock = buildStoneClockTower(textures);
    centralClock.position.set(17, 0, -44);
    this.root.add(centralClock);
    this.colliders.push({ minX: 14.8, maxX: 19.2, minZ: -46.2, maxZ: -41.8 });

    // B) Asi Kıyısı Çay & Kahve Bahçesi + 2 additional district cafés (cleanly inside blocks)
    const cafeSpecs: Array<{ pos: [number, number, number]; rotY: number; name: string }> = [
      { pos: [-34, 0, -34], rotY: Math.PI / 2, name: 'Asi Kafesi’nde' },
      { pos: [-210, 0, -310], rotY: Math.PI, name: 'Meclis Meydan Kafesi’nde' },
      { pos: [144, 0, 594], rotY: 0, name: 'Harbiye Yayla Kafesi’nde' },
    ];
    for (const cs of cafeSpecs) {
      const cafeBuilt = buildAntakyaCafePlaza(textures);
      cafeBuilt.group.position.set(...cs.pos);
      cafeBuilt.group.rotation.y = cs.rotY;
      this.root.add(cafeBuilt.group);
      cafeBuilt.group.updateMatrixWorld(true);
      for (const slot of cafeBuilt.seats) {
        const worldPos = slot.seatLocalPos.clone().applyMatrix4(cafeBuilt.group.matrixWorld);
        this.cafeSeatsWorld.push({
          pos: worldPos,
          yaw: slot.seatYaw + cs.rotY,
          cafeName: cs.name,
        });
      }
      this.colliders.push({
        minX: cs.pos[0] - 5.2,
        maxX: cs.pos[0] + 5.2,
        minZ: cs.pos[2] - 4.4,
        maxZ: cs.pos[2] + 4.4,
      });
      this.customExclusions.push([cs.pos[0] - 8, cs.pos[0] + 8, cs.pos[2] - 8, cs.pos[2] + 8]);
    }

    // C) Tarihi Antakya Evleri Mahallesi (West Quarter, strictly north & south of z=180 street)
    const mainHouse = buildMonumentModel('antakya_evi', textures);
    mainHouse.position.set(-212, 0, 152);
    mainHouse.rotation.y = Math.PI;
    this.root.add(mainHouse);
    this.colliders.push({ minX: -218, maxX: -206, minZ: 146, maxZ: 158 });
    this.homeAnchors.push(
      { pos: new THREE.Vector3(-204.5, 0, 150), yaw: -Math.PI / 2 },
      { pos: new THREE.Vector3(-204.5, 0, 154), yaw: -Math.PI / 2 },
    );

    const extraHouseCoords: Array<[number, number, number]> = [
      [-262, 152, 0],
      [-212, 208, Math.PI],
      [-262, 208, 0],
      [-212, 114, Math.PI],
      [-262, 114, 0],
      [-175, 212, Math.PI / 2],
    ];
    for (const [hx, hz, hry] of extraHouseCoords) {
      const house = buildMonumentModel('antakya_evi', textures);
      house.position.set(hx, 0, hz);
      house.rotation.y = hry;
      this.root.add(house);
      this.colliders.push({ minX: hx - 5.2, maxX: hx + 5.2, minZ: hz - 5.6, maxZ: hz + 5.6 });
      const frontOffset = hry === Math.PI ? 6.4 : hry === 0 ? -6.4 : 0;
      const sideOffset = hry === Math.PI / 2 ? -6.4 : 0;
      this.homeAnchors.push({
        pos: new THREE.Vector3(hx + frontOffset + sideOffset, 0, hz + (hry === Math.PI / 2 ? 0 : 1.5)),
        yaw: hry,
      });
    }

    // D) Tarihi Hatay Meclis Binası + Atatürk Anıtı + Hatay Büyükşehir Belediyesi + 6 Şubat Anıtı
    const parliament = buildMonumentModel('meclis_binasi', textures);
    parliament.position.set(-300, 0, -312);
    parliament.rotation.y = Math.PI;
    this.root.add(parliament);
    this.colliders.push({ minX: -306, maxX: -294, minZ: -319, maxZ: -305 });
    this.workAnchors.push(
      { pos: new THREE.Vector3(-291, 0, -314), yaw: -Math.PI / 2, label: 'Meclis Meydanı görevinde' },
      { pos: new THREE.Vector3(-291, 0, -309), yaw: -Math.PI / 2, label: 'Tarihi Meclis avlusunda çalışıyor' },
    );

    const ataturk = buildMonumentModel('ataturk_aniti', textures);
    ataturk.position.set(-260, 0, -314);
    ataturk.rotation.y = Math.PI;
    this.root.add(ataturk);
    this.colliders.push({ minX: -263, maxX: -257, minZ: -317, maxZ: -311 });

    // Hatay Kamu Kurum Binaları (Belediye, PTT, İtfaiye 110, 112 Acil Hastane, Polis 155, Jandarma 156)
    const civicPlacements: Array<{
      kind: HatayCivicKind;
      pos: [number, number, number];
      rotY: number;
      halfW: number;
      halfD: number;
      parked?: {
        vehicle: 'police' | 'jandarma' | 'ambulance' | 'fire_truck' | 'ptt_van';
        offset: [number, number];
        yaw: number;
      };
    }> = [
      {
        kind: 'belediye',
        pos: [-172, 0, -310],
        rotY: Math.PI,
        halfW: 9.2,
        halfD: 6.4,
      },
      {
        kind: 'ptt',
        pos: [-30, 0, -88],
        rotY: Math.PI / 2,
        halfW: 5.0,
        halfD: 6.4,
        parked: { vehicle: 'ptt_van', offset: [15.5, 0], yaw: 0 },
      },
      {
        kind: 'polis_karakol',
        pos: [32, 0, -88],
        rotY: -Math.PI / 2,
        halfW: 5.0,
        halfD: 6.4,
        parked: { vehicle: 'police', offset: [-16, 0], yaw: Math.PI },
      },
      {
        kind: 'jandarma',
        pos: [-264, 0, -88],
        rotY: Math.PI / 2,
        halfW: 5.0,
        halfD: 6.4,
        parked: { vehicle: 'jandarma', offset: [14, 0], yaw: 0 },
      },
      {
        kind: 'itfaiye',
        pos: [246, 0, -88],
        rotY: -Math.PI / 2,
        halfW: 5.6,
        halfD: 7.8,
        parked: { vehicle: 'fire_truck', offset: [-14, 0], yaw: Math.PI },
      },
      {
        kind: 'hastane',
        pos: [246, 0, -26],
        rotY: -Math.PI / 2,
        halfW: 5.4,
        halfD: 7.4,
        parked: { vehicle: 'ambulance', offset: [-14, 0], yaw: 0 },
      },
    ];
    for (const cp of civicPlacements) {
      const bld = buildHatayCivicLandmark(cp.kind, textures);
      bld.position.set(...cp.pos);
      bld.rotation.y = cp.rotY;
      this.root.add(bld);
      this.colliders.push({
        minX: cp.pos[0] - cp.halfW,
        maxX: cp.pos[0] + cp.halfW,
        minZ: cp.pos[2] - cp.halfD,
        maxZ: cp.pos[2] + cp.halfD,
      });
      this.customExclusions.push([
        cp.pos[0] - cp.halfW - 7,
        cp.pos[0] + cp.halfW + 7,
        cp.pos[2] - cp.halfD - 7,
        cp.pos[2] + cp.halfD + 7,
      ]);
      if (cp.parked) {
        const parkedRig = buildEmergencyCartoonVehicle(cp.parked.vehicle, textures);
        parkedRig.group.position.set(
          cp.pos[0] + cp.parked.offset[0],
          0.02,
          cp.pos[2] + cp.parked.offset[1],
        );
        parkedRig.group.rotation.y = cp.parked.yaw;
        this.root.add(parkedRig.group);
        this.parkedEmergencyRigs.push(parkedRig);
      }
    }

    // 6 Şubat Hatay Anıtı · 04:17 (Cumhuriyet Meydanı kuzey cephesi)
    const feb6Memorial = buildFeb6HatayMemorial(textures);
    feb6Memorial.position.set(-184, 0, -368);
    this.root.add(feb6Memorial);
    this.colliders.push({ minX: -189, maxX: -179, minZ: -373, maxZ: -363 });
    this.customExclusions.push([-196, -172, -380, -356]);

    // Hatay & Hatayspor Süslü Bulvar Kemerleri & Pankartları
    const garlandArches: Array<{
      pos: [number, number, number];
      rotY: number;
      title: string;
      subtitle: string;
      bgHex: string;
      accentHex: string;
    }> = [
      {
        pos: [0, 0, -76],
        rotY: 0,
        title: 'MEDENİYETLER ŞEHRİ ANTAKYA',
        subtitle: 'HOŞ GELDİNİZ · HATAY 31',
        bgHex: '#7f1d1d',
        accentHex: '#fbbf24',
      },
      {
        pos: [0, 0, -155],
        rotY: 0,
        title: 'BORDO BEYAZ HATAYSPOR',
        subtitle: 'ŞEHRİN GURURU · ANTAKYA',
        bgHex: '#881337',
        accentHex: '#ffffff',
      },
      {
        pos: [0, 0, 22],
        rotY: 0,
        title: 'TARİHİ UZUN ÇARŞI & KORDON',
        subtitle: 'KÜNEFE · BAHARAT · DEFNE',
        bgHex: '#92400e',
        accentHex: '#fde047',
      },
      {
        pos: [-210, 0, -340],
        rotY: Math.PI / 2,
        title: 'CUMHURİYET MEYDANI · ANTAKYA',
        subtitle: 'HATAY BÜYÜKŞEHİR & MECLİS',
        bgHex: '#1e3a8a',
        accentHex: '#fbbf24',
      },
      {
        pos: [215, 0, 120],
        rotY: 0,
        title: 'HABİB-İ NECCAR & HARBİYE YOLU',
        subtitle: 'ANTAKYA TARİH ROTASI',
        bgHex: '#065f46',
        accentHex: '#a7f3d0',
      },
    ];
    for (const ga of garlandArches) {
      const arch = buildHatayStreetGarlandArch(
        textures,
        ga.title,
        ga.subtitle,
        ga.bgHex,
        ga.accentHex,
      );
      arch.position.set(...ga.pos);
      arch.rotation.y = ga.rotY;
      this.root.add(arch);
    }

    // Antakya Cadde & Çarşı Dükkanları (Giyimciler, Ayakkabıcılar, Kafeler, Künefe, Baharat, Kitabevi)
    const shopPlacements: Array<{
      pos: [number, number, number];
      rotY: number;
      spec: ShopKioskSpec;
    }> = [
      {
        pos: [-12.8, 0, -18],
        rotY: Math.PI / 2,
        spec: {
          kind: 'giyim',
          title: 'ANTAKYA GİYİM & MODA',
          subtitle: 'İPEK · KETEN · YÖRESEL',
          bgHex: '#881337',
          accentHex: '#fda4af',
        },
      },
      {
        pos: [-12.8, 0, -38],
        rotY: Math.PI / 2,
        spec: {
          kind: 'ayakkabi',
          title: 'UZUN ÇARŞI AYAKKABICISI',
          subtitle: 'EL YAPIMI DERİ & YEMENİ',
          bgHex: '#78350f',
          accentHex: '#fcd34d',
        },
      },
      {
        pos: [-12.8, 0, -114],
        rotY: Math.PI / 2,
        spec: {
          kind: 'kafe',
          title: 'AFFAN KAHVESİ · 1913',
          subtitle: 'HAYTALI · TÜRK KAHVESİ',
          bgHex: '#1e3a8a',
          accentHex: '#fde047',
        },
      },
      {
        pos: [-12.8, 0, -134],
        rotY: Math.PI / 2,
        spec: {
          kind: 'baharat',
          title: 'ANTAKYA BAHARAT & KEBAP',
          subtitle: 'ZAHTER · İSOT · NAR EKŞİSİ',
          bgHex: '#991b1b',
          accentHex: '#fde047',
        },
      },
      {
        pos: [-12.8, 0, 18],
        rotY: Math.PI / 2,
        spec: {
          kind: 'baharat',
          title: 'DEFNE SABUNU & ZEYTİN',
          subtitle: 'DOĞAL GAR SABUNU · HATAY',
          bgHex: '#14532d',
          accentHex: '#bef264',
        },
      },
      {
        pos: [-12.8, 0, 36],
        rotY: Math.PI / 2,
        spec: {
          kind: 'kitap',
          title: 'KİTABEVİ & ANTAKYA ANILARI',
          subtitle: 'HATAY TARİHİ · KÜLTÜR',
          bgHex: '#312e81',
          accentHex: '#c4b5fd',
        },
      },
      {
        pos: [12.8, 0, -18],
        rotY: -Math.PI / 2,
        spec: {
          kind: 'kafe',
          title: 'HATAY KÜNEFE SARAYI',
          subtitle: 'KÖZDE KÜNEFE · ANTEPFISTIĞI',
          bgHex: '#b45309',
          accentHex: '#fef08a',
        },
      },
      {
        pos: [12.8, 0, -114],
        rotY: -Math.PI / 2,
        spec: {
          kind: 'giyim',
          title: 'ASİ BUTİK & KUMAŞ',
          subtitle: 'ANTAKYA TREND GİYİM',
          bgHex: '#701a75',
          accentHex: '#f0abfc',
        },
      },
      {
        pos: [12.8, 0, -134],
        rotY: -Math.PI / 2,
        spec: {
          kind: 'ayakkabi',
          title: 'TARİHİ YEMENİ & AYAKKABI',
          subtitle: 'ANTAKYA KUNDURA ATÖLYESİ',
          bgHex: '#3f6212',
          accentHex: '#fef08a',
        },
      },
      {
        pos: [12.8, 0, 18],
        rotY: -Math.PI / 2,
        spec: {
          kind: 'kafe',
          title: 'HARBİYE DEFNE KAFE',
          subtitle: 'ASİ MANZARALI KAHVE',
          bgHex: '#065f46',
          accentHex: '#6ee7b7',
        },
      },
      {
        pos: [12.8, 0, 36],
        rotY: -Math.PI / 2,
        spec: {
          kind: 'giyim',
          title: 'BORDO BEYAZ SPOR GİYİM',
          subtitle: 'HATAYSPOR TARAFTAR STORE',
          bgHex: '#7f1d1d',
          accentHex: '#ffffff',
        },
      },
      {
        pos: [-225, 0, -294],
        rotY: Math.PI,
        spec: {
          kind: 'kitap',
          title: 'MECLİS KİTAP & KAFE',
          subtitle: 'CUMHURİYET MEYDANI · ANTAKYA',
          bgHex: '#1e293b',
          accentHex: '#fbbf24',
        },
      },
      {
        pos: [-248, 0, 145],
        rotY: 0,
        spec: {
          kind: 'baharat',
          title: 'KONAK BAHARAT & İPEK',
          subtitle: 'TARİHİ ANTAKYA EVLERİ',
          bgHex: '#9a3412',
          accentHex: '#fde047',
        },
      },
      {
        pos: [196, 0, 152],
        rotY: Math.PI,
        spec: {
          kind: 'ayakkabi',
          title: 'HABİB-İ NECCAR AYAKKABICI',
          subtitle: 'ÇARŞI USTA İŞÇİLİK',
          bgHex: '#4c1d95',
          accentHex: '#ddd6fe',
        },
      },
    ];
    for (const sp of shopPlacements) {
      const kiosk = buildAntakyaShopKiosk(sp.spec, textures);
      kiosk.position.set(...sp.pos);
      kiosk.rotation.y = sp.rotY;
      this.root.add(kiosk);
      this.colliders.push({
        minX: sp.pos[0] - 3.6,
        maxX: sp.pos[0] + 3.6,
        minZ: sp.pos[2] - 3.6,
        maxZ: sp.pos[2] + 3.6,
      });
      this.customExclusions.push([
        sp.pos[0] - 9.5,
        sp.pos[0] + 9.5,
        sp.pos[2] - 8.0,
        sp.pos[2] + 8.0,
      ]);
    }

    for (const fx of [-276, -212, -14, 14]) {
      const flag = buildTurkishFlagPole(textures, 6.2, 2.5);
      flag.position.set(fx, 0, fx < -100 ? -324 : -78);
      this.root.add(flag);
    }

    // E) Habib-i Neccar Camii (East Quarter block [222..323] x [66..173])
    const habibi = buildMonumentModel('habibi_neccar', textures);
    habibi.position.set(244, 0, 152);
    this.root.add(habibi);
    this.colliders.push({ minX: 238, maxX: 250, minZ: 146, maxZ: 158 });

    const eastWorkshop = buildArtisanWorkshop(textures);
    eastWorkshop.position.set(184, 0, 154);
    eastWorkshop.rotation.y = Math.PI;
    this.root.add(eastWorkshop);
    this.colliders.push({ minX: 179, maxX: 189, minZ: 149, maxZ: 159 });
    this.workAnchors.push({
      pos: new THREE.Vector3(189, 0, 154),
      yaw: -Math.PI / 2,
      label: 'Habib-i Neccar esnaf çarşısında',
    });

    // F) St. Pierre Kilisesi (East Foothills block [452..520] x [-333..-206])
    const stPierre = buildMonumentModel('st_pierre', textures);
    stPierre.position.set(472, 0, -314);
    this.root.add(stPierre);
    this.colliders.push({ minX: 465, maxX: 479, minZ: -321, maxZ: -307 });

    // G) Harbiye Şelale & Yayla Parkı (South District z=+594..+690)
    const harbiyeFall = buildHarbiyeWaterfall(textures);
    harbiyeFall.position.set(172, 0, 658);
    harbiyeFall.rotation.y = -Math.PI * 0.15;
    this.root.add(harbiyeFall);
    this.colliders.push({ minX: 164, maxX: 180, minZ: 650, maxZ: 666 });

    const harbiyeTerrace = buildWaterfrontTerrace(textures, 0);
    harbiyeTerrace.position.set(-34, 0, 596);
    this.root.add(harbiyeTerrace);

    // Plaza Fountains, Künefe/Baharat Carts & Promenade Benches across Antakya
    const fountainCoords: Array<[number, number]> = [
      [15, -24],
      [-246, -320],
      [230, 134],
    ];
    for (const [fx, fz] of fountainCoords) {
      const fountain = buildAntakyaStoneFountain(textures);
      fountain.position.set(fx, 0, fz);
      this.root.add(fountain);
      this.colliders.push({ minX: fx - 2.3, maxX: fx + 2.3, minZ: fz - 2.3, maxZ: fz + 2.3 });
    }

    for (const [cx, cz, cry] of [
      [21, -46, -Math.PI / 4],
      [196, 166, Math.PI / 3],
      [126, 608, 0],
    ] as Array<[number, number, number]>) {
      const cart = buildKunefeSpiceCart(textures);
      cart.position.set(cx, 0, cz);
      cart.rotation.y = cry;
      this.root.add(cart);
      this.colliders.push({ minX: cx - 1.5, maxX: cx + 1.5, minZ: cz - 1.1, maxZ: cz + 1.1 });
    }

    for (const [bx, bz, bry] of [
      [-64, -44, Math.PI / 2],
      [-64, -76, Math.PI / 2],
      [-64, 155, Math.PI / 2],
      [-232, -326, 0],
      [-255, -326, 0],
      [135, 608, -Math.PI / 4],
    ] as Array<[number, number, number]>) {
      const bench = buildParkBench(textures);
      bench.position.set(bx, 0, bz);
      bench.rotation.y = bry;
      this.root.add(bench);
    }

    // H) Kuzey Bulvarı, Ulu Camii & Kaptan Paşa (North District south of z=-700 street)
    const uluCamii = buildMonumentModel('ulu_camii', textures);
    uluCamii.position.set(145, 0, -672);
    this.root.add(uluCamii);
    this.colliders.push({ minX: 139, maxX: 151, minZ: -678, maxZ: -666 });

    const kaptanPasa = buildMonumentModel('kaptan_pasa', textures);
    kaptanPasa.position.set(-170, 0, -672);
    kaptanPasa.rotation.y = Math.PI;
    this.root.add(kaptanPasa);
    this.colliders.push({ minX: -176, maxX: -164, minZ: -678, maxZ: -666 });

    // Detailed Roadside Stone Buildings & Bougainvillea Walls around outer boulevards
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const bz = -480 + i * 72;
      if (
        (bz > -170 && bz < 60) ||
        Math.abs(bz - 180) < 40 ||
        Math.abs(bz + 340) < 40
      ) {
        continue;
      }
      const bld = buildAntakyaBuilding(textures, i);
      bld.position.set(side * 24, 0, bz);
      if (side < 0) bld.rotation.y = Math.PI;
      this.root.add(bld);
      this.customExclusions.push([side * 24 - 12, side * 24 + 12, bz - 12, bz + 12]);

      if (i % 3 === 0) {
        const wall = buildBougainvilleaWall(textures, i % 2 === 0 ? 'producer' : 'civilizations');
        wall.position.set(side * 16, 0, bz + 16);
        this.root.add(wall);
      }
    }

    // 6. Dense Symmetric 2 KM Urban Fabric (Midrises + Cumbalı Houses + Park Blocks + Trees + Mountains)
    this.buildInstancedCityBackdrop(
      textures,
      hillMat,
      hillSnowMat,
      blockSpecs,
      parkBlocks,
    );

    // 7. Seven Landmark Photo Spots & Showcase Angles (aligned with clean plazas!)
    const spotSpecs: Array<{
      id: FreeRoamLandmarkId;
      center: [number, number, number];
      photoLookAt: [number, number, number];
      showcaseCamPos: [number, number, number];
      showcaseLookAt: [number, number, number];
      radius: number;
    }> = [
      {
        id: 'st_pierre',
        center: [458, 0, -314],
        photoLookAt: [472, 4.4, -314],
        showcaseCamPos: [446, 6.2, -300],
        showcaseLookAt: [472, 4.5, -314],
        radius: 16,
      },
      {
        id: 'meclis_binasi',
        center: [-284, 0, -314],
        photoLookAt: [-300, 4.8, -312],
        showcaseCamPos: [-268, 7.2, -298],
        showcaseLookAt: [-300, 4.8, -312],
        radius: 16,
      },
      {
        id: 'antakya_evi',
        center: [-196, 0, 152],
        photoLookAt: [-212, 3.8, 152],
        showcaseCamPos: [-184, 5.5, 168],
        showcaseLookAt: [-212, 3.6, 152],
        radius: 16,
      },
      {
        id: 'habibi_neccar',
        center: [228, 0, 152],
        photoLookAt: [244, 5.4, 152],
        showcaseCamPos: [212, 7.5, 168],
        showcaseLookAt: [244, 5.4, 152],
        radius: 16,
      },
      {
        id: 'uzun_carsi',
        center: [12, 0, -36],
        photoLookAt: [28, 3.2, -30],
        showcaseCamPos: [-6, 6.8, -22],
        showcaseLookAt: [20, 3.4, -38],
        radius: 18,
      },
      {
        id: 'antakya_kafe',
        center: [-24, 0, -34],
        photoLookAt: [-34, 2.0, -34],
        showcaseCamPos: [-12, 5.2, -18],
        showcaseLookAt: [-36, 2.2, -34],
        radius: 16,
      },
      {
        id: 'ataturk_aniti',
        center: [-246, 0, -316],
        photoLookAt: [-260, 4.0, -314],
        showcaseCamPos: [-234, 5.8, -300],
        showcaseLookAt: [-260, 3.8, -314],
        radius: 15,
      },
    ];

    for (const spec of spotSpecs) {
      const meta = FREE_ROAM_LANDMARKS.find((l) => l.id === spec.id)!;
      const ringMat = makeMat(new THREE.Color(meta.accentHex).getHex(), 0.3, 0.2, {
        emissive: new THREE.Color(meta.accentHex).getHex(),
        emissiveIntensity: 0.9,
        transparent: true,
        opacity: 0.78,
      });
      const ringMesh = new THREE.Mesh(SHARED_GEO.torus, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.scale.set(1.4, 1.4, 0.34);
      ringMesh.position.set(spec.center[0], 0.06, spec.center[2]);
      this.root.add(ringMesh);

      const camPos = new THREE.Vector3(...spec.showcaseCamPos);
      const lookAt = new THREE.Vector3(...spec.showcaseLookAt);

      this.landmarks.push({
        meta,
        center: new THREE.Vector3(...spec.center),
        photoLookAt: new THREE.Vector3(...spec.photoLookAt),
        showcaseCamPos: camPos,
        showcaseLookAt: lookAt,
        triggerRadius: spec.radius,
        ringMesh,
      });
      this.showcaseShots.push({
        title: meta.title,
        camPos,
        lookAt,
      });
      this.warpLocations.push({
        id: meta.id,
        title: meta.title,
        subtitle: meta.subtitle,
        accentHex: meta.accentHex,
        spectatorPos: new THREE.Vector3(spec.showcaseCamPos[0], 7.5, spec.showcaseCamPos[2] + 6),
        spectatorYaw: Math.atan2(
          -(spec.photoLookAt[0] - spec.showcaseCamPos[0]),
          -(spec.photoLookAt[2] - (spec.showcaseCamPos[2] + 6)),
        ),
        playerGroundPos: new THREE.Vector3(spec.center[0], 0, spec.center[2]),
      });
    }

    // Add 7 extra scenic & civic fast-travel points across the 2 KM expanse
    const extraWarps: Array<{
      id: string;
      title: string;
      subtitle: string;
      accentHex: string;
      spectatorPos: [number, number, number];
      lookAt: [number, number, number];
      groundPos: [number, number, number];
    }> = [
      {
        id: 'belediye_ptt',
        title: 'Hatay B. Belediyesi & PTT',
        subtitle: 'Cumhuriyet Meydanı & Merkez PTT Binası',
        accentHex: '#ef4444',
        spectatorPos: [-172, 12, -335],
        lookAt: [-172, 4, -310],
        groundPos: [-172, 0, -325],
      },
      {
        id: 'itfaiye_hastane',
        title: 'İtfaiye 110 & 112 Acil',
        subtitle: 'Hatay Büyükşehir İtfaiye & Sağlık Merkezi',
        accentHex: '#f97316',
        spectatorPos: [212, 12, -88],
        lookAt: [246, 4, -88],
        groundPos: [224, 0, -88],
      },
      {
        id: 'subat_aniti',
        title: '6 Şubat Hatay Anıtı (04:17)',
        subtitle: 'Unutmadık · Yeniden Doğuş Anıtı',
        accentHex: '#fbbf24',
        spectatorPos: [-184, 9, -346],
        lookAt: [-184, 4, -368],
        groundPos: [-184, 0, -356],
      },
      {
        id: 'harbiye_parki',
        title: 'Harbiye Şelale & Yayla Parkı',
        subtitle: 'Güney Yaylası · Çam Ormanları & Kafe',
        accentHex: '#34d399',
        spectatorPos: [130, 12, 665],
        lookAt: [148, 3, 594],
        groundPos: [132, 0, 610],
      },
      {
        id: 'ulu_camii_kuzey',
        title: 'Ulu Camii & Kuzey Bulvarı',
        subtitle: 'Kuzey Antakya · Tarihi Meydan',
        accentHex: '#a855f7',
        spectatorPos: [115, 11, -645],
        lookAt: [145, 5, -672],
        groundPos: [122, 0, -672],
      },
      {
        id: 'tas_kopru_asi',
        title: 'Taş Köprü & Asi Nehri',
        subtitle: '2 KM Nehir Hattı & Kordon',
        accentHex: '#0ea5e9',
        spectatorPos: [-65, 15, -18],
        lookAt: [-88, 2, -62],
        groundPos: [-68, 0, -60],
      },
      {
        id: 'genel_panorama',
        title: 'Antakya Panorama (Kuş Bakışı)',
        subtitle: '2 KM Şehir Manzarası Tepeden',
        accentHex: '#f59e0b',
        spectatorPos: [0, 72, 160],
        lookAt: [0, 2, -200],
        groundPos: [0, 0, -10],
      },
    ];
    for (const ew of extraWarps) {
      this.warpLocations.push({
        id: ew.id,
        title: ew.title,
        subtitle: ew.subtitle,
        accentHex: ew.accentHex,
        spectatorPos: new THREE.Vector3(...ew.spectatorPos),
        spectatorYaw: Math.atan2(
          -(ew.lookAt[0] - ew.spectatorPos[0]),
          -(ew.lookAt[2] - ew.spectatorPos[2]),
        ),
        playerGroundPos: new THREE.Vector3(...ew.groundPos),
      });
    }

    for (const w of this.warpLocations) {
      this.warpSpotsMeta.push({
        id: w.id,
        title: w.title,
        subtitle: w.subtitle,
        accentHex: w.accentHex,
      });
    }

    // Hero accent trees & street lanterns around central plazas (swapped to GLB when loaded)
    const heroTreeCoords: Array<[number, number, boolean]> = [
      [-14, -22, false],
      [14, -22, true],
      [-14, -105, true],
      [14, -105, false],
      [-65, -45, false],
      [-65, -80, true],
      [-218, -322, false],
      [205, 165, true],
      [128, 608, true],
      [158, 636, false],
    ];
    for (const [tx, tz, festive] of heroTreeCoords) {
      const slot = new THREE.Group();
      slot.position.set(tx, 0, tz);
      const tree = festive ? buildFestivePineTree(textures) : buildOliveTree(textures);
      slot.add(tree);
      this.root.add(slot);
      this.stylizedTreeSlots.push(slot);
    }

    for (const [lx, lz] of [
      [-12, -36],
      [12, -36],
      [-12, -84],
      [12, -84],
      [-64, -30],
      [-64, -90],
      [-232, -318],
      [204, 174],
    ] as Array<[number, number]>) {
      const slot = new THREE.Group();
      slot.position.set(lx, 0, lz);
      const pole = new THREE.Mesh(SHARED_GEO.cylinder, makeToonMat(0x1e293b));
      pole.scale.set(0.08, 4.4, 0.08);
      pole.position.y = 2.2;
      slot.add(pole);
      const bulb = new THREE.Mesh(
        SHARED_GEO.sphere,
        makeMat(0xfef08a, 0.2, 0.1, { emissive: 0xfde047, emissiveIntensity: 1.0 }),
      );
      bulb.scale.setScalar(0.24);
      bulb.position.y = 4.55;
      slot.add(bulb);
      this.root.add(slot);
      this.stylizedLanternSlots.push(slot);
    }

    enableShadows(this.root, false, true);
  }

  private buildInstancedCityBackdrop(
    textures: ProceduralTexturePack,
    hillMat: THREE.Material,
    hillSnowMat: THREE.Material,
    blockSpecs: Array<{ cx: number; cz: number; w: number; d: number; isPark: boolean }>,
    parkBlocks: Array<{ cx: number; cz: number; w: number; d: number; isPark: boolean }>,
  ): void {
    const dummy = new THREE.Object3D();

    // Exclusion boxes so dense city blocks frame every landmark, shopfront & civic building cleanly
    const exclusions: Array<[number, number, number, number]> = [
      // Merkez Uzun Çarşı, Atatürk Bulvarı Dükkanları & Asi Kafesi Plazası
      [-45, 42, -162, 54],
      // Cumhuriyet Meydanı, Meclis, Atatürk Anıtı, Hatay B. Belediyesi, 6 Şubat Anıtı
      [-328, -152, -382, -284],
      // Tarihi Antakya Evleri Mahallesi
      [-282, -162, 98, 232],
      // Habib-i Neccar Camii & Esnaf Atölyesi
      [168, 266, 134, 174],
      // St. Pierre Kilisesi
      [452, 496, -334, -292],
      // Harbiye Şelalesi, Park & Kafe
      [112, 205, 582, 692],
      // Kuzey Ulu Camii & Kaptan Paşa
      [126, 164, -690, -654],
      [-188, -152, -690, -654],
      ...this.customExclusions,
    ];
    const isNearLandmark = (x: number, z: number): boolean => {
      if (x > -128 && x < -58) return true;
      for (const [minX, maxX, minZ, maxZ] of exclusions) {
        if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) return true;
      }
      return false;
    };

    // 1A. Historic Cumbalı Antakya Stone Houses + 1B. Multi-Story Urban Midrise Apartments
    const historicGeos = createInstancedAntakyaBuildingGeos();
    const midriseGeos = createInstancedCityMidriseGeos();

    const historicMasonryMat = getToonTexMat(
      textures,
      'inst_antakya_masonry',
      () =>
        new THREE.MeshToonMaterial({
          map: textures.antakyaHouseTex,
          normalMap: textures.plasterWallNormal,
          normalScale: new THREE.Vector2(0.45, 0.45),
          color: 0xffffff,
        }),
    );
    const midriseMasonryMat = getToonTexMat(
      textures,
      'inst_antakya_midrise_masonry',
      () =>
        new THREE.MeshToonMaterial({
          map: textures.iskenderunFacadeTex,
          normalMap: textures.plasterWallNormal,
          normalScale: new THREE.Vector2(0.4, 0.4),
          color: 0xffffff,
        }),
    );
    const cumbaMat = getToonTexMat(
      textures,
      'inst_antakya_cumba',
      () =>
        new THREE.MeshToonMaterial({
          map: textures.woodTimberTex,
          color: 0xe6c79c,
        }),
    );
    const concreteTrimMat = getToonTexMat(
      textures,
      'inst_antakya_midrise_trim',
      () =>
        new THREE.MeshToonMaterial({
          map: textures.plasterWallTex,
          color: 0xd4c5b0,
        }),
    );
    const roofMat = getToonTexMat(
      textures,
      'inst_antakya_roof',
      () =>
        new THREE.MeshToonMaterial({
          map: textures.roofTileTex,
          normalMap: textures.roofTileNormal,
          normalScale: new THREE.Vector2(0.55, 0.55),
          color: 0xffffff,
        }),
    );
    const awningMat = getToonTexMat(
      textures,
      'inst_antakya_awning',
      () =>
        new THREE.MeshToonMaterial({
          map: textures.stripedAwningTex,
          color: 0xffffff,
        }),
    );

    type BldgPlacement = [number, number, number, number, number, number];
    const historicList: BldgPlacement[] = [];
    const midriseList: BldgPlacement[] = [];

    const pushBuilding = (x: number, z: number, sx: number, sz: number, rotY: number) => {
      if (x < -468 || x > 448) return;
      if (isNearLandmark(x, z)) return;
      const hash = Math.abs(Math.round(x * 13 + z * 29));
      // Historic quarters favor cumbalı stone houses; boulevards & West/East city blocks mix 4-7 floor midrises!
      const inHistoricZone =
        (x < -120 && z >= 40 && z <= 340) ||
        (x > -60 && x < 120 && z >= -210 && z <= 70) ||
        (x >= 110 && x <= 325 && z >= 50 && z <= 340);
      const isHistoric = inHistoricZone ? hash % 4 !== 0 : hash % 3 === 0;

      if (isHistoric) {
        const h = 8.2 + (hash % 5) * 1.1;
        historicList.push([x, z, sx, h, sz, rotY]);
      } else {
        // Taller urban skyline along Atatürk Bulvarı (|x| < 120) & Yenişehir West (-480..-220)
        const tallBonus = Math.abs(x) < 120 || (x > -470 && x < -220) ? 4.5 : 0;
        const h = 14.0 + (hash % 6) * 1.9 + tallBonus;
        midriseList.push([x, z, sx + 1.4, h, sz + 1.2, rotY]);
      }
    };

    for (const blk of blockSpecs) {
      if (blk.isPark) continue;
      const x0 = blk.cx - blk.w * 0.5;
      const x1 = blk.cx + blk.w * 0.5;
      const z0 = blk.cz - blk.d * 0.5;
      const z1 = blk.cz + blk.d * 0.5;

      // Narrow block between Asi Kordonu (-48) & Atatürk Bulvarı (-7.75): two tight back-to-back rows
      if (blk.w < 46) {
        for (let bz = z0 + 11; bz <= z1 - 11; bz += 20) {
          pushBuilding(x0 + 8.5, bz, 12.5, 15.5, -Math.PI / 2);
          pushBuilding(x1 - 8.5, bz, 12.5, 15.5, Math.PI / 2);
        }
        continue;
      }

      // Standard full urban city block: tight perimeter frontage on all 4 streets!
      const pitch = 20;
      for (let bx = x0 + 11; bx <= x1 - 11; bx += pitch) {
        pushBuilding(bx, z0 + 9.5, 15.5, 13.5, Math.PI);
        pushBuilding(bx, z1 - 9.5, 15.5, 13.5, 0);
      }
      for (let bz = z0 + 27; bz <= z1 - 27; bz += pitch) {
        pushBuilding(x0 + 9.5, bz, 14.5, 13.5, -Math.PI / 2);
        pushBuilding(x1 - 9.5, bz, 14.5, 13.5, Math.PI / 2);
      }

      // Inner courtyard apartments so large city blocks never look hollow from aerial spectator angles
      if (blk.w >= 76 && blk.d >= 76) {
        for (let ix = x0 + 32; ix <= x1 - 32; ix += 26) {
          for (let iz = z0 + 34; iz <= z1 - 34; iz += 30) {
            pushBuilding(ix, iz, 15.0, 14.0, (Math.round(ix + iz) % 2) * Math.PI);
          }
        }
      }
    }

    const wallTints = [
      new THREE.Color(0xf0dfc4),
      new THREE.Color(0xe6ccb0),
      new THREE.Color(0xecd4b6),
      new THREE.Color(0xdecab0),
      new THREE.Color(0xf0d6c2),
    ];
    const midriseTints = [
      new THREE.Color(0xe5d7c4),
      new THREE.Color(0xdcc5ab),
      new THREE.Color(0xe8d0bf),
      new THREE.Color(0xcfd9e2),
      new THREE.Color(0xebd4ba),
      new THREE.Color(0xdad0c2),
    ];
    const roofTints = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xf5cbb8),
      new THREE.Color(0xffdfd1),
    ];

    const addBuildingBatch = (
      list: BldgPlacement[],
      geos: ReturnType<typeof createInstancedAntakyaBuildingGeos>,
      mMat: THREE.Material,
      trimMat: THREE.Material,
      tints: THREE.Color[],
    ) => {
      if (list.length === 0) return;
      const mInst = new THREE.InstancedMesh(geos.masonryGeo, mMat, list.length);
      const cInst = new THREE.InstancedMesh(geos.cumbaGeo, trimMat, list.length);
      const rInst = new THREE.InstancedMesh(geos.roofGeo, roofMat, list.length);
      const aInst = new THREE.InstancedMesh(geos.awningGeo, awningMat, list.length);
      mInst.receiveShadow = true;
      for (let i = 0; i < list.length; i++) {
        const [hx, hz, sx, sy, sz, rotY] = list[i];
        dummy.position.set(hx, 0.036, hz);
        dummy.rotation.set(0, rotY, 0);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        mInst.setMatrixAt(i, dummy.matrix);
        cInst.setMatrixAt(i, dummy.matrix);
        rInst.setMatrixAt(i, dummy.matrix);
        aInst.setMatrixAt(i, dummy.matrix);
        mInst.setColorAt(i, tints[i % tints.length]);
        rInst.setColorAt(i, roofTints[i % roofTints.length]);
      }
      if (mInst.instanceColor) mInst.instanceColor.needsUpdate = true;
      if (rInst.instanceColor) rInst.instanceColor.needsUpdate = true;
      this.root.add(mInst);
      this.root.add(cInst);
      this.root.add(rInst);
      this.root.add(aInst);
    };

    addBuildingBatch(historicList, historicGeos, historicMasonryMat, cumbaMat, wallTints);
    addBuildingBatch(
      midriseList,
      midriseGeos,
      midriseMasonryMat,
      concreteTrimMat,
      midriseTints,
    );

    // 2. Olive, Cypress & Boulevard Trees across West, East, River Promenade & Parks (~650 instances)
    const isOnCrossStreetZ = (z: number): boolean => {
      for (const ewZ of [-790, -700, -570, -455, -340, -200, -60, 60, 180, 325, 470, 620, 745]) {
        if (Math.abs(z - ewZ) < 10.5) return true;
      }
      return false;
    };
    const trunkMat = makeToonMat(0x5b3f28);
    const canopyMat = makeToonMat(0x4c8c42);
    const canopyTopMat = makeToonMat(0x65a851);
    const treePositions: Array<[number, number, number]> = [];
    for (let z = -870; z <= 815; z += 36) {
      for (const tx of [-456, -346, -225, -118, -64, 9.5, 119, 224, 339, 454]) {
        const tz = z + (Math.abs(tx) % 19);
        if (isOnCrossStreetZ(tz)) continue;
        if (!isNearLandmark(tx, tz) || tx === -118 || tx === -64) {
          treePositions.push([tx, tz, 1.0 + (Math.abs(tx + z) % 3) * 0.14]);
        }
      }
    }
    for (const pb of parkBlocks) {
      for (let px = pb.cx - pb.w * 0.32; px <= pb.cx + pb.w * 0.32; px += 18) {
        for (let pz = pb.cz - pb.d * 0.32; pz <= pb.cz + pb.d * 0.32; pz += 18) {
          treePositions.push([px, pz, 1.12 + (Math.abs(Math.round(px + pz)) % 3) * 0.16]);
        }
      }
    }
    const tCount = treePositions.length;
    const trunksInst = new THREE.InstancedMesh(SHARED_GEO.cylinder, trunkMat, tCount);
    const canopiesInst = new THREE.InstancedMesh(SHARED_GEO.icosahedron, canopyMat, tCount);
    const topCanopiesInst = new THREE.InstancedMesh(SHARED_GEO.icosahedron, canopyTopMat, tCount);
    for (let i = 0; i < tCount; i++) {
      const [tx, tz, sc] = treePositions[i];
      dummy.position.set(tx, 1.45 * sc, tz);
      dummy.rotation.set(0, i * 0.6, 0);
      dummy.scale.set(0.26 * sc, 2.9 * sc, 0.26 * sc);
      dummy.updateMatrix();
      trunksInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tx, 3.35 * sc, tz);
      dummy.scale.set(1.7 * sc, 1.32 * sc, 1.7 * sc);
      dummy.updateMatrix();
      canopiesInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(tx + 0.15 * sc, 4.35 * sc, tz - 0.1 * sc);
      dummy.scale.set(1.18 * sc, 1.0 * sc, 1.18 * sc);
      dummy.updateMatrix();
      topCanopiesInst.setMatrixAt(i, dummy.matrix);
    }
    this.root.add(trunksInst);
    this.root.add(canopiesInst);
    this.root.add(topCanopiesInst);

    // 3. Street Lamps along BOTH West & East Avenues + River Promenades (~360 instances)
    const poleMat = makeToonMat(0x1e293b);
    const bulbMat = makeMat(0xfef9c3, 0.2, 0.1, {
      emissive: 0xfde047,
      emissiveIntensity: 0.9,
    });
    const lampCoords: Array<[number, number]> = [];
    for (let z = -860; z <= 810; z += 48) {
      for (const [lx, lz] of [
        [-363, z],
        [-244, z + 20],
        [-143, z],
        [-62, z + 12],
        [-9, z],
        [9, z + 24],
        [224, z],
      ] as Array<[number, number]>) {
        if (!isOnCrossStreetZ(lz)) lampCoords.push([lx, lz]);
      }
    }
    for (let x = -490; x <= 480; x += 65) {
      if (x > -125 && x < -55) continue;
      const onNsRoad = [-465, -355, -235, -135, -54, 0, 110, 215, 330, 445].some(
        (nx) => Math.abs(x - nx) < 10,
      );
      if (!onNsRoad) lampCoords.push([x, -331], [x, 189]);
    }
    const lCount = lampCoords.length;
    const polesInst = new THREE.InstancedMesh(SHARED_GEO.cylinder, poleMat, lCount);
    const bulbsInst = new THREE.InstancedMesh(SHARED_GEO.sphere, bulbMat, lCount);
    for (let i = 0; i < lCount; i++) {
      const [lx, lz] = lampCoords[i];
      dummy.position.set(lx, 2.5, lz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(0.08, 5.0, 0.08);
      dummy.updateMatrix();
      polesInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(lx, 5.1, lz);
      dummy.scale.setScalar(0.28);
      dummy.updateMatrix();
      bulbsInst.setMatrixAt(i, dummy.matrix);
    }
    this.root.add(polesInst);
    this.root.add(bulbsInst);

    // 4. Parked Cartoon Cars & Taxis lining residential & avenue curbs
    const parkedSpecs: Array<[number, number, number, 'taxi' | 'sedan' | 'suv' | 'pickup', number]> = [
      [-6.1, -130, 0, 'sedan', 0xdc2626],
      [6.1, -155, Math.PI, 'taxi', 0xf59e0b],
      [-6.1, 115, 0, 'pickup', 0x0284c7],
      [6.1, 240, Math.PI, 'suv', 0x059669],
      [-229.5, -245, 0, 'sedan', 0x1d4ed8],
      [-240.5, -135, Math.PI, 'taxi', 0xf59e0b],
      [-229.5, 125, 0, 'suv', 0x7c3aed],
      [-349.5, -120, 0, 'pickup', 0x15803d],
      [-360.5, 250, Math.PI, 'sedan', 0x0284c7],
      [-459.5, -270, 0, 'sedan', 0xdc2626],
      [115.5, -260, 0, 'taxi', 0xf59e0b],
      [220.5, 110, 0, 'suv', 0xb45309],
      [335.5, -120, Math.PI, 'sedan', 0x059669],
      [439.5, -260, 0, 'pickup', 0xc2410c],
      [-140.5, 255, Math.PI, 'sedan', 0xdc2626],
      [-49.5, 250, 0, 'taxi', 0xf59e0b],
    ];
    for (const [px, pz, pyaw, pKind, pCol] of parkedSpecs) {
      const parked = buildCartoonCityVehicle(pKind, textures, pCol);
      parked.group.position.set(px, 0.02, pz);
      parked.group.rotation.y = pyaw;
      this.root.add(parked.group);
      this.parkedCityRigs.push(parked);
    }

    // 5. Habib-i Neccar & Amanos Mountain Silhouettes cleanly framing the 2 KM Valley (no slope clipping)
    const peakCount = 28;
    const mountainInst = new THREE.InstancedMesh(SHARED_GEO.cone, hillMat, peakCount);
    const snowCapInst = new THREE.InstancedMesh(SHARED_GEO.cone, hillSnowMat, peakCount);
    for (let i = 0; i < peakCount; i++) {
      const eastSide = i < 14;
      const mx = eastSide ? 730 + (i % 3) * 85 : -740 - (i % 3) * 85;
      const mz = -880 + (i % 14) * 132;
      const h = 88 + ((i * 23) % 62);
      const r = 138 + ((i * 19) % 52);

      dummy.position.set(mx, h * 0.45, mz);
      dummy.rotation.set(0, i * 0.5, 0);
      dummy.scale.set(r, h, r);
      dummy.updateMatrix();
      mountainInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(mx, h * 0.78, mz);
      dummy.scale.set(r * 0.36, h * 0.28, r * 0.36);
      dummy.updateMatrix();
      snowCapInst.setMatrixAt(i, dummy.matrix);
    }
    this.root.add(mountainInst);
    this.root.add(snowCapInst);
  }

  /**
   * 2 KM Antakya Bulvarları & Taş Köprüler üzerinde canlı hareket eden dolmuş, taksi ve şehir trafiği
   */
  private buildCityTraffic(textures: ProceduralTexturePack): void {
    const routes: THREE.Vector3[][] = [
      // Hat 1: Merkez Atatürk Bulvarı (kuzey-güney ana arter)
      [
        new THREE.Vector3(3.8, 0, -760),
        new THREE.Vector3(3.8, 0, 720),
        new THREE.Vector3(-3.8, 0, 720),
        new THREE.Vector3(-3.8, 0, -760),
      ],
      // Hat 2: Doğu Asi Kordonu + Batı Asi Kordonu + Taş Köprüler Ringi
      [
        new THREE.Vector3(-51.5, 0, -340),
        new THREE.Vector3(-51.5, 0, 180),
        new THREE.Vector3(-135, 0, 180),
        new THREE.Vector3(-135, 0, -340),
      ],
      // Hat 3: Cumhuriyet Meydanı - St. Pierre Doğu-Batı Bulvarı
      [
        new THREE.Vector3(-465, 0, -337),
        new THREE.Vector3(445, 0, -337),
        new THREE.Vector3(445, 0, -343),
        new THREE.Vector3(-465, 0, -343),
      ],
      // Hat 4: Merkez - Taş Köprü - Batı Konaklar - Habib-i Neccar Çemberi
      [
        new THREE.Vector3(330, 0, -60),
        new THREE.Vector3(-355, 0, -60),
        new THREE.Vector3(-355, 0, 183),
        new THREE.Vector3(330, 0, 183),
      ],
      // Hat 5: Harbiye Güney Bulvarı + Asi Köprüsü
      [
        new THREE.Vector3(-355, 0, 617),
        new THREE.Vector3(330, 0, 617),
        new THREE.Vector3(330, 0, 623),
        new THREE.Vector3(-355, 0, 623),
      ],
      // Hat 6: Kuzey Ulu Camii - Kaptan Paşa Loop
      [
        new THREE.Vector3(-465, 0, -697),
        new THREE.Vector3(445, 0, -697),
        new THREE.Vector3(445, 0, -703),
        new THREE.Vector3(-465, 0, -703),
      ],
      // Hat 7: Batı Antakya Yenişehir & Çevre Bulvarı Loop
      [
        new THREE.Vector3(-462, 0, -700),
        new THREE.Vector3(-462, 0, 620),
        new THREE.Vector3(-235, 0, 620),
        new THREE.Vector3(-235, 0, -700),
      ],
      // Hat 8: Doğu Antakya Saray & Kurtuluş Bulvarları Loop
      [
        new THREE.Vector3(110, 0, -700),
        new THREE.Vector3(110, 0, 620),
        new THREE.Vector3(330, 0, 620),
        new THREE.Vector3(330, 0, -700),
      ],
    ];

    const sedanColors = [0xdc2626, 0x0284c7, 0x059669, 0xb45309, 0x7c3aed];

    for (let i = 0; i < 36; i++) {
      const route = routes[i % routes.length];
      const kind: AnimatedVehicleRig['kind'] =
        i % 3 === 0
          ? 'dolmus'
          : i % 3 === 1
            ? 'taxi'
            : i % 6 === 2
              ? 'suv'
              : i % 6 === 5
                ? 'pickup'
                : 'sedan';

      let rig: EmergencyVehicleRig;
      if (kind === 'dolmus') {
        const group = new THREE.Group();
        const bodySlot = new THREE.Group();
        const mesh = buildObstacleModel('dolmus', textures, 'antakya');
        bodySlot.add(mesh);
        group.add(bodySlot);
        rig = {
          group,
          wheels: (mesh.userData.dolmusWheels as THREE.Object3D[]) ?? [],
          bodySlot,
          kind: 'dolmus',
        };
      } else {
        rig = buildCartoonCityVehicle(
          kind,
          textures,
          sedanColors[i % sedanColors.length],
        );
      }

      const startWp = i % route.length;
      const nextWp = (startWp + 1) % route.length;
      const t = ((i * 0.37) % 0.85) + 0.08;
      const pos = new THREE.Vector3().lerpVectors(route[startWp], route[nextWp], t);
      const dx = route[nextWp].x - route[startWp].x;
      const dz = route[nextWp].z - route[startWp].z;
      const yaw = Math.atan2(dx, dz);

      rig.group.position.copy(pos);
      rig.group.rotation.y = yaw;
      this.root.add(rig.group);

      this.trafficAgents.push({
        rig,
        waypoints: route,
        waypointIdx: nextWp,
        speed: kind === 'dolmus' ? 11.5 : kind === 'taxi' ? 14.5 : 13.0,
        pos,
        yaw,
      });
    }

    // Devriye Gezen Polis 155, Jandarma 156, Motorlu Yunus Polisleri, İtfaiye 110, 112 Ambulans & PTT Kargo
    const patrolSpecs: Array<{
      kind: 'yunus' | 'police' | 'jandarma' | 'ambulance' | 'fire_truck' | 'ptt_van';
      routeIdx: number;
      t: number;
      speed: number;
    }> = [
      { kind: 'yunus', routeIdx: 0, t: 0.14, speed: 17.5 },
      { kind: 'yunus', routeIdx: 0, t: 0.62, speed: 17.5 },
      { kind: 'yunus', routeIdx: 1, t: 0.32, speed: 17.0 },
      { kind: 'yunus', routeIdx: 2, t: 0.45, speed: 17.8 },
      { kind: 'yunus', routeIdx: 3, t: 0.22, speed: 17.2 },
      { kind: 'yunus', routeIdx: 7, t: 0.55, speed: 17.5 },
      { kind: 'police', routeIdx: 0, t: 0.35, speed: 15.5 },
      { kind: 'police', routeIdx: 2, t: 0.18, speed: 15.5 },
      { kind: 'police', routeIdx: 3, t: 0.72, speed: 15.2 },
      { kind: 'police', routeIdx: 5, t: 0.42, speed: 15.5 },
      { kind: 'jandarma', routeIdx: 4, t: 0.28, speed: 15.0 },
      { kind: 'jandarma', routeIdx: 6, t: 0.65, speed: 15.0 },
      { kind: 'jandarma', routeIdx: 2, t: 0.82, speed: 15.0 },
      { kind: 'ambulance', routeIdx: 0, t: 0.48, speed: 16.0 },
      { kind: 'ambulance', routeIdx: 7, t: 0.19, speed: 16.0 },
      { kind: 'fire_truck', routeIdx: 3, t: 0.44, speed: 14.5 },
      { kind: 'fire_truck', routeIdx: 7, t: 0.81, speed: 14.5 },
      { kind: 'ptt_van', routeIdx: 1, t: 0.74, speed: 13.0 },
    ];
    for (let i = 0; i < patrolSpecs.length; i++) {
      const ps = patrolSpecs[i];
      const route = routes[ps.routeIdx % routes.length];
      const rig =
        ps.kind === 'yunus'
          ? buildYunusPoliceMotorcycle(textures)
          : buildEmergencyCartoonVehicle(ps.kind, textures);
      const startWp = i % route.length;
      const nextWp = (startWp + 1) % route.length;
      const pos = new THREE.Vector3().lerpVectors(route[startWp], route[nextWp], ps.t);
      const dx = route[nextWp].x - route[startWp].x;
      const dz = route[nextWp].z - route[startWp].z;
      const yaw = Math.atan2(dx, dz);

      rig.group.position.copy(pos);
      rig.group.rotation.y = yaw;
      this.root.add(rig.group);
      this.trafficAgents.push({
        rig,
        waypoints: route,
        waypointIdx: nextWp,
        speed: ps.speed,
        pos,
        yaw,
      });
    }

    // Yaya Devriye Gezen Polis, Jandarma ve Hatay Büyükşehir Zabıtası
    const footSpecs: Array<{
      role: 'polis' | 'jandarma' | 'zabita';
      waypoints: THREE.Vector3[];
      label: string;
    }> = [
      {
        role: 'polis',
        waypoints: [
          new THREE.Vector3(10.2, 0, -24),
          new THREE.Vector3(10.2, 0, -96),
          new THREE.Vector3(-10.2, 0, -96),
          new THREE.Vector3(-10.2, 0, -24),
        ],
        label: 'Atatürk Bulvarı Polis Devriyesi',
      },
      {
        role: 'zabita',
        waypoints: [
          new THREE.Vector3(11.0, 0, 12),
          new THREE.Vector3(11.0, 0, 44),
          new THREE.Vector3(-11.0, 0, 44),
          new THREE.Vector3(-11.0, 0, 12),
        ],
        label: 'Hatay Büyükşehir Zabıta',
      },
      {
        role: 'jandarma',
        waypoints: [
          new THREE.Vector3(-254, 0, -326),
          new THREE.Vector3(-174, 0, -326),
          new THREE.Vector3(-174, 0, -354),
          new THREE.Vector3(-254, 0, -354),
        ],
        label: 'Cumhuriyet Meydanı Jandarma',
      },
      {
        role: 'polis',
        waypoints: [
          new THREE.Vector3(-190, 0, 136),
          new THREE.Vector3(-190, 0, 166),
          new THREE.Vector3(-238, 0, 166),
          new THREE.Vector3(-238, 0, 136),
        ],
        label: 'Tarihi Antakya Evleri Devriyesi',
      },
      {
        role: 'zabita',
        waypoints: [
          new THREE.Vector3(222, 0, 138),
          new THREE.Vector3(236, 0, 166),
          new THREE.Vector3(198, 0, 166),
          new THREE.Vector3(198, 0, 138),
        ],
        label: 'Habib-i Neccar Zabıta',
      },
      {
        role: 'jandarma',
        waypoints: [
          new THREE.Vector3(-248, 0, -74),
          new THREE.Vector3(-248, 0, -104),
          new THREE.Vector3(-272, 0, -104),
          new THREE.Vector3(-272, 0, -74),
        ],
        label: 'Jandarma Karakol Devriyesi',
      },
    ];
    for (const fs of footSpecs) {
      const officer = buildPatrolOfficerMesh(fs.role, fs.waypoints, fs.label);
      this.root.add(officer.group);
      this.footPatrols.push(officer);
    }
  }

  public applyWorldGlbTemplates(templates: {
    dolmusVanTemplate?: (() => THREE.Group) | null;
    treeTemplate?: (() => THREE.Group) | null;
    lanternTemplate?: (() => THREE.Group) | null;
    policeCarTemplate?: (() => THREE.Group) | null;
    ambulanceVanTemplate?: (() => THREE.Group) | null;
    fireTruckTemplate?: (() => THREE.Group) | null;
    taxiCarTemplate?: (() => THREE.Group) | null;
    sedanCarTemplate?: (() => THREE.Group) | null;
    suvCarTemplate?: (() => THREE.Group) | null;
    pickupTruckTemplate?: (() => THREE.Group) | null;
    deliveryVanTemplate?: (() => THREE.Group) | null;
  }): void {
    if (this.disposed) return;

    const hydrateRig = (rig: EmergencyVehicleRig): void => {
      if (rig.emergencyKind) {
        if (rig.emergencyKind === 'yunus') return;
        const tpl =
          rig.emergencyKind === 'police'
            ? templates.policeCarTemplate
            : rig.emergencyKind === 'jandarma'
              ? templates.suvCarTemplate
              : rig.emergencyKind === 'ambulance'
                ? templates.ambulanceVanTemplate
                : rig.emergencyKind === 'fire_truck'
                  ? templates.fireTruckTemplate
                  : templates.deliveryVanTemplate;
        if (tpl) {
          hydrateEmergencyVehicleWithGlb(rig, rig.emergencyKind, tpl(), this.textures);
        }
        return;
      }

      if (rig.kind === 'dolmus') {
        if (!templates.dolmusVanTemplate) return;
        const vanMesh = buildStylizedDolmusWithVan(
          templates.dolmusVanTemplate(),
          this.textures,
          'antakya',
        );
        rig.bodySlot.clear();
        rig.bodySlot.add(vanMesh);
        rig.wheels = (vanMesh.userData.dolmusWheels as THREE.Object3D[]) ?? [];
        return;
      }

      const cityTpl =
        rig.kind === 'taxi'
          ? templates.taxiCarTemplate
          : rig.kind === 'suv'
            ? templates.suvCarTemplate
            : rig.kind === 'pickup'
              ? templates.pickupTruckTemplate
              : templates.sedanCarTemplate;
      if (cityTpl) {
        const built = buildCityVehicleWithGlb(
          rig.kind,
          cityTpl(),
          this.textures,
          rig.paintHex ?? 0x2563eb,
        );
        rig.bodySlot.clear();
        rig.bodySlot.add(built.bodyGroup);
        rig.wheels = built.wheels;
      }
    };

    for (const car of this.trafficAgents) {
      hydrateRig(car.rig);
    }
    for (const parked of this.parkedCityRigs) {
      hydrateRig(parked);
    }
    for (const parkedEm of this.parkedEmergencyRigs) {
      hydrateRig(parkedEm);
    }

    if (templates.treeTemplate) {
      for (let i = 0; i < this.stylizedTreeSlots.length; i++) {
        const slot = this.stylizedTreeSlots[i];
        slot.clear();
        const clone = templates.treeTemplate();
        clone.scale.setScalar(1.42 + (i % 3) * 0.14);
        clone.rotation.y = i * 1.1;
        slot.add(clone);
      }
    }

    if (templates.lanternTemplate) {
      for (const slot of this.stylizedLanternSlots) {
        slot.clear();
        const clone = templates.lanternTemplate();
        clone.scale.setScalar(1.32);
        slot.add(clone);
      }
    }
  }

  private async hydrateCharacterGlbModels(textures: ProceduralTexturePack): Promise<void> {
    const jobs: Array<{ id: CharacterId; rig: CharacterRig; outfit: OutfitId }> = [];
    for (const npc of this.npcs) {
      jobs.push({
        id: npc.id,
        rig: npc.rig,
        outfit: this.npcOutfitById.get(npc.id) ?? 'antakya_velvet',
      });
    }
    for (const vNpc of this.titleVignetteNpcs) {
      jobs.push({
        id: vNpc.id,
        rig: vNpc.rig,
        outfit: this.npcOutfitById.get(vNpc.id) ?? 'holiday_knit',
      });
    }

    // Load in batches of 4 so the browser frame stays responsive while hydrating all 26 models
    const batchSize = 4;
    for (let i = 0; i < jobs.length; i += batchSize) {
      if (this.disposed) return;
      const batch = jobs.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (job) => {
          const res = await loadCharacter(job.id, {
            textures,
            targetRig: job.rig,
            cartoonToon: true,
            shouldAbort: () => this.disposed,
          });
          if (!this.disposed && res.source === 'glb') {
            job.rig.applyOutfit(job.outfit);
          }
        }),
      );
    }
  }

  private buildAllRosterNpcs(textures: ProceduralTexturePack): void {
    const shadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.46,
    });

    CHARACTERS.forEach((charCfg, idx) => {
      const outfit = OUTFIT_ROTATION[idx % OUTFIT_ROTATION.length];
      this.npcOutfitById.set(charCfg.id, outfit);
      const rig = buildCharacterById(charCfg.id, textures);
      rig.applyOutfit(outfit);
      rig.skateboard.visible = false;
      rig.auraMesh.visible = false;
      rig.shieldMesh.visible = false;
      rig.magnetRing.visible = false;

      const { group: cameraProp, flashMesh } = buildMiniCameraProp();
      rig.root.add(cameraProp);
      cameraProp.position.set(0.24, 1.32, -0.34);

      const shadow = new THREE.Mesh(SHARED_GEO.plane, shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.scale.setScalar(1.35);

      const homeAnchor = this.homeAnchors[idx % this.homeAnchors.length] ?? {
        pos: new THREE.Vector3(-208, 0, 180),
        yaw: -Math.PI / 2,
      };
      const workAnchor = this.workAnchors[idx % this.workAnchors.length] ?? {
        pos: new THREE.Vector3(23, 0, -60),
        yaw: Math.PI / 2,
        label: 'Uzun Çarşı atölyesinde',
      };

      const photoSpotIdx = idx % this.landmarks.length;
      const photoSpot = this.landmarks[photoSpotIdx];
      const angle = ((idx % 5) - 2) * 0.42;
      const photoPos = new THREE.Vector3(
        photoSpot.center.x + Math.sin(angle) * 3.0,
        0,
        photoSpot.center.z + Math.cos(angle) * 3.0,
      );
      const photoYaw = Math.atan2(
        -(photoSpot.photoLookAt.x - photoPos.x),
        -(photoSpot.photoLookAt.z - photoPos.z),
      );

      // District-wide stroll routes across the 2 KM map (aligned cleanly with plazas & sidewalks)
      const strollRoutes: THREE.Vector3[][] = [
        [
          new THREE.Vector3(-9.5, 0, -45),
          new THREE.Vector3(-26, 0, -34),
          new THREE.Vector3(9.5, 0, -40),
          new THREE.Vector3(9.5, 0, -120),
        ],
        [
          new THREE.Vector3(-190, 0, -326),
          new THREE.Vector3(-275, 0, -326),
          new THREE.Vector3(-240, 0, -298),
          new THREE.Vector3(-175, 0, -356),
        ],
        [
          new THREE.Vector3(-195, 0, 146),
          new THREE.Vector3(-245, 0, 160),
          new THREE.Vector3(-175, 0, 162),
          new THREE.Vector3(-220, 0, 132),
        ],
        [
          new THREE.Vector3(205, 0, 148),
          new THREE.Vector3(230, 0, 134),
          new THREE.Vector3(195, 0, 164),
          new THREE.Vector3(232, 0, 164),
        ],
        [
          new THREE.Vector3(454, 0, -324),
          new THREE.Vector3(454, 0, -298),
          new THREE.Vector3(464, 0, -296),
          new THREE.Vector3(458, 0, -326),
        ],
        [
          new THREE.Vector3(120, 0, 602),
          new THREE.Vector3(165, 0, 602),
          new THREE.Vector3(152, 0, 642),
          new THREE.Vector3(124, 0, 636),
        ],
        [
          new THREE.Vector3(125, 0, -680),
          new THREE.Vector3(158, 0, -660),
          new THREE.Vector3(-148, 0, -672),
          new THREE.Vector3(9.5, 0, -682),
        ],
      ];
      const strollWaypoints = strollRoutes[idx % strollRoutes.length];

      // Start NPCs distributed around their current initial routine location so all 7 districts look alive on frame 1!
      const isCentralNeighbor = charCfg.id === 'busra' || charCfg.id === 'hakan';
      const phaseOffset =
        charCfg.id === 'busra'
          ? 0.62
          : charCfg.id === 'hakan'
            ? 0.59
            : (idx / CHARACTERS.length) * 0.96;
      const p = (this.dayCycleTime + phaseOffset) % 1;
      let initPos = homeAnchor.pos.clone();
      let initYaw = homeAnchor.yaw;
      if (isCentralNeighbor) {
        const centralPos =
          charCfg.id === 'busra'
            ? new THREE.Vector3(3.8, 0, -44.2)
            : new THREE.Vector3(-4.2, 0, -46.0);
        const centralYaw = Math.atan2(-(0 - centralPos.x), -(-40 - centralPos.z));
        initPos = centralPos;
        initYaw = centralYaw;
      } else if (p >= 0.16 && p < 0.38) {
        initPos = workAnchor.pos.clone().add(new THREE.Vector3((idx % 3) * 1.4, 0, ((idx + 1) % 3) * 1.4));
        initYaw = workAnchor.yaw;
      } else if (p >= 0.38 && p < 0.58) {
        const seat = this.cafeSeatsWorld[idx % Math.max(1, this.cafeSeatsWorld.length)];
        if (seat) {
          initPos = seat.pos.clone();
          initYaw = seat.yaw;
        }
      } else if (p >= 0.58 && p < 0.78) {
        initPos = photoPos.clone();
        initYaw = photoYaw;
      } else if (p >= 0.78) {
        initPos = strollWaypoints[0].clone();
      }

      rig.root.position.copy(initPos);
      this.root.add(rig.root);
      this.root.add(shadow);

      this.npcs.push({
        id: charCfg.id,
        name: charCfg.name,
        rig,
        shadow,
        cameraProp,
        flashMesh,
        pos: initPos,
        yaw: initYaw,
        walkPhase: idx * 0.9,
        phaseOffset,
        speed: 2.2 + (idx % 5) * 0.18,
        routine: 'stroll',
        isMoving: false,
        isSeated: false,
        flashTimer: 0,
        flashCooldown: 1.4 + idx * 0.35,
        statusText: `${charCfg.name} Antakya’da geziyor`,
        districtTitle: resolveAntakyaDistrictTitle(initPos),
        targets: {
          homePos: homeAnchor.pos.clone().add(new THREE.Vector3((idx % 3) * 1.3 - 1.3, 0, (idx % 2) * 1.3)),
          homeYaw: homeAnchor.yaw,
          workPos: workAnchor.pos.clone().add(new THREE.Vector3((idx % 3) * 1.2 - 1.2, 0, ((idx + 1) % 3) * 1.2 - 1.2)),
          workYaw: workAnchor.yaw,
          cafeSeatIndex: idx % Math.max(1, this.cafeSeatsWorld.length),
          strollWaypoints,
          photoSpotIndex: photoSpotIdx,
          photoPos,
          photoYaw,
        },
        waypointIdx: idx % strollWaypoints.length,
      });
    });
  }

  private buildTitleShowcaseVignette(textures: ProceduralTexturePack): void {
    const houseTerrace = buildWaterfrontTerrace(textures, 11.4, 13.0);
    houseTerrace.position.set(-18.5, 0, -16);
    this.showcaseVignetteGroup.add(houseTerrace);

    const antakyaHouse = buildMonumentModel('antakya_evi', textures);
    antakyaHouse.position.set(-18.5, 0, -16);
    antakyaHouse.rotation.y = Math.PI;
    this.showcaseVignetteGroup.add(antakyaHouse);

    const cafe = buildAntakyaCafePlaza(textures);
    cafe.group.position.set(17.5, 0, -24);
    this.showcaseVignetteGroup.add(cafe.group);
    cafe.group.updateMatrixWorld(true);

    const meclisTerrace = buildWaterfrontTerrace(textures, 10.6, 15.2);
    meclisTerrace.position.set(-19.6, 0, -44);
    this.showcaseVignetteGroup.add(meclisTerrace);

    const meclis = buildMonumentModel('meclis_binasi', textures);
    meclis.position.set(-19.5, 0, -44);
    meclis.rotation.y = Math.PI;
    this.showcaseVignetteGroup.add(meclis);

    const meclisBridge = buildMeclisStoneBridge(textures, 9.0);
    meclisBridge.position.set(-11.05, 0, -44);
    this.showcaseVignetteGroup.add(meclisBridge);

    const stPierre = buildMonumentModel('st_pierre', textures);
    stPierre.position.set(19.0, 0, -52);
    this.showcaseVignetteGroup.add(stPierre);

    const vignetteConfigs: Array<{
      id: CharacterId;
      outfit: OutfitId;
      pos: THREE.Vector3;
      yaw: number;
      mode: 'cafe' | 'home' | 'photo';
    }> = [
      {
        id: 'busra',
        outfit: 'antakya_velvet',
        pos: cafe.seats[0]
          ? cafe.seats[0].seatLocalPos.clone().applyMatrix4(cafe.group.matrixWorld)
          : new THREE.Vector3(14.7, 0.28, -28),
        yaw: cafe.seats[0]?.seatYaw ?? Math.PI,
        mode: 'cafe',
      },
      {
        id: 'mehmet',
        outfit: 'kunefe_amber',
        pos: cafe.seats[1]
          ? cafe.seats[1].seatLocalPos.clone().applyMatrix4(cafe.group.matrixWorld)
          : new THREE.Vector3(14.7, 0.28, -26),
        yaw: cafe.seats[1]?.seatYaw ?? 0,
        mode: 'cafe',
      },
      {
        id: 'rumeysa',
        outfit: 'harbiye_emerald',
        pos: new THREE.Vector3(-12.6, 0, -16.2),
        yaw: -Math.PI / 2,
        mode: 'home',
      },
      {
        id: 'zeynep',
        outfit: 'royal_gold',
        pos: new THREE.Vector3(11.4, 0, -51.5),
        yaw: -Math.PI / 2,
        mode: 'photo',
      },
    ];

    const shadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.44,
    });

    vignetteConfigs.forEach((cfg, idx) => {
      this.npcOutfitById.set(cfg.id, cfg.outfit);
      const rig = buildCharacterById(cfg.id, textures);
      rig.applyOutfit(cfg.outfit);
      rig.skateboard.visible = false;
      rig.auraMesh.visible = false;
      rig.shieldMesh.visible = false;
      rig.magnetRing.visible = false;
      rig.root.position.copy(cfg.pos);
      rig.root.rotation.set(0, cfg.yaw, 0);

      const { group: cameraProp, flashMesh } = buildMiniCameraProp();
      rig.root.add(cameraProp);
      cameraProp.position.set(0.24, 1.32, -0.34);

      const shadow = new THREE.Mesh(SHARED_GEO.plane, shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.scale.setScalar(1.3);
      shadow.position.set(cfg.pos.x, 0.025, cfg.pos.z);

      this.showcaseVignetteGroup.add(rig.root);
      this.showcaseVignetteGroup.add(shadow);

      this.titleVignetteNpcs.push({
        id: cfg.id,
        name: cfg.id,
        rig,
        shadow,
        cameraProp,
        flashMesh,
        pos: cfg.pos.clone(),
        yaw: cfg.yaw,
        walkPhase: idx * 1.4,
        phaseOffset: idx * 0.25,
        speed: 0,
        routine: cfg.mode,
        isMoving: false,
        isSeated: cfg.mode === 'cafe',
        flashTimer: 0,
        flashCooldown: 2.2 + idx * 0.7,
        statusText: '',
        districtTitle: 'Tarihi Merkez',
        targets: {
          homePos: cfg.pos.clone(),
          homeYaw: cfg.yaw,
          workPos: cfg.pos.clone(),
          workYaw: cfg.yaw,
          cafeSeatIndex: 0,
          strollWaypoints: [cfg.pos.clone()],
          photoSpotIndex: 0,
          photoPos: cfg.pos.clone(),
          photoYaw: cfg.yaw,
        },
        waypointIdx: 0,
      });
    });
  }

  public setControlledNpc(charId: CharacterId | null): NpcAgent | null {
    this.controlledNpcId = charId;
    if (!charId) return null;
    const npc = this.npcs.find((n) => n.id === charId) ?? null;
    if (npc) {
      npc.isSeated = false;
      npc.pos.y = 0;
      npc.cameraProp.visible = false;
      npc.flashMesh.visible = false;
      npc.rig.visual.position.set(0, 0, 0);
    }
    return npc;
  }

  public placeNpcAt(charId: CharacterId, x: number, z: number, yaw = 0): void {
    const npc = this.npcs.find((n) => n.id === charId);
    if (!npc) return;
    npc.pos.set(x, 0, z);
    npc.yaw = yaw;
    npc.isSeated = false;
    npc.isMoving = false;
    npc.rig.root.position.set(x, 0, z);
    npc.rig.root.rotation.set(0, yaw, 0);
    npc.shadow.position.set(x, 0.025, z);
  }

  public getNpcById(charId: CharacterId): NpcAgent | null {
    return this.npcs.find((n) => n.id === charId) ?? null;
  }

  public getNearestTalkableNpc(
    focusPos: THREE.Vector3,
    excludeId: CharacterId | null,
    maxDist = 5.4,
  ): { npc: NpcAgent; distance: number } | null {
    let best: NpcAgent | null = null;
    let bestDistSq = maxDist * maxDist;
    for (const npc of this.npcs) {
      if (npc.id === excludeId) continue;
      if (!npc.rig.root.visible) continue;
      const dx = npc.pos.x - focusPos.x;
      const dz = npc.pos.z - focusPos.z;
      const distSq = dx * dx + dz * dz;
      if (distSq <= bestDistSq) {
        bestDistSq = distSq;
        best = npc;
      }
    }
    return best ? { npc: best, distance: Math.sqrt(bestDistSq) } : null;
  }

  public setActiveDialogue(
    playerId: CharacterId,
    partnerId: CharacterId,
    speakerRole: 'player' | 'npc',
  ): void {
    const samePair =
      this.activeDialogue &&
      this.activeDialogue.playerId === playerId &&
      this.activeDialogue.partnerId === partnerId;
    this.activeDialogue = {
      playerId,
      partnerId,
      speakerRole,
      talkPhase: samePair ? this.activeDialogue!.talkPhase : 0,
    };
  }

  public clearActiveDialogue(): void {
    this.activeDialogue = null;
  }

  public getWarpLocation(id: string): FreeRoamWarpLocation | null {
    return this.warpLocations.find((w) => w.id === id) ?? null;
  }

  public findNpcHitByRay(ray: THREE.Ray): NpcAgent | null {
    let bestNpc: NpcAgent | null = null;
    let bestDistSq = Infinity;
    const maxHitRadiusSq = 1.15 * 1.15;

    for (const npc of this.npcs) {
      if (!npc.rig.root.visible) continue;
      this._rayTarget.set(npc.pos.x, npc.pos.y + 0.95, npc.pos.z);
      const distSq = ray.distanceSqToPoint(this._rayTarget);
      if (distSq <= maxHitRadiusSq) {
        const camDistSq = ray.origin.distanceToSquared(this._rayTarget);
        if (camDistSq < bestDistSq) {
          bestDistSq = camDistSq;
          bestNpc = npc;
        }
      }
    }
    return bestNpc;
  }

  public setModeVisibility(opts: { showFreeRoam: boolean; showTitleVignette: boolean }): void {
    this.root.visible = opts.showFreeRoam;
    this.showcaseVignetteGroup.visible = opts.showTitleVignette;
  }

  public updateTitleVignette(dt: number): void {
    if (!this.showcaseVignetteGroup.visible) return;
    for (const npc of this.titleVignetteNpcs) {
      npc.walkPhase += dt * 2.1;
      this.applyNpcPose(npc, dt);
    }
  }

  private resolveStaticColliders(pos: THREE.Vector3, radius = 0.55): void {
    pos.x = THREE.MathUtils.clamp(pos.x, this.mapBounds.minX, this.mapBounds.maxX);
    pos.z = THREE.MathUtils.clamp(pos.z, this.mapBounds.minZ, this.mapBounds.maxZ);

    for (const box of this.colliders) {
      const minX = box.minX - radius;
      const maxX = box.maxX + radius;
      const minZ = box.minZ - radius;
      const maxZ = box.maxZ + radius;

      if (pos.x > minX && pos.x < maxX && pos.z > minZ && pos.z < maxZ) {
        const pushLeft = pos.x - minX;
        const pushRight = maxX - pos.x;
        const pushFront = pos.z - minZ;
        const pushBack = maxZ - pos.z;
        const minPush = Math.min(pushLeft, pushRight, pushFront, pushBack);
        if (minPush === pushLeft) pos.x = minX;
        else if (minPush === pushRight) pos.x = maxX;
        else if (minPush === pushFront) pos.z = minZ;
        else pos.z = maxZ;
      }
    }
  }

  public resolvePlayerCollision(
    pos: THREE.Vector3,
    radius = 0.55,
    ignoreNpcId: CharacterId | null = null,
  ): void {
    this.resolveStaticColliders(pos, radius);

    // Prevent the controlled character from walking straight through other NPCs or patrols
    for (const other of this.npcs) {
      if (other.id === ignoreNpcId || other.isSeated) continue;
      const isDialoguePartner =
        this.activeDialogue !== null &&
        (this.activeDialogue.partnerId === other.id || this.activeDialogue.playerId === other.id);
      const minDist = isDialoguePartner ? 1.28 : radius + 0.52;
      const dx = pos.x - other.pos.x;
      const dz = pos.z - other.pos.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        if (distSq < 1e-6) {
          pos.x += minDist;
        } else {
          const dist = Math.sqrt(distSq);
          const push = minDist - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        }
      }
    }

    for (const officer of this.footPatrols) {
      const minDist = radius + 0.48;
      const dx = pos.x - officer.pos.x;
      const dz = pos.z - officer.pos.z;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        if (distSq < 1e-6) {
          pos.z += minDist;
        } else {
          const dist = Math.sqrt(distSq);
          const push = minDist - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        }
      }
    }

    this.resolveStaticColliders(pos, radius);
  }

  private resolveNpcSeparations(): void {
    const minNpcSep = 1.08;
    const minPatrolSep = 1.0;

    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < this.npcs.length; i++) {
        const a = this.npcs[i];
        if (a.isSeated) continue;
        const aAnchored = a.id === this.controlledNpcId;

        for (let j = i + 1; j < this.npcs.length; j++) {
          const b = this.npcs[j];
          if (b.isSeated) continue;
          const bAnchored = b.id === this.controlledNpcId;
          if (aAnchored && bAnchored) continue;

          const isDialoguePair =
            this.activeDialogue !== null &&
            ((this.activeDialogue.playerId === a.id && this.activeDialogue.partnerId === b.id) ||
              (this.activeDialogue.playerId === b.id && this.activeDialogue.partnerId === a.id));
          const reqDist = isDialoguePair ? 1.28 : minNpcSep;

          const dx = b.pos.x - a.pos.x;
          const dz = b.pos.z - a.pos.z;
          const distSq = dx * dx + dz * dz;
          if (distSq >= reqDist * reqDist) continue;

          const nx = distSq < 1e-6 ? Math.cos(i * 1.7 + j * 0.9) : dx / Math.sqrt(distSq);
          const nz = distSq < 1e-6 ? Math.sin(i * 1.7 + j * 0.9) : dz / Math.sqrt(distSq);
          const dist = Math.sqrt(distSq);
          const overlap = reqDist - dist;

          if (aAnchored) {
            b.pos.x += nx * overlap;
            b.pos.z += nz * overlap;
          } else if (bAnchored) {
            a.pos.x -= nx * overlap;
            a.pos.z -= nz * overlap;
          } else {
            a.pos.x -= nx * overlap * 0.5;
            a.pos.z -= nz * overlap * 0.5;
            b.pos.x += nx * overlap * 0.5;
            b.pos.z += nz * overlap * 0.5;
          }
        }

        for (let p = 0; p < this.footPatrols.length; p++) {
          const officer = this.footPatrols[p];
          const dx = a.pos.x - officer.pos.x;
          const dz = a.pos.z - officer.pos.z;
          const distSq = dx * dx + dz * dz;
          if (distSq >= minPatrolSep * minPatrolSep) continue;

          const dist = Math.sqrt(distSq);
          const nx = dist < 1e-4 ? Math.cos(i + p) : dx / dist;
          const nz = dist < 1e-4 ? Math.sin(i + p) : dz / dist;
          const overlap = minPatrolSep - dist;
          if (aAnchored) {
            officer.pos.x -= nx * overlap;
            officer.pos.z -= nz * overlap;
          } else {
            a.pos.x += nx * overlap * 0.65;
            a.pos.z += nz * overlap * 0.65;
            officer.pos.x -= nx * overlap * 0.35;
            officer.pos.z -= nz * overlap * 0.35;
          }
        }
      }
    }

    for (const npc of this.npcs) {
      if (npc.isSeated || npc.id === this.controlledNpcId) continue;
      this.resolveStaticColliders(npc.pos, 0.45);
    }
  }

  public getNearestLandmark(focusPos: THREE.Vector3): FreeRoamLandmarkSpot | null {
    let best: FreeRoamLandmarkSpot | null = null;
    let bestDistSq = Infinity;
    for (const spot of this.landmarks) {
      const dx = focusPos.x - spot.center.x;
      const dz = focusPos.z - spot.center.z;
      const distSq = dx * dx + dz * dz;
      if (distSq <= spot.triggerRadius * spot.triggerRadius && distSq < bestDistSq) {
        best = spot;
        bestDistSq = distSq;
      }
    }
    return best;
  }

  public applyControlledNpcPose(
    npc: NpcAgent,
    dt: number,
    isMoving: boolean,
    isSprinting: boolean,
    isGrounded: boolean,
  ): void {
    const rig = npc.rig;
    npc.cameraProp.visible = false;
    npc.flashMesh.visible = false;
    npc.isSeated = false;
    npc.isMoving = isMoving;
    npc.routine = 'stroll';
    npc.districtTitle = resolveAntakyaDistrictTitle(npc.pos);
    npc.statusText = isMoving ? `${npc.name} kontrol altında yürüyor` : `${npc.name} kontrol altında`;

    npc.rig.root.position.copy(npc.pos);
    npc.rig.root.rotation.set(0, npc.yaw, 0);
    npc.shadow.position.set(npc.pos.x, 0.025, npc.pos.z);
    const shadowScale = Math.max(0.6, 1.32 - npc.pos.y * 0.14);
    npc.shadow.scale.setScalar(shadowScale);

    const isHeroSpeaking =
      !isMoving &&
      isGrounded &&
      this.activeDialogue !== null &&
      this.activeDialogue.playerId === npc.id &&
      this.activeDialogue.speakerRole === 'player';
    const isHeroListening =
      !isMoving &&
      isGrounded &&
      this.activeDialogue !== null &&
      this.activeDialogue.playerId === npc.id &&
      this.activeDialogue.speakerRole === 'npc';

    if ((isHeroSpeaking || isHeroListening) && this.activeDialogue) {
      const partner = this.getNpcById(this.activeDialogue.partnerId);
      if (partner) {
        const targetYaw = Math.atan2(
          -(partner.pos.x - npc.pos.x),
          -(partner.pos.z - npc.pos.z),
        );
        npc.yaw = lerpAngle(npc.yaw, targetYaw, 10, dt);
        npc.rig.root.rotation.set(0, npc.yaw, 0);
      }
      npc.statusText = isHeroSpeaking
        ? `${npc.name} sohbet ediyor`
        : `${npc.name} dinliyor`;
    }

    if (rig.externalModel?.active) {
      rig.visual.position.set(0, 0, 0);
      const clipMode = !isGrounded
        ? 'jump'
        : isMoving
          ? isSprinting
            ? 'run'
            : 'walk'
          : isHeroSpeaking
            ? 'talk'
            : 'idle';
      const clipScale = !isGrounded
        ? 1.0
        : isMoving
          ? isSprinting
            ? 1.32
            : 1.22
          : isHeroSpeaking
            ? 0.9
            : 0.65;
      rig.externalModel.update(dt, clipMode, clipScale);
      return;
    }

    if (!isGrounded) {
      rig.visual.position.set(0, 0, 0);
      rig.visual.rotation.set(-0.08, 0, 0);
      rig.torso.rotation.set(-0.06, 0, 0);
      rig.head.rotation.set(0.05, 0, 0);
      rig.leftLeg.rotation.set(0.42, 0, -0.06);
      rig.rightLeg.rotation.set(-0.28, 0, 0.06);
      rig.leftKnee.rotation.set(0.55, 0, 0);
      rig.rightKnee.rotation.set(0.25, 0, 0);
      rig.leftArm.rotation.set(-0.75, 0, -0.25);
      rig.rightArm.rotation.set(-0.75, 0, 0.25);
      return;
    }

    this.applyNpcPose(npc, dt, isHeroSpeaking, isHeroListening);
  }

  private updateTrafficVehicles(dt: number): void {
    this.sirenPhase += dt * 9.5;
    const flashA = Math.sin(this.sirenPhase) >= 0 ? 1.8 : 0.15;
    const flashB = Math.sin(this.sirenPhase) < 0 ? 1.8 : 0.15;

    for (const car of this.trafficAgents) {
      const target = car.waypoints[car.waypointIdx];
      const dx = target.x - car.pos.x;
      const dz = target.z - car.pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 1.2) {
        car.waypointIdx = (car.waypointIdx + 1) % car.waypoints.length;
      } else {
        const step = Math.min(dist, car.speed * dt);
        car.pos.x += (dx / dist) * step;
        car.pos.z += (dz / dist) * step;
        const desiredYaw = Math.atan2(dx, dz);
        car.yaw = lerpAngle(car.yaw, desiredYaw, 7.5, dt);
      }

      // Köprü rampasında (-116 <= x <= -60) aracı köprü asfaltı seviyesine kaldır
      const onDeck = car.pos.x >= -111 && car.pos.x <= -65;
      const onRamp = !onDeck && car.pos.x >= -116 && car.pos.x <= -60;
      const targetY = onDeck ? 0.51 : onRamp ? 0.26 : 0.01;
      car.pos.y += (targetY - car.pos.y) * Math.min(1, dt * 10);

      car.rig.group.position.copy(car.pos);
      car.rig.group.rotation.y = car.yaw;

      const spin = (car.speed * dt) / 0.34;
      for (const w of car.rig.wheels) {
        w.rotation.x += spin;
      }
      if (car.rig.lightbarA) {
        (car.rig.lightbarA.material as THREE.MeshStandardMaterial).emissiveIntensity = flashA;
      }
      if (car.rig.lightbarB) {
        (car.rig.lightbarB.material as THREE.MeshStandardMaterial).emissiveIntensity = flashB;
      }
    }

    // Yaya Devriye Polis, Jandarma ve Zabıta Animasyonu
    for (const officer of this.footPatrols) {
      const wp = officer.waypoints[officer.waypointIdx];
      const dx = wp.x - officer.pos.x;
      const dz = wp.z - officer.pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.4) {
        officer.waypointIdx = (officer.waypointIdx + 1) % officer.waypoints.length;
      } else {
        const step = Math.min(dist, officer.speed * dt);
        officer.pos.x += (dx / dist) * step;
        officer.pos.z += (dz / dist) * step;
        const desiredYaw = Math.atan2(dx, dz);
        officer.yaw = lerpAngle(officer.yaw, desiredYaw, 8, dt);
      }
      officer.walkPhase += dt * officer.speed * 3.2;
      const swing = Math.sin(officer.walkPhase) * 0.58;
      officer.leftLeg.rotation.x = swing;
      officer.rightLeg.rotation.x = -swing;
      officer.leftArm.rotation.x = -swing * 0.75;
      officer.rightArm.rotation.x = swing * 0.75;
      officer.torso.position.y = 0.92 + Math.abs(Math.sin(officer.walkPhase)) * 0.035;
      officer.group.position.copy(officer.pos);
      officer.group.rotation.y = officer.yaw;
    }
  }

  public update(dt: number, focusPos: THREE.Vector3): FreeRoamUpdateSummary {
    this.dayCycleTime = (this.dayCycleTime + dt / this.dayCycleDurationSeconds) % 1;
    if (this.activeDialogue) {
      this.activeDialogue.talkPhase += dt;
    }
    const phaseInfo = getDayPhaseInfo(this.dayCycleTime);
    this.updateTrafficVehicles(dt);

    for (let i = 0; i < this.landmarks.length; i++) {
      const lm = this.landmarks[i];
      const pulse = 1.25 + Math.sin(this.dayCycleTime * Math.PI * 18 + i) * 0.12;
      lm.ringMesh.scale.set(pulse, pulse, 0.34);
    }

    this.routineBreakdown.home = 0;
    this.routineBreakdown.work = 0;
    this.routineBreakdown.cafe = 0;
    this.routineBreakdown.stroll = 0;
    this.routineBreakdown.photo = 0;

    let activeCount = 0;
    let nearestNpcMessage: string | null = null;
    let nearestNpcDistSq = 22 * 22;

    for (const npc of this.npcs) {
      npc.rig.root.visible = true;
      npc.shadow.visible = true;
      activeCount++;

      if (npc.id === this.controlledNpcId) {
        this.routineBreakdown.stroll++;
        npc.districtTitle = resolveAntakyaDistrictTitle(npc.pos);
        continue;
      }

      const isDialoguePartner =
        this.activeDialogue !== null && this.activeDialogue.partnerId === npc.id;
      if (isDialoguePartner && this.activeDialogue) {
        this.routineBreakdown.stroll++;
        const playerNpc = this.getNpcById(this.activeDialogue.playerId);
        npc.isMoving = false;
        npc.isSeated = false;
        npc.pos.y = 0;
        npc.walkPhase += dt * 2.1;
        if (playerNpc) {
          const facePlayerYaw = Math.atan2(
            -(playerNpc.pos.x - npc.pos.x),
            -(playerNpc.pos.z - npc.pos.z),
          );
          npc.yaw = lerpAngle(npc.yaw, facePlayerYaw, 10, dt);
        }
        const isPartnerSpeaking = this.activeDialogue.speakerRole === 'npc';
        npc.statusText = isPartnerSpeaking
          ? `${npc.name} konuşuyor`
          : `${npc.name} seni dinliyor`;
        npc.districtTitle = resolveAntakyaDistrictTitle(npc.pos);
        npc.rig.root.position.copy(npc.pos);
        npc.rig.root.rotation.set(0, npc.yaw, 0);
        npc.shadow.position.set(npc.pos.x, 0.025, npc.pos.z);
        npc.shadow.scale.setScalar(1.32);
        this.applyNpcPose(npc, dt, isPartnerSpeaking, !isPartnerSpeaking);
        continue;
      }

      const p = (this.dayCycleTime + npc.phaseOffset) % 1;
      let desiredRoutine: NpcRoutineState;
      if (p < 0.16) desiredRoutine = 'home';
      else if (p < 0.38) desiredRoutine = 'work';
      else if (p < 0.58) desiredRoutine = 'cafe';
      else if (p < 0.78) desiredRoutine = 'photo';
      else desiredRoutine = 'stroll';

      npc.routine = desiredRoutine;
      this.routineBreakdown[desiredRoutine]++;

      let targetX = npc.targets.homePos.x;
      let targetZ = npc.targets.homePos.z;
      let targetYaw = npc.targets.homeYaw;

      if (desiredRoutine === 'home') {
        targetX = npc.targets.homePos.x;
        targetZ = npc.targets.homePos.z;
        targetYaw = npc.targets.homeYaw;
      } else if (desiredRoutine === 'work') {
        targetX = npc.targets.workPos.x;
        targetZ = npc.targets.workPos.z;
        targetYaw = npc.targets.workYaw;
      } else if (desiredRoutine === 'cafe') {
        const seat = this.cafeSeatsWorld[npc.targets.cafeSeatIndex];
        if (seat) {
          targetX = seat.pos.x;
          targetZ = seat.pos.z;
          targetYaw = seat.yaw;
        }
      } else if (desiredRoutine === 'photo') {
        targetX = npc.targets.photoPos.x;
        targetZ = npc.targets.photoPos.z;
        targetYaw = npc.targets.photoYaw;
      } else {
        const wp = npc.targets.strollWaypoints[npc.waypointIdx];
        targetX = wp.x;
        targetZ = wp.z;
      }

      const dx = targetX - npc.pos.x;
      const dz = targetZ - npc.pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.35) {
        npc.isMoving = true;
        npc.isSeated = false;
        const step = Math.min(dist, npc.speed * dt);
        npc.pos.x += (dx / dist) * step;
        npc.pos.z += (dz / dist) * step;
        npc.pos.y = 0;
        const moveYaw = Math.atan2(-dx, -dz);
        npc.yaw = lerpAngle(npc.yaw, moveYaw, 8, dt);
        npc.walkPhase += dt * npc.speed * 3.1;
        npc.statusText =
          desiredRoutine === 'home'
            ? `${npc.name} Tarihi Antakya Evi’ne dönüyor`
            : desiredRoutine === 'work'
              ? `${npc.name} işine doğru yürüyor`
              : desiredRoutine === 'cafe'
                ? `${npc.name} kafeye oturmaya gidiyor`
                : desiredRoutine === 'photo'
                  ? `${npc.name} ${this.landmarks[npc.targets.photoSpotIndex].meta.title} fotoğrafına gidiyor`
                  : `${npc.name} Antakya sokaklarında geziyor`;
      } else {
        npc.pos.x = targetX;
        npc.pos.z = targetZ;

        if (desiredRoutine === 'stroll') {
          npc.waypointIdx =
            (npc.waypointIdx + 1) % npc.targets.strollWaypoints.length;
          npc.isMoving = true;
          npc.isSeated = false;
          npc.statusText = `${npc.name} mahallede geziniyor`;
        } else if (desiredRoutine === 'cafe') {
          const seat = this.cafeSeatsWorld[npc.targets.cafeSeatIndex];
          npc.pos.y = seat ? seat.pos.y : 0.28;
          npc.yaw = lerpAngle(npc.yaw, targetYaw, 10, dt);
          npc.isMoving = false;
          npc.isSeated = true;
          npc.walkPhase += dt * 1.6;
          npc.statusText = `${npc.name} ${seat?.cafeName ?? 'kafede'} oturup çay içiyor`;
        } else if (desiredRoutine === 'work') {
          npc.pos.y = 0;
          npc.yaw = lerpAngle(npc.yaw, targetYaw, 9, dt);
          npc.isMoving = false;
          npc.isSeated = false;
          npc.walkPhase += dt * 2.2;
          npc.statusText = `${npc.name} esnaf tezgâhında çalışıyor`;
        } else if (desiredRoutine === 'photo') {
          npc.pos.y = 0;
          npc.yaw = lerpAngle(npc.yaw, targetYaw, 9, dt);
          npc.isMoving = false;
          npc.isSeated = false;
          npc.walkPhase += dt * 1.9;
          const lmTitle = this.landmarks[npc.targets.photoSpotIndex].meta.title;
          npc.statusText = `${npc.name} ${lmTitle} önünde fotoğraf çekiyor`;
        } else {
          npc.pos.y = 0;
          npc.yaw = lerpAngle(npc.yaw, targetYaw, 9, dt);
          npc.isMoving = false;
          npc.isSeated = false;
          npc.walkPhase += dt * 1.5;
          npc.statusText = `${npc.name} Antakya Evi avlusunda dinleniyor`;
        }
      }

      npc.districtTitle = resolveAntakyaDistrictTitle(npc.pos);
      this.applyNpcPose(npc, dt);

      const pdx = focusPos.x - npc.pos.x;
      const pdz = focusPos.z - npc.pos.z;
      const pDistSq = pdx * pdx + pdz * pdz;
      if (pDistSq < nearestNpcDistSq) {
        nearestNpcDistSq = pDistSq;
        nearestNpcMessage = npc.statusText;
      }
    }

    // Keep all standing & strolling NPCs, patrol officers, and player separated so nobody clips through another
    this.resolveNpcSeparations();
    for (const npc of this.npcs) {
      npc.rig.root.position.copy(npc.pos);
      npc.rig.root.rotation.set(0, npc.yaw, 0);
      npc.shadow.position.set(npc.pos.x, 0.025, npc.pos.z);
      npc.shadow.scale.setScalar(npc.isSeated ? 0.95 : 1.32);
    }
    for (const officer of this.footPatrols) {
      officer.group.position.copy(officer.pos);
    }

    const nearbySpot = this.getNearestLandmark(focusPos);

    return {
      dayPhaseId: phaseInfo.id,
      dayPhaseLabel: phaseInfo.label,
      clockLabel: phaseInfo.clockLabel,
      nearbyLandmark: nearbySpot ? nearbySpot.meta : null,
      nearbyNpcMessage: nearestNpcMessage,
      activeNpcsCount: activeCount,
      routineBreakdown: { ...this.routineBreakdown },
      showcaseShots: this.showcaseShots,
      npcsRoster: this.npcs.map((n) => ({
        id: n.id,
        name: n.name,
        routine: n.routine,
        statusText: n.statusText,
        districtTitle: n.districtTitle,
      })),
      districtTitle: resolveAntakyaDistrictTitle(focusPos),
    };
  }

  private applyNpcPose(
    npc: NpcAgent,
    dt: number,
    isTalking = false,
    isListening = false,
  ): void {
    const rig = npc.rig;
    const isPhotoPose = !isTalking && !isListening && !npc.isMoving && npc.routine === 'photo';
    npc.cameraProp.visible = isPhotoPose;

    if (isPhotoPose) {
      npc.flashCooldown -= dt;
      if (npc.flashCooldown <= 0) {
        npc.flashCooldown = 3.2 + ((npc.phaseOffset * 10) % 2.4);
        npc.flashTimer = 0.14;
      }
      if (npc.flashTimer > 0) {
        npc.flashTimer -= dt;
        npc.flashMesh.visible = true;
      } else {
        npc.flashMesh.visible = false;
      }
    } else {
      npc.flashMesh.visible = false;
    }

    if (rig.externalModel?.active) {
      rig.visual.position.set(0, npc.isSeated ? -0.34 : 0, 0);
      rig.visual.rotation.set(0, 0, 0);
      if (npc.isMoving) {
        rig.externalModel.update(dt, 'walk', Math.max(0.75, npc.speed * 0.42));
      } else if (isTalking) {
        rig.externalModel.update(dt, 'talk', 0.9);
      } else if (isListening) {
        rig.externalModel.update(dt, 'idle', 0.72);
      } else if (isPhotoPose) {
        rig.externalModel.update(dt, 'wave', 0.55);
      } else if (npc.routine === 'work') {
        rig.externalModel.update(dt, 'dance', 0.42);
      } else {
        rig.externalModel.update(dt, 'idle', 0.72);
      }
      return;
    }

    // Natural eye blinking and mouth movement for procedural character fallback
    if (rig.eyelids && rig.eyelids.length > 0) {
      const cyc = (npc.walkPhase * 0.5 + npc.phaseOffset * 5) % (isTalking || isListening ? 1.8 : 4.2);
      const blinkStart = isTalking || isListening ? 1.4 : 3.6;
      const blink =
        cyc >= blinkStart && cyc <= blinkStart + 0.16
          ? Math.sin(((cyc - blinkStart) / 0.16) * Math.PI)
          : 0;
      const lidScaleY = 0.92 + blink * 1.45;
      for (const lid of rig.eyelids) {
        lid.scale.y = lidScaleY;
      }
    }
    if (rig.mouthPart) {
      if (isTalking) {
        const pose = computeSpeakingGesturePose(this.activeDialogue?.talkPhase ?? npc.walkPhase, 1.0);
        rig.mouthPart.scale.set(1.12 + pose.mouthOpen * 0.14, 0.95 + pose.mouthOpen * 0.9, 1);
      } else {
        const sm = 0.5 + 0.5 * Math.sin(npc.walkPhase * 0.8);
        rig.mouthPart.scale.set(1.08 + sm * 0.06, 1.05 + sm * 0.1, 1);
      }
    }

    if (isTalking) {
      const talkT = this.activeDialogue?.talkPhase ?? npc.walkPhase;
      const pose = computeSpeakingGesturePose(talkT, 1.0);
      rig.visual.position.set(0, 0, 0);
      rig.visual.rotation.set(0, 0, 0);
      rig.torso.rotation.set(-0.03, pose.chestYawY, 0);
      rig.head.rotation.set(pose.headNodX, pose.headYawY, 0);
      rig.leftLeg.rotation.set(0, 0, -0.04);
      rig.rightLeg.rotation.set(0, 0, 0.04);
      rig.leftKnee.rotation.set(0, 0, 0);
      rig.rightKnee.rotation.set(0, 0, 0);
      rig.leftArm.rotation.set(-pose.leftArmX * 0.85, 0, -0.16 + pose.leftArmZ);
      rig.rightArm.rotation.set(-pose.rightArmX * 0.95, 0, 0.16 + pose.rightArmZ);
      rig.leftElbow.rotation.set(0.65 + Math.abs(pose.leftElbowZ) * 0.5, 0, 0);
      rig.rightElbow.rotation.set(0.75 + Math.abs(pose.rightElbowZ) * 0.5, 0, 0);
      return;
    }

    if (npc.isSeated) {
      rig.visual.position.set(0, -0.34, 0);
      rig.visual.rotation.set(0, 0, 0);
      rig.torso.rotation.set(0.06, 0, 0);
      rig.head.rotation.set(
        Math.sin(npc.walkPhase * 0.7) * 0.05,
        Math.sin(npc.walkPhase * 0.5) * 0.16,
        0,
      );
      rig.leftLeg.rotation.set(1.42, 0, -0.06);
      rig.rightLeg.rotation.set(1.42, 0, 0.06);
      rig.leftKnee.rotation.set(-1.38, 0, 0);
      rig.rightKnee.rotation.set(-1.38, 0, 0);

      const sip = Math.max(0, Math.sin(npc.walkPhase * 0.85));
      rig.leftArm.rotation.set(0.32, 0, -0.14);
      rig.leftElbow.rotation.set(0.45, 0, 0);
      rig.rightArm.rotation.set(0.45 + sip * 0.45, 0, 0.12);
      rig.rightElbow.rotation.set(0.55 + sip * 0.55, 0, 0);
      return;
    }

    if (npc.isMoving) {
      const swing = Math.sin(npc.walkPhase);
      rig.visual.position.set(0, Math.abs(swing) * 0.035, 0);
      rig.visual.rotation.set(0.03, 0, 0);
      rig.torso.rotation.set(0.05, swing * 0.08, 0);
      rig.head.rotation.set(0, -swing * 0.06, 0);
      rig.leftLeg.rotation.set(swing * 0.62, 0, 0);
      rig.rightLeg.rotation.set(-swing * 0.62, 0, 0);
      rig.leftKnee.rotation.set(Math.max(0.05, -swing * 0.45), 0, 0);
      rig.rightKnee.rotation.set(Math.max(0.05, swing * 0.45), 0, 0);
      rig.leftArm.rotation.set(-swing * 0.55, 0, -0.1);
      rig.rightArm.rotation.set(swing * 0.55, 0, 0.1);
      rig.leftElbow.rotation.set(0.25, 0, 0);
      rig.rightElbow.rotation.set(0.25, 0, 0);
      return;
    }

    if (isPhotoPose) {
      const bob = Math.sin(npc.walkPhase) * 0.04;
      rig.visual.position.set(0, 0, 0);
      rig.visual.rotation.set(0, 0, 0);
      rig.torso.rotation.set(-0.04, 0, 0);
      rig.head.rotation.set(-0.08 + bob, 0, 0);
      rig.leftLeg.rotation.set(0, 0, -0.04);
      rig.rightLeg.rotation.set(0, 0, 0.04);
      rig.leftKnee.rotation.set(0, 0, 0);
      rig.rightKnee.rotation.set(0, 0, 0);
      rig.leftArm.rotation.set(0.95, 0, 0.22);
      rig.rightArm.rotation.set(1.08, 0, -0.22);
      rig.leftElbow.rotation.set(0.88, 0, 0);
      rig.rightElbow.rotation.set(0.94, 0, 0);
      return;
    }

    if (npc.routine === 'work') {
      const craft = Math.sin(npc.walkPhase * 1.4) * 0.24;
      rig.visual.position.set(0, 0, 0);
      rig.visual.rotation.set(0, 0, 0);
      rig.torso.rotation.set(0.08, craft * 0.15, 0);
      rig.head.rotation.set(0.12, craft * 0.2, 0);
      rig.leftLeg.rotation.set(0, 0, -0.05);
      rig.rightLeg.rotation.set(0, 0, 0.05);
      rig.leftKnee.rotation.set(0, 0, 0);
      rig.rightKnee.rotation.set(0, 0, 0);
      rig.leftArm.rotation.set(0.55 + craft * 0.4, 0, -0.14);
      rig.rightArm.rotation.set(0.65 - craft * 0.4, 0, 0.14);
      rig.leftElbow.rotation.set(0.5, 0, 0);
      rig.rightElbow.rotation.set(0.5, 0, 0);
      return;
    }

    const sway = Math.sin(npc.walkPhase) * 0.04;
    rig.visual.position.set(0, 0, 0);
    rig.visual.rotation.set(0, 0, 0);
    rig.torso.rotation.set(0, sway, 0);
    rig.head.rotation.set(0, sway * 2.2, 0);
    rig.leftLeg.rotation.set(0, 0, 0);
    rig.rightLeg.rotation.set(0, 0, 0);
    rig.leftKnee.rotation.set(0, 0, 0);
    rig.rightKnee.rotation.set(0, 0, 0);
    rig.leftArm.rotation.set(0, 0, -0.14);
    rig.rightArm.rotation.set(0, 0, 0.14);
    rig.leftElbow.rotation.set(0.2, 0, 0);
    rig.rightElbow.rotation.set(0.2, 0, 0);
  }

  public dispose(): void {
    this.disposed = true;
    for (const npc of this.npcs) {
      npc.rig.externalModel?.dispose();
    }
    for (const vNpc of this.titleVignetteNpcs) {
      vNpc.rig.externalModel?.dispose();
    }
    this.npcs.length = 0;
    this.titleVignetteNpcs.length = 0;
    this.trafficAgents.length = 0;
    this.parkedCityRigs.length = 0;
    this.parkedEmergencyRigs.length = 0;
    this.footPatrols.length = 0;
  }
}
