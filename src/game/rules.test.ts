import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activateSkateboard,
  advanceMultiplier,
  addCollectibleStockToVault,
  ACHIEVEMENT_DEFINITIONS,
  CHASE_DANGER_GAP,
  classifyHitSeverity,
  computeDynamicFov,
  computeNearMissPoints,
  computePowerUpDuration,
  computeRunSpeed,
  computeSurfaceHeightAt,
  computeTrampolineJumpVelocity,
  consumeSkateboardOnHit,
  convertFoodStockToGold,
  createDefaultAchievementState,
  createInitialChaseState,
  createInitialSkateboardState,
  DESSERT_GOLD_VALUE,
  evaluateObstacleInteraction,
  getCharacterConfig,
  getCollectiblePoints,
  getEffectiveScoreMultiplier,
  getNextCulturalMilestone,
  getNextRunnerCameraMode,
  getObstacleBoundingBox,
  getObstacleWarningSignSpec,
  getRunnerCameraMeta,
  getSortedAchievementRows,
  getTotalPurchasingPower,
  GRAVITY_ACCEL,
  INITIAL_CHASE_GAP,
  loadAchievementState,
  loadBestScore,
  MAX_CHASE_GAP,
  MEAT_GOLD_VALUE,
  NORMAL_JUMP_VELOCITY,
  OBSTACLE_WARNING_SIGNS,
  planSpawnGroup,
  recordAchievementProgress,
  resolveChaseOnCollision,
  saveBestScore,
  SKATEBOARD_COOLDOWN,
  SKATEBOARD_DURATION,
  SKATEBOARD_GRACE_DURATION,
  addGoldToVault,
  consumeStarterShieldForRun,
  createDefaultMarketState,
  equipMarketItem,
  getActiveSpecialModifiers,
  getEquippedSkateboardConfig,
  loadMarketState,
  purchaseMarketItem,
  computeLevelStars,
  getInitialSceneZoneForEndless,
  getInitialSceneZoneForLevel,
  getLevelConfig,
  getNextSceneZone,
  getSceneZoneConfig,
  getStoryThemeForLevel,
  loadStoryProgress,
  resolveSurfaceAndWallBounds,
  saveStoryLevelResult,
  SCENE_ZONE_SEGMENT_METERS,
  stepChaseState,
  stepSkateboardState,
  STORY_STARS_STORAGE_KEY,
  STORY_UNLOCKED_STORAGE_KEY,
} from './rules';
import {
  BASE_FOV,
  BASE_RUN_SPEED,
  CHARACTERS,
  LANE_X_POSITIONS,
  MAX_FOV,
  MAX_RUN_SPEED,
  SCENE_ZONE_ORDER,
  SCENE_ZONES,
} from './types';
import { MARKET_OUTFITS, MARKET_SKATEBOARDS } from './rules';

test('speed and FOV scale monotonically and clamp to configured bounds', () => {
  assert.equal(computeRunSpeed(0), BASE_RUN_SPEED);
  assert.equal(computeRunSpeed(10000), MAX_RUN_SPEED);
  assert.ok(computeRunSpeed(500) > BASE_RUN_SPEED);

  assert.equal(computeDynamicFov(BASE_RUN_SPEED), BASE_FOV);
  assert.equal(computeDynamicFov(MAX_RUN_SPEED), MAX_FOV);
  assert.ok(computeDynamicFov(25) > BASE_FOV && computeDynamicFov(25) < MAX_FOV);
});

test('22-character roster includes all requested mixed-gender names, titles, and passives', () => {
  assert.equal(CHARACTERS.length, 22);
  const expectedRoster = [
    ['furkan', 'Furkan', 'Hatay Koşucusu'],
    ['hamdi', 'Avcı Böcek Faruk', 'Çarşı Efsanesi'],
    ['hakan', 'Hakan', 'Hatay Efsanesi'],
    ['busra', 'Büşra', 'Kış Yıldızı'],
    ['mustafa', 'Mustafa', 'Küre Üstadı'],
    ['rumeysa', 'Rümeysa', 'Harbiye Perisi'],
    ['zeynep', 'Zeynep', 'Defne Güzeli'],
    ['hatice', 'Hatice', 'Antakya Prensesi'],
    ['mehmet', 'Mehmet', 'Çarşı Ustası'],
    ['emre', 'Emre', 'Çarşı Mucidi'],
    ['elif', 'Elif', 'Samandağ Fırtınası'],
    ['burak', 'Burak', 'İskenderun Kaptanı'],
    ['melis', 'Melis', 'Künefe Kraliçesi'],
    ['kerem', 'Kerem', 'Amanos Kartalı'],
    ['esra', 'Esra', 'Kar Taneciği'],
    ['cemre', 'Cemre', 'Zümrüt Ateşi'],
    ['can', 'Can', 'Hızlı Dolmuşçu'],
    ['ece', 'Ece', 'Gece Işığı'],
    ['oguz', 'Oğuz', 'Yayla Beyi'],
    ['derya', 'Derya', 'Sahil Güneşi'],
    ['kaan', 'Kaan', 'Gölge Koşucu'],
    ['arda', 'Arda', 'Hatay Şampiyonu'],
  ] as const;

  assert.deepEqual(
    CHARACTERS.map((c) => [c.id, c.name, c.title]),
    expectedRoster,
  );
  assert.equal(CHARACTERS.filter((c) => c.gender === 'female').length, 10);
  assert.equal(CHARACTERS.filter((c) => c.gender === 'male').length, 11);

  const furkan = getCharacterConfig('furkan');
  const hamdi = getCharacterConfig('hamdi');
  const hakan = getCharacterConfig('hakan');
  const mehmet = getCharacterConfig('mehmet');
  const cemre = getCharacterConfig('cemre');
  const busra = getCharacterConfig('busra');
  const mustafa = getCharacterConfig('mustafa');
  const emre = getCharacterConfig('emre');
  const arda = getCharacterConfig('arda');

  // Furkan: +25% near-miss bonus (50 -> 63) & speed trail
  assert.equal(computeNearMissPoints(furkan), 63);
  assert.equal(furkan.hasSpeedTrail, true);
  assert.equal(furkan.price, 0);

  // Hakan: higher jump & speed trail
  assert.ok(hakan.jumpForceMultiplier > 1.1);
  assert.equal(hakan.hasSpeedTrail, true);

  // Mehmet: extended power duration & near-miss bonus
  assert.ok(mehmet.powerDurationMultiplier > 1.2);
  assert.ok(mehmet.nearMissBonusMultiplier > 1.1);

  // Cemre: agile female runner with speed trail & magnet range
  assert.equal(cemre.gender, 'female');
  assert.ok(cemre.laneSwitchSpeedMultiplier > 1.35);
  assert.ok(cemre.magnetRadiusMultiplier >= 1.5);
  assert.equal(cemre.hasSpeedTrail, true);

  // Mustafa: +30% power duration
  assert.ok(
    computePowerUpDuration('doner', mustafa) >
      computePowerUpDuration('doner', furkan),
  );
  assert.equal(computePowerUpDuration('nar_elixir', mustafa), 13);

  // Büşra: faster lane switching & magnet range
  assert.ok(busra.laneSwitchSpeedMultiplier > 1.3);
  assert.ok(busra.magnetRadiusMultiplier > 1.5);

  // Emre: faster multiplier gain per collected coin
  const emreMult = advanceMultiplier(1, emre);
  const furkanMult = advanceMultiplier(1, furkan);
  assert.ok(emreMult > furkanMult);
  assert.equal(getEffectiveScoreMultiplier(2.4, true), 4);

  // Avcı Böcek Faruk: balanced agile winter beetle bonuses
  assert.equal(computeNearMissPoints(hamdi), 57);
  assert.ok(hamdi.jumpForceMultiplier > 1.05);
  assert.ok(hamdi.laneSwitchSpeedMultiplier > 1.15);

  // Arda: peak final champion bonuses
  assert.ok(arda.nearMissBonusMultiplier > furkan.nearMissBonusMultiplier);
  assert.ok(arda.powerDurationMultiplier > mustafa.powerDurationMultiplier);
});

test('obstacle collision and near-miss detection distinguish jump, slide, and adjacent lanes', () => {
  const barrier = getObstacleBoundingBox('wooden_barrier', 1, 0);
  // Standing directly in barrier -> hit
  assert.equal(
    evaluateObstacleInteraction(
      { x: 0, y: 0, z: 0, halfWidth: 0.35, height: 1.75, halfDepth: 0.35 },
      barrier,
    ),
    'hit',
  );
  // Jumping closely over barrier -> near_miss
  assert.equal(
    evaluateObstacleInteraction(
      { x: 0, y: 1.2, z: 0, halfWidth: 0.35, height: 1.75, halfDepth: 0.35 },
      barrier,
    ),
    'near_miss',
  );
  // Adjacent lane close pass -> near_miss
  assert.equal(
    evaluateObstacleInteraction(
      { x: 1.6, y: 0, z: 0, halfWidth: 0.35, height: 1.75, halfDepth: 0.35 },
      barrier,
    ),
    'near_miss',
  );

  // High hanging sign: standing hits, sliding passes underneath with near_miss
  const sign = getObstacleBoundingBox('hanging_sign', 1, 0);
  assert.equal(
    evaluateObstacleInteraction(
      { x: 0, y: 0, z: 0, halfWidth: 0.35, height: 1.75, halfDepth: 0.35 },
      sign,
    ),
    'hit',
  );
  assert.equal(
    evaluateObstacleInteraction(
      { x: 0, y: 0, z: 0, halfWidth: 0.34, height: 0.68, halfDepth: 0.34 },
      sign,
    ),
    'near_miss',
  );
});

test('diversified collectibles award distinct scaled points for gold_coin, kebab_meat, and kunefe_dessert', () => {
  assert.equal(getCollectiblePoints('gold_coin', 1), 10);
  assert.equal(getCollectiblePoints('kebab_meat', 1), 35);
  assert.equal(getCollectiblePoints('kunefe_dessert', 1), 50);
  assert.equal(getCollectiblePoints('kebab_meat', 2), 70);
  assert.equal(getCollectiblePoints('kunefe_dessert', 3), 150);
});

test('cultural milestones trigger once in order and localStorage best score persists', () => {
  const shown = new Set<string>();
  assert.equal(getNextCulturalMilestone(100, shown), null);

  const first = getNextCulturalMilestone(260, shown);
  assert.equal(first?.id, 'habibi-neccar');
  shown.add(first!.id);

  assert.equal(getNextCulturalMilestone(300, shown), null);
  const second = getNextCulturalMilestone(510, shown);
  assert.equal(second?.id, 'uzun-carsi');

  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
  assert.equal(loadBestScore(mockStorage), 0);
  assert.deepEqual(saveBestScore(420, mockStorage), {
    bestScore: 420,
    isNewBest: true,
  });
  assert.deepEqual(saveBestScore(300, mockStorage), {
    bestScore: 420,
    isNewBest: false,
  });
  assert.equal(loadBestScore(mockStorage), 420);
});

test('MONUMENT_META defines all 8 Hatay mosques, St. Pierre, Antakya Evi, and landmarks with Turkish copy', async () => {
  const { MONUMENT_META } = await import('./types');
  const expected = [
    'habibi_neccar',
    'ulu_camii',
    'kaptan_pasa',
    'uzun_carsi',
    'meclis_binasi',
    'ataturk_aniti',
    'st_pierre',
    'antakya_evi',
  ] as const;
  for (const kind of expected) {
    assert.ok(MONUMENT_META[kind], `Missing MONUMENT_META for ${kind}`);
    assert.ok(MONUMENT_META[kind].title.length > 3);
    assert.ok(MONUMENT_META[kind].fact.includes('—'));
  }
});

