import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  Camera,
  Compass,
  Eye,
  Images,
  Magnet,
  MapPin,
  MessageCircle,
  Pause,
  Shield,
  SkipForward,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  type CharacterId,
  type CollectibleKind,
  type HudSnapshot,
  type NpcRoutineState,
} from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  isMuted: boolean;
  onPause: () => void;
  onToggleMute: () => void;
  onSkipTrack: () => void;
  onCycleRunnerCamera?: () => void;
  onCycleCameraMode?: () => void;
  onCapturePhoto?: () => void;
  onOpenPhotoAlbum?: () => void;
  onPossessNpc?: (charId: CharacterId) => void;
  onReleaseNpcControl?: () => void;
  onWarpFreeRoam?: (warpId: string) => void;
  onTalkNpc?: () => void;
  onStopDialogue?: () => void;
  touchRingRef?: RefObject<HTMLDivElement | null>;
  touchThumbRef?: RefObject<HTMLDivElement | null>;
}

const ROUTINE_LABELS: Record<NpcRoutineState, string> = {
  home: 'Evde',
  work: 'İşte',
  cafe: 'Kafede',
  stroll: 'Gezide',
  photo: 'Fotoda',
};

interface ActiveVaultFly {
  id: number;
  kind: CollectibleKind;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  progress: number;
}

function FlyingTokenIcon({ kind }: { kind: CollectibleKind }) {
  if (kind === 'kebab_meat') {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 drop-shadow-[0_3px_8px_rgba(249,115,22,0.75)]" aria-hidden="true">
        <line x1="3" y1="21" x2="21" y2="3" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="6" y="12" width="5" height="5" rx="1.4" transform="rotate(-45 8.5 14.5)" fill="#b45309" stroke="#fed7aa" strokeWidth="1" />
        <rect x="11" y="7" width="5" height="5" rx="1.4" transform="rotate(-45 13.5 9.5)" fill="#c2410c" stroke="#fed7aa" strokeWidth="1" />
      </svg>
    );
  }
  if (kind === 'kunefe_dessert') {
    return (
      <svg viewBox="0 0 24 24" className="h-6 w-6 drop-shadow-[0_3px_8px_rgba(245,158,11,0.8)]" aria-hidden="true">
        <circle cx="12" cy="12" r="9.5" fill="#92400e" stroke="#fde047" strokeWidth="1.5" />
        <circle cx="12" cy="12" r="6.8" fill="#f59e0b" />
        <circle cx="12" cy="12" r="2.6" fill="#22c55e" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 drop-shadow-[0_3px_8px_rgba(251,191,36,0.8)]" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#b45309" />
      <circle cx="12" cy="12" r="8.2" fill="#fbbf24" />
      <path d="M12 7.5 L14.5 12 L12 16.5 L9.5 12 Z" fill="#fef08a" />
    </svg>
  );
}

// Camera modes are ordered via CINEMATIC_CAMERA_META from types.ts

