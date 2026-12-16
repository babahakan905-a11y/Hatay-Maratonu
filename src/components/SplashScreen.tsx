import { useEffect, useState } from 'react';
import hatayMaratonuCrest from '../assets/images/hatay_maratonu_crest_1797426788198.jpg';

interface SplashScreenProps {
  engineReady: boolean;
  onInteract?: () => void;
  onComplete: () => void;
}

const SPLASH_DURATION_MS = 6200;
const FADE_OUT_MS = 550;

const SNOW_FLAKES = [
  { left: '6%', size: 5, delay: '0s', duration: '7.2s', opacity: 0.55 },
  { left: '14%', size: 3, delay: '1.1s', duration: '6.1s', opacity: 0.42 },
  { left: '22%', size: 6, delay: '0.4s', duration: '8.4s', opacity: 0.62 },
  { left: '31%', size: 4, delay: '2.3s', duration: '6.8s', opacity: 0.48 },
  { left: '39%', size: 5, delay: '0.8s', duration: '7.9s', opacity: 0.52 },
  { left: '47%', size: 3, delay: '1.9s', duration: '5.8s', opacity: 0.38 },
  { left: '55%', size: 6, delay: '0.2s', duration: '8.1s', opacity: 0.6 },
  { left: '64%', size: 4, delay: '2.7s', duration: '6.4s', opacity: 0.45 },
  { left: '72%', size: 5, delay: '1.5s', duration: '7.5s', opacity: 0.55 },
  { left: '81%', size: 4, delay: '0.6s', duration: '6.9s', opacity: 0.48 },
  { left: '89%', size: 6, delay: '2.1s', duration: '8.3s', opacity: 0.58 },
  { left: '95%', size: 3, delay: '1.3s', duration: '6.2s', opacity: 0.4 },
] as const;

function getStageMessage(progress: number): string {
  if (progress < 28) return '3B sahne ve dokular hazırlanıyor...';
  if (progress < 58) return 'Antakya & İskenderun yolları kuruluyor...';
  if (progress < 86) return 'Karakterler sahneye çıkıyor...';
  return 'Hazır!';
}

export function SplashScreen({
  engineReady,
  onInteract,
  onComplete,
}: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const [crestFailed, setCrestFailed] = useState(false);

  useEffect(() => {
    let rafId = 0;
    let fadeTimeout: number | undefined;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / SPLASH_DURATION_MS);
      const eased =
        linear < 0.72
          ? (linear / 0.72) * 0.84
          : 0.84 + ((linear - 0.72) / 0.28) * 0.16;

      const capped = engineReady ? eased : Math.min(0.96, eased);
      const pct = Math.min(100, Math.round(capped * 100));
      setProgress(pct);

      if (linear >= 1 && engineReady) {
        setFadingOut(true);
        fadeTimeout = window.setTimeout(() => {
          onComplete();
        }, FADE_OUT_MS);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (fadeTimeout !== undefined) {
        window.clearTimeout(fadeTimeout);
      }
    };
  }, [engineReady, onComplete]);

  return (
    <div
      data-testid="splash-screen"
      onPointerDown={() => onInteract?.()}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden px-6 py-10 transition-opacity duration-500 ${
        fadingOut ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 34%, rgba(180, 83, 9, 0.36) 0%, rgba(127, 29, 29, 0.24) 34%, #100b08 78%)',
        backgroundColor: '#100b08',
      }}
    >
      {/* Subtle Ambient Light Rays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 42% at 50% 28%, rgba(251, 191, 36, 0.18), transparent 72%)',
        }}
      />

      {/* Gentle Animated Winter Snow Particles */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SNOW_FLAKES.map((flake, idx) => (
          <span
            key={idx}
            className="animate-splash-snow absolute top-0 rounded-full bg-amber-50"
            style={{
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
              boxShadow: '0 0 8px rgba(255, 250, 240, 0.65)',
            }}
          />
        ))}
      </div>

      {/* Top Spacer */}
      <div className="h-4" />

      {/* Center High-Craft Medallion Crest & Title */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="animate-splash-logo relative flex items-center justify-center">
          {/* Warm Golden Medallion Halo */}
          <div
            aria-hidden="true"
            className="absolute h-56 w-56 rounded-full opacity-75 blur-xl sm:h-68 sm:w-68"
            style={{
              background:
                'radial-gradient(circle, rgba(245, 158, 11, 0.48) 0%, rgba(185, 28, 28, 0.24) 55%, transparent 76%)',
            }}
          />

          {/* Outer Brushed Gold & Obsidian Crest Frame */}
          <div
            className="relative flex h-44 w-44 items-center justify-center rounded-full p-1.5 shadow-[0_22px_54px_rgba(0,0,0,0.82)] sm:h-52 sm:w-52"
            style={{
              background:
                'linear-gradient(135deg, #fef08a 0%, #d97706 38%, #78350f 68%, #f59e0b 100%)',
            }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-amber-100/25 bg-[#160f0a]">
              {!crestFailed ? (
                <img
                  src={hatayMaratonuCrest}
                  alt="Hatay Maratonu Arması"
                  referrerPolicy="no-referrer"
                  onError={() => setCrestFailed(true)}
                  className="h-full w-full scale-[1.06] object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#2b1a10] to-[#130b07] px-4 text-amber-200">
                  <span className="font-display text-3xl font-black tracking-wider">HM</span>
                  <span className="mt-1 text-[10px] font-bold tracking-[0.22em] text-amber-400">
                    ANTAKYA 3D
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-amber-200/35"
              />
            </div>
          </div>
        </div>

        <h1 className="font-display mt-7 bg-gradient-to-b from-amber-50 via-amber-100 to-amber-400 bg-clip-text text-4xl font-black tracking-wider text-transparent drop-shadow-[0_6px_20px_rgba(0,0,0,0.85)] sm:text-5xl">
          HATAY MARATONU
        </h1>
        <p className="mt-2.5 text-xs font-semibold tracking-[0.28em] text-amber-200/85 uppercase sm:text-sm">
          Antakya <span aria-hidden="true">·</span> İskenderun <span aria-hidden="true">·</span> 3D
        </p>
      </div>

      {/* Bottom Smooth Progress Bar & Percentage */}
      <div className="relative z-10 w-full max-w-sm pb-2">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-amber-100/85 sm:text-sm">
          <span className="truncate pr-3">{getStageMessage(progress)}</span>
          <span className="font-display font-bold tabular-nums text-amber-300">
            %{progress}
          </span>
        </div>

        <div
          className="h-2.5 w-full overflow-hidden rounded-full border border-amber-200/15"
          style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)' }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full origin-left rounded-full transition-transform duration-150 ease-out"
            style={{
              transform: `scaleX(${Math.max(0.02, progress / 100)})`,
              background:
                'linear-gradient(90deg, #dc2626 0%, #f59e0b 55%, #fde68a 100%)',
              boxShadow: '0 0 14px rgba(245, 158, 11, 0.55)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