test('green_block obstacle blocks standing players and clears on jump with near_miss', () => {
  const block = getObstacleBoundingBox('green_block', 1, 0);
  assert.equal(
    evaluateObstacleInteraction(
      { x: 0, y: 0, z: 0, halfWidth: 0.34, height: 1.72, halfDepth: 0.34 },
      block,
    ),
    'hit',
  );
  assert.equal(
    evaluateObstacleInteraction(
      { x: 0, y: 1.15, z: 0, halfWidth: 0.34, height: 1.72, halfDepth: 0.34 },
      block,
    ),
    'near_miss',
  );
});

test('planSpawnGroup always leaves a clear escape lane, avoids duplicate lanes, and balances all obstacle types', () => {
  const seenKinds = new Set<string>();
  let prevStaticLanes: number[] = [];

  for (let i = 1; i <= 80; i++) {
    const plan = planSpawnGroup(i, prevStaticLanes);
    const usedLanes = new Set<number>();

    for (const obs of plan.obstacles) {
      seenKinds.add(obs.kind);
      assert.equal(usedLanes.has(obs.lane), false, `Duplicate lane in pattern ${i}`);
      usedLanes.add(obs.lane);
      assert.notEqual(obs.lane, plan.clearLane, `Clear lane ${plan.clearLane} was blocked in pattern ${i}`);
      if (obs.kind === 'dolmus' && obs.moving) {
        assert.equal(
          prevStaticLanes.includes(obs.lane),
          false,
          `Moving dolmus spawned behind static obstacle in lane ${obs.lane}`,
        );
      }
    }

    assert.ok(usedLanes.size <= 2, 'Never form a 3-lane impenetrable wall');
    assert.ok(plan.collectibles.length >= 1);
    prevStaticLanes = plan.obstacles.filter((o) => !o.moving).map((o) => o.lane);
  }

  for (const required of [
    'kunefe_stall',
    'wooden_barrier',
    'green_block',
    'hanging_sign',
    'dolmus',
  ]) {
    assert.ok(seenKinds.has(required), `Expected obstacle kind ${required} in rotation`);
  }
});

test('trampoline jump velocity yields 2.5x normal jump peak height', () => {
  const normalPeak = (NORMAL_JUMP_VELOCITY * NORMAL_JUMP_VELOCITY) / (2 * GRAVITY_ACCEL);
  const trampVy = computeTrampolineJumpVelocity(1.0);
  const trampPeak = (trampVy * trampVy) / (2 * GRAVITY_ACCEL);
  assert.ok(Math.abs(trampPeak / normalPeak - 2.5) < 0.001);
});

test('police & dog chase opens gap on clean run, closes on stumble, and catches on second stumble or crash', () => {
  let chase = createInitialChaseState();
  assert.equal(chase.gapMeters, INITIAL_CHASE_GAP);

  // Clean running pushes police & dog out off-screen
  for (let i = 0; i < 12; i++) {
    chase = stepChaseState(chase, 1.0, { speedBoostActive: false, donerActive: false });
  }
  assert.equal(chase.gapMeters, MAX_CHASE_GAP);

  // Lateral graze classifies as stumble and brings police close inside danger gap
  const box = getObstacleBoundingBox('green_block', 1, 0);
  const grazeSeverity = classifyHitSeverity(
    { x: 1.02, y: 0, z: 0, halfWidth: 0.34, height: 1.72, halfDepth: 0.34 },
    box,
  );
  assert.equal(grazeSeverity, 'stumble');

  const firstStumble = resolveChaseOnCollision(chase, grazeSeverity);
  assert.equal(firstStumble.caught, false);
  assert.ok(firstStumble.nextState.gapMeters <= CHASE_DANGER_GAP);

  // Second stumble while close -> Yakalandın!
  const secondStumble = resolveChaseOnCollision(firstStumble.nextState, 'stumble');
  assert.equal(secondStumble.caught, true);

  // Direct center hit -> crash -> immediate catch even from far chase gap
  const centerSeverity = classifyHitSeverity(
    { x: 0, y: 0, z: 0, halfWidth: 0.34, height: 1.72, halfDepth: 0.34 },
    box,
  );
  assert.equal(centerSeverity, 'crash');
  assert.equal(resolveChaseOnCollision(chase, centerSeverity).caught, true);
});

test('computeSurfaceHeightAt solves overpass ramp, upper deck, pass-underneath, and river bridge walkways', () => {
  const overpass = { z: -11, rampLane: 0, deckLanes: [0, 1] as const, deckHeight: 2.75 };
  // Mid-ramp on lane 0 (ramp spans z+14=+3 to z+8=-3, so z=-11 puts origin halfway up ramp)
  const midRampY = computeSurfaceHeightAt(LANE_X_POSITIONS[0], 0.8, [overpass], []);
  assert.ok(midRampY > 1.2 && midRampY < 1.5);

  // On upper deck of lane 1 when high enough
  const overpassDeck = { z: 0, rampLane: 0, deckLanes: [0, 1] as const, deckHeight: 2.75 };
  assert.equal(
    computeSurfaceHeightAt(LANE_X_POSITIONS[1], 2.75, [overpassDeck], []),
    2.75,
  );
  // Running underneath lane 1 at ground height remains at y = 0
  assert.equal(
    computeSurfaceHeightAt(LANE_X_POSITIONS[1], 0, [overpassDeck], []),
    0,
  );

  // Stone river bridge: raised side lane vs main deck
  const bridge = { z: 0, raisedLane: 2, deckHeight: 0.42, raisedHeight: 1.08 };
  assert.equal(
    computeSurfaceHeightAt(LANE_X_POSITIONS[1], 0, [], [bridge]),
    0.42,
  );
  assert.equal(
    computeSurfaceHeightAt(LANE_X_POSITIONS[2], 0.5, [], [bridge]),
    1.08,
  );
});

test('skateboard activates for duration, enters cooldown on expiry, and sacrifices on hit with grace protection', () => {
  let sk = createInitialSkateboardState();
  const act1 = activateSkateboard(sk);
  assert.equal(act1.activated, true);
  assert.equal(act1.nextState.activeTimer, SKATEBOARD_DURATION);
  sk = act1.nextState;

  // Cannot re-activate while already active
  assert.equal(activateSkateboard(sk).activated, false);

  // Hitting an obstacle while riding sacrifices the skateboard & starts cooldown + grace
  const hitRes = consumeSkateboardOnHit(sk);
  assert.equal(hitRes.absorbed, true);
  assert.equal(hitRes.nextState.activeTimer, 0);
  assert.equal(hitRes.nextState.cooldownTimer, SKATEBOARD_COOLDOWN);
  assert.equal(hitRes.nextState.graceTimer, SKATEBOARD_GRACE_DURATION);
  sk = hitRes.nextState;

  // Cannot re-activate during cooldown
  assert.equal(activateSkateboard(sk).activated, false);

  // Advance past cooldown -> ready again, then let natural duration expire into cooldown
  sk = stepSkateboardState(sk, SKATEBOARD_COOLDOWN + 0.1);
  assert.equal(sk.cooldownTimer, 0);
  assert.equal(sk.graceTimer, 0);

  const act2 = activateSkateboard(sk);
  assert.equal(act2.activated, true);
  sk = stepSkateboardState(act2.nextState, SKATEBOARD_DURATION + 0.1);
  assert.equal(sk.activeTimer, 0);
  assert.equal(sk.cooldownTimer, SKATEBOARD_COOLDOWN);
});

test('gold vault accumulates persistently and reloads intact from storage', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  let market = loadMarketState(mockStorage);
  assert.equal(market.vaultGold, 0);
  assert.equal(market.equippedOutfit, 'holiday_knit');
  assert.equal(market.equippedSkateboard, 'classic');

  market = addGoldToVault(market, 45, mockStorage);
  market = addGoldToVault(market, 80, mockStorage);
  assert.equal(market.vaultGold, 125);

  const reloaded = loadMarketState(mockStorage);
  assert.equal(reloaded.vaultGold, 125);
});

test('market blocks unaffordable purchases with Turkish message and supports buy -> equip flow across all categories', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  assert.equal(MARKET_OUTFITS.length, 12);
  assert.equal(MARKET_SKATEBOARDS.length, 12);

  let state = createDefaultMarketState();
  assert.equal(state.equippedCharacter, 'furkan');
  assert.deepEqual(state.unlockedCharacters, ['furkan']);

  // Removed legacy 'ahmet' character migrates cleanly to 'furkan', while 'hakan' remains valid
  const legacyMap = new Map<string, string>([
    [
      'hatay_kosusu_market_v1',
      JSON.stringify({
        vaultGold: 50,
        unlockedCharacters: ['ahmet', 'hakan', 'busra'],
        equippedCharacter: 'ahmet',
      }),
    ],
  ]);
  const migrated = loadMarketState({
    getItem: (k) => legacyMap.get(k) ?? null,
  });
  assert.equal(migrated.equippedCharacter, 'furkan');
  assert.equal(migrated.unlockedCharacters.includes('furkan'), true);
  assert.equal(migrated.unlockedCharacters.includes('hakan'), true);

  // Attempting to buy with 0 gold returns insufficient_gold and keeps balance 0
  const failBuy = purchaseMarketItem(state, 'outfits', 'winter_parka', mockStorage);
  assert.equal(failBuy.status, 'insufficient_gold');
  assert.equal(failBuy.message, 'Yeterli altın yok!');
  assert.equal(failBuy.nextState.vaultGold, 0);
  assert.equal(failBuy.nextState.unlockedOutfits.includes('winter_parka'), false);

  const failCharBuy = purchaseMarketItem(state, 'characters', 'busra', mockStorage);
  assert.equal(failCharBuy.status, 'insufficient_gold');
  assert.equal(failCharBuy.nextState.unlockedCharacters.includes('busra'), false);

  // Add 6,000 gold -> buy character (5,000), outfit (220), skateboard (80), and special perks (50 + 110)
  state = addGoldToVault(state, 6000, mockStorage);

  const buyChar = purchaseMarketItem(state, 'characters', 'busra', mockStorage);
  assert.equal(buyChar.status, 'purchased');
  state = buyChar.nextState;
  assert.equal(state.vaultGold, 1000);
  assert.equal(state.equippedCharacter, 'busra');
  assert.equal(state.unlockedCharacters.includes('busra'), true);

  state = equipMarketItem(state, 'characters', 'furkan', mockStorage).nextState;
  assert.equal(state.equippedCharacter, 'furkan');
  state = equipMarketItem(state, 'characters', 'busra', mockStorage).nextState;
  assert.equal(state.equippedCharacter, 'busra');

  const buyOutfit = purchaseMarketItem(state, 'outfits', 'royal_gold', mockStorage);
  assert.equal(buyOutfit.status, 'purchased');
  state = buyOutfit.nextState;
  assert.equal(state.vaultGold, 780);
  assert.equal(state.equippedOutfit, 'royal_gold');
  assert.equal(state.unlockedOutfits.includes('royal_gold'), true);

  // Equip back to starter outfit then back to royal_gold
  state = equipMarketItem(state, 'outfits', 'holiday_knit', mockStorage).nextState;
  assert.equal(state.equippedOutfit, 'holiday_knit');
  state = equipMarketItem(state, 'outfits', 'royal_gold', mockStorage).nextState;
  assert.equal(state.equippedOutfit, 'royal_gold');

  // Buy flame skateboard
  const buyBoard = purchaseMarketItem(state, 'skateboards', 'flame', mockStorage);
  assert.equal(buyBoard.status, 'purchased');
  state = buyBoard.nextState;
  assert.equal(state.vaultGold, 700);
  assert.equal(state.equippedSkateboard, 'flame');
  assert.ok(getEquippedSkateboardConfig('flame').speedBonus > 0);

  // Buy starter shield charge & magnet_coin_boost perk
  const buyShield = purchaseMarketItem(state, 'specials', 'starter_shield', mockStorage);
  assert.equal(buyShield.status, 'purchased');
  state = buyShield.nextState;
  assert.equal(state.starterShieldCharges, 1);
  assert.equal(state.vaultGold, 650);

  const buyPerk = purchaseMarketItem(state, 'specials', 'magnet_coin_boost', mockStorage);
  assert.equal(buyPerk.status, 'purchased');
  state = buyPerk.nextState;
  assert.equal(state.vaultGold, 540);
  assert.equal(state.activePerks.includes('magnet_coin_boost'), true);

  const mods = getActiveSpecialModifiers(state);
  assert.equal(mods.extraVaultCoinPerPickup, 1);
  assert.ok(mods.magnetRangeMultiplier > 1.3);

  // Consuming starter shield decrements stored charges and persists
  const shieldUse = consumeStarterShieldForRun(state, mockStorage);
  assert.equal(shieldUse.shieldActivated, true);
  assert.equal(shieldUse.nextState.starterShieldCharges, 0);

  // Reloading from storage restores everything accurately
  const persisted = loadMarketState(mockStorage);
  assert.equal(persisted.vaultGold, 540);
  assert.equal(persisted.equippedCharacter, 'busra');
  assert.equal(persisted.unlockedCharacters.includes('busra'), true);
  assert.equal(persisted.equippedOutfit, 'royal_gold');
  assert.equal(persisted.equippedSkateboard, 'flame');
  assert.equal(persisted.starterShieldCharges, 0);
  assert.equal(persisted.activePerks.includes('magnet_coin_boost'), true);
});

