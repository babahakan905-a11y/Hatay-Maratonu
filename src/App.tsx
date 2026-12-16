/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AchievementsModal } from './components/AchievementsModal';
import { GameHud } from './components/GameHud';
import { LevelMapModal } from './components/LevelMapModal';
import { MarketModal } from './components/MarketModal';
import { MenuModal } from './components/MenuModal';
import { GameOverModal, LevelCompleteModal, PauseModal } from './components/Modals';
import { PhotoAlbumModal } from './components/PhotoAlbumModal';
import { SplashScreen } from './components/SplashScreen';
import { TitleOverlay } from './components/TitleOverlay';
import { SoundEngine } from './game/audio';
import { RunnerEngine } from './game/engine';
import {
  SKATEBOARD_COOLDOWN,
  SKATEBOARD_DURATION,
  convertFoodStockToGold,
  equipMarketItem,
  loadAchievementState,
  loadBestScore,
  loadMarketState,
  loadPhotoAlbumState,
  loadStoryProgress,
  purchaseMarketItem,
  recordAchievementProgress,
  saveMarketState,
} from './game/rules';
import {
  TOTAL_STORY_LEVELS,
  type AchievementSaveState,
  type CharacterId,
  type GameState,
  type HudSnapshot,
  type LevelCompleteSummary,
  type MarketCategory,
  type MarketSaveState,
  type PhotoAlbumSaveState,
  type PlayMode,
  type RegionId,
  type RunSummary,
  type StoryProgress,
} from './game/types';

function loadInitialMarketState(): MarketSaveState {
  const loaded = loadMarketState();
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const testVault = params.get('test_vault');
    if (testVault !== null) {
      const parsed = Number.parseInt(testVault, 10);
      if (
        Number.isFinite(parsed) &&
        parsed >= 0 &&
        window.sessionStorage.getItem('hatay_test_vault_seeded') !== testVault
      ) {
        window.sessionStorage.setItem('hatay_test_vault_seeded', testVault);
        return saveMarketState({ ...loaded, vaultGold: parsed });
      }
    }
  }
  return loaded;
}

