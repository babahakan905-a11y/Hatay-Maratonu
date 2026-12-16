export type GameState = 'title' | 'playing' | 'paused' | 'gameover' | 'level_complete';

export type PlayMode = 'story' | 'endless' | 'free_roam';

export type CinematicCameraMode =
  | 'follow'
  | 'cinematic_orbit'
  | 'street_low'
  | 'landmark_showcase'
  | 'photo_fpv';

export type NpcRoutineState = 'home' | 'work' | 'cafe' | 'stroll' | 'photo';

export type DayPhaseId = 'sabah' | 'ogle' | 'ikindi' | 'aksam';

export type FreeRoamLandmarkId =
  | 'st_pierre'
  | 'meclis_binasi'
  | 'antakya_evi'
  | 'habibi_neccar'
  | 'uzun_carsi'
  | 'antakya_kafe'
  | 'ataturk_aniti';

export interface FreeRoamLandmarkMeta {
  id: FreeRoamLandmarkId;
  title: string;
  subtitle: string;
  fact: string;
  accentHex: string;
}

export interface PhotoAlbumEntry {
  id: string;
  landmarkId: FreeRoamLandmarkId | 'antakya_sokak';
  landmarkTitle: string;
  dayPhaseLabel: string;
  cameraLabel: string;
  npcActivityNote: string;
  capturedAt: number;
  dataUrl: string;
}

export interface PhotoAlbumSaveState {
  discoveredLandmarks: FreeRoamLandmarkId[];
  photos: PhotoAlbumEntry[];
}

export type FreeRoamControlMode = 'spectator' | 'npc';

export interface FreeRoamNpcSummary {
  id: CharacterId;
  name: string;
  routine: NpcRoutineState;
  statusText: string;
  districtTitle: string;
}

export interface FreeRoamWarpSpot {
  id: string;
  title: string;
  subtitle: string;
  accentHex: string;
}

export interface FreeRoamDialogueHudState {
  partnerId: CharacterId;
  partnerName: string;
  speakerRole: 'player' | 'npc';
  speakerLabel: string;
  text: string;
  lineIndex: number;
  totalLines: number;
}

export interface FreeRoamHudState {
  controlMode: FreeRoamControlMode;
  controlledNpcId: CharacterId | null;
  controlledNpcName: string | null;
  controlledNpcStatus: string | null;
  zoneTitle: string;
  dayPhaseId: DayPhaseId;
  dayPhaseLabel: string;
  clockLabel: string;
  cameraMode: CinematicCameraMode;
  cameraLabel: string;
  nearbyLandmark: FreeRoamLandmarkMeta | null;
  nearbyLandmarkPhotographed: boolean;
  nearbyNpcMessage: string | null;
  nearbyTalkNpc?: { id: CharacterId; name: string; distance: number } | null;
  activeDialogue?: FreeRoamDialogueHudState | null;
  activeNpcsCount: number;
  routineBreakdown: Record<NpcRoutineState, number>;
  discoveredCount: number;
  totalLandmarksCount: number;
  photosCount: number;
  showcaseTitle: string | null;
  spectatorCoords: { x: number; z: number; altitude: number };
  npcsRoster: FreeRoamNpcSummary[];
  warpSpots: FreeRoamWarpSpot[];
}

export type StoryGameMode = 'collect' | 'chase' | 'parkour' | 'time_trial';

export type StoryCollectTarget = 'gold_coin' | 'kebab_meat' | 'kunefe_dessert';

export type StoryThemeId =
  | 'antakya_bazaar'
  | 'asi_bridges'
  | 'iskenderun_coast'
  | 'harbiye_highlands'
  | 'hatay_summit';

export type SceneZoneId =
  | 'tas_kopru'
  | 'uzun_carsi'
  | 'asi_kiyisi'
  | 'harbiye_yayla'
  | 'iskenderun_sahil'
  | 'gece_kis_isiklari';

export interface SceneZoneBadge {
  id: SceneZoneId;
  title: string;
  subtitle: string;
  accentHex: string;
  seq: number;
}

export interface SceneZoneConfig {
  id: SceneZoneId;
  name: string;
  subtitle: string;
  baseRegion: RegionId;
  accentHex: string;
  skyTopHex: number;
  skyHorizonHex: number;
  fogHex: number;
  fogDensity: number;
  sunHex: number;
  sunIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  rimHex: number;
  rimIntensity: number;
  groundHex: number;
  seaHex: number;
  waterRoughness: number;
  waterMetalness: number;
  roadTintHex: number;
  snowHex: number;
  snowOpacity: number;
  showNightLights: boolean;
  showHighlandProps: boolean;
  showSkylineProps: boolean;
  showBridgeApproach: boolean;
  preferBridgeSetpiece: boolean;
  preferArchSpawn: boolean;
  preferParkourSetpiece: boolean;
}

export type CharacterId =
  | 'furkan'
  | 'hamdi'
  | 'hakan'
  | 'busra'
  | 'mustafa'
  | 'rumeysa'
  | 'zeynep'
  | 'hatice'
  | 'mehmet'
  | 'emre'
  | 'elif'
  | 'burak'
  | 'melis'
  | 'kerem'
  | 'esra'
  | 'cemre'
  | 'can'
  | 'ece'
  | 'oguz'
  | 'derya'
  | 'kaan'
  | 'arda';

export type CharacterGender = 'male' | 'female' | 'special';

export type RegionId = 'antakya' | 'iskenderun';

export type ObstacleKind =
  | 'wooden_barrier'
  | 'kunefe_stall'
  | 'hanging_sign'
  | 'green_block'
  | 'dolmus';

export type PowerUpKind = 'doner' | 'kunefe_magnet' | 'nar_elixir';

export type CollectibleKind = 'gold_coin' | 'kebab_meat' | 'kunefe_dessert';

export type MonumentKind =
  | 'habibi_neccar'
  | 'ulu_camii'
  | 'kaptan_pasa'
  | 'uzun_carsi'
  | 'meclis_binasi'
  | 'ataturk_aniti'
  | 'st_pierre'
  | 'antakya_evi';

export interface CharacterConfig {
  id: CharacterId;
  name: string;
  title: string;
  gender: CharacterGender;
  price: number;
  passiveTitle: string;
  passiveDescription: string;
  accentColor: string;
  secondaryColor: string;
  pantsColor: string;
  shoeColor: string;
  hairColor: string;
  skinColor?: string;
  trailColor?: string;
  // Gameplay passive parameters
  nearMissBonusMultiplier: number;
  hasSpeedTrail: boolean;
  jumpForceMultiplier: number;
  powerDurationMultiplier: number;
  laneSwitchSpeedMultiplier: number;
  magnetRadiusMultiplier: number;
  multiplierGrowthPerCollectible: number;
  passiveSpeedBonus?: number;
  hasAlwaysMagnet?: boolean;
  obstacleImmunityDurationSeconds?: number;
}

export interface RegionConfig {
  id: RegionId;
  name: string;
  subtitle: string;
  badgeColor: string;
  skyTopHex: number;
  skyHorizonHex: number;
  fogHex: number;
  sunHex: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
}