test('resolveSurfaceAndWallBounds keeps player on overpass topY inside handrails, blocks underside clipping, and enforces ramp/bridge walls', () => {
  const overpass = { z: 0, rampLane: 0, deckLanes: [0, 1] as const, deckHeight: 2.75 };

  // Continuous deck topY even directly between lane 0 (-2.6) and lane 1 (0)
  const midDeck = resolveSurfaceAndWallBounds({
    playerX: -1.3,
    playerY: 2.75,
    playerVy: 0,
    playerHeight: 1.72,
    targetLane: 1,
    overpasses: [overpass],
    bridges: [],
  });
  assert.equal(midDeck.floorY, 2.75);

  // Handrail lateral clamp when walking on overpass topY toward edge (lane 2 side)
  const maxDeckX = (LANE_X_POSITIONS[1] ?? 0) + 1.24;
  const clampedRight = resolveSurfaceAndWallBounds({
    playerX: maxDeckX - 0.1,
    playerY: 2.75,
    playerVy: 0,
    playerHeight: 1.72,
    targetLane: 2,
    overpasses: [overpass],
    bridges: [],
  });
  assert.ok(clampedRight.playerX <= maxDeckX - 0.42 + 0.0001);
  assert.equal(clampedRight.targetLane, 1);

  // High jump above handrail (>= deckHeight + 0.78) clears railing cleanly
  const highJumpClear = resolveSurfaceAndWallBounds({
    playerX: maxDeckX - 0.1,
    playerY: 2.75 + 0.85,
    playerVy: 2,
    playerHeight: 1.72,
    targetLane: 2,
    overpasses: [overpass],
    bridges: [],
  });
  assert.equal(highJumpClear.playerX, maxDeckX - 0.1);
  assert.equal(highJumpClear.targetLane, 2);

  // Running underneath overpass deck clamps head below deck bottom slab (2.75 - 0.34 = 2.41)
  const underDeck = resolveSurfaceAndWallBounds({
    playerX: 0,
    playerY: 1.2,
    playerVy: 6,
    playerHeight: 1.72,
    targetLane: 1,
    overpasses: [overpass],
    bridges: [],
  });
  assert.ok(underDeck.playerY + 1.72 <= 2.75 - 0.34 + 0.0001);
  assert.equal(underDeck.playerVy, 0);

  // Ramp side wall blocks adjacent lane from clipping into mid-ramp
  const rampMidOverpass = { z: -11, rampLane: 0, deckLanes: [0, 1] as const, deckHeight: 2.75 };
  const rampWall = resolveSurfaceAndWallBounds({
    playerX: LANE_X_POSITIONS[0] + 0.9,
    playerY: 0,
    playerVy: 0,
    playerHeight: 1.72,
    targetLane: 0,
    overpasses: [rampMidOverpass],
    bridges: [],
  });
  assert.ok(rampWall.playerX >= LANE_X_POSITIONS[0] + 1.32 - 0.0001);
  assert.equal(rampWall.targetLane, 1);

  // Stone river bridge raised walkway curb blocks ground lane player from clipping laterally
  const bridge = { z: 0, raisedLane: 2, deckHeight: 0.42, raisedHeight: 1.08 };
  const bridgeCurb = resolveSurfaceAndWallBounds({
    playerX: LANE_X_POSITIONS[2] - 0.9,
    playerY: 0.42,
    playerVy: 0,
    playerHeight: 1.72,
    targetLane: 2,
    overpasses: [],
    bridges: [bridge],
  });
  assert.ok(bridgeCurb.playerX <= LANE_X_POSITIONS[2] - 1.32 + 0.0001);
  assert.equal(bridgeCurb.targetLane, 1);
});

test('500-level procedural generator spans 5 Hatay themes, 4 rotating modes, and milestone chest rewards', () => {
  assert.equal(getStoryThemeForLevel(1).id, 'antakya_bazaar');
  assert.equal(getStoryThemeForLevel(100).id, 'antakya_bazaar');
  assert.equal(getStoryThemeForLevel(101).id, 'asi_bridges');
  assert.equal(getStoryThemeForLevel(200).id, 'asi_bridges');
  assert.equal(getStoryThemeForLevel(201).id, 'iskenderun_coast');
  assert.equal(getStoryThemeForLevel(301).id, 'harbiye_highlands');
  assert.equal(getStoryThemeForLevel(401).id, 'hatay_summit');
  assert.equal(getStoryThemeForLevel(500).id, 'hatay_summit');

  assert.equal(getLevelConfig(1).mode, 'collect');
  assert.equal(getLevelConfig(2).mode, 'chase');
  assert.equal(getLevelConfig(3).mode, 'parkour');
  assert.equal(getLevelConfig(4).mode, 'time_trial');
  assert.equal(getLevelConfig(5).mode, 'collect');

  assert.equal(getLevelConfig(9).milestoneChestGold, 0);
  assert.ok(getLevelConfig(10).milestoneChestGold >= 100);
  assert.ok(getLevelConfig(500).milestoneChestGold > getLevelConfig(10).milestoneChestGold);
  assert.ok(getLevelConfig(500).speedMultiplier > getLevelConfig(1).speedMultiplier);
});

test('story level progress persists acikBolum and bolumYildizlari without downgrading best stars', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  assert.deepEqual(loadStoryProgress(mockStorage), {
    acikBolum: 1,
    bolumYildizlari: {},
  });

  const afterL1 = saveStoryLevelResult(1, 3, mockStorage);
  assert.equal(afterL1.acikBolum, 2);
  assert.equal(afterL1.bolumYildizlari[1], 3);
  assert.equal(map.get(STORY_UNLOCKED_STORAGE_KEY), '2');
  assert.ok(map.get(STORY_STARS_STORAGE_KEY)?.includes('"1":3'));

  // Replaying level 1 with fewer stars keeps 3 stars and keeps unlocked level at 2
  const replayL1 = saveStoryLevelResult(1, 1, mockStorage);
  assert.equal(replayL1.acikBolum, 2);
  assert.equal(replayL1.bolumYildizlari[1], 3);

  assert.equal(
    computeLevelStars({ stumbles: 0, timeRemainingSeconds: null, timeTotalSeconds: null }),
    3,
  );
  assert.equal(
    computeLevelStars({ stumbles: 1, timeRemainingSeconds: 4, timeTotalSeconds: 30 }),
    2,
  );
});

test('overpass ramp-to-deck transition keeps runner on upper deck without snapping underneath', () => {
  const overpass = { z: -7.9, rampLane: 0, deckLanes: [0, 1] as const, deckHeight: 2.75 };

  // Runner reaching top of ramp slightly below 2.75 (e.g. 2.25m) transitions cleanly onto deck topY
  const topRamp = resolveSurfaceAndWallBounds({
    playerX: LANE_X_POSITIONS[0],
    playerY: 2.25,
    playerVy: 0,
    playerHeight: 1.72,
    targetLane: 0,
    overpasses: [overpass],
    bridges: [],
  });
  assert.equal(topRamp.playerY, 2.25);
  assert.equal(topRamp.floorY, 2.75);

  // Runner airborne above 1.75m (e.g. trampoline/jump) is never snapped down to 0.69m under the deck
  const highAir = resolveSurfaceAndWallBounds({
    playerX: LANE_X_POSITIONS[1],
    playerY: 1.95,
    playerVy: 4,
    playerHeight: 1.72,
    targetLane: 1,
    overpasses: [overpass],
    bridges: [],
  });
  assert.equal(highAir.playerY, 1.95);
  assert.equal(highAir.playerVy, 4);

  // Mid-ramp ground check: player at ground level (y=0) under upper ramp does not snap up to y=2.0
  const midRamp = { z: -9.5, rampLane: 1, deckLanes: [0, 1] as const, deckHeight: 2.75 };
  assert.equal(computeSurfaceHeightAt(LANE_X_POSITIONS[1], 0, [midRamp], []), 0);
});

test('shuffled music playlist covers all 6 .m4a files, prevents back-to-back repeats, and plans mixed segment durations', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const {
    createShuffledTrackQueue,
    MAX_MUSIC_SEGMENT_SEC,
    MIN_MUSIC_SEGMENT_SEC,
    planTrackSegment,
    resolveMusicAssetUrl,
    RUN_MUSIC_TRACKS,
  } = await import('./music');

  assert.equal(RUN_MUSIC_TRACKS.length, 6);
  for (const track of RUN_MUSIC_TRACKS) {
    const filePath = path.resolve(process.cwd(), 'public/assets/aistudio', track.fileName);
    assert.equal(fs.existsSync(filePath), true, `Missing audio file: ${filePath}`);
    assert.equal(
      resolveMusicAssetUrl(track.fileName, './'),
      `./assets/aistudio/${track.fileName}`,
    );
  }

  for (let lastIdx = 0; lastIdx < RUN_MUSIC_TRACKS.length; lastIdx++) {
    const q = createShuffledTrackQueue(RUN_MUSIC_TRACKS.length, lastIdx);
    assert.equal(q.length, 6);
    assert.notEqual(q[0], lastIdx);
    assert.deepEqual([...q].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5]);
  }

  // Known track duration clamps offset and duration cleanly inside bounds
  const seg = planTrackSegment({
    trackDurationSec: 72,
    preferredDurationSec: 28,
    preferredStartRatio: 0.45,
  });
  assert.ok(seg.targetDurationSec >= MIN_MUSIC_SEGMENT_SEC && seg.targetDurationSec <= MAX_MUSIC_SEGMENT_SEC);
  assert.ok(seg.startOffsetSec >= 0 && seg.startOffsetSec + seg.targetDurationSec < 72);

  // Unknown metadata falls back safely to startOffsetSec=0 and randomized segment duration
  const unknownSeg = planTrackSegment({ rng: () => 0.5 });
  assert.equal(unknownSeg.startOffsetSec, 0);
  assert.ok(
    unknownSeg.targetDurationSec >= MIN_MUSIC_SEGMENT_SEC &&
      unknownSeg.targetDurationSec <= MAX_MUSIC_SEGMENT_SEC,
  );
});