const INITIAL_HUD: HudSnapshot = {
  playMode: 'story',
  levelGoal: null,
  score: 0,
  distance: 0,
  coins: 0,
  meatCount: 0,
  dessertCount: 0,
  vaultGold: 0,
  vaultMeat: 0,
  vaultDessert: 0,
  multiplier: 1,
  speedKmh: 50,
  speedBoostActive: false,
  chaseAlert: true,
  chaseDangerRatio: 0.72,
  skateboardActive: false,
  skateboardRemaining: 0,
  skateboardDuration: SKATEBOARD_DURATION,
  skateboardCooldown: 0,
  skateboardCooldownTotal: SKATEBOARD_COOLDOWN,
  starterShieldActive: false,
  passiveImmunityRemaining: 0,
  passiveImmunityTotal: 0,
  hasAlwaysMagnet: false,
  activePowerUps: [],
  nearMiss: null,
  pickupToast: null,
  vaultFlyEvents: [],
  culturalCard: null,
  monumentCard: null,
  sceneZoneBadge: null,
  runnerCameraMode: 'follow',
  runnerCameraLabel: 'Klasik Takip',
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<RunnerEngine | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);
  const touchRingRef = useRef<HTMLDivElement | null>(null);
  const touchThumbRef = useRef<HTMLDivElement | null>(null);

  const [gameState, setGameState] = useState<GameState>('title');
  const [playMode, setPlayMode] = useState<PlayMode>('story');
  const [storyProgress, setStoryProgress] = useState<StoryProgress>(() =>
    loadStoryProgress(),
  );
  const [selectedLevel, setSelectedLevel] = useState<number>(
    () => loadStoryProgress().acikBolum,
  );
  const [splashVisible, setSplashVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') !== '1' && params.get('skip_splash') !== '1';
  });
  const [engineReady, setEngineReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [levelMapOpen, setLevelMapOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);
  const [photoAlbumOpen, setPhotoAlbumOpen] = useState(false);
  const [photoFlash, setPhotoFlash] = useState(false);
  const [photoAlbumState, setPhotoAlbumState] = useState<PhotoAlbumSaveState>(() =>
    loadPhotoAlbumState(),
  );
  const [achievementState, setAchievementState] = useState<AchievementSaveState>(() =>
    loadAchievementState(),
  );
  const [marketState, setMarketState] = useState<MarketSaveState>(() =>
    loadInitialMarketState(),
  );
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterId>(
    () => marketState.equippedCharacter,
  );
  const [selectedRegion, setSelectedRegion] = useState<RegionId>('antakya');
  const [bestScore, setBestScore] = useState<number>(() => loadBestScore());
  const [marketOpen, setMarketOpen] = useState(false);
  const [marketInitialTab, setMarketInitialTab] =
    useState<MarketCategory>('characters');
  const [marketFeedback, setMarketFeedback] = useState<{
    tone: 'error' | 'success';
    message: string;
  } | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [hud, setHud] = useState<HudSnapshot>(() => ({
    ...INITIAL_HUD,
    vaultGold: marketState.vaultGold,
    vaultMeat: marketState.vaultMeat,
    vaultDessert: marketState.vaultDessert,
  }));
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);
  const [levelCompleteSummary, setLevelCompleteSummary] =
    useState<LevelCompleteSummary | null>(null);

  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  useEffect(() => {
    if (engineReady && !splashVisible && gameState === 'title') {
      engineRef.current?.playTitleWelcomeOnce();
    }
  }, [engineReady, splashVisible, gameState]);

  const handleToggleMute = useCallback(() => {
    if (!soundRef.current) return;
    const nextMuted = soundRef.current.toggleMute();
    setIsMuted(nextMuted);
  }, []);

  const handleSkipTrack = useCallback(() => {
    const sound = soundRef.current;
    if (!sound) return;
    const next = sound.skipMusicTrack();
    if (next) {
      setHud((prev) => ({
        ...prev,
        musicTrackTitle: next.title,
        musicTrackSeq: sound.getMusicChangeSeq(),
      }));
    }
  }, []);

  const handleRewardCoinLand = useCallback(() => {
    soundRef.current?.playCoin();
  }, []);

  const handleRewardTransferComplete = useCallback(() => {
    const persisted = saveMarketState(marketStateRef.current);
    setMarketState(persisted);
  }, []);

  const launchMode = useCallback(
    (mode: PlayMode) => {
      const engine = engineRef.current;
      if (!engine) return;
      setMenuOpen(false);
      setMarketOpen(false);
      setLevelMapOpen(false);
      setAchievementsOpen(false);
      setPhotoAlbumOpen(false);
      setRunSummary(null);
      setLevelCompleteSummary(null);
      const activeChar = marketStateRef.current.equippedCharacter;
      setSelectedCharacter(activeChar);
      engine.selectCharacter(activeChar);
      engine.setPlayConfig(mode, selectedLevel);
      setHud((prev) => ({
        ...INITIAL_HUD,
        playMode: mode,
        vaultGold: prev.vaultGold,
        vaultMeat: marketStateRef.current.vaultMeat,
        vaultDessert: marketStateRef.current.vaultDessert,
      }));
      setGameState('playing');
      document.body.dataset.state = 'playing';
      engine.startRun();
    },
    [selectedLevel],
  );

  const handleStart = useCallback(() => {
    launchMode(playMode);
  }, [launchMode, playMode]);

  const handleStartFreeRoam = useCallback(() => {
    setPlayMode('free_roam');
    launchMode('free_roam');
  }, [launchMode]);

  const handlePause = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const current = engine.getState();
    if (current === 'playing') {
      engine.pauseRun();
      setGameState('paused');
    } else if (current === 'paused') {
      engine.resumeRun();
      setGameState('playing');
    }
  }, []);

  const handleResume = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.resumeRun();
    setGameState('playing');
  }, []);

  const handleReturnToTitle = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.returnToTitle();
    const activeChar = marketStateRef.current.equippedCharacter;
    setSelectedCharacter(activeChar);
    engine.selectCharacter(activeChar);
    setRunSummary(null);
    setLevelCompleteSummary(null);
    setStoryProgress(loadStoryProgress());
    setBestScore(loadBestScore());
    setGameState('title');
  }, []);

  const handleSelectPlayMode = useCallback(
    (mode: PlayMode) => {
      setPlayMode(mode);
      engineRef.current?.setPlayConfig(mode, selectedLevel);
    },
    [selectedLevel],
  );

  const handleSelectLevel = useCallback((lvl: number, autoStart = false) => {
    const clamped = Math.max(1, Math.min(TOTAL_STORY_LEVELS, Math.floor(lvl)));
    setPlayMode('story');
    setSelectedLevel(clamped);
    engineRef.current?.setPlayConfig('story', clamped);
    if (autoStart) {
      const engine = engineRef.current;
      if (!engine) return;
      setLevelMapOpen(false);
      setMarketOpen(false);
      setRunSummary(null);
      setLevelCompleteSummary(null);
      setHud((prev) => ({
        ...INITIAL_HUD,
        playMode: 'story',
        vaultGold: prev.vaultGold,
        vaultMeat: marketStateRef.current.vaultMeat,
        vaultDessert: marketStateRef.current.vaultDessert,
      }));
      setGameState('playing');
      document.body.dataset.state = 'playing';
      engine.startRun();
    }
  }, []);

  const handleNextLevel = useCallback(() => {
    const current = levelCompleteSummary?.level ?? selectedLevel;
    const nextLvl =
      current < TOTAL_STORY_LEVELS ? current + 1 : TOTAL_STORY_LEVELS;
    handleSelectLevel(nextLvl, true);
  }, [handleSelectLevel, levelCompleteSummary, selectedLevel]);

  const handleOpenMarket = useCallback(
    (category: MarketCategory = 'characters') => {
      setMenuOpen(false);
      setAchievementsOpen(false);
      setMarketInitialTab(category);
      setMarketFeedback(null);
      setMarketOpen(true);
    },
    [],
  );

  const handleBuyMarketItem = useCallback(
    (category: MarketCategory, itemId: string) => {
      const res = purchaseMarketItem(marketState, category, itemId);
      let finalMarket = res.nextState;
      if (category === 'characters' && res.status === 'purchased') {
        const achRes = recordAchievementProgress(
          { unlockedCharactersCount: res.nextState.unlockedCharacters.length },
          res.nextState,
        );
        finalMarket = achRes.nextMarket;
        setAchievementState(achRes.nextAchievements);
      }
      setMarketState(finalMarket);
      engineRef.current?.setMarketState(finalMarket);
      if (
        category === 'characters' &&
        res.status !== 'insufficient_gold' &&
        res.status !== 'not_found'
      ) {
        setSelectedCharacter(finalMarket.equippedCharacter);
        engineRef.current?.selectCharacter(finalMarket.equippedCharacter);
      }
      if (res.status === 'insufficient_gold') {
        setMarketFeedback({ tone: 'error', message: res.message });
      } else {
        setMarketFeedback({ tone: 'success', message: res.message });
      }
    },
    [marketState],
  );

  const handleConvertFood = useCallback(() => {
    const res = convertFoodStockToGold(marketState);
    if (res.addedGold <= 0) return;
    setMarketState(res.nextState);
    engineRef.current?.setMarketState(res.nextState);
    setMarketFeedback({
      tone: 'success',
      message: `Et Şiş & Künefe stoğu +${res.addedGold.toLocaleString('tr-TR')} Altın olarak kasaya eklendi!`,
    });
  }, [marketState]);

  const handleEquipMarketItem = useCallback(
    (category: MarketCategory, itemId: string) => {
      const res = equipMarketItem(marketState, category, itemId);
      setMarketState(res.nextState);
      engineRef.current?.setMarketState(res.nextState);
      if (category === 'characters' && res.status !== 'not_found') {
        setSelectedCharacter(res.nextState.equippedCharacter);
        engineRef.current?.selectCharacter(res.nextState.equippedCharacter);
      }
      setMarketFeedback({ tone: 'success', message: res.message });
    },
    [marketState],
  );

  const callbacksRef = useRef({
    onStart: handleStart,
    onPause: handlePause,
    onToggleMute: handleToggleMute,
  });
  callbacksRef.current = {
    onStart: handleStart,
    onPause: handlePause,
    onToggleMute: handleToggleMute,
  };

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const sound = new SoundEngine();
    soundRef.current = sound;

    const engine = new RunnerEngine(mountEl, sound, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onMarketStateChange: (nextMarket) => setMarketState(nextMarket),
      onAchievementsChange: (nextAch) => setAchievementState(nextAch),
      onPhotoCaptured: ({ nextAlbum }) => {
        setPhotoAlbumState(nextAlbum);
        setPhotoFlash(true);
        window.setTimeout(() => setPhotoFlash(false), 210);
      },
      onFreeRoamTouchVisual: (active, ox, oy, cx, cy, sprinting) => {
        const ring = touchRingRef.current;
        const thumb = touchThumbRef.current;
        if (!ring || !thumb) return;
        if (!active) {
          ring.style.opacity = '0';
          return;
        }
        ring.style.opacity = '1';
        ring.style.transform = `translate3d(${ox}px, ${oy}px, 0)`;
        let dx = cx - ox;
        let dy = cy - oy;
        const dist = Math.hypot(dx, dy);
        const maxR = 36;
        if (dist > maxR) {
          const s = maxR / dist;
          dx *= s;
          dy *= s;
        }
        thumb.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        thumb.style.backgroundColor = sprinting
          ? 'rgba(56, 189, 248, 0.92)'
          : 'rgba(251, 191, 36, 0.88)';
      },
      onGameOver: (summary) => {
        setRunSummary(summary);
        setBestScore(summary.bestScore);
        setGameState('gameover');
      },
      onLevelComplete: (summary) => {
        setLevelCompleteSummary(summary);
        setStoryProgress(loadStoryProgress());
        setSelectedLevel(summary.nextLevelUnlocked);
        setBestScore(loadBestScore());
        setGameState('level_complete');
      },
      onPauseRequest: () => callbacksRef.current.onPause(),
      onMuteToggleRequest: () => callbacksRef.current.onToggleMute(),
      onStartFromTitleRequest: () => {
        if (
          !splashVisibleRef.current &&
          !menuOpenRef.current &&
          !marketOpenRef.current &&
          !levelMapOpenRef.current &&
          !achievementsOpenRef.current &&
          !photoAlbumOpenRef.current
        ) {
          callbacksRef.current.onStart();
        }
      },
    });
    engine.setMarketState(marketStateRef.current);
    engine.setPlayConfig(playModeRef.current, selectedLevelRef.current);
    engineRef.current = engine;
    setEngineReady(true);

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setSplashVisible(false);
      setGameState('playing');
      document.body.dataset.state = 'playing';
      engine.startRun();
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const splashVisibleRef = useRef(splashVisible);
  splashVisibleRef.current = splashVisible;
  const menuOpenRef = useRef(menuOpen);
  menuOpenRef.current = menuOpen;
  const marketOpenRef = useRef(marketOpen);
  marketOpenRef.current = marketOpen;
  const levelMapOpenRef = useRef(levelMapOpen);
  levelMapOpenRef.current = levelMapOpen;
  const achievementsOpenRef = useRef(achievementsOpen);
  achievementsOpenRef.current = achievementsOpen;
  const photoAlbumOpenRef = useRef(photoAlbumOpen);
  photoAlbumOpenRef.current = photoAlbumOpen;
  const marketStateRef = useRef(marketState);
  marketStateRef.current = marketState;
  const playModeRef = useRef(playMode);
  playModeRef.current = playMode;
  const selectedLevelRef = useRef(selectedLevel);
  selectedLevelRef.current = selectedLevel;

  const handleSelectCharacter = (id: CharacterId) => {
    setSelectedCharacter(id);
    if (marketState.unlockedCharacters.includes(id)) {
      const res = equipMarketItem(marketState, 'characters', id);
      setMarketState(res.nextState);
      engineRef.current?.setMarketState(res.nextState);
    }
    engineRef.current?.selectCharacter(id);
  };

  const handleSelectRegion = (id: RegionId) => {
    setSelectedRegion(id);
    engineRef.current?.selectRegion(id);
  };

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#1a120b]">
      {/* Isolated WebGL Canvas Mount */}
      <div
        ref={canvasMountRef}
        data-testid="game-canvas-mount"
        className="absolute inset-0 h-full w-full"
      />

      {gameState === 'title' && !splashVisible && (
        <TitleOverlay
          selectedCharacter={selectedCharacter}
          unlockedCharacters={marketState.unlockedCharacters}
          onSelectCharacter={handleSelectCharacter}
          onStart={handleStart}
          onStartFreeRoam={handleStartFreeRoam}
          onOpenMenu={() => setMenuOpen(true)}
          onOpenMarket={handleOpenMarket}
          onOpenAchievements={() => setAchievementsOpen(true)}
        />
      )}

      {menuOpen && gameState === 'title' && !splashVisible && (
        <MenuModal
          playMode={playMode}
          selectedLevel={selectedLevel}
          storyProgress={storyProgress}
          selectedRegion={selectedRegion}
          bestScore={bestScore}
          vaultGold={marketState.vaultGold}
          vaultMeat={marketState.vaultMeat}
          vaultDessert={marketState.vaultDessert}
          unlockedAchievementsCount={achievementState.unlockedIds.length}
          discoveredLandmarksCount={photoAlbumState.discoveredLandmarks.length}
          photosCount={photoAlbumState.photos.length}
          isMuted={isMuted}
          onSelectPlayMode={handleSelectPlayMode}
          onSelectRegion={handleSelectRegion}
          onOpenLevelMap={() => {
            setMenuOpen(false);
            setLevelMapOpen(true);
          }}
          onOpenMarket={handleOpenMarket}
          onOpenAchievements={() => {
            setMenuOpen(false);
            setAchievementsOpen(true);
          }}
          onOpenPhotoAlbum={() => {
            setMenuOpen(false);
            setPhotoAlbumOpen(true);
          }}
          onToggleMute={handleToggleMute}
          onStart={handleStart}
          onClose={() => setMenuOpen(false)}
        />
      )}

      {gameState === 'playing' && (
        <GameHud
          hud={hud}
          isMuted={isMuted}
          onPause={handlePause}
          onToggleMute={handleToggleMute}
          onSkipTrack={handleSkipTrack}
          onCycleRunnerCamera={() => engineRef.current?.cycleRunnerCameraMode()}
          onCycleCameraMode={() => engineRef.current?.cycleFreeRoamCameraMode()}
          onCapturePhoto={() => engineRef.current?.captureAntakyaPhoto()}
          onOpenPhotoAlbum={() => {
            if (engineRef.current?.getState() === 'playing') {
              engineRef.current.pauseRun();
              setGameState('paused');
            }
            setPhotoAlbumOpen(true);
          }}
          onPossessNpc={(charId) => engineRef.current?.possessNpc(charId)}
          onReleaseNpcControl={() => engineRef.current?.releaseNpcControl()}
          onWarpFreeRoam={(warpId) => engineRef.current?.warpFreeRoamTo(warpId)}
          onTalkNpc={() => engineRef.current?.startNearestNpcDialogue()}
          onStopDialogue={() => engineRef.current?.stopNpcDialogue()}
          touchRingRef={touchRingRef}
          touchThumbRef={touchThumbRef}
        />
      )}

      {photoFlash && (
        <div
          className="pointer-events-none fixed inset-0 z-50 bg-white/80 transition-opacity duration-200"
          aria-hidden="true"
        />
      )}

      {gameState === 'paused' && !photoAlbumOpen && (
        <PauseModal
          onResume={handleResume}
          onRestart={handleStart}
          onReturnToTitle={handleReturnToTitle}
        />
      )}

      {gameState === 'gameover' && runSummary && (
        <GameOverModal
          summary={runSummary}
          vaultGold={marketState.vaultGold}
          onRestart={handleStart}
          onOpenMarket={() => handleOpenMarket('characters')}
          onReturnToTitle={handleReturnToTitle}
          onCoinLand={handleRewardCoinLand}
          onRewardTransferComplete={handleRewardTransferComplete}
        />
      )}

      {gameState === 'level_complete' && levelCompleteSummary && (
        <LevelCompleteModal
          summary={levelCompleteSummary}
          vaultGold={marketState.vaultGold}
          onNextLevel={handleNextLevel}
          onOpenMarket={() => handleOpenMarket('characters')}
          onOpenLevelMap={() => setLevelMapOpen(true)}
          onReturnToTitle={handleReturnToTitle}
          onCoinLand={handleRewardCoinLand}
          onRewardTransferComplete={handleRewardTransferComplete}
        />
      )}

      {levelMapOpen && (
        <LevelMapModal
          storyProgress={storyProgress}
          selectedLevel={selectedLevel}
          onSelectLevel={handleSelectLevel}
          onClose={() => setLevelMapOpen(false)}
        />
      )}

      {achievementsOpen && (
        <AchievementsModal
          achievementState={achievementState}
          onClose={() => setAchievementsOpen(false)}
        />
      )}

      {photoAlbumOpen && (
        <PhotoAlbumModal
          album={photoAlbumState}
          onDeletePhoto={(id) => {
            const next = engineRef.current?.deletePhoto(id);
            if (next) setPhotoAlbumState(next);
          }}
          onClose={() => {
            setPhotoAlbumOpen(false);
            if (gameState === 'paused' && playMode === 'free_roam') {
              engineRef.current?.resumeRun();
              setGameState('playing');
            }
          }}
        />
      )}

      {marketOpen && (
        <MarketModal
          marketState={marketState}
          initialCategory={marketInitialTab}
          feedback={marketFeedback}
          onBuy={handleBuyMarketItem}
          onEquip={handleEquipMarketItem}
          onConvertFood={handleConvertFood}
          onClose={() => {
            setMarketOpen(false);
            if (!marketState.unlockedCharacters.includes(selectedCharacter)) {
              setSelectedCharacter(marketState.equippedCharacter);
              engineRef.current?.selectCharacter(marketState.equippedCharacter);
            }
          }}
        />
      )}

      {splashVisible && (
        <SplashScreen
          engineReady={engineReady}
          onInteract={() => soundRef.current?.unlock()}
          onComplete={() => setSplashVisible(false)}
        />
      )}
    </main>
  );
}