export function GameHud({
  hud,
  isMuted,
  onPause,
  onToggleMute,
  onSkipTrack,
  onCycleRunnerCamera,
  onCycleCameraMode,
  onCapturePhoto,
  onOpenPhotoAlbum,
  onPossessNpc,
  onReleaseNpcControl,
  onWarpFreeRoam,
  onTalkNpc,
  onStopDialogue,
  touchRingRef,
  touchThumbRef,
}: GameHudProps) {
  const vaultTargetRef = useRef<HTMLDivElement | null>(null);
  const seenFlyIdsRef = useRef<Set<number>>(new Set());
  const [flyingTokens, setFlyingTokens] = useState<ActiveVaultFly[]>([]);
  const [vaultPulse, setVaultPulse] = useState(false);
  const [exploreDrawerOpen, setExploreDrawerOpen] = useState(false);
  const [exploreTab, setExploreTab] = useState<'places' | 'npcs'>('places');

  useEffect(() => {
    if (!hud.vaultFlyEvents || hud.vaultFlyEvents.length === 0) return;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 720;
    const targetRect = vaultTargetRef.current?.getBoundingClientRect();
    const endX = targetRect ? targetRect.left + targetRect.width * 0.65 : 130;
    const endY = targetRect ? targetRect.top + targetRect.height * 0.5 : 32;

    const incoming: ActiveVaultFly[] = [];
    for (const ev of hud.vaultFlyEvents) {
      if (seenFlyIdsRef.current.has(ev.id)) continue;
      seenFlyIdsRef.current.add(ev.id);
      if (seenFlyIdsRef.current.size > 200) {
        const first = seenFlyIdsRef.current.values().next().value;
        if (first !== undefined) seenFlyIdsRef.current.delete(first);
      }
      incoming.push({
        id: ev.id,
        kind: ev.kind,
        startX: ev.startXRatio * vw,
        startY: ev.startYRatio * vh,
        endX,
        endY,
        progress: 0,
      });
    }

    if (incoming.length > 0) {
      setFlyingTokens((prev) => [...prev.slice(-14), ...incoming]);
    }
  }, [hud.vaultFlyEvents]);

  useEffect(() => {
    if (flyingTokens.length === 0) return;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      let anyLanded = false;

      setFlyingTokens((prev) => {
        const next: ActiveVaultFly[] = [];
        for (const item of prev) {
          const updated = item.progress + dt * 2.15;
          if (updated >= 1) {
            anyLanded = true;
          } else {
            next.push({ ...item, progress: updated });
          }
        }
        return next;
      });

      if (anyLanded) {
        setVaultPulse(true);
        window.setTimeout(() => setVaultPulse(false), 180);
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [flyingTokens.length > 0]);

  const goalPct = hud.levelGoal
    ? Math.max(
        4,
        Math.min(
          100,
          (hud.levelGoal.progressCurrent /
            Math.max(1, hud.levelGoal.progressTarget)) *
            100,
        ),
      )
    : 0;

  const skatePct = hud.skateboardActive
    ? Math.max(
        0,
        Math.min(
          100,
          (hud.skateboardRemaining / Math.max(0.1, hud.skateboardDuration)) * 100,
        ),
      )
    : hud.skateboardCooldown > 0
      ? Math.max(
          0,
          Math.min(
            100,
            (1 - hud.skateboardCooldown / Math.max(0.1, hud.skateboardCooldownTotal)) *
              100,
          ),
        )
      : 100;

  const immunityPct =
    hud.passiveImmunityTotal > 0
      ? Math.max(
          0,
          Math.min(100, (hud.passiveImmunityRemaining / hud.passiveImmunityTotal) * 100),
        )
      : 0;

  if (hud.playMode === 'free_roam' && hud.freeRoam) {
    const fr = hud.freeRoam;
    const isNpcMode = fr.controlMode === 'npc';

    return (
      <div
        data-testid="free-roam-hud"
        className="pointer-events-none fixed inset-0 z-20 flex flex-col items-stretch justify-start p-2.5 sm:p-4"
      >
        {/* Floating Screen-Drag Indicator (updates via DOM refs, zero React re-renders) */}
        <div
          ref={touchRingRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-10 -ml-11 -mt-11 h-22 w-22 rounded-full border-2 border-amber-300/65 bg-amber-950/20 opacity-0 transition-opacity duration-100"
        >
          <div
            ref={touchThumbRef}
            className="absolute left-1/2 top-1/2 -ml-4 -mt-4 h-8 w-8 rounded-full bg-amber-400/85 shadow-md"
          />
        </div>

        {/* Top Perimeter Bar — open viewport with zero status boxes covering the scene */}
        <div className="flex items-start justify-between gap-2">
          {/* Top-Left: Only compact exit button when controlling an NPC */}
          <div className="flex items-center gap-1.5">
            {isNpcMode && (
              <button
                type="button"
                data-testid="return-spectator-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onReleaseNpcControl?.();
                }}
                className="pointer-events-auto inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-sky-400 px-2.5 text-xs font-black text-stone-950 shadow-md transition-colors hover:bg-sky-300 sm:h-10"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>İzleyiciye Dön</span>
              </button>
            )}
          </div>

          {/* Top-Right: Compact Discovery, Camera, Photo, Album & Audio Controls */}
          <div className="flex flex-col items-end gap-1.5">
            <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                data-testid="toggle-explore-drawer-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setExploreDrawerOpen((v) => !v);
                }}
                className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-extrabold transition-colors sm:h-10 ${
                  exploreDrawerOpen
                    ? 'border-amber-300 bg-amber-400 text-stone-950'
                    : 'border-white/15 text-amber-100 hover:border-amber-300/60 hover:text-white'
                }`}
                style={
                  exploreDrawerOpen
                    ? undefined
                    : { backgroundColor: 'rgba(14, 10, 7, 0.58)' }
                }
              >
                <Compass className="h-4 w-4" />
                <span className="hidden sm:inline">Mekan &amp; Karakter</span>
              </button>

              {isNpcMode && (
                <button
                  type="button"
                  data-testid="cycle-camera-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onCycleCameraMode?.();
                  }}
                  aria-label="Kamera Açısı [C]"
                  title={`Kamera: ${fr.cameraLabel}`}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-sky-300 transition-colors hover:border-sky-300/60 hover:text-white sm:h-10 sm:w-10"
                  style={{ backgroundColor: 'rgba(14, 10, 7, 0.58)' }}
                >
                  <Video className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                data-testid="capture-photo-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onCapturePhoto?.();
                }}
                aria-label="Fotoğraf Çek [F]"
                title="Fotoğraf Çek [F]"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-amber-500 text-stone-950 shadow-md transition-transform hover:bg-amber-400 active:scale-95 sm:h-10 sm:w-10"
              >
                <Camera className="h-4 w-4" />
              </button>

              <button
                type="button"
                data-testid="open-album-hud-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenPhotoAlbum?.();
                }}
                aria-label={`Albüm (${fr.photosCount})`}
                className="flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-white/15 px-2 text-xs font-extrabold text-amber-100 transition-colors hover:border-amber-300/60 hover:text-white sm:h-10 sm:px-2.5"
                style={{ backgroundColor: 'rgba(14, 10, 7, 0.58)' }}
              >
                <Images className="h-4 w-4 text-amber-300" />
                <span className="tabular-nums">{fr.photosCount}</span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                data-testid="skip-music-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSkipTrack();
                }}
                aria-label="Sonraki Müzik [N]"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-amber-100 transition-colors hover:border-amber-300/60 hover:text-white sm:h-10 sm:w-10"
                style={{ backgroundColor: 'rgba(14, 10, 7, 0.58)' }}
              >
                <SkipForward className="h-4 w-4 text-emerald-300" />
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onToggleMute();
                }}
                aria-label={isMuted ? 'Sesi Aç [M]' : 'Sesi Kapat [M]'}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-amber-100 transition-colors hover:border-amber-300/60 hover:text-white sm:h-10 sm:w-10"
                style={{ backgroundColor: 'rgba(14, 10, 7, 0.58)' }}
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4 text-rose-400" />
                ) : (
                  <Volume2 className="h-4 w-4 text-amber-300" />
                )}
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onPause();
                }}
                aria-label="Oyunu Duraklat [P]"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-amber-100 transition-colors hover:border-amber-300/60 hover:text-white sm:h-10 sm:w-10"
                style={{ backgroundColor: 'rgba(14, 10, 7, 0.58)' }}
              >
                <Pause className="h-4 w-4" />
              </button>
            </div>

            {/* Collapsible Top-Right Discovery & Character Control Drawer */}
            {exploreDrawerOpen && (
              <div
                data-testid="free-roam-explore-drawer"
                className="pointer-events-auto mt-1 flex w-[300px] max-w-[calc(100vw-20px)] flex-col overflow-hidden rounded-2xl border border-amber-200/20 shadow-2xl sm:w-[340px]"
                style={{ backgroundColor: 'rgba(14, 10, 7, 0.9)' }}
              >
                <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setExploreTab('places')}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors ${
                        exploreTab === 'places'
                          ? 'bg-amber-400 text-stone-950'
                          : 'text-amber-100/80 hover:bg-white/10'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Mekanlar ({fr.warpSpots.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setExploreTab('npcs')}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors ${
                        exploreTab === 'npcs'
                          ? 'bg-emerald-400 text-stone-950'
                          : 'text-amber-100/80 hover:bg-white/10'
                      }`}
                    >
                      <Users className="h-3.5 w-3.5" />
                      Karakterler ({fr.npcsRoster.length})
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExploreDrawerOpen(false)}
                    aria-label="Listeyi Kapat"
                    className="cursor-pointer rounded-md p-1 text-amber-100/70 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="max-h-[54vh] overflow-y-auto p-2">
                  {exploreTab === 'places' ? (
                    <div className="flex flex-col gap-1.5">
                      {fr.warpSpots.map((spot) => (
                        <button
                          key={spot.id}
                          type="button"
                          data-testid={`warp-spot-${spot.id}`}
                          onClick={() => {
                            onWarpFreeRoam?.(spot.id);
                            setExploreDrawerOpen(false);
                          }}
                          className="flex cursor-pointer flex-col items-start rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left transition-colors hover:border-amber-300/50 hover:bg-amber-500/15"
                        >
                          <span className="font-display text-xs font-black text-amber-200">
                            {spot.title}
                          </span>
                          <span className="text-[10px] font-medium text-amber-100/70">
                            {spot.subtitle}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      {isNpcMode && (
                        <button
                          type="button"
                          onClick={() => {
                            onReleaseNpcControl?.();
                            setExploreDrawerOpen(false);
                          }}
                          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/20 px-3 py-2 text-xs font-black text-sky-200 hover:bg-sky-500/30"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Serbest İzleyici Kamerasına Dön
                        </button>
                      )}
                      {fr.npcsRoster.map((npc) => {
                        const isActiveNpc = fr.controlledNpcId === npc.id;
                        return (
                          <button
                            key={npc.id}
                            type="button"
                            data-testid={`possess-npc-${npc.id}`}
                            onClick={() => {
                              onPossessNpc?.(npc.id);
                              setExploreDrawerOpen(false);
                            }}
                            className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${
                              isActiveNpc
                                ? 'border-emerald-400 bg-emerald-500/25'
                                : 'border-white/10 bg-white/5 hover:border-emerald-300/50 hover:bg-emerald-500/15'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className="font-display text-xs font-black text-white">
                                  {npc.name}
                                </span>
                                <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                                  {isActiveNpc ? 'Kontrolde' : ROUTINE_LABELS[npc.routine]}
                                </span>
                              </div>
                              <p className="truncate text-[10px] text-amber-100/75">
                                {npc.districtTitle}
                              </p>
                            </div>
                            <span className="shrink-0 text-[10px] font-extrabold text-emerald-300">
                              {isActiveNpc ? 'Aktif' : 'Kontrol Et'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Compact Active Dialogue Strip / Talk Prompt only when conversing or beside an NPC */}
        {fr.activeDialogue && !exploreDrawerOpen ? (
          <div
            data-testid="free-roam-dialogue-box"
            className="pointer-events-auto mx-auto mt-2 flex w-full max-w-md items-center gap-2 rounded-lg px-3 py-1.5 shadow-md"
            style={{ backgroundColor: 'rgba(14, 10, 7, 0.72)' }}
          >
            <div className="min-w-0 flex-1">
              <span
                className={`mr-1.5 text-[10px] font-black uppercase tracking-wide ${
                  fr.activeDialogue.speakerRole === 'player'
                    ? 'text-emerald-300'
                    : 'text-amber-300'
                }`}
              >
                {fr.activeDialogue.speakerLabel}:
              </span>
              <span className="text-xs font-semibold text-amber-50">
                “{fr.activeDialogue.text}”
              </span>
            </div>
            <button
              type="button"
              data-testid="stop-dialogue-btn"
              aria-label="Konuşmayı Bitir"
              onClick={(e) => {
                e.currentTarget.blur();
                onStopDialogue?.();
              }}
              className="shrink-0 cursor-pointer rounded p-0.5 text-amber-100/70 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          fr.nearbyTalkNpc &&
          !exploreDrawerOpen && (
            <div className="mx-auto mt-2 flex items-center justify-center">
              <button
                type="button"
                data-testid="talk-npc-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onTalkNpc?.();
                }}
                className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-black text-stone-950 shadow-lg transition-transform hover:bg-emerald-400 active:scale-95"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {fr.nearbyTalkNpc.name} ile Konuş [E]
              </button>
            </div>
          )
        )}
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
      {/* Curved Flight Layer into HUD Vault */}
      {flyingTokens.length > 0 && (
        <div
          data-testid="hud-vault-fly-layer"
          className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
          aria-hidden="true"
        >
          {flyingTokens.map((token) => {
            const t = token.progress;
            const ease = 1 - Math.pow(1 - t, 2.2);
            const ctrlX = (token.startX + token.endX) * 0.5 - 32;
            const ctrlY = Math.min(token.startY, token.endY) - 64;
            const omt = 1 - ease;
            const x =
              omt * omt * token.startX +
              2 * omt * ease * ctrlX +
              ease * ease * token.endX;
            const y =
              omt * omt * token.startY +
              2 * omt * ease * ctrlY +
              ease * ease * token.endY;
            const scale = 1.15 - ease * 0.45;
            return (
              <div
                key={token.id}
                style={{
                  position: 'fixed',
                  left: 0,
                  top: 0,
                  transform: `translate3d(${x - 12}px, ${y - 12}px, 0) scale(${scale})`,
                  opacity: ease > 0.9 ? (1 - ease) * 10 : 1,
                }}
              >
                <FlyingTokenIcon kind={token.kind} />
              </div>
            );
          })}
        </div>
      )}

      {/* Top Perimeter Bar — ultra-slim corners leaving >=90% of viewport open */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left: Compact Translucent Edge Strip */}
        <div
          ref={vaultTargetRef}
          className={`flex flex-col gap-1 rounded-lg px-2.5 py-1.5 transition-transform duration-150 ${
            vaultPulse ? 'scale-[1.04] ring-1 ring-amber-300/70' : ''
          }`}
          style={{ backgroundColor: 'rgba(14, 10, 7, 0.52)' }}
        >
          {/* Row 1: Score + Distance + Gold / Et Şiş / Künefe Vault */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display hud-text-stroke text-xl font-black leading-none text-white tabular-nums sm:text-2xl">
                {hud.score.toLocaleString('tr-TR')}
              </span>
              {hud.multiplier > 1 && (
                <span className="text-[10px] font-black text-amber-300 tabular-nums">
                  {hud.multiplier}x
                </span>
              )}
              <span className="text-[11px] font-bold text-amber-100/75 tabular-nums">
                {hud.distance}m
              </span>
            </div>

            <span className="h-3.5 w-px bg-white/20" aria-hidden="true" />

            <div className="flex items-center gap-1.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                <circle cx="12" cy="12" r="10" fill="#b45309" />
                <circle cx="12" cy="12" r="8.5" fill="#fbbf24" />
                <path d="M12 7.5 L14.5 12 L12 16.5 L9.5 12 Z" fill="#fef08a" />
              </svg>
              <span className="font-display text-base font-extrabold leading-none text-amber-300 tabular-nums">
                {hud.coins}
              </span>
              <span
                data-testid="hud-vault-gold"
                className="text-[10px] font-semibold text-amber-100/75 tabular-nums"
              >
                ({hud.vaultGold.toLocaleString('tr-TR')})
              </span>
            </div>

            <div
              data-testid="hud-vault-food"
              className="flex items-center gap-1.5 text-[10px] font-extrabold tabular-nums"
              title="Kasadaki Et Şiş & Künefe/Ciğer Stoğu"
            >
              <span className="text-orange-300">Şiş:{hud.vaultMeat}</span>
              <span className="text-amber-300">Kün:{hud.vaultDessert}</span>
            </div>
          </div>

          {/* Row 2: Slim Level Goal + Chase Bar + Skateboard Icon + Shield/Hakan Indicators */}
          <div className="flex flex-wrap items-center gap-2.5">
            {hud.playMode === 'story' && hud.levelGoal && (
              <div data-testid="level-goal-hud" className="min-w-[118px] max-w-[175px]">
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold leading-none text-emerald-200 tabular-nums">
                  <span className="truncate">
                    B{hud.levelGoal.level} ·{' '}
                    {hud.levelGoal.finishArchSpawned
                      ? 'Bitiş!'
                      : hud.levelGoal.goalText}
                  </span>
                  {hud.levelGoal.timeRemainingSeconds !== null && (
                    <span
                      className={
                        hud.levelGoal.timeRemainingSeconds <= 8
                          ? 'text-rose-400'
                          : 'text-amber-300'
                      }
                    >
                      {hud.levelGoal.timeRemainingSeconds.toFixed(1)}s
                    </span>
                  )}
                </div>
                <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full transition-all duration-100"
                    style={{
                      width: `${Math.round(goalPct)}%`,
                      backgroundColor: hud.levelGoal.accentHex,
                    }}
                  />
                </div>
              </div>
            )}

            {hud.chaseAlert && (
              <div
                className="flex items-center gap-1.5"
                title="Zabıta Yakınlığı"
                aria-label="Zabıta Yakınlığı"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                  <path
                    d="M4 15 L7 8 L17 8 L20 15 Z"
                    fill="#ef4444"
                    stroke="#f8fafc"
                    strokeWidth="1.5"
                  />
                  <circle cx="12" cy="11.5" r="2" fill="#facc15" />
                </svg>
                <div className="h-1 w-10 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full bg-rose-400 transition-all duration-100"
                    style={{
                      width: `${Math.round(
                        Math.max(15, Math.min(100, hud.chaseDangerRatio * 100)),
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div
              data-testid="skateboard-hud"
              className="flex items-center gap-1.5"
              title="Kaykay (Space / Çift Tık)"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                <path
                  d="M3 13 C5 10 7 11 12 11 C17 11 19 10 21 13"
                  fill="none"
                  stroke={
                    hud.skateboardActive
                      ? '#38bdf8'
                      : hud.skateboardCooldown > 0
                        ? '#9ca3af'
                        : '#c084fc'
                  }
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <circle cx="7.5" cy="16.5" r="1.8" fill="#e9d5ff" />
                <circle cx="16.5" cy="16.5" r="1.8" fill="#e9d5ff" />
              </svg>
              {hud.skateboardActive ? (
                <span className="text-[10px] font-black text-cyan-300 tabular-nums">
                  {hud.skateboardRemaining.toFixed(1)}s
                </span>
              ) : hud.skateboardCooldown > 0 ? (
                <div className="h-1 w-8 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full bg-purple-400/80 transition-all duration-100"
                    style={{ width: `${Math.round(skatePct)}%` }}
                  />
                </div>
              ) : (
                <div className="h-1 w-6 rounded-full bg-purple-400/85" />
              )}
            </div>

            {hud.starterShieldActive && (
              <div
                data-testid="shield-hud"
                className="flex items-center"
                title="Koruma Kalkanı Aktif"
                aria-label="Koruma Kalkanı Aktif"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                  <path
                    d="M12 3 L19 6 V12 C19 16.5 15.8 19.8 12 21.5 C8.2 19.8 5 16.5 5 12 V6 Z"
                    fill="#06b6d4"
                    stroke="#cffafe"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
            )}

            {hud.hasAlwaysMagnet && (
              <div
                data-testid="hakan-magnet-hud"
                className="flex items-center gap-0.5 text-[10px] font-bold text-amber-300"
                title="Sürekli Mıknatıs Aktif"
              >
                <Magnet className="h-3.5 w-3.5" />
              </div>
            )}

            {hud.passiveImmunityRemaining > 0 && (
              <div
                data-testid="hakan-immunity-hud"
                className="flex items-center gap-1.5"
                title="30sn Engel Dokunulmazlığı"
              >
                <Shield className="h-3.5 w-3.5 text-cyan-300" />
                <span className="text-[10px] font-black text-cyan-200 tabular-nums">
                  {hud.passiveImmunityRemaining.toFixed(1)}s
                </span>
                <div className="h-1 w-10 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full bg-cyan-400 transition-all duration-100"
                    style={{ width: `${Math.round(immunityPct)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Top-Right: Compact Action Buttons + Tiny 1-Line Region Whisper */}
        <div className="flex flex-col items-end gap-1.5">
          <div className="pointer-events-auto flex items-center gap-1.5">
            {onCycleRunnerCamera && hud.playMode !== 'free_roam' && (
              <button
                type="button"
                tabIndex={-1}
                data-testid="runner-camera-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onCycleRunnerCamera();
                }}
                aria-label={`Kamera Açısı [C]: ${hud.runnerCameraLabel ?? 'Klasik Takip'}`}
                title={`Kamera Açısı [C]: ${hud.runnerCameraLabel ?? 'Klasik Takip'}`}
                className="flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 px-2.5 text-[11px] font-bold text-amber-100 transition-colors hover:border-cyan-300/60 hover:text-white sm:h-10"
                style={{ backgroundColor: 'rgba(14, 10, 7, 0.46)' }}
              >
                <Video
                  className={`h-4 w-4 ${
                    hud.runnerCameraMode && hud.runnerCameraMode !== 'follow'
                      ? 'text-cyan-300'
                      : 'text-amber-200'
                  }`}
                />
                <span className="hidden sm:inline">
                  {hud.runnerCameraLabel ?? 'Klasik Takip'}
                </span>
              </button>
            )}

            <button
              type="button"
              tabIndex={-1}
              data-testid="skip-music-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onSkipTrack();
              }}
              aria-label="Sonraki Müzik [N]"
              title="Sonraki Müzik"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-amber-100 transition-colors hover:border-amber-300/60 hover:text-white sm:h-10 sm:w-10"
              style={{ backgroundColor: 'rgba(14, 10, 7, 0.46)' }}
            >
              <SkipForward className="h-4 w-4 text-emerald-300" />
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-label={isMuted ? 'Sesi Aç [M]' : 'Sesi Kapat [M]'}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-amber-100 transition-colors hover:border-amber-300/60 hover:text-white sm:h-10 sm:w-10"
              style={{ backgroundColor: 'rgba(14, 10, 7, 0.46)' }}
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-amber-300" />
              )}
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Oyunu Duraklat [P]"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 text-amber-100 transition-colors hover:border-amber-300/60 hover:text-white sm:h-10 sm:w-10"
              style={{ backgroundColor: 'rgba(14, 10, 7, 0.46)' }}
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>

          {hud.sceneZoneBadge && (
            <div
              key={hud.sceneZoneBadge.seq}
              data-testid="scene-zone-badge"
              className="animate-culture-card rounded-md px-2 py-0.5 text-[11px] font-bold tracking-wide text-white/95"
              style={{ backgroundColor: 'rgba(14, 10, 7, 0.46)' }}
            >
              <span style={{ color: hud.sceneZoneBadge.accentHex }}>◆ </span>
              {hud.sceneZoneBadge.title}
            </div>
          )}
        </div>
      </div>

      {/* Bottom-Left: Ultra-Slim Active Power-Up Countdown Strips */}
      <div className="flex flex-col gap-1.5 sm:max-w-[168px]">
        {hud.activePowerUps.map((pw) => {
          const pct = Math.max(
            0,
            Math.min(100, (pw.remainingSeconds / pw.totalSeconds) * 100),
          );
          return (
            <div
              key={pw.kind}
              className="w-36 rounded-md px-2 py-1"
              style={{ backgroundColor: 'rgba(14, 10, 7, 0.48)' }}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-white">
                <span className="truncate">{pw.label}</span>
                <span className="tabular-nums text-amber-300">
                  {pw.remainingSeconds.toFixed(1)}s
                </span>
              </div>
              <div className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full transition-all duration-100"
                  style={{ width: `${pct}%`, backgroundColor: pw.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