test('multi-zone scene manager covers all 6 distinct zones including Taş Köprü across 500 levels and endless runs', () => {
  assert.equal(SCENE_ZONE_ORDER.length, 6);
  assert.ok(SCENE_ZONE_SEGMENT_METERS >= 120);

  for (const zoneId of SCENE_ZONE_ORDER) {
    const cfg = getSceneZoneConfig(zoneId);
    assert.equal(cfg.id, zoneId);
    assert.ok(cfg.name.length > 3);
    assert.ok(cfg.subtitle.length > 5);
  }
  assert.equal(SCENE_ZONES.tas_kopru.preferBridgeSetpiece, true);
  assert.equal(SCENE_ZONES.uzun_carsi.preferArchSpawn, true);
  assert.equal(SCENE_ZONES.harbiye_yayla.preferParkourSetpiece, true);

  // Consecutive story levels rotate starting zones instead of repeating 1-2 scenes
  const seenZones = new Set<string>();
  for (const lvl of [1, 2, 3, 4, 101, 201, 301, 401]) {
    seenZones.add(getInitialSceneZoneForLevel(lvl));
  }
  assert.equal(seenZones.size, 6);
  assert.notEqual(
    getInitialSceneZoneForLevel(1),
    getInitialSceneZoneForLevel(2),
  );

  // Mid-run endless progression cycles through all 6 regions without getting stuck
  let endlessZone = getInitialSceneZoneForEndless('antakya');
  const visitedEndless = new Set<string>([endlessZone]);
  for (let step = 0; step < SCENE_ZONE_ORDER.length; step++) {
    endlessZone = getNextSceneZone(endlessZone, 'endless');
    visitedEndless.add(endlessZone);
  }
  assert.equal(visitedEndless.size, 6);
  assert.equal(getInitialSceneZoneForEndless('iskenderun'), 'iskenderun_sahil');
});

test('all 22 characters have unique procedural appearances synced 1:1 with roster metadata', async () => {
  const { CHARACTER_APPEARANCES } = await import('./characterSpecs');

  const signatures = new Set<string>();
  for (const char of CHARACTERS) {
    const spec = CHARACTER_APPEARANCES[char.id];
    assert.ok(spec, `Missing appearance spec for ${char.id}`);
    assert.equal(spec.id, char.id);
    assert.equal(spec.name, char.name);
    assert.equal(spec.gender, char.gender);
    assert.equal(spec.price, char.price);
    assert.equal(spec.isFemale, char.gender === 'female');
    assert.equal(spec.isBeetle, char.id === 'hamdi');

    const signature = [
      spec.isFemale,
      spec.isBeetle,
      spec.shirtHex,
      spec.accentColor,
      spec.torsoStyle,
      spec.headStyle,
      spec.hairStyle,
      spec.facialHair,
      spec.eyewear,
      spec.extraAccessory,
    ].join('|');
    assert.equal(
      signatures.has(signature),
      false,
      `Duplicate visual signature for ${char.id}: ${signature}`,
    );
    signatures.add(signature);
  }
  assert.equal(signatures.size, 22);
});

test('buildCharacterById builds unified standard skeleton and animates all 22 characters procedurally without external .glb', async () => {
  const THREE = await import('three');
  const { applyStandardCharacterMotionPose, buildCharacterById } = await import(
    './characterFactory'
  );
  const { OUTFIT_ACCENT_STYLES } = await import('./threeHelpers');

  const dummyTex = () =>
    new THREE.Texture() as unknown as import('three').CanvasTexture;

  const characterTextures = Object.fromEntries(
    CHARACTERS.map((char) => [
      char.id,
      {
        fabricTex: dummyTex(),
        pantsTex: dummyTex(),
        shoeTex: dummyTex(),
        faceTex: dummyTex(),
      },
    ]),
  );

  const outfitTextures = Object.fromEntries(
    Object.keys(OUTFIT_ACCENT_STYLES).map((outfitId) => [
      outfitId,
      {
        fabricTex: dummyTex(),
        pantsTex: dummyTex(),
      },
    ]),
  );

  const skateboardDeckTextures = Object.fromEntries(
    MARKET_SKATEBOARDS.map((board) => [board.id, dummyTex()]),
  );

  const mockTextures = new Proxy(
    {
      fabricBump: dummyTex(),
      scarfStripeTex: dummyTex(),
      beetleShellTex: dummyTex(),
      skateboardDeckTex: dummyTex(),
      producerPurpleTex: dummyTex(),
      characterTextures,
      outfitTextures,
      skateboardDeckTextures,
      dispose: () => {},
    },
    {
      get(target, prop, receiver) {
        if (prop in target) {
          return Reflect.get(target, prop, receiver);
        }
        return dummyTex();
      },
    },
  ) as unknown as import('./textures').ProceduralTexturePack;

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial(),
  );

  for (const char of CHARACTERS) {
    const rig = buildCharacterById(char.id, mockTextures);
    assert.ok(rig.root);
    assert.ok(rig.visual);
    assert.ok(rig.torso);
    assert.ok(rig.head);
    assert.ok(rig.leftArm && rig.rightArm);
    assert.ok(rig.leftElbow && rig.rightElbow);
    assert.ok(rig.leftLeg && rig.rightLeg);
    assert.ok(rig.leftKnee && rig.rightKnee);
    assert.ok(rig.auraMesh && rig.shieldMesh && rig.magnetRing);
    assert.ok(rig.skateboard && rig.skateboardWheels.length === 4);

    if (char.id === 'hamdi') {
      assert.ok(rig.leftAntenna && rig.rightAntenna);
    }

    rig.applyOutfit(MARKET_OUTFITS[1].id);
    rig.applyOutfit('holiday_knit');
    rig.applySkateboardSkin(MARKET_SKATEBOARDS[1].id);
    rig.applySkateboardSkin('classic');

    // Exercise run, jump, slide, and skateboard poses on the standardized rig
    for (const pose of [
      { isGrounded: true, isSliding: false, isSkateActive: false },
      { isGrounded: false, isSliding: false, isSkateActive: false },
      { isGrounded: true, isSliding: true, isSkateActive: false },
      { isGrounded: true, isSliding: false, isSkateActive: true },
    ]) {
      applyStandardCharacterMotionPose(rig, {
        playerX: 0,
        playerY: pose.isGrounded ? 0 : 1.4,
        currentFloorY: 0,
        lateralTilt: 0.05,
        isGrounded: pose.isGrounded,
        isSliding: pose.isSliding,
        isSkateActive: pose.isSkateActive,
        graceTimer: 0,
        runPhase: 1.5,
        currentSpeed: 18,
        trampolineFlipTimer: 0,
        squashX: 1,
        squashY: 1,
        isBeetle: char.id === 'hamdi',
        donerActive: false,
        starterShieldActive: false,
        isPlaying: true,
        magnetActive: false,
        shadowMesh: shadow,
      });
    }
  }

  // Optional .glb hook safely falls back to procedural skeleton even if hook throws
  const fallbackRig = buildCharacterById('hakan', mockTextures, {
    modelUrlMap: { hakan: '/models/hakan.glb' },
    resolveExternalModel: () => {
      throw new Error('Missing external glb');
    },
  });
  assert.ok(fallbackRig.root && fallbackRig.visual && fallbackRig.torso);
});