export interface StoryThemeConfig {
  id: StoryThemeId;
  chapterIndex: number;
  levelRangeLabel: string;
  name: string;
  subtitle: string;
  baseRegion: RegionId;
  accentHex: string;
  skyTopHex: number;
  skyHorizonHex: number;
  fogHex: number;
  fogDensity: number;
  sunHex: number;
  sunIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  groundHex: number;
  seaHex: number;
  roadTintHex: number;
  snowHex: number;
  snowOpacity: number;
  extraTrampolines: boolean;
  extraOverpasses: boolean;
  extraBridges: boolean;
  nightLights: boolean;
}

export interface LevelConfig {
  level: number;
  themeId: StoryThemeId;
  theme: StoryThemeConfig;
  mode: StoryGameMode;
  modeTitle: string;
  goalLabel: string;
  goalDescription: string;
  collectTarget?: StoryCollectTarget;
  targetCount: number;
  targetDistance: number;
  timeLimitSeconds: number;
  speedMultiplier: number;
  completionBonusGold: number;
  milestoneChestGold: number;
}

export interface StoryProgress {
  acikBolum: number;
  bolumYildizlari: Record<number, 1 | 2 | 3>;
}

export interface HudLevelGoal {
  level: number;
  themeName: string;
  mode: StoryGameMode;
  modeTitle: string;
  goalText: string;
  progressCurrent: number;
  progressTarget: number;
  timeRemainingSeconds: number | null;
  timeTotalSeconds: number | null;
  finishArchSpawned: boolean;
  showIntroBanner: boolean;
  accentHex: string;
}

export interface LevelCompleteSummary {
  level: number;
  themeName: string;
  modeTitle: string;
  stars: 1 | 2 | 3;
  score: number;
  distance: number;
  coinsCollected: number;
  meatCollected: number;
  dessertCollected: number;
  completionBonusGold: number;
  milestoneChestGold: number;
  milestoneShieldGranted: boolean;
  achievementRewardGold: number;
  newlyUnlockedAchievements: string[];
  totalGoldEarned: number;
  vaultGold: number;
  nextLevelUnlocked: number;
  hasNextLevel: boolean;
}

export interface CulturalCard {
  id: string;
  milestoneMeters: number;
  title: string;
  regionLabel: string;
  fact: string;
  accentHex: string;
}

export interface ActivePowerUpStatus {
  kind: PowerUpKind;
  label: string;
  remainingSeconds: number;
  totalSeconds: number;
  color: string;
}

export interface NearMissEvent {
  id: number;
  points: number;
  label: string;
}

export interface PickupFeedbackEvent {
  id: number;
  label: string;
  color: string;
}

export interface VaultFlyEvent {
  id: number;
  kind: CollectibleKind;
  startXRatio: number;
  startYRatio: number;
  amount: number;
}

export interface MonumentCard {
  kind: MonumentKind;
  title: string;
  fact: string;
  accentHex: string;
}

export type SetpieceKind = 'overpass' | 'underpass' | 'river_bridge';

export type OutfitId =
  | 'holiday_knit'
  | 'winter_parka'
  | 'street_track'
  | 'royal_gold'
  | 'antakya_velvet'
  | 'harbiye_emerald'
  | 'iskenderun_navy'
  | 'kunefe_amber'
  | 'amanos_carbon'
  | 'snow_crystal'
  | 'asi_sunset'
  | 'midnight_neon';

export type SkateboardSkinId =
  | 'classic'
  | 'flame'
  | 'frost'
  | 'royal'
  | 'emerald_dash'
  | 'sunset_wave'
  | 'neon_cyber'
  | 'copper_kunefe'
  | 'marine_turbo'
  | 'crimson_hawk'
  | 'obsidian_pro'
  | 'hatay_legend';

export type SpecialPerkId =
  | 'starter_shield'
  | 'magnet_coin_boost'
  | 'extended_gear';

export type MarketCategory = 'characters' | 'outfits' | 'skateboards' | 'specials';