test('loadCharacter(charId) resolves manifest & .glb models with Turkish/English keys, diagnostics, orientation auto-detect, and articulated motion', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const THREE = await import('three');
  const { applyStandardCharacterMotionPose } = await import('./characterFactory');
  const {
    CHARACTER_GLB_FILENAMES,
    MANIFEST_SEARCH_CANDIDATES,
    STANDARD_CHARACTER_GLB_CONFIG,
    clearCharacterLoaderCaches,
    getCharacterGlbCandidateFiles,
    getCharacterGlbCandidateNames,
    loadCharacter,
    loadPoliceDogGlb,
    loadPoliceOfficerGlb,
    loadWorldGlbTemplate,
  } = await import('./characterLoader');
  const { OUTFIT_ACCENT_STYLES } = await import('./threeHelpers');

  clearCharacterLoaderCaches();

  // 1. All 22 characters map to unique numbered files and manifest candidates cover expected paths
  assert.equal(CHARACTER_GLB_FILENAMES.hakan, '01_hakan.glb');
  assert.equal(CHARACTER_GLB_FILENAMES.esra, '22_esra.glb');
  assert.equal(new Set(Object.values(CHARACTER_GLB_FILENAMES)).size, 22);
  assert.deepEqual(getCharacterGlbCandidateFiles('hakan'), ['01_hakan.glb', 'hakan.glb']);
  assert.deepEqual(getCharacterGlbCandidateFiles('esra'), ['22_esra.glb', 'esra.glb']);
  assert.deepEqual(
    MANIFEST_SEARCH_CANDIDATES.map((c) => c.manifestUrl),
    [
      './models/characters/manifest.json',
      './modeller/karakter/manifest.json',
      './modeller/karakterler/manifest.json',
      './varlıklar/manifest.json',
    ],
  );

  // Verify all 22 game characters map to real glTF files in src/assets/characters, public/models/characters, & manifest.json
  const publicManifestPath = path.join(process.cwd(), 'public', 'models', 'characters', 'manifest.json');
  assert.equal(fs.existsSync(publicManifestPath), true);
  const diskManifest = JSON.parse(fs.readFileSync(publicManifestPath, 'utf8'));
  assert.ok(diskManifest.characters && diskManifest.karakterler);
  assert.ok(Array.isArray(diskManifest.files) && Array.isArray(diskManifest.dosyalar));
  for (const char of CHARACTERS) {
    const mappedFile = CHARACTER_GLB_FILENAMES[char.id];
    assert.ok(mappedFile, `Missing mapped GLB for ${char.id}`);
    assert.equal(diskManifest.characters[char.id], mappedFile);
    assert.equal(diskManifest.karakterler[char.id], mappedFile);
    for (const dir of [
      path.join(process.cwd(), 'src', 'assets', 'characters'),
      path.join(process.cwd(), 'public', 'models', 'characters'),
    ]) {
      const fullPath = path.join(dir, mappedFile);
      assert.equal(fs.existsSync(fullPath), true, `Missing GLB at ${fullPath}`);
      const head = fs.readFileSync(fullPath).subarray(0, 4).toString('ascii');
      assert.equal(head, 'glTF');
    }
  }

  const farukCandidates = getCharacterGlbCandidateNames('hamdi');
  assert.equal(farukCandidates.includes('hamdi'), true);
  assert.equal(farukCandidates.includes('avci_bocek_faruk'), true);

  const dummyTex = () =>
    new THREE.Texture() as unknown as import('three').CanvasTexture;
  const mockTextures = new Proxy(
    {
      fabricBump: dummyTex(),
      scarfStripeTex: dummyTex(),
      beetleShellTex: dummyTex(),
      skateboardDeckTex: dummyTex(),
      producerPurpleTex: dummyTex(),
      characterTextures: Object.fromEntries(
        CHARACTERS.map((char) => [
          char.id,
          {
            fabricTex: dummyTex(),
            pantsTex: dummyTex(),
            shoeTex: dummyTex(),
            faceTex: dummyTex(),
          },
        ]),
      ),
      outfitTextures: Object.fromEntries(
        Object.keys(OUTFIT_ACCENT_STYLES).map((outfitId) => [
          outfitId,
          { fabricTex: dummyTex(), pantsTex: dummyTex() },
        ]),
      ),
      skateboardDeckTextures: Object.fromEntries(
        MARKET_SKATEBOARDS.map((board) => [board.id, dummyTex()]),
      ),
      dispose: () => {},
    },
    {
      get(target, prop, receiver) {
        return prop in target ? Reflect.get(target, prop, receiver) : dummyTex();
      },
    },
  ) as unknown as import('./textures').ProceduralTexturePack;

  // 2. Empty manifest -> immediate procedural fallback with diagnostic reason
  const noGlbRes = await loadCharacter('furkan', {
    textures: mockTextures,
    manifestOverride: { characters: {}, files: [] },
  });
  assert.equal(noGlbRes.source, 'procedural_fallback');
  assert.equal(noGlbRes.modelUrl, null);
  assert.match(noGlbRes.reason, /furkan/i);
  assert.ok(noGlbRes.rig.visual.children.length > 0);

  // 3. 404 or Vite HTML fallback response -> safe procedural fallback + exact failure reason & attemptedUrls
  const probedUrls: string[] = [];
  const htmlFallbackRes = await loadCharacter('hakan', {
    textures: mockTextures,
    manifestOverride: null,
    probeWithoutManifest: true,
    fetchFn: (async (url: string | URL) => {
      probedUrls.push(String(url));
      return new Response('<!doctype html><html></html>', {
        status: 200,
        headers: { 'content-type': 'text/html' },
      });
    }) as unknown as typeof fetch,
  });
  assert.equal(htmlFallbackRes.source, 'procedural_fallback');
  assert.equal(probedUrls[0], './models/characters/01_hakan.glb');
  assert.equal(htmlFallbackRes.attemptedUrls[0], './models/characters/01_hakan.glb');
  assert.match(htmlFallbackRes.reason, /HTML döndü/i);

  // 4. GLTFLoader parse failure -> preserves exact loader error in reason & keeps procedural fallback
  const validGlbBytes = new Uint8Array([0x67, 0x6c, 0x54, 0x46, 2, 0, 0, 0, 12, 0, 0, 0]).buffer;
  const loaderFailRes = await loadCharacter('mustafa', {
    textures: mockTextures,
    manifestOverride: {
      karakterler: { mustafa: '09_mustafa.glb' },
    },
    fetchFn: (async () =>
      new Response(validGlbBytes, {
        status: 200,
        headers: { 'content-type': 'model/gltf-binary' },
      })) as unknown as typeof fetch,
    gltfLoader: {
      parseAsync: async () => {
        throw new Error('Malformed GLB chunk');
      },
    },
  });
  assert.equal(loaderFailRes.source, 'procedural_fallback');
  assert.match(loaderFailRes.reason, /GLTFLoader hatası.*09_mustafa\.glb.*Malformed GLB chunk/);

  // 5. Valid GLB payload via Turkish 'dosyalar' key -> central scale, ground alignment, orientation, and clip animation
  const mockScene = new THREE.Group();
  mockScene.name = 'CustomModelRoot';
  const bodyMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 4.0, 0.8),
    new THREE.MeshStandardMaterial({ color: 0xff5500 }),
  );
  bodyMesh.name = 'HeroBody';
  bodyMesh.position.set(1.5, 4.5, -0.7);
  mockScene.add(bodyMesh);

  const idleTrack = new THREE.NumberKeyframeTrack('HeroBody.position[y]', [0, 0.5], [4.5, 4.55]);
  const runTrack = new THREE.NumberKeyframeTrack('HeroBody.position[y]', [0, 0.25, 0.5], [4.5, 4.7, 4.5]);
  const idleClip = new THREE.AnimationClip('Idle', 0.5, [idleTrack]);
  const runClip = new THREE.AnimationClip('Run', 0.5, [runTrack]);

  const glbRes = await loadCharacter('esra', {
    textures: mockTextures,
    manifestOverride: {
      dosyalar: ['01_hakan.glb', '22_esra.glb'],
    },
    fetchFn: (async () =>
      new Response(validGlbBytes, {
        status: 200,
        headers: { 'content-type': 'model/gltf-binary' },
      })) as unknown as typeof fetch,
    gltfLoader: {
      parseAsync: async () =>
        ({
          scene: mockScene,
          scenes: [mockScene],
          animations: [idleClip, runClip],
          cameras: [],
          asset: { version: '2.0' },
          parser: {} as unknown,
          userData: {},
        }) as unknown as import('three/examples/jsm/loaders/GLTFLoader.js').GLTF,
    },
  });

  assert.equal(glbRes.source, 'glb');
  assert.equal(glbRes.modelUrl, './models/characters/22_esra.glb');
  assert.equal(glbRes.clipCount, 2);
  assert.ok(glbRes.rig.externalModel?.active);
  assert.equal(
    Math.abs(
      glbRes.rig.externalModel!.mountGroup.rotation.y -
        STANDARD_CHARACTER_GLB_CONFIG.forwardRotationY,
    ) < 0.0001,
    true,
  );

  glbRes.rig.visual.updateMatrixWorld(true);
  const normalizedBox = new THREE.Box3().setFromObject(glbRes.rig.externalModel!.mountGroup);
  const normalizedSize = normalizedBox.getSize(new THREE.Vector3());
  const normalizedCenter = normalizedBox.getCenter(new THREE.Vector3());
  assert.equal(
    Math.abs(normalizedSize.y - STANDARD_CHARACTER_GLB_CONFIG.targetHeight) < 0.01,
    true,
  );
  assert.equal(Math.abs(normalizedBox.min.y) < 0.01, true);
  assert.equal(Math.abs(normalizedCenter.x) < 0.01, true);
  assert.equal(Math.abs(normalizedCenter.z) < 0.01, true);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial(),
  );
  for (const isGrounded of [true, false]) {
    applyStandardCharacterMotionPose(glbRes.rig, {
      playerX: 0,
      playerY: isGrounded ? 0 : 1.5,
      currentFloorY: 0,
      lateralTilt: 0.04,
      isGrounded,
      isSliding: false,
      isSkateActive: false,
      graceTimer: 0,
      runPhase: 2.0,
      currentSpeed: 20,
      trampolineFlipTimer: 0,
      squashX: 1,
      squashY: 1,
      isBeetle: false,
      donerActive: false,
      starterShieldActive: false,
      isPlaying: true,
      magnetActive: false,
      shadowMesh: shadow,
      dt: 0.016,
    });
  }
  glbRes.rig.externalModel!.dispose();

  // 6. Articulated static GLB (-Z facing via Beard/Mustache/HairBun cues, 0 clips) builds hierarchical joint pivots & animates run/jump/slide
  const articulatedScene = new THREE.Group();
  const makeNode = (name: string, x: number, y: number, z: number, sx = 0.2, sy = 0.6, sz = 0.2) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6 }),
    );
    m.name = name;
    m.position.set(x, y, z);
    articulatedScene.add(m);
    return m;
  };
  makeNode('Body', 0, 1.12, 0, 0.66, 0.82, 0.34);
  const headMesh = makeNode('Head', 0, 1.86, 0, 0.36, 0.36, 0.36);
  const beardMesh = makeNode('Beard', 0, 1.7, -0.22, 0.2, 0.14, 0.06);
  const hairBackMesh = makeNode('HairBack', 0, 1.62, 0.26, 0.3, 0.3, 0.1);
  const armL = makeNode('Arm_L', -0.46, 1.15, 0, 0.22, 0.74, 0.22);
  makeNode('Arm_R', 0.46, 1.15, 0, 0.22, 0.74, 0.22);
  const legL = makeNode('Leg_L', -0.17, 0.42, 0, 0.22, 0.66, 0.24);
  makeNode('Leg_R', 0.17, 0.42, 0, 0.22, 0.66, 0.24);
  const shoeL = makeNode('Shoe_L', -0.17, 0.06, -0.04, 0.22, 0.12, 0.32);
  makeNode('Shoe_R', 0.17, 0.06, -0.04, 0.22, 0.12, 0.32);

  const staticGlbRes = await loadCharacter('hakan', {
    textures: mockTextures,
    manifestOverride: {
      karakterler: { hakan: '01_hakan.glb' },
    },
    fetchFn: (async () =>
      new Response(validGlbBytes, {
        status: 200,
        headers: { 'content-type': 'model/gltf-binary' },
      })) as unknown as typeof fetch,
    gltfLoader: {
      parseAsync: async () =>
        ({
          scene: articulatedScene,
          scenes: [articulatedScene],
          animations: [],
          cameras: [],
          asset: { version: '2.0' },
          parser: {} as unknown,
          userData: {},
        }) as unknown as import('three/examples/jsm/loaders/GLTFLoader.js').GLTF,
    },
  });
  assert.equal(staticGlbRes.source, 'glb');
  assert.equal(staticGlbRes.modelUrl, './models/characters/01_hakan.glb');
  assert.equal(staticGlbRes.clipCount, 0);
  assert.equal(Math.abs(staticGlbRes.rig.externalModel!.mountGroup.rotation.y) < 0.0001, true);

  const mountGroup = staticGlbRes.rig.externalModel!.mountGroup;
  const waistPivot = mountGroup.getObjectByName('glbWaistPivot')!;
  const neckPivot = mountGroup.getObjectByName('glbNeckPivot')!;
  const armLPivot = mountGroup.getObjectByName('glbArmLPivot')!;
  const legLPivot = mountGroup.getObjectByName('glbLegLPivot')!;
  assert.ok(waistPivot && neckPivot && armLPivot && legLPivot);
  // Head attachments & shoes stay locked to their anatomical parent pivots
  assert.equal(beardMesh.parent, neckPivot);
  assert.equal(hairBackMesh.parent, neckPivot);
  assert.equal(headMesh.parent, neckPivot);
  assert.equal(shoeL.parent, legLPivot);
  assert.equal(legL.parent, legLPivot);
  assert.equal(armL.parent, armLPivot);

  // Run pose: forward lean (-X), swinging arm & leg pivots
  applyStandardCharacterMotionPose(staticGlbRes.rig, {
    playerX: 0,
    playerY: 0,
    currentFloorY: 0,
    lateralTilt: 0,
    isGrounded: true,
    isSliding: false,
    isSkateActive: false,
    graceTimer: 0,
    runPhase: 1.0,
    currentSpeed: 18,
    trampolineFlipTimer: 0,
    squashX: 1,
    squashY: 1,
    isBeetle: false,
    donerActive: false,
    starterShieldActive: false,
    isPlaying: true,
    magnetActive: false,
    shadowMesh: shadow,
    dt: 0.08,
  });
  assert.ok(waistPivot.rotation.x < -0.05);
  assert.ok(Math.abs(armLPivot.rotation.x) > 0.05);
  assert.ok(Math.abs(legLPivot.rotation.x) > 0.05);

  // Jump pose: arms raised up-forward (+X > 1.0)
  applyStandardCharacterMotionPose(staticGlbRes.rig, {
    playerX: 0,
    playerY: 1.4,
    currentFloorY: 0,
    lateralTilt: 0,
    isGrounded: false,
    isSliding: false,
    isSkateActive: false,
    graceTimer: 0,
    runPhase: 1.0,
    currentSpeed: 18,
    trampolineFlipTimer: 0,
    squashX: 1,
    squashY: 1,
    isBeetle: false,
    donerActive: false,
    starterShieldActive: false,
    isPlaying: true,
    magnetActive: false,
    shadowMesh: shadow,
    dt: 0.016,
  });
  assert.ok(armLPivot.rotation.x > 1.5);

  // Slide pose: reclined torso (+X > 0.2) & lowered mount
  applyStandardCharacterMotionPose(staticGlbRes.rig, {
    playerX: 0,
    playerY: 0,
    currentFloorY: 0,
    lateralTilt: 0,
    isGrounded: true,
    isSliding: true,
    isSkateActive: false,
    graceTimer: 0,
    runPhase: 1.0,
    currentSpeed: 18,
    trampolineFlipTimer: 0,
    squashX: 1,
    squashY: 1,
    isBeetle: false,
    donerActive: false,
    starterShieldActive: false,
    isPlaying: true,
    magnetActive: false,
    shadowMesh: shadow,
    dt: 0.016,
  });
  assert.ok(waistPivot.rotation.x > 0.2);
  assert.ok(legLPivot.rotation.x > 0.8);

  staticGlbRes.rig.externalModel!.dispose();

  // 7. New organic 2-segment +Z Drive GLB (ArmLU/ArmLL, LegLU/LegLL, unnamed shoes, eyes/nose, Ponytail)
  const organicScene = new THREE.Group();
  const addPart = (name: string, x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      new THREE.MeshStandardMaterial({ color: 0xec4899 }),
    );
    m.name = name;
    m.position.set(x, y, z);
    organicScene.add(m);
    return m;
  };
  const torsoSphere = addPart('Sphere', 0, 1.073, 0, 0.52, 0.6, 0.32);
  addPart('Torus', 0, 1.323, 0.01, 0.36, 0.05, 0.32);
  const headSphere = addPart('Sphere.001', 0, 1.573, 0.01, 0.42, 0.46, 0.42);
  const eyeSphere = addPart('Sphere.002', -0.075, 1.583, 0.21, 0.05, 0.06, 0.03);
  const noseSphere = addPart('Sphere.004', 0, 1.543, 0.23, 0.04, 0.04, 0.06);
  const ponytailMesh = addPart('Ponytail', 0, 1.508, -0.26, 0.12, 0.3, 0.12);
  const armLU = addPart('ArmLU', -0.305, 1.133, 0.015, 0.14, 0.25, 0.14);
  const armLL = addPart('ArmLL', -0.35, 0.903, 0.065, 0.11, 0.23, 0.11);
  addPart('ArmRU', 0.305, 1.133, -0.015, 0.14, 0.25, 0.14);
  addPart('ArmRL', 0.35, 0.903, 0.015, 0.11, 0.23, 0.11);
  const legLU = addPart('LegLU', -0.11, 0.613, 0.01, 0.17, 0.36, 0.17);
  const legLL = addPart('LegLL', -0.11, 0.263, 0.01, 0.14, 0.34, 0.14);
  addPart('LegRU', 0.11, 0.613, -0.01, 0.17, 0.36, 0.17);
  addPart('LegRL', 0.11, 0.263, -0.01, 0.14, 0.34, 0.14);
  const shoeSphereL = addPart('Sphere.006', -0.11, 0.058, 0.04, 0.16, 0.11, 0.26);
  addPart('Sphere.007', 0.11, 0.058, 0.04, 0.16, 0.11, 0.26);

  const organicRes = await loadCharacter('derya', {
    textures: mockTextures,
    manifestOverride: {
      karakterler: { derya: '06_ayse.glb' },
    },
    fetchFn: (async () =>
      new Response(validGlbBytes, {
        status: 200,
        headers: { 'content-type': 'model/gltf-binary' },
      })) as unknown as typeof fetch,
    gltfLoader: {
      parseAsync: async () =>
        ({
          scene: organicScene,
          scenes: [organicScene],
          animations: [],
          cameras: [],
          asset: { version: '2.0' },
          parser: {} as unknown,
          userData: {},
        }) as unknown as import('three/examples/jsm/loaders/GLTFLoader.js').GLTF,
    },
  });

  assert.equal(organicRes.source, 'glb');
  assert.equal(organicRes.modelUrl, './models/characters/06_ayse.glb');
  // +Z-facing organic model auto-rotates PI to face -Z track
  assert.equal(Math.abs(organicRes.rig.externalModel!.mountGroup.rotation.y - Math.PI) < 0.0001, true);

  const oMount = organicRes.rig.externalModel!.mountGroup;
  const oWaist = oMount.getObjectByName('glbWaistPivot')!;
  const oNeck = oMount.getObjectByName('glbNeckPivot')!;
  const oArmL = oMount.getObjectByName('glbArmLPivot')!;
  const oElbowL = oMount.getObjectByName('glbElbowLPivot')!;
  const oLegL = oMount.getObjectByName('glbLegLPivot')!;
  const oKneeL = oMount.getObjectByName('glbKneeLPivot')!;
  assert.ok(oWaist && oNeck && oArmL && oElbowL && oLegL && oKneeL);
  assert.equal(torsoSphere.parent, oWaist);
  assert.equal(headSphere.parent, oNeck);
  assert.equal(eyeSphere.parent, oNeck);
  assert.equal(noseSphere.parent, oNeck);
  assert.equal(ponytailMesh.parent, oNeck);
  assert.equal(armLU.parent, oArmL);
  assert.equal(armLL.parent, oElbowL);
  assert.equal(legLU.parent, oLegL);
  assert.equal(legLL.parent, oKneeL);
  assert.equal(shoeSphereL.parent, oKneeL);

  applyStandardCharacterMotionPose(organicRes.rig, {
    playerX: 0,
    playerY: 0,
    currentFloorY: 0,
    lateralTilt: 0,
    isGrounded: true,
    isSliding: false,
    isSkateActive: false,
    graceTimer: 0,
    runPhase: 1.0,
    currentSpeed: 20,
    trampolineFlipTimer: 0,
    squashX: 1,
    squashY: 1,
    isBeetle: false,
    donerActive: false,
    starterShieldActive: false,
    isPlaying: true,
    magnetActive: false,
    shadowMesh: shadow,
    dt: 0.08,
  });
  // Because +Z-facing dir = -1, forward torso lean into +Z is +X > 0, and knee/elbow flex
  assert.ok(oWaist.rotation.x > 0.05);
  assert.ok(Math.abs(oKneeL.rotation.x) > 0.05);
  assert.ok(Math.abs(oElbowL.rotation.x) > 0.05);

  organicRes.rig.externalModel!.dispose();

  // 8. Verify NPC & World stylized GLBs exist on disk with valid glTF magic bytes in both public/ and src/assets/
  for (const [subFolder, filename] of [
    ['npc', 'police.glb'],
    ['npc', 'police_dog.glb'],
    ['world', 'dolmus_van.glb'],
    ['world', 'tree_stylized.glb'],
    ['world', 'lantern_stylized.glb'],
  ] as const) {
    for (const baseDir of [
      path.join(process.cwd(), 'src', 'assets', subFolder),
      path.join(process.cwd(), 'public', 'models', subFolder),
    ]) {
      const fullPath = path.join(baseDir, filename);
      assert.equal(fs.existsSync(fullPath), true, `Missing GLB at ${fullPath}`);
      const head = fs.readFileSync(fullPath).subarray(0, 4).toString('ascii');
      assert.equal(head, 'glTF');
    }
  }

  // 9. Verify GLB outfit palette switching updates shirt/trousers without modifying skin/hair
  const outfitGlbScene = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ name: 'shirt', color: 0x3b82f6 });
  const trousersMat = new THREE.MeshStandardMaterial({ name: 'trousers', color: 0x1e293b });
  const skinMat = new THREE.MeshStandardMaterial({ name: 'skin', color: 0xf0c29e });
  const hairMat = new THREE.MeshStandardMaterial({ name: 'hair', color: 0x221814 });
  const origShirtHex = shirtMat.color.getHex();
  const origSkinHex = skinMat.color.getHex();
  const origHairHex = hairMat.color.getHex();
  for (const [partName, mat, y] of [
    ['Torso', shirtMat, 1.1],
    ['Legs', trousersMat, 0.5],
    ['Head', skinMat, 1.6],
    ['Hair', hairMat, 1.75],
  ] as const) {
    const part = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.3), mat);
    part.name = partName;
    part.position.y = y;
    outfitGlbScene.add(part);
  }
  const outfitRes = await loadCharacter('hakan', {
    textures: mockTextures,
    manifestOverride: { karakterler: { hakan: '01_hakan.glb' } },
    fetchFn: (async () =>
      new Response(validGlbBytes, {
        status: 200,
        headers: { 'content-type': 'model/gltf-binary' },
      })) as unknown as typeof fetch,
    gltfLoader: {
      parseAsync: async () =>
        ({
          scene: outfitGlbScene,
          scenes: [outfitGlbScene],
          animations: [idleClip, runClip],
          cameras: [],
          asset: { version: '2.0' },
          parser: {} as unknown,
          userData: {},
        }) as unknown as import('three/examples/jsm/loaders/GLTFLoader.js').GLTF,
    },
  });
  outfitRes.rig.applyOutfit('royal_gold');
  assert.notEqual(shirtMat.color.getHex(), origShirtHex);
  assert.equal(skinMat.color.getHex(), origSkinHex);
  assert.equal(hairMat.color.getHex(), origHairHex);
  outfitRes.rig.applyOutfit('holiday_knit');
  assert.equal(shirtMat.color.getHex(), origShirtHex);
  outfitRes.rig.externalModel!.dispose();

  // 10. Verify Police Officer, Police Dog, and World GLB template loaders parse, scale, and clone cleanly
  const makeSimpleGlbGroup = (h: number, name: string) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, h, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a }),
    );
    m.name = name;
    m.position.y = h * 0.5;
    g.add(m);
    return g;
  };
  const policeCtrl = await loadPoliceOfficerGlb({
    fetchFn: (async () =>
      new Response(validGlbBytes, {
        status: 200,
        headers: { 'content-type': 'model/gltf-binary' },
      })) as unknown as typeof fetch,
    gltfLoader: {
      parseAsync: async () =>
        ({
          scene: makeSimpleGlbGroup(2.0, 'PoliceMesh'),
          scenes: [],
          animations: [
            new THREE.AnimationClip('Run', 0.5, [
              new THREE.NumberKeyframeTrack('PoliceMesh.position[y]', [0, 0.5], [1, 1.1]),
            ]),
          ],
          cameras: [],
          asset: { version: '2.0' },
          parser: {} as unknown,
          userData: {},
        }) as unknown as import('three/examples/jsm/loaders/GLTFLoader.js').GLTF,
    },
  });
  assert.ok(policeCtrl);
  assert.equal(Math.abs(policeCtrl!.mountGroup.rotation.y - Math.PI) < 0.001, true);
  policeCtrl!.update(0.05, 'run', 1.2);
  policeCtrl!.dispose();

  const dogCtrl = await loadPoliceDogGlb({
    fetchFn: (async () =>
      new Response(validGlbBytes, {
        status: 200,
        headers: { 'content-type': 'model/gltf-binary' },
      })) as unknown as typeof fetch,
    gltfLoader: {
      parseAsync: async () =>
        ({
          scene: makeSimpleGlbGroup(1.0, 'DogMesh'),
          scenes: [],
          animations: [
            new THREE.AnimationClip('Gallop', 0.4, [
              new THREE.NumberKeyframeTrack('DogMesh.position[y]', [0, 0.4], [0.5, 0.6]),
            ]),
          ],
          cameras: [],
          asset: { version: '2.0' },
          parser: {} as unknown,
          userData: {},
        }) as unknown as import('three/examples/jsm/loaders/GLTFLoader.js').GLTF,
    },
  });
  assert.ok(dogCtrl);
  assert.equal(Math.abs(dogCtrl!.mountGroup.rotation.y - Math.PI) < 0.001, true);
  dogCtrl!.update(0.05, 'run', 1.1);
  dogCtrl!.dispose();

  const vanFactory = await loadWorldGlbTemplate('dolmus_van', {
    fetchFn: (async () =>
      new Response(validGlbBytes, {
        status: 200,
        headers: { 'content-type': 'model/gltf-binary' },
      })) as unknown as typeof fetch,
    gltfLoader: {
      parseAsync: async () =>
        ({
          scene: makeSimpleGlbGroup(1.35, 'body'),
          scenes: [],
          animations: [],
          cameras: [],
          asset: { version: '2.0' },
          parser: {} as unknown,
          userData: {},
        }) as unknown as import('three/examples/jsm/loaders/GLTFLoader.js').GLTF,
    },
  });
  assert.ok(vanFactory);
  const van1 = vanFactory!();
  const van2 = vanFactory!();
  assert.notEqual(van1, van2);
});

test('character pricing spans 5,000-500,000 outside Furkan/Avcı Böcek Faruk, with Hakan highest and armed with speed, magnet, and 30s immunity', () => {
  const furkan = getCharacterConfig('furkan');
  const faruk = getCharacterConfig('hamdi');
  const hakan = getCharacterConfig('hakan');

  assert.equal(furkan.price, 0);
  assert.equal(faruk.price, 80);
  assert.equal(hakan.price, 500000);

  for (const char of CHARACTERS) {
    if (char.id === 'furkan' || char.id === 'hamdi') continue;
    assert.ok(
      char.price >= 5000 && char.price <= 500000,
      `Expected ${char.id} price (${char.price}) within 5,000..500,000`,
    );
    if (char.id !== 'hakan') {
      assert.ok(char.price < hakan.price, `Expected Hakan to outprice ${char.id}`);
    }
  }

  assert.ok((hakan.passiveSpeedBonus ?? 0) > 0);
  assert.equal(hakan.hasAlwaysMagnet, true);
  assert.equal(hakan.obstacleImmunityDurationSeconds, 30);
  assert.equal(hakan.hasSpeedTrail, true);

  const chaseWithPassive = stepChaseState(createInitialChaseState(), 1.0, {
    speedBoostActive: false,
    donerActive: false,
    passiveSpeedActive: true,
  });
  const chaseDefault = stepChaseState(createInitialChaseState(), 1.0, {
    speedBoostActive: false,
    donerActive: false,
    passiveSpeedActive: false,
  });
  assert.ok(chaseWithPassive.gapMeters > chaseDefault.gapMeters);
});