export interface MarketOutfitItem {
  id: OutfitId;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export interface MarketSkateboardItem {
  id: SkateboardSkinId;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  speedBonus: number;
  deckColor: string;
  railColor: string;
  sparkPrimaryHex: number;
  sparkSecondaryHex: number;
}

export interface MarketSpecialItem {
  id: SpecialPerkId;
  name: string;
  subtitle: string;
  description: string;
  price: number;
  consumable: boolean;
  maxCharges: number;
  accentColor: string;
}

export interface MarketSaveState {
  vaultGold: number;
  vaultMeat: number;
  vaultDessert: number;
  unlockedCharacters: CharacterId[];
  equippedCharacter: CharacterId;
  unlockedOutfits: OutfitId[];
  equippedOutfit: OutfitId;
  unlockedSkateboards: SkateboardSkinId[];
  equippedSkateboard: SkateboardSkinId;
  starterShieldCharges: number;
  ownedPerks: SpecialPerkId[];
  activePerks: SpecialPerkId[];
}

export type AchievementTier = 'efsane' | 'elmas' | 'altin' | 'gumus' | 'bronz';

export type AchievementMetric =
  | 'completedLevels'
  | 'unlockedCharacters'
  | 'totalDistance'
  | 'bestScore'
  | 'totalGold'
  | 'totalMeat'
  | 'totalDessert'
  | 'totalNearMisses';

export interface AchievementDefinition {
  id: string;
  rank: number;
  tier: AchievementTier;
  title: string;
  description: string;
  metric: AchievementMetric;
  target: number;
  rewardGold: number;
}

export interface AchievementStats {
  totalDistance: number;
  bestScore: number;
  totalGold: number;
  totalMeat: number;
  totalDessert: number;
  totalNearMisses: number;
  completedLevels: number;
  unlockedCharacters: number;
}

export interface AchievementSaveState {
  stats: AchievementStats;
  unlockedIds: string[];
  totalRewardGoldEarned: number;
}

export interface AchievementRowView {
  definition: AchievementDefinition;
  currentValue: number;
  progressRatio: number;
  unlocked: boolean;
  earnedGold: number;
}

export interface HudSnapshot {
  playMode: PlayMode;
  levelGoal: HudLevelGoal | null;
  score: number;
  distance: number;
  coins: number;
  meatCount: number;
  dessertCount: number;
  vaultGold: number;
  vaultMeat: number;
  vaultDessert: number;
  multiplier: number;
  speedKmh: number;
  speedBoostActive: boolean;
  skateboardActive: boolean;
  skateboardRemaining: number;
  skateboardDuration: number;
  skateboardCooldown: number;
  skateboardCooldownTotal: number;
  starterShieldActive: boolean;
  passiveImmunityRemaining: number;
  passiveImmunityTotal: number;
  hasAlwaysMagnet: boolean;
  chaseAlert: boolean;
  chaseDangerRatio: number;
  activePowerUps: ActivePowerUpStatus[];
  nearMiss: NearMissEvent | null;
  pickupToast: PickupFeedbackEvent | null;
  vaultFlyEvents: VaultFlyEvent[];
  culturalCard: CulturalCard | null;
  monumentCard: MonumentCard | null;
  musicTrackTitle?: string | null;
  musicTrackSeq?: number;
  sceneZoneBadge?: SceneZoneBadge | null;
  runnerCameraMode?: RunnerCameraMode;
  runnerCameraLabel?: string;
  freeRoam?: FreeRoamHudState | null;
}

export interface RunSummary {
  playMode: PlayMode;
  level?: number;
  timeExpired?: boolean;
  score: number;
  bestScore: number;
  isNewBest: boolean;
  coins: number;
  meatCollected: number;
  dessertCollected: number;
  achievementRewardGold: number;
  newlyUnlockedAchievements: string[];
  vaultGold: number;
  distance: number;
  characterId: CharacterId;
  regionId: RegionId;
  caughtByPolice: boolean;
}

export const LANE_WIDTH = 2.6;
export const LANE_X_POSITIONS: readonly [number, number, number] = [
  -LANE_WIDTH,
  0,
  LANE_WIDTH,
];

export const BASE_RUN_SPEED = 15.5;
export const MAX_RUN_SPEED = 36.0;
export const BASE_FOV = 58;
export const MAX_FOV = 72;

export const CHARACTERS: readonly CharacterConfig[] = [
  {
    id: 'furkan',
    name: 'Furkan',
    title: 'Hatay Koşucusu',
    gender: 'male',
    price: 0,
    passiveTitle: 'Kıl Payı & Kar Işıltısı',
    passiveDescription:
      'Başlangıç karakteri! Kırmızı-beyaz yılbaşı/sokak kombini ile kıl payı geçişlerde %25 ekstra puan.',
    accentColor: '#b91c1c',
    secondaryColor: '#f8fafc',
    pantsColor: '#1e293b',
    shoeColor: '#dc2626',
    hairColor: '#1f1916',
    trailColor: '#e0f2fe',
    nearMissBonusMultiplier: 1.25,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.0,
    powerDurationMultiplier: 1.0,
    laneSwitchSpeedMultiplier: 1.0,
    magnetRadiusMultiplier: 1.0,
    multiplierGrowthPerCollectible: 0.03,
  },
  {
    id: 'hamdi',
    name: 'Avcı Böcek Faruk',
    title: 'Çarşı Efsanesi',
    gender: 'special',
    price: 80,
    passiveTitle: 'Anten Çevikliği',
    passiveDescription:
      'Kırmızı-beyaz atkılı, parlak kabuklu ve hareketli antenli özel avcı böcek karakter! Hızlı şerit geçişi ve %15 kıl payı bonusu.',
    accentColor: '#7c2d12',
    secondaryColor: '#dc2626',
    pantsColor: '#431d0a',
    shoeColor: '#dc2626',
    hairColor: '#4a210c',
    nearMissBonusMultiplier: 1.15,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.12,
    powerDurationMultiplier: 1.1,
    laneSwitchSpeedMultiplier: 1.25,
    magnetRadiusMultiplier: 1.2,
    multiplierGrowthPerCollectible: 0.05,
  },
  {
    id: 'hakan',
    name: 'Hakan',
    title: 'Hatay Efsanesi',
    gender: 'male',
    price: 500000,
    passiveTitle: 'Süper Hız · Mıknatıs · 30sn Dokunulmazlık',
    passiveDescription:
      'Kaykay veya güç almadan ekstra hızlı koşar, altın ve lezzetleri mıknatıs gibi çeker ve her koşunun ilk 30 saniyesi hiçbir engele takılmaz!',
    accentColor: '#141418',
    secondaryColor: '#e2e8f0',
    pantsColor: '#2b2e38',
    shoeColor: '#18181b',
    hairColor: '#1c1614',
    trailColor: '#38bdf8',
    nearMissBonusMultiplier: 1.35,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.25,
    powerDurationMultiplier: 1.35,
    laneSwitchSpeedMultiplier: 1.45,
    magnetRadiusMultiplier: 1.65,
    multiplierGrowthPerCollectible: 0.08,
    passiveSpeedBonus: 6.0,
    hasAlwaysMagnet: true,
    obstacleImmunityDurationSeconds: 30,
  },
  {
    id: 'busra',
    name: 'Büşra',
    title: 'Kış Yıldızı',
    gender: 'female',
    price: 5000,
    passiveTitle: 'Çevik Şerit & Mıknatıs',
    passiveDescription:
      'Kırmızı-beyaz yılbaşı hırkalı enerjik koşucu. Çok hızlı şerit geçişi ve geniş altın çekimi.',
    accentColor: '#e11d48',
    secondaryColor: '#fff1f2',
    pantsColor: '#3f1d2b',
    shoeColor: '#f43f5e',
    hairColor: '#3b2316',
    nearMissBonusMultiplier: 1.05,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.04,
    powerDurationMultiplier: 1.0,
    laneSwitchSpeedMultiplier: 1.45,
    magnetRadiusMultiplier: 1.55,
    multiplierGrowthPerCollectible: 0.035,
  },
  {
    id: 'mustafa',
    name: 'Mustafa',
    title: 'Küre Üstadı',
    gender: 'male',
    price: 8500,
    passiveTitle: 'Uzun Güç Zırhı',
    passiveDescription:
      'Koyu bordo kış kabanlı, güçlü duruşlu koşucu. Tüm güçlendirmeler %30 daha uzun sürer.',
    accentColor: '#881337',
    secondaryColor: '#18181b',
    pantsColor: '#09090b',
    shoeColor: '#9f1239',
    hairColor: '#1c1613',
    nearMissBonusMultiplier: 1.0,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.02,
    powerDurationMultiplier: 1.3,
    laneSwitchSpeedMultiplier: 1.0,
    magnetRadiusMultiplier: 1.05,
    multiplierGrowthPerCollectible: 0.035,
  },
  {
    id: 'rumeysa',
    name: 'Rümeysa',
    title: 'Harbiye Perisi',
    gender: 'female',
    price: 12000,
    passiveTitle: 'Şelale Zarafeti',
    passiveDescription:
      'Turkuaz-beyaz kış montlu, çevik ve zarif koşucu. Yüksek sıçrama ve hızlı şerit geçişi.',
    accentColor: '#0d9488',
    secondaryColor: '#f0fdfa',
    pantsColor: '#134e4a',
    shoeColor: '#2dd4bf',
    hairColor: '#4a2c18',
    nearMissBonusMultiplier: 1.08,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.12,
    powerDurationMultiplier: 1.08,
    laneSwitchSpeedMultiplier: 1.35,
    magnetRadiusMultiplier: 1.2,
    multiplierGrowthPerCollectible: 0.04,
  },
  {
    id: 'zeynep',
    name: 'Zeynep',
    title: 'Defne Güzeli',
    gender: 'female',
    price: 18000,
    passiveTitle: 'Parıltılı Çekim',
    passiveDescription:
      'Mor-gümüş parıltılı kış ceketli koşucu. Geniş mıknatıs menzili ve +20% kıl payı bonusu.',
    accentColor: '#7e22ce',
    secondaryColor: '#e2e8f0',
    pantsColor: '#2e1065',
    shoeColor: '#a855f7',
    hairColor: '#1e1612',
    trailColor: '#d8b4fe',
    nearMissBonusMultiplier: 1.2,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.05,
    powerDurationMultiplier: 1.1,
    laneSwitchSpeedMultiplier: 1.2,
    magnetRadiusMultiplier: 1.45,
    multiplierGrowthPerCollectible: 0.04,
  },
  {
    id: 'hatice',
    name: 'Hatice',
    title: 'Antakya Prensesi',
    gender: 'female',
    price: 25000,
    passiveTitle: 'Kraliyet Şıklığı',
    passiveDescription:
      'Pembe-beyaz ponponlu yılbaşı şapkalı koşucu. Skor çarpanını hızla yükseltir ve uzun mıknatıs sağlar.',
    accentColor: '#db2777',
    secondaryColor: '#fdf2f8',
    pantsColor: '#500724',
    shoeColor: '#f472b6',
    hairColor: '#5c3317',
    nearMissBonusMultiplier: 1.1,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.08,
    powerDurationMultiplier: 1.12,
    laneSwitchSpeedMultiplier: 1.25,
    magnetRadiusMultiplier: 1.4,
    multiplierGrowthPerCollectible: 0.06,
  },
  {
    id: 'mehmet',
    name: 'Mehmet',
    title: 'Çarşı Ustası',
    gender: 'male',
    price: 35000,
    passiveTitle: 'Usta Dengesi',
    passiveDescription:
      'Kehribar-krem yün yelekli usta koşucu. Güçlendirmeleri %22 uzatır ve kıl payı bonusunu artırır.',
    accentColor: '#b45309',
    secondaryColor: '#fef3c7',
    pantsColor: '#1c1917',
    shoeColor: '#d97706',
    hairColor: '#241914',
    nearMissBonusMultiplier: 1.16,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.08,
    powerDurationMultiplier: 1.22,
    laneSwitchSpeedMultiplier: 1.14,
    magnetRadiusMultiplier: 1.15,
    multiplierGrowthPerCollectible: 0.05,
  },
  {
    id: 'emre',
    name: 'Emre',
    title: 'Çarşı Mucidi',
    gender: 'male',
    price: 48000,
    passiveTitle: 'Hızlı Çarpan Formülü',
    passiveDescription:
      'Çam yeşili ve altın detaylı yılbaşı kazaklı koşucu. Toplanan her ögede skor çarpanını hızla artırır.',
    accentColor: '#14532d',
    secondaryColor: '#facc15',
    pantsColor: '#1e293b',
    shoeColor: '#ca8a04',
    hairColor: '#1f1916',
    nearMissBonusMultiplier: 1.05,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.02,
    powerDurationMultiplier: 1.08,
    laneSwitchSpeedMultiplier: 1.05,
    magnetRadiusMultiplier: 1.1,
    multiplierGrowthPerCollectible: 0.08,
  },
  {
    id: 'elif',
    name: 'Elif',
    title: 'Samandağ Fırtınası',
    gender: 'female',
    price: 65000,
    passiveTitle: 'Fırtına Refleksi',
    passiveDescription:
      'Sarı-lacivert spor kış kombinli hızlı koşucu. Şimşek hızında şerit değiştirir.',
    accentColor: '#1e3a8a',
    secondaryColor: '#facc15',
    pantsColor: '#0f172a',
    shoeColor: '#eab308',
    hairColor: '#6b3e26',
    trailColor: '#fde047',
    nearMissBonusMultiplier: 1.15,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.08,
    powerDurationMultiplier: 1.05,
    laneSwitchSpeedMultiplier: 1.55,
    magnetRadiusMultiplier: 1.15,
    multiplierGrowthPerCollectible: 0.045,
  },
  {
    id: 'burak',
    name: 'Burak',
    title: 'İskenderun Kaptanı',
    gender: 'male',
    price: 85000,
    passiveTitle: 'Körfez Rotası',
    passiveDescription:
      'Lacivert-beyaz denizci ve kış montlu kaptan. Güç sürelerini ve kıl payı bonusunu artırır.',
    accentColor: '#1d4ed8',
    secondaryColor: '#f8fafc',
    pantsColor: '#0f172a',
    shoeColor: '#38bdf8',
    hairColor: '#271e18',
    nearMissBonusMultiplier: 1.18,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.1,
    powerDurationMultiplier: 1.24,
    laneSwitchSpeedMultiplier: 1.12,
    magnetRadiusMultiplier: 1.1,
    multiplierGrowthPerCollectible: 0.04,
  },
  {
    id: 'melis',
    name: 'Melis',
    title: 'Künefe Kraliçesi',
    gender: 'female',
    price: 110000,
    passiveTitle: 'Sıcak Şerbet Çarpanı',
    passiveDescription:
      'Sıcak turuncu-altın detaylı neşeli kostümlü koşucu. Altın ve lezzet toplarken ekstra çarpan kazanır.',
    accentColor: '#ea580c',
    secondaryColor: '#fde047',
    pantsColor: '#431407',
    shoeColor: '#f59e0b',
    hairColor: '#3d2214',
    nearMissBonusMultiplier: 1.1,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.06,
    powerDurationMultiplier: 1.2,
    laneSwitchSpeedMultiplier: 1.22,
    magnetRadiusMultiplier: 1.5,
    multiplierGrowthPerCollectible: 0.07,
  },
  {
    id: 'kerem',
    name: 'Kerem',
    title: 'Amanos Kartalı',
    gender: 'male',
    price: 140000,
    passiveTitle: 'Zirve Sıçrayışı',
    passiveDescription:
      'Siyah-kırmızı dağcı kış ceketli koşucu. Yüksek zıplama ve keskin manevra dengesi.',
    accentColor: '#18181b',
    secondaryColor: '#ef4444',
    pantsColor: '#09090b',
    shoeColor: '#dc2626',
    hairColor: '#171311',
    trailColor: '#fca5a5',
    nearMissBonusMultiplier: 1.22,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.18,
    powerDurationMultiplier: 1.1,
    laneSwitchSpeedMultiplier: 1.2,
    magnetRadiusMultiplier: 1.1,
    multiplierGrowthPerCollectible: 0.045,
  },
  {
    id: 'esra',
    name: 'Esra',
    title: 'Kar Taneciği',
    gender: 'female',
    price: 175000,
    passiveTitle: 'Buz Kristali Kalkanı',
    passiveDescription:
      'Buz mavisi ve beyaz kürklü kış kombinli koşucu. Mıknatıs menzili ve güç süresi artar.',
    accentColor: '#0284c7',
    secondaryColor: '#e0f2fe',
    pantsColor: '#0c4a6e',
    shoeColor: '#7dd3fc',
    hairColor: '#784e2e',
    trailColor: '#bae6fd',
    nearMissBonusMultiplier: 1.12,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.1,
    powerDurationMultiplier: 1.26,
    laneSwitchSpeedMultiplier: 1.3,
    magnetRadiusMultiplier: 1.6,
    multiplierGrowthPerCollectible: 0.05,
  },
  {
    id: 'cemre',
    name: 'Cemre',
    title: 'Zümrüt Ateşi',
    gender: 'female',
    price: 215000,
    passiveTitle: 'Zümrüt Çevikliği',
    passiveDescription:
      'Zümrüt yeşili kış kombinli zarif koşucu. Yüksek şerit hızı, geniş altın mıknatısı ve zümrüt hız izi.',
    accentColor: '#059669',
    secondaryColor: '#fef08a',
    pantsColor: '#064e3b',
    shoeColor: '#10b981',
    hairColor: '#5a2a14',
    trailColor: '#6ee7b7',
    nearMissBonusMultiplier: 1.18,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.12,
    powerDurationMultiplier: 1.16,
    laneSwitchSpeedMultiplier: 1.42,
    magnetRadiusMultiplier: 1.5,
    multiplierGrowthPerCollectible: 0.06,
  },
  {
    id: 'can',
    name: 'Can',
    title: 'Hızlı Dolmuşçu',
    gender: 'male',
    price: 255000,
    passiveTitle: 'Çarşı Ekspresi',
    passiveDescription:
      'Mavi-beyaz şeritli nostaljik şoför yelekli koşucu. Kıl payı geçişlerde yüksek puan ve çevik şerit.',
    accentColor: '#0369a1',
    secondaryColor: '#f8fafc',
    pantsColor: '#1e293b',
    shoeColor: '#0ea5e9',
    hairColor: '#241b16',
    nearMissBonusMultiplier: 1.28,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.08,
    powerDurationMultiplier: 1.15,
    laneSwitchSpeedMultiplier: 1.38,
    magnetRadiusMultiplier: 1.2,
    multiplierGrowthPerCollectible: 0.055,
  },
  {
    id: 'ece',
    name: 'Ece',
    title: 'Gece Işığı',
    gender: 'female',
    price: 300000,
    passiveTitle: 'Neon İz & Hızlı Çarpan',
    passiveDescription:
      'Neon mor-siyah parıltılı gece koşucusu. Neon hız izi bırakır ve çarpanı hızla katlar.',
    accentColor: '#9333ea',
    secondaryColor: '#18181b',
    pantsColor: '#09090b',
    shoeColor: '#c084fc',
    hairColor: '#1e1b4b',
    trailColor: '#c084fc',
    nearMissBonusMultiplier: 1.2,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.12,
    powerDurationMultiplier: 1.18,
    laneSwitchSpeedMultiplier: 1.42,
    magnetRadiusMultiplier: 1.35,
    multiplierGrowthPerCollectible: 0.075,
  },
  {
    id: 'oguz',
    name: 'Oğuz',
    title: 'Yayla Beyi',
    gender: 'male',
    price: 345000,
    passiveTitle: 'Yayla Dayanıklılığı',
    passiveDescription:
      'Kahverengi-krem yün kazaklı ve kışlık atkılı koşucu. Güç sürelerini %35 uzatır.',
    accentColor: '#78350f',
    secondaryColor: '#fef3c7',
    pantsColor: '#292524',
    shoeColor: '#b45309',
    hairColor: '#2e1d12',
    nearMissBonusMultiplier: 1.15,
    hasSpeedTrail: false,
    jumpForceMultiplier: 1.14,
    powerDurationMultiplier: 1.35,
    laneSwitchSpeedMultiplier: 1.18,
    magnetRadiusMultiplier: 1.25,
    multiplierGrowthPerCollectible: 0.055,
  },
  {
    id: 'derya',
    name: 'Derya',
    title: 'Sahil Güneşi',
    gender: 'female',
    price: 395000,
    passiveTitle: 'Akdeniz Esintisi',
    passiveDescription:
      'Mercan-altın renkli sportif kış kombinli koşucu. Üstün şerit çevikliği ve altın mıknatısı.',
    accentColor: '#f43f5e',
    secondaryColor: '#fcd34d',
    pantsColor: '#1f2937',
    shoeColor: '#fb7185',
    hairColor: '#4c2614',
    trailColor: '#fda4af',
    nearMissBonusMultiplier: 1.24,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.12,
    powerDurationMultiplier: 1.22,
    laneSwitchSpeedMultiplier: 1.48,
    magnetRadiusMultiplier: 1.6,
    multiplierGrowthPerCollectible: 0.065,
  },
  {
    id: 'kaan',
    name: 'Kaan',
    title: 'Gölge Koşucu',
    gender: 'male',
    price: 445000,
    passiveTitle: 'Akrobatik Refleks',
    passiveDescription:
      'Antrasit-kırmızı kapüşonlu akrobat. En yüksek zıplama dengesi ve +30% kıl payı bonusu.',
    accentColor: '#27272a',
    secondaryColor: '#dc2626',
    pantsColor: '#18181b',
    shoeColor: '#ef4444',
    hairColor: '#111827',
    trailColor: '#f87171',
    nearMissBonusMultiplier: 1.3,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.2,
    powerDurationMultiplier: 1.2,
    laneSwitchSpeedMultiplier: 1.45,
    magnetRadiusMultiplier: 1.3,
    multiplierGrowthPerCollectible: 0.065,
  },
  {
    id: 'arda',
    name: 'Arda',
    title: 'Hatay Şampiyonu',
    gender: 'male',
    price: 480000,
    passiveTitle: 'Şampiyon Tacı',
    passiveDescription:
      'Asil bordo ve şampiyon altını detaylı usta koşucu! Güçlü yetenekler ve altın ışıltı izi.',
    accentColor: '#7f1d1d',
    secondaryColor: '#facc15',
    pantsColor: '#111827',
    shoeColor: '#b45309',
    hairColor: '#1c1410',
    trailColor: '#facc15',
    nearMissBonusMultiplier: 1.32,
    hasSpeedTrail: true,
    jumpForceMultiplier: 1.22,
    powerDurationMultiplier: 1.34,
    laneSwitchSpeedMultiplier: 1.48,
    magnetRadiusMultiplier: 1.6,
    multiplierGrowthPerCollectible: 0.08,
  },
];

export const REGIONS: readonly RegionConfig[] = [
  {
    id: 'antakya',
    name: 'Antakya Tarihi Çarşı & Cadde',
    subtitle: 'Karlı Antakya taş kemerleri, kırağılı zeytinler ve sıcak kış güneşi',
    badgeColor: '#d97706',
    skyTopHex: 0x3b6ea5,
    skyHorizonHex: 0xf4cfa8,
    fogHex: 0xebd3ba,
    sunHex: 0xffd28a,
    hemiSkyHex: 0xbfe0ff,
    hemiGroundHex: 0x8f6b4a,
  },
  {
    id: 'iskenderun',
    name: 'İskenderun Sahil Rotası',
    subtitle: 'Kar taneleri eşliğinde palmiyeli sahil bandı ve sıcak Akdeniz güneşi',
    badgeColor: '#0284c7',
    skyTopHex: 0x256eb5,
    skyHorizonHex: 0xdff0ff,
    fogHex: 0xd6e9f8,
    sunHex: 0xffe4b5,
    hemiSkyHex: 0xbde3fb,
    hemiGroundHex: 0x8b7e6d,
  },
];

export const CULTURAL_CARDS: readonly CulturalCard[] = [
  {
    id: 'habibi-neccar',
    milestoneMeters: 250,
    title: 'Habib-i Neccar Camii',
    regionLabel: 'Antakya Mirası',
    fact: 'Anadolu sınırları içinde inşa edilen ilk camilerden biri olarak 638 yılından bu yana Antakya kalbinde yükselir.',
    accentHex: '#f59e0b',
  },
  {
    id: 'uzun-carsi',
    milestoneMeters: 500,
    title: 'Tarihi Uzun Çarşı',
    regionLabel: 'Antakya Çarşısı',
    fact: 'Baharat, sabun, bakır işçiliği ve sıcak künefe kokularının birbirine karıştığı asırlık ticaret kalbi.',
    accentHex: '#ea580c',
  },
  {
    id: 'meclis-binasi',
    milestoneMeters: 750,
    title: 'Hatay Meclis Binası',
    regionLabel: 'Cumhuriyet Meydanı',
    fact: '1938-1939 yıllarında Hatay Devleti Millet Meclisi olarak hizmet veren taş mimari şaheser.',
    accentHex: '#d97706',
  },
  {
    id: 'iskenderun-sahil',
    milestoneMeters: 1000,
    title: 'İskenderun Sahil Bandı',
    regionLabel: 'Akdeniz Kıyısı',
    fact: 'Palmiye ağaçlarıyla bezeli kilometrelik yürüyüş yolu ve Amanos Dağları ile kucaklaşan körfez manzarası.',
    accentHex: '#0284c7',
  },
  {
    id: 'st-pierre',
    milestoneMeters: 1250,
    title: 'St. Pierre Kilisesi',
    regionLabel: 'Habib-i Neccar Dağı',
    fact: 'Kayalara oyulmuş mağara kilise, dünyanın en eski hac ve buluşma noktalarından biri olarak kabul edilir.',
    accentHex: '#b45309',
  },
  {
    id: 'arkeoloji-muzesi',
    milestoneMeters: 1500,
    title: 'Hatay Arkeoloji Müzesi',
    regionLabel: 'Mozaik Koleksiyonu',
    fact: 'Dünyanın en zengin Roma dönemi taban mozaik koleksiyonlarından birine ev sahipliği yapar.',
    accentHex: '#0d9488',
  },
];

export const POWERUP_META: Record<
  PowerUpKind,
  { label: string; baseDuration: number; color: string }
> = {
  doner: {
    label: 'Döner Şişi · Dokunulmazlık',
    baseDuration: 7.5,
    color: '#f97316',
  },
  kunefe_magnet: {
    label: 'Künefe Tepsisi · Mıknatıs',
    baseDuration: 9.0,
    color: '#eab308',
  },
  nar_elixir: {
    label: 'Nar Ekşisi İksiri · 2X Skor',
    baseDuration: 10.0,
    color: '#e11d48',
  },
};

export const MONUMENT_META: Record<MonumentKind, MonumentCard> = {
  habibi_neccar: {
    kind: 'habibi_neccar',
    title: 'Habib-i Neccar Camii',
    fact: "Habib-i Neccar Camii — Anadolu'nun ilk camisi, Antakya'nın kalbi.",
    accentHex: '#f59e0b',
  },
  ulu_camii: {
    kind: 'ulu_camii',
    title: 'Antakya Ulu Camii',
    fact: 'Antakya Ulu Camii — Yüzyıllardır ayakta duran tarihi ibadethane.',
    accentHex: '#d97706',
  },
  kaptan_pasa: {
    kind: 'kaptan_pasa',
    title: 'Kaptan Mehmet Paşa Camii',
    fact: "Kaptan Mehmet Paşa Camii — İskenderun'un tarihi sahil mirası.",
    accentHex: '#0284c7',
  },
  uzun_carsi: {
    kind: 'uzun_carsi',
    title: 'Tarihi Uzun Çarşı',
    fact: "Tarihi Uzun Çarşı — Antakya'nın asırlık ticaret ve lezzet durağı.",
    accentHex: '#ea580c',
  },
  meclis_binasi: {
    kind: 'meclis_binasi',
    title: 'Tarihi Hatay Meclis Binası',
    fact: "Tarihi Hatay Meclis Binası — Hatay Devleti'nin simge yapısı.",
    accentHex: '#b45309',
  },
  ataturk_aniti: {
    kind: 'ataturk_aniti',
    title: 'Atatürk Anıtı & Meydanı',
    fact: 'Atatürk Anıtı — Şehrin buluşma noktası.',
    accentHex: '#dc2626',
  },
  st_pierre: {
    kind: 'st_pierre',
    title: 'St. Pierre Kilisesi',
    fact: 'St. Pierre Kilisesi — Habib-i Neccar Dağı eteklerine oyulmuş dünyanın en eski mağara kiliselerinden.',
    accentHex: '#d97706',
  },
  antakya_evi: {
    kind: 'antakya_evi',
    title: 'Tarihi Antakya Evi',
    fact: 'Tarihi Antakya Evi — Taş avlusu, havuzu ve ahşap cumbasıyla yaşayan Antakya yaşamı.',
    accentHex: '#ea580c',
  },
};

export const FREE_ROAM_LANDMARKS: readonly FreeRoamLandmarkMeta[] = [
  {
    id: 'st_pierre',
    title: 'St. Pierre Kilisesi',
    subtitle: 'Habib-i Neccar Etekleri · Mağara Kilise',
    fact: 'Kayalara oyulmuş tarihi mağara kilisesi ve taş avlusuyla Antakya’nın en özel ziyaret duraklarından biridir.',
    accentHex: '#f59e0b',
  },
  {
    id: 'meclis_binasi',
    title: 'Tarihi Hatay Meclis Binası',
    subtitle: 'Cumhuriyet Meydanı · 1938',
    fact: 'Hatay Devleti Millet Meclisi olarak tarih sayfalarına kazınan görkemli taş ve sütunlu yapı.',
    accentHex: '#d97706',
  },
  {
    id: 'antakya_evi',
    title: 'Tarihi Antakya Evi',
    subtitle: 'Avlulu Taş Konak · Yaşam Alanı',
    fact: 'Taş kemerli eyvanı, avlu havuzu ve cumbasıyla mahalle halkının sabah çıkıp akşam döndüğü sıcak yuva.',
    accentHex: '#ea580c',
  },
  {
    id: 'habibi_neccar',
    title: 'Habib-i Neccar Camii',
    subtitle: 'Tarihi Merkez · 638',
    fact: 'Anadolu’daki ilk camilerden biri olan Habib-i Neccar, avlusu ve minaresiyle şehrin kalbidir.',
    accentHex: '#eab308',
  },
  {
    id: 'uzun_carsi',
    title: 'Tarihi Uzun Çarşı & Esnaf',
    subtitle: 'Baharat, Bakır & Künefe Atölyeleri',
    fact: 'Gün boyu ustaların çalıştığı, baharat ve sıcak künefe kokularının yayıldığı asırlık çarşı.',
    accentHex: '#f97316',
  },
  {
    id: 'antakya_kafe',
    title: 'Asi Kıyısı Çay & Kahve Bahçesi',
    subtitle: 'Açık Hava Kafesi · Taş Köprü Yanı',
    fact: 'Şehir sakinlerinin iş molasında veya akşamüstü bir araya gelip çay ve kahve içtiği keyif durağı.',
    accentHex: '#38bdf8',
  },
  {
    id: 'ataturk_aniti',
    title: 'Atatürk Anıtı & Meydanı',
    subtitle: 'Şehir Buluşma Noktası',
    fact: 'Antakya halkının yürüyüş yaptığı, fotoğraf çektiği ve buluştuğu tarihi meydan.',
    accentHex: '#ef4444',
  },
];

export const CINEMATIC_CAMERA_META: ReadonlyArray<{
  id: CinematicCameraMode;
  label: string;
  shortLabel: string;
}> = [
  { id: 'follow', label: 'Takip Açısı', shortLabel: 'Takip' },
  { id: 'cinematic_orbit', label: 'Sinematik Drone', shortLabel: 'Drone' },
  { id: 'street_low', label: 'Sokak Kadrajı', shortLabel: 'Sokak' },
  { id: 'landmark_showcase', label: 'Tarihi Mekan Turu', shortLabel: 'Mekan Turu' },
  { id: 'photo_fpv', label: 'Fotoğrafçı Gözü', shortLabel: 'Vizör' },
];

export type RunnerCameraMode =
  | 'follow'
  | 'cinematic_drone'
  | 'side_street'
  | 'rear_panoramic';

export interface RunnerCameraMeta {
  id: RunnerCameraMode;
  label: string;
  shortLabel: string;
}

export const RUNNER_CAMERA_META: readonly RunnerCameraMeta[] = [
  { id: 'follow', label: 'Standart Takip', shortLabel: 'Takip' },
  { id: 'cinematic_drone', label: 'Sinematik Drone', shortLabel: 'Sinematik' },
  { id: 'side_street', label: 'Yan Sokak Sinematik', shortLabel: 'Sokak' },
  { id: 'rear_panoramic', label: 'Panoramik & Arka', shortLabel: 'Panorama' },
];

export const TOTAL_STORY_LEVELS = 500;

export const STORY_THEMES: readonly StoryThemeConfig[] = [
  {
    id: 'antakya_bazaar',
    chapterIndex: 0,
    levelRangeLabel: 'Bölüm 1 - 100',
    name: 'Antakya Tarihi Çarşı & Camiler',
    subtitle: 'Karlı kış sokakları, kemerler ve tarihi taş çarşı',
    baseRegion: 'antakya',
    accentHex: '#f59e0b',
    skyTopHex: 0x3b6ea5,
    skyHorizonHex: 0xf4cfa8,
    fogHex: 0xebd3ba,
    fogDensity: 0.0085,
    sunHex: 0xffd28a,
    sunIntensity: 2.15,
    hemiSkyHex: 0xbfe0ff,
    hemiGroundHex: 0x8f6b4a,
    hemiIntensity: 0.88,
    groundHex: 0xc8b292,
    seaHex: 0x99d5c9,
    roadTintHex: 0xffffff,
    snowHex: 0xffffff,
    snowOpacity: 0.9,
    extraTrampolines: false,
    extraOverpasses: false,
    extraBridges: false,
    nightLights: false,
  },
  {
    id: 'asi_bridges',
    chapterIndex: 1,
    levelRangeLabel: 'Bölüm 101 - 200',
    name: 'Asi Nehri & Taş Köprüler',
    subtitle: 'Nehir manzaralı akşam ışıkları ve tarihi taş köprüler',
    baseRegion: 'antakya',
    accentHex: '#fb923c',
    skyTopHex: 0x1e355e,
    skyHorizonHex: 0xe29568,
    fogHex: 0xd99b78,
    fogDensity: 0.0082,
    sunHex: 0xffb86c,
    sunIntensity: 1.95,
    hemiSkyHex: 0x93c5fd,
    hemiGroundHex: 0x6c4c38,
    hemiIntensity: 0.86,
    groundHex: 0xa68c74,
    seaHex: 0x2299aa,
    roadTintHex: 0xffe8d6,
    snowHex: 0xfef3c7,
    snowOpacity: 0.82,
    extraTrampolines: false,
    extraOverpasses: false,
    extraBridges: true,
    nightLights: true,
  },
  {
    id: 'iskenderun_coast',
    chapterIndex: 2,
    levelRangeLabel: 'Bölüm 201 - 300',
    name: 'İskenderun Sahil & Kordon',
    subtitle: 'Sahil yürüyüş yolu, palmiyeler ve Akdeniz esintisi',
    baseRegion: 'iskenderun',
    accentHex: '#38bdf8',
    skyTopHex: 0x1d68b2,
    skyHorizonHex: 0xdff0ff,
    fogHex: 0xd6e9f8,
    fogDensity: 0.0068,
    sunHex: 0xffe4b5,
    sunIntensity: 2.2,
    hemiSkyHex: 0xbde3fb,
    hemiGroundHex: 0x8b7e6d,
    hemiIntensity: 0.92,
    groundHex: 0xbccbd8,
    seaHex: 0x38bdf8,
    roadTintHex: 0xffffff,
    snowHex: 0xe0f2fe,
    snowOpacity: 0.72,
    extraTrampolines: false,
    extraOverpasses: false,
    extraBridges: false,
    nightLights: false,
  },
  {
    id: 'harbiye_highlands',
    chapterIndex: 3,
    levelRangeLabel: 'Bölüm 301 - 400',
    name: 'Harbiye Şelaleleri & Yayla Parkuru',
    subtitle: 'Bol trambolinli ve üst geçitli doğa ve şelale rotası',
    baseRegion: 'antakya',
    accentHex: '#34d399',
    skyTopHex: 0x1f5f66,
    skyHorizonHex: 0xcbeee6,
    fogHex: 0xbfe4dc,
    fogDensity: 0.0076,
    sunHex: 0xfef08a,
    sunIntensity: 2.1,
    hemiSkyHex: 0xa7f3d0,
    hemiGroundHex: 0x5c7455,
    hemiIntensity: 0.94,
    groundHex: 0x7a9670,
    seaHex: 0x2dd4bf,
    roadTintHex: 0xe8f5ee,
    snowHex: 0xd1fae5,
    snowOpacity: 0.78,
    extraTrampolines: true,
    extraOverpasses: true,
    extraBridges: true,
    nightLights: false,
  },
  {
    id: 'hatay_summit',
    chapterIndex: 4,
    levelRangeLabel: 'Bölüm 401 - 500',
    name: 'Hatay Şampiyonlar Zirvesi',
    subtitle: 'Yüksek tempolu gece ve yılbaşı ışıklı final etapları',
    baseRegion: 'antakya',
    accentHex: '#c084fc',
    skyTopHex: 0x0b1124,
    skyHorizonHex: 0x372866,
    fogHex: 0x231b46,
    fogDensity: 0.0078,
    sunHex: 0xfbbf24,
    sunIntensity: 1.75,
    hemiSkyHex: 0x818cf8,
    hemiGroundHex: 0x3b2a47,
    hemiIntensity: 0.85,
    groundHex: 0x544b6b,
    seaHex: 0x1e3a5f,
    roadTintHex: 0xdad5f5,
    snowHex: 0xfef08a,
    snowOpacity: 0.94,
    extraTrampolines: true,
    extraOverpasses: true,
    extraBridges: false,
    nightLights: true,
  },
];

export const SCENE_ZONE_ORDER: readonly SceneZoneId[] = [
  'uzun_carsi',
  'tas_kopru',
  'asi_kiyisi',
  'harbiye_yayla',
  'iskenderun_sahil',
  'gece_kis_isiklari',
];

export const SCENE_ZONES: Record<SceneZoneId, SceneZoneConfig> = {
  tas_kopru: {
    id: 'tas_kopru',
    name: 'Taş Köprü',
    subtitle: 'Taş Köprü & Nehir Hattı',
    baseRegion: 'antakya',
    accentHex: '#38bdf8',
    skyTopHex: 0x224b7c,
    skyHorizonHex: 0xcbe6f8,
    fogHex: 0xbfdbed,
    fogDensity: 0.0076,
    sunHex: 0xffe5bd,
    sunIntensity: 2.08,
    hemiSkyHex: 0xbfdbfe,
    hemiGroundHex: 0x67584a,
    hemiIntensity: 0.92,
    rimHex: 0x7dd3fc,
    rimIntensity: 0.7,
    groundHex: 0x9aa8b8,
    seaHex: 0x29a3bd,
    waterRoughness: 0.11,
    waterMetalness: 0.42,
    roadTintHex: 0xf4f7fc,
    snowHex: 0xffffff,
    snowOpacity: 0.88,
    showNightLights: false,
    showHighlandProps: false,
    showSkylineProps: true,
    showBridgeApproach: true,
    preferBridgeSetpiece: true,
    preferArchSpawn: false,
    preferParkourSetpiece: false,
  },
  uzun_carsi: {
    id: 'uzun_carsi',
    name: 'Uzun Çarşı',
    subtitle: 'Tarihi Kemerler & Taş Sokaklar',
    baseRegion: 'antakya',
    accentHex: '#f59e0b',
    skyTopHex: 0x3b6ea5,
    skyHorizonHex: 0xf4cfa8,
    fogHex: 0xebd3ba,
    fogDensity: 0.0084,
    sunHex: 0xffd28a,
    sunIntensity: 2.15,
    hemiSkyHex: 0xbfe0ff,
    hemiGroundHex: 0x8f6b4a,
    hemiIntensity: 0.88,
    rimHex: 0xbae6fd,
    rimIntensity: 0.58,
    groundHex: 0xc8b292,
    seaHex: 0x7bc8bf,
    waterRoughness: 0.16,
    waterMetalness: 0.28,
    roadTintHex: 0xffffff,
    snowHex: 0xffffff,
    snowOpacity: 0.88,
    showNightLights: false,
    showHighlandProps: false,
    showSkylineProps: false,
    showBridgeApproach: false,
    preferBridgeSetpiece: false,
    preferArchSpawn: true,
    preferParkourSetpiece: false,
  },
  asi_kiyisi: {
    id: 'asi_kiyisi',
    name: 'Asi Kıyısı',
    subtitle: 'Nehir Hattı & Şehir Silüeti',
    baseRegion: 'antakya',
    accentHex: '#fb923c',
    skyTopHex: 0x1e355e,
    skyHorizonHex: 0xe29568,
    fogHex: 0xd99b78,
    fogDensity: 0.008,
    sunHex: 0xffb86c,
    sunIntensity: 1.98,
    hemiSkyHex: 0x93c5fd,
    hemiGroundHex: 0x6c4c38,
    hemiIntensity: 0.88,
    rimHex: 0xfdba74,
    rimIntensity: 0.65,
    groundHex: 0xa68c74,
    seaHex: 0x1e8ca3,
    waterRoughness: 0.13,
    waterMetalness: 0.36,
    roadTintHex: 0xffe8d6,
    snowHex: 0xfef3c7,
    snowOpacity: 0.82,
    showNightLights: true,
    showHighlandProps: false,
    showSkylineProps: true,
    showBridgeApproach: true,
    preferBridgeSetpiece: true,
    preferArchSpawn: false,
    preferParkourSetpiece: false,
  },
  harbiye_yayla: {
    id: 'harbiye_yayla',
    name: 'Harbiye Yayla',
    subtitle: 'Şelaleler & Akrobasi Parkuru',
    baseRegion: 'antakya',
    accentHex: '#34d399',
    skyTopHex: 0x1f5f66,
    skyHorizonHex: 0xcbeee6,
    fogHex: 0xbfe4dc,
    fogDensity: 0.0076,
    sunHex: 0xfef08a,
    sunIntensity: 2.1,
    hemiSkyHex: 0xa7f3d0,
    hemiGroundHex: 0x5c7455,
    hemiIntensity: 0.94,
    rimHex: 0x99f6e4,
    rimIntensity: 0.64,
    groundHex: 0x7a9670,
    seaHex: 0x2dd4bf,
    waterRoughness: 0.14,
    waterMetalness: 0.34,
    roadTintHex: 0xe8f5ee,
    snowHex: 0xd1fae5,
    snowOpacity: 0.78,
    showNightLights: false,
    showHighlandProps: true,
    showSkylineProps: false,
    showBridgeApproach: false,
    preferBridgeSetpiece: false,
    preferArchSpawn: false,
    preferParkourSetpiece: true,
  },
  iskenderun_sahil: {
    id: 'iskenderun_sahil',
    name: 'İskenderun Sahil',
    subtitle: 'Kordon Yolu & Akdeniz Esintisi',
    baseRegion: 'iskenderun',
    accentHex: '#0ea5e9',
    skyTopHex: 0x1d68b2,
    skyHorizonHex: 0xdff0ff,
    fogHex: 0xd6e9f8,
    fogDensity: 0.0068,
    sunHex: 0xffe4b5,
    sunIntensity: 2.2,
    hemiSkyHex: 0xbde3fb,
    hemiGroundHex: 0x8b7e6d,
    hemiIntensity: 0.92,
    rimHex: 0xbae6fd,
    rimIntensity: 0.62,
    groundHex: 0xbccbd8,
    seaHex: 0x38bdf8,
    waterRoughness: 0.13,
    waterMetalness: 0.36,
    roadTintHex: 0xffffff,
    snowHex: 0xe0f2fe,
    snowOpacity: 0.72,
    showNightLights: false,
    showHighlandProps: false,
    showSkylineProps: false,
    showBridgeApproach: false,
    preferBridgeSetpiece: false,
    preferArchSpawn: false,
    preferParkourSetpiece: false,
  },
  gece_kis_isiklari: {
    id: 'gece_kis_isiklari',
    name: 'Gece Kış Işıkları',
    subtitle: 'Sıcak Fenerler & Parıltılı Kar',
    baseRegion: 'antakya',
    accentHex: '#c084fc',
    skyTopHex: 0x090f24,
    skyHorizonHex: 0x2f255c,
    fogHex: 0x1f1942,
    fogDensity: 0.0078,
    sunHex: 0xfbbf24,
    sunIntensity: 1.72,
    hemiSkyHex: 0x818cf8,
    hemiGroundHex: 0x3b2a47,
    hemiIntensity: 0.88,
    rimHex: 0xa855f7,
    rimIntensity: 0.75,
    groundHex: 0x4b4668,
    seaHex: 0x1d3b66,
    waterRoughness: 0.1,
    waterMetalness: 0.46,
    roadTintHex: 0xdad5f5,
    snowHex: 0xfef08a,
    snowOpacity: 0.95,
    showNightLights: true,
    showHighlandProps: false,
    showSkylineProps: true,
    showBridgeApproach: false,
    preferBridgeSetpiece: false,
    preferArchSpawn: true,
    preferParkourSetpiece: true,
  },
};