test('500-level story mode grants 1,000 gold completion bonus per level with longer distances and medium difficulty', () => {
  for (const lvl of [1, 2, 3, 4, 100, 250, 400, 500]) {
    const cfg = getLevelConfig(lvl);
    assert.equal(cfg.completionBonusGold, 1000, `Level ${lvl} completion bonus must be 1000`);
    assert.ok(cfg.targetDistance >= 420, `Level ${lvl} distance (${cfg.targetDistance}) should be longer`);
    assert.ok(cfg.speedMultiplier >= 1.0 && cfg.speedMultiplier <= 1.25, `Level ${lvl} speed (${cfg.speedMultiplier}) should stay medium`);
    if (cfg.mode === 'time_trial') {
      assert.ok(cfg.timeLimitSeconds >= 36);
    }
  }
});

test('Et Şiş and Künefe/Ciğer stock accrues to vault, fuels purchases, and converts cleanly to Gold', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  let state = createDefaultMarketState();
  state = addCollectibleStockToVault(state, 'kebab_meat', 4, mockStorage);
  state = addCollectibleStockToVault(state, 'kunefe_dessert', 2, mockStorage);
  assert.equal(state.vaultMeat, 4);
  assert.equal(state.vaultDessert, 2);

  const expectedPower = 4 * MEAT_GOLD_VALUE + 2 * DESSERT_GOLD_VALUE;
  assert.equal(getTotalPurchasingPower(state), expectedPower);
  assert.equal(expectedPower, 110);

  // Directly purchase winter_parka (price 60) using Et Şiş stock with 0 base Gold!
  const buyOutfit = purchaseMarketItem(state, 'outfits', 'winter_parka', mockStorage);
  assert.equal(buyOutfit.status, 'purchased');
  assert.equal(buyOutfit.nextState.unlockedOutfits.includes('winter_parka'), true);
  assert.equal(getTotalPurchasingPower(buyOutfit.nextState), 50);

  // Convert remaining food stock into pure Altın
  const converted = convertFoodStockToGold(buyOutfit.nextState, mockStorage);
  assert.equal(converted.addedGold, 50);
  assert.equal(converted.nextState.vaultMeat, 0);
  assert.equal(converted.nextState.vaultDessert, 0);
  assert.equal(converted.nextState.vaultGold, 50);
});

test('Başarı Tablosu sorts strictly from highest to lowest achievement and pays out earned rewards once', () => {
  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  const rowsInitial = getSortedAchievementRows(createDefaultAchievementState());
  assert.equal(rowsInitial.length, ACHIEVEMENT_DEFINITIONS.length);
  for (let i = 1; i < rowsInitial.length; i++) {
    assert.ok(rowsInitial[i - 1].definition.rank < rowsInitial[i].definition.rank);
    assert.ok(rowsInitial[i - 1].definition.rewardGold >= rowsInitial[i].definition.rewardGold);
  }

  let market = createDefaultMarketState();
  const res1 = recordAchievementProgress(
    { addDistance: 350, addMeat: 30, score: 1500 },
    market,
    mockStorage,
  );
  market = res1.nextMarket;
  const unlockedIds = res1.newlyUnlocked.map((d) => d.id);
  assert.equal(unlockedIds.includes('first_run_300m'), true);
  assert.equal(unlockedIds.includes('first_skewers_25'), true);
  assert.equal(res1.rewardGoldGranted, 750);
  assert.equal(market.vaultGold, 750);

  // Re-recording smaller progress does not double-grant already unlocked rewards
  const res2 = recordAchievementProgress(
    { addDistance: 50, score: 1000 },
    market,
    mockStorage,
  );
  assert.equal(res2.newlyUnlocked.length, 0);
  assert.equal(res2.rewardGoldGranted, 0);
  assert.equal(loadAchievementState(mockStorage).totalRewardGoldEarned, 750);
});

test('free-roam day-phase cycle, landmark photo album, and discovery gold bonuses persist cleanly', async () => {
  const {
    createDefaultMarketState,
    deletePhotoFromAlbum,
    getDayPhaseInfo,
    loadPhotoAlbumState,
    PHOTO_DISCOVERY_BONUS_GOLD,
    recordCapturedPhoto,
  } = await import('./rules');
  const { FREE_ROAM_LANDMARKS } = await import('./types');

  assert.equal(FREE_ROAM_LANDMARKS.length, 7);
  assert.equal(FREE_ROAM_LANDMARKS.some((l) => l.id === 'st_pierre'), true);
  assert.equal(FREE_ROAM_LANDMARKS.some((l) => l.id === 'meclis_binasi'), true);
  assert.equal(FREE_ROAM_LANDMARKS.some((l) => l.id === 'antakya_evi'), true);
  assert.equal(FREE_ROAM_LANDMARKS.some((l) => l.id === 'antakya_kafe'), true);

  assert.equal(getDayPhaseInfo(0.05).id, 'sabah');
  assert.equal(getDayPhaseInfo(0.35).id, 'ogle');
  assert.equal(getDayPhaseInfo(0.65).id, 'ikindi');
  assert.equal(getDayPhaseInfo(0.9).id, 'aksam');

  const map = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };

  let market = createDefaultMarketState();
  const initialGold = market.vaultGold;

  const shot1 = recordCapturedPhoto(
    {
      id: 'p1',
      landmarkId: 'st_pierre',
      landmarkTitle: 'St. Pierre Kilisesi',
      cameraLabel: 'Fotoğrafçı Gözü',
      dayPhaseLabel: 'Öğle · İş & Kafe Molası',
      npcActivityNote: 'Zeynep fotoğraf çekiyor',
      capturedAt: 1000,
      dataUrl: 'data:image/jpeg;base64,abc',
    },
    market,
    mockStorage,
  );
  assert.equal(shot1.isNewLandmarkDiscovery, true);
  assert.equal(shot1.bonusGoldGranted, PHOTO_DISCOVERY_BONUS_GOLD);
  assert.equal(shot1.nextAlbum.photos.length, 1);
  assert.deepEqual(shot1.nextAlbum.discoveredLandmarks, ['st_pierre']);
  assert.equal(
    shot1.nextMarket.vaultGold,
    initialGold + PHOTO_DISCOVERY_BONUS_GOLD,
  );
  market = shot1.nextMarket;

  // Second photo of same landmark grants no duplicate discovery gold
  const shot2 = recordCapturedPhoto(
    {
      id: 'p2',
      landmarkId: 'st_pierre',
      landmarkTitle: 'St. Pierre Kilisesi',
      cameraLabel: 'Sinematik Drone',
      dayPhaseLabel: 'İkindi · Tarihi Gezi & Fotoğraf',
      npcActivityNote: 'Meydan sakin',
      capturedAt: 2000,
      dataUrl: 'data:image/jpeg;base64,def',
    },
    market,
    mockStorage,
  );
  assert.equal(shot2.isNewLandmarkDiscovery, false);
  assert.equal(shot2.bonusGoldGranted, 0);
  assert.equal(shot2.nextAlbum.photos.length, 2);
  market = shot2.nextMarket;

  // Generic street shot never counts as landmark discovery
  const streetShot = recordCapturedPhoto(
    {
      id: 'p3',
      landmarkId: 'antakya_sokak',
      landmarkTitle: 'Antakya Tarihi Sokakları',
      cameraLabel: 'Sokak Kadrajı',
      dayPhaseLabel: 'Akşam · Çay Bahçesi & Eve Dönüş',
      npcActivityNote: 'Büşra çay içiyor',
      capturedAt: 3000,
      dataUrl: 'data:image/jpeg;base64,ghi',
    },
    market,
    mockStorage,
  );
  assert.equal(streetShot.isNewLandmarkDiscovery, false);
  assert.equal(streetShot.bonusGoldGranted, 0);
  assert.equal(streetShot.nextAlbum.photos.length, 3);

  const afterDelete = deletePhotoFromAlbum('p1', mockStorage);
  assert.equal(afterDelete.photos.length, 2);
  const reloaded = loadPhotoAlbumState(mockStorage);
  assert.equal(reloaded.photos.length, 2);
  assert.deepEqual(reloaded.discoveredLandmarks, ['st_pierre']);
});

test('all 11 world GLBs carry self-contained textures and emergency/city vehicles hydrate cleanly without whitewashed surfaces', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const THREE = await import('three');
  const {
    buildCartoonCityVehicle,
    buildCityVehicleWithGlb,
  } = await import('./freeRoamProps');
  const {
    buildEmergencyCartoonVehicle,
    buildYunusPoliceMotorcycle,
    hydrateEmergencyVehicleWithGlb,
  } = await import('./freeRoamCivicProps');

  const expectedWorldGlbs = [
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

  for (const filename of expectedWorldGlbs) {
    for (const dir of [
      path.join(process.cwd(), 'public', 'models', 'world'),
      path.join(process.cwd(), 'src', 'assets', 'world'),
    ]) {
      const fullPath = path.join(dir, filename);
      assert.equal(fs.existsSync(fullPath), true, `Missing ${fullPath}`);
      const buf = fs.readFileSync(fullPath);
      assert.equal(buf.subarray(0, 4).toString('ascii'), 'glTF');
      const jsonLen = buf.readUInt32LE(12);
      const gltfJson = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
      assert.ok(Array.isArray(gltfJson.meshes) && gltfJson.meshes.length > 0);
      assert.ok(Array.isArray(gltfJson.images) && gltfJson.images.length > 0, `Expected embedded image in ${filename}`);
    }
  }

  const dummyTex = () =>
    new THREE.Texture() as unknown as import('three').CanvasTexture;
  const mockTextures = new Proxy(
    {
      makeSignTex: () => dummyTex(),
      getVehicleColormapTex: () => dummyTex(),
      dispose: () => {},
    },
    {
      get(target, prop, receiver) {
        return prop in target ? Reflect.get(target, prop, receiver) : dummyTex();
      },
    },
  ) as unknown as import('./textures').ProceduralTexturePack;

  const makeMockVehicleGlb = () => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 3.0), mat);
    body.name = 'body';
    body.position.y = 0.65;
    g.add(body);
    for (const wName of ['wheel-front-left', 'wheel-front-right', 'wheel-back-left', 'wheel-back-right']) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2), mat);
      w.name = wName;
      g.add(w);
    }
    return g;
  };

  for (const kind of ['police', 'jandarma', 'ambulance', 'fire_truck', 'ptt_van'] as const) {
    const rig = buildEmergencyCartoonVehicle(kind, mockTextures);
    assert.equal(rig.emergencyKind, kind);
    hydrateEmergencyVehicleWithGlb(rig, kind, makeMockVehicleGlb(), mockTextures);
    assert.equal(rig.wheels.length, 4);
    if (kind !== 'ptt_van') {
      assert.ok(rig.lightbarA && rig.lightbarB);
    }
  }

  const yunus = buildYunusPoliceMotorcycle(mockTextures);
  assert.equal(yunus.emergencyKind, 'yunus');
  assert.ok(yunus.lightbarA && yunus.lightbarB);

  for (const cityKind of ['taxi', 'sedan', 'suv', 'pickup'] as const) {
    const cityRig = buildCartoonCityVehicle(cityKind, mockTextures, 0x1d4ed8);
    const hydrated = buildCityVehicleWithGlb(cityKind, makeMockVehicleGlb(), mockTextures, 0x1d4ed8);
    assert.ok(cityRig.bodySlot && hydrated.bodyGroup);
    assert.equal(hydrated.wheels.length, 4);
  }
});

test('Free Roam NPC voice dialogues use all 11 valid WAV clips, drive expressive hand/eye/mouth poses, and keep follow camera pulled back', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const THREE = await import('three');
  const {
    ALL_VOICE_CLIPS,
    computeSpeakingGesturePose,
    selectNpcConversation,
  } = await import('./npcDialogue');
  const { createGlbAnimationController } = await import('./characterLoader');
  const {
    FREE_ROAM_FOLLOW_DIST,
    FREE_ROAM_FOLLOW_HEIGHT,
    FREE_ROAM_SPRINT_SPEED,
    FREE_ROAM_WALK_SPEED,
  } = await import('./engine');
  const { AntakyaLivingWorld } = await import('./freeRoamWorld');
  const { buildDistantShoreline } = await import('./models');

  // 1. All 11 uploaded .wav speech assets exist on disk with valid RIFF/WAVE headers
  assert.equal(ALL_VOICE_CLIPS.length, 11);
  for (const clip of ALL_VOICE_CLIPS) {
    const wavPath = path.join(process.cwd(), 'public', 'assets', 'aistudio', clip.fileName);
    assert.equal(fs.existsSync(wavPath), true, `Missing voice WAV: ${wavPath}`);
    const hdr = fs.readFileSync(wavPath).subarray(0, 12);
    assert.equal(hdr.subarray(0, 4).toString('ascii'), 'RIFF');
    assert.equal(hdr.subarray(8, 12).toString('ascii'), 'WAVE');
    assert.ok(clip.durationSec > 0.3 && clip.text.length > 5);
  }

  // 2. Dialogue selection covers mixed-gender (Furkan-Yaren), same-gender (Kanka), and Antakya heritage lines
  const mixedChat = selectNpcConversation({
    playerId: 'furkan',
    playerName: 'Furkan',
    playerIsFemale: false,
    npcId: 'busra',
    npcName: 'Büşra',
    npcIsFemale: true,
    interactionIndex: 0,
  });
  assert.equal(mixedChat.length, 5);
  assert.equal(mixedChat[0].speakerRole, 'npc');
  assert.equal(mixedChat[1].speakerRole, 'player');

  const heritageChat = selectNpcConversation({
    playerId: 'furkan',
    playerName: 'Furkan',
    playerIsFemale: false,
    npcId: 'busra',
    npcName: 'Büşra',
    npcIsFemale: true,
    interactionIndex: 1,
  });
  assert.equal(heritageChat.length, 2);
  assert.match(heritageChat[0].text, /Antakya/i);

  const buddyChat = selectNpcConversation({
    playerId: 'furkan',
    playerName: 'Furkan',
    playerIsFemale: false,
    npcId: 'hakan',
    npcName: 'Hakan',
    npcIsFemale: false,
    interactionIndex: 2,
  });
  assert.equal(buddyChat.length, 4);
  assert.match(buddyChat[0].text, /kanka/i);

  // 3. Speaking gesture curves animate both arms, elbows, wrists, head, and mouth smoothly
  const poseA = computeSpeakingGesturePose(0.25, 1.0);
  const poseB = computeSpeakingGesturePose(1.1, 1.0);
  assert.notEqual(poseA.rightArmX, poseB.rightArmX);
  assert.notEqual(poseA.leftElbowZ, poseB.leftElbowZ);
  assert.ok(poseA.mouthOpen >= 0 && poseA.mouthOpen <= 1);
  assert.ok(Math.abs(poseA.rightArmX) > 0.25);

  // 4. GLB controller 'talk' state animates EyeBlinkPivot, MouthSmilePivot, and upperarmr/lowerarmr/handr bones
  const root = new THREE.Group();
  const chest = new THREE.Group();
  chest.name = 'chest';
  const head = new THREE.Group();
  head.name = 'head';
  const eyeBlinkPivot = new THREE.Group();
  eyeBlinkPivot.name = 'EyeBlinkPivot';
  const mouthSmilePivot = new THREE.Group();
  mouthSmilePivot.name = 'MouthSmilePivot';
  const upperarmr = new THREE.Group();
  upperarmr.name = 'upperarmr';
  const lowerarmr = new THREE.Group();
  lowerarmr.name = 'lowerarmr';
  const handr = new THREE.Group();
  handr.name = 'handr';
  lowerarmr.add(handr);
  upperarmr.add(lowerarmr);
  head.add(eyeBlinkPivot, mouthSmilePivot);
  chest.add(head, upperarmr);
  root.add(chest);
  const mount = new THREE.Group();
  mount.add(root);

  const idleTrack = new THREE.QuaternionKeyframeTrack(
    'upperarmr.quaternion',
    [0, 1],
    [0, 0, 0, 1, 0, 0, 0, 1],
  );
  const ctrl = createGlbAnimationController(
    mount,
    root,
    [new THREE.AnimationClip('Idle', 1, [idleTrack])],
    './mock.glb',
  );
  const minEyeScale = { y: 1 };
  for (let i = 0; i < 40; i++) {
    ctrl.update(0.05, 'talk', 1);
    if (eyeBlinkPivot.scale.y < minEyeScale.y) {
      minEyeScale.y = eyeBlinkPivot.scale.y;
    }
  }
  assert.ok(minEyeScale.y < 0.5, `Expected conversational eye blink, min eye scale.y=${minEyeScale.y}`);
  assert.ok(
    Math.abs(upperarmr.quaternion.x) + Math.abs(upperarmr.quaternion.z) > 0.05,
    'Expected expressive speaking gesture rotation on upperarmr',
  );
  assert.ok(
    Math.abs(lowerarmr.quaternion.z) > 0.05,
    'Expected expressive elbow bend on lowerarmr',
  );
  ctrl.dispose();

  // 5. Free Roam follow camera stands well back so surroundings are clearly visible
  assert.ok(FREE_ROAM_FOLLOW_DIST >= 5.4, `Expected pulled-back follow distance, got ${FREE_ROAM_FOLLOW_DIST}`);
  assert.ok(FREE_ROAM_FOLLOW_HEIGHT >= 2.7, `Expected elevated follow camera, got ${FREE_ROAM_FOLLOW_HEIGHT}`);

  // 6. Mountain/hillshore chunks contain only the 8 natural river/hill/mountain meshes — zero houses stuck on slopes
  const dummyTex = () => new THREE.Texture() as unknown as import('three').CanvasTexture;
  const dummyEntryMap = new Proxy(new Map(), {
    get: (_t, prop) =>
      prop === 'get'
        ? () => ({
            fabricTex: dummyTex(),
            hairTex: dummyTex(),
            skinTex: dummyTex(),
            primaryTex: dummyTex(),
            secondaryTex: dummyTex(),
            deckTex: dummyTex(),
          })
        : () => undefined,
  });
  const mockTextures = new Proxy(
    {},
    {
      get: (_target, prop) =>
        prop === 'characterTextures' ||
        prop === 'outfitTextures' ||
        prop === 'skateboardDeckTextures'
          ? dummyEntryMap
          : prop === 'makeSignTex'
            ? () => dummyTex()
            : prop === 'dispose'
              ? () => {}
              : dummyTex(),
    },
  ) as unknown as import('./textures').ProceduralTexturePack;
  const shoreGroup = buildDistantShoreline(mockTextures, 24, 0);
  assert.equal(shoreGroup.children.length, 8);

  // 7. Free Roam controlled NPC moves briskly instead of feeling sluggish
  assert.ok(FREE_ROAM_WALK_SPEED >= 9.5, `Expected brisk Free Roam walk speed >= 9.5, got ${FREE_ROAM_WALK_SPEED}`);
  assert.ok(FREE_ROAM_SPRINT_SPEED >= 15.0, `Expected sprint speed >= 15, got ${FREE_ROAM_SPRINT_SPEED}`);

  // 8. Free Roam NPCs and controlled character separate cleanly instead of passing through each other
  const livingWorld = new AntakyaLivingWorld(mockTextures);
  livingWorld.setControlledNpc('furkan');
  livingWorld.placeNpcAt('furkan', 0, -40, 0);
  livingWorld.placeNpcAt('busra', 0.12, -40.08, 0);
  livingWorld.placeNpcAt('hakan', 0.05, -40.15, 0);
  const testPlayerPos = new THREE.Vector3(0.08, 0, -40.04);
  livingWorld.resolvePlayerCollision(testPlayerPos, 0.55, 'furkan');
  const busraNpc = livingWorld.getNpcById('busra');
  assert.ok(busraNpc, 'Expected busra NPC to exist');
  const playerBusraDist = Math.hypot(
    testPlayerPos.x - busraNpc.pos.x,
    testPlayerPos.z - busraNpc.pos.z,
  );
  assert.ok(playerBusraDist >= 1.0, `Expected player-NPC separation >= 1.0m, got ${playerBusraDist}`);

  livingWorld.update(0.016, new THREE.Vector3(0, 0, -40));
  const hakanNpc = livingWorld.getNpcById('hakan');
  assert.ok(hakanNpc, 'Expected hakan NPC to exist');
  const npcPairDist = Math.hypot(
    busraNpc.pos.x - hakanNpc.pos.x,
    busraNpc.pos.z - hakanNpc.pos.z,
  );
  assert.ok(npcPairDist >= 1.0, `Expected NPC-NPC separation >= 1.0m, got ${npcPairDist}`);
  livingWorld.dispose();
});

test('obstacle warning signs expose varied error/hazard messages instead of repeated Uzun Çarşı', () => {
  assert.ok(OBSTACLE_WARNING_SIGNS.length >= 8, 'Expected at least 8 distinct warning signs');
  const titles = new Set<string>();
  for (const spec of OBSTACLE_WARNING_SIGNS) {
    assert.ok(spec.title.trim().length > 0);
    assert.ok(spec.subtitle.trim().length > 0);
    assert.ok(!spec.title.toUpperCase().includes('UZUN ÇARŞI'));
    titles.add(spec.title);
  }
  assert.equal(titles.size, OBSTACLE_WARNING_SIGNS.length);
  assert.equal(getObstacleWarningSignSpec(-1).id, OBSTACLE_WARNING_SIGNS[OBSTACLE_WARNING_SIGNS.length - 1].id);
  assert.equal(getObstacleWarningSignSpec(OBSTACLE_WARNING_SIGNS.length + 2).id, OBSTACLE_WARNING_SIGNS[2].id);
});

test('runner cinematic camera cycles smoothly across all 4 game mode angles', () => {
  const m0 = 'follow' as const;
  const m1 = getNextRunnerCameraMode(m0);
  const m2 = getNextRunnerCameraMode(m1);
  const m3 = getNextRunnerCameraMode(m2);
  const m4 = getNextRunnerCameraMode(m3);
  assert.equal(m1, 'cinematic_drone');
  assert.equal(m2, 'side_street');
  assert.equal(m3, 'rear_panoramic');
  assert.equal(m4, 'follow');
  assert.ok(getRunnerCameraMeta(m1).label.includes('Sinematik'));
});










