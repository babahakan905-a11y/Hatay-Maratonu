import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Compass, Lock, Menu, Play, Trophy } from 'lucide-react';
import {
  CHARACTERS,
  type CharacterId,
  type MarketCategory,
} from '../game/types';

interface TitleOverlayProps {
  selectedCharacter: CharacterId;
  unlockedCharacters: readonly CharacterId[];
  onSelectCharacter: (id: CharacterId) => void;
  onStart: () => void;
  onStartFreeRoam: () => void;
  onOpenMenu: () => void;
  onOpenMarket: (category?: MarketCategory) => void;
  onOpenAchievements: () => void;
}

export function TitleOverlay({
  selectedCharacter,
  unlockedCharacters,
  onSelectCharacter,
  onStart,
  onStartFreeRoam,
  onOpenMenu,
  onOpenMarket,
  onOpenAchievements,
}: TitleOverlayProps) {
  const touchStartXRef = useRef<number | null>(null);

  const charIdx = CHARACTERS.findIndex((c) => c.id === selectedCharacter);
  const currentChar = CHARACTERS[charIdx >= 0 ? charIdx : 0];
  const isUnlocked = unlockedCharacters.includes(currentChar.id);

  const stepCharacter = (delta: -1 | 1) => {
    const baseIdx = charIdx >= 0 ? charIdx : 0;
    const nextIdx = (baseIdx + delta + CHARACTERS.length) % CHARACTERS.length;
    onSelectCharacter(CHARACTERS[nextIdx].id);
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8"
      onTouchStart={(e) => {
        if (e.touches.length > 0) {
          touchStartXRef.current = e.touches[0].clientX;
        }
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null || e.changedTouches.length === 0) {
          return;
        }
        const dx = e.changedTouches[0].clientX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(dx) > 42) {
          stepCharacter(dx < 0 ? 1 : -1);
        }
      }}
    >
      {/* Top Right: Başarı Tablosu + Refined Menu Button */}
      <div className="flex items-start justify-end gap-2">
        <button
          type="button"
          data-testid="open-achievements-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenAchievements();
          }}
          aria-label="Başarı Tablosu"
          className="pointer-events-auto font-display flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl border border-amber-300/25 px-3.5 py-2 text-sm font-bold whitespace-nowrap text-amber-100 shadow-lg transition-colors hover:border-amber-300/60 hover:text-white"
          style={{
            backgroundColor: 'rgba(20, 14, 10, 0.72)',
            boxShadow:
              'inset 0 1px 0 rgba(255, 240, 220, 0.12), 0 8px 24px rgba(0, 0, 0, 0.36)',
          }}
        >
          <Trophy className="h-4 w-4 text-amber-400" />
          <span>Başarı Tablosu</span>
        </button>

        <button
          type="button"
          data-testid="open-menu-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenMenu();
          }}
          aria-label="Menü"
          className="pointer-events-auto font-display flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl border border-amber-100/20 px-4 py-2 text-sm font-bold whitespace-nowrap text-amber-50 shadow-lg transition-colors hover:border-amber-300/50 hover:text-white"
          style={{
            backgroundColor: 'rgba(20, 14, 10, 0.72)',
            boxShadow:
              'inset 0 1px 0 rgba(255, 240, 220, 0.12), 0 8px 24px rgba(0, 0, 0, 0.36)',
          }}
        >
          <Menu className="h-4 w-4 text-amber-300" />
          <span>Menü</span>
        </button>
      </div>

      {/* Bottom Center: Pure Unboxed Character Name + Compact Play Icon Action */}
      <div className="pointer-events-auto mb-2 flex flex-col items-center gap-2.5 self-center sm:mb-4">
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              stepCharacter(-1);
            }}
            aria-label="Önceki Karakter"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-amber-100/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] transition-transform hover:scale-110 hover:text-white active:scale-95"
          >
            <ChevronLeft className="h-7 w-7" />
          </button>

          <h1
            data-testid="stage-character-name"
            className="font-display min-w-[140px] text-center text-3xl font-black tracking-tight text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.88)] sm:min-w-[180px] sm:text-4xl"
          >
            {currentChar.name}
          </h1>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              stepCharacter(1);
            }}
            aria-label="Sonraki Karakter"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-amber-100/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] transition-transform hover:scale-110 hover:text-white active:scale-95"
          >
            <ChevronRight className="h-7 w-7" />
          </button>
        </div>

        {!isUnlocked && (
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenMarket('characters');
            }}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-xs font-bold tracking-wide text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] transition-colors hover:text-amber-100"
          >
            <Lock className="h-3.5 w-3.5 text-amber-300" />
            <span className="tabular-nums">
              {currentChar.price.toLocaleString('tr-TR')} Altın · Markette Aç
            </span>
          </button>
        )}

        <button
          type="button"
          data-start="true"
          onClick={(e) => {
            e.currentTarget.blur();
            if (isUnlocked) {
              onStart();
            } else {
              onOpenMarket('characters');
            }
          }}
          aria-label={isUnlocked ? 'Oyna' : `${currentChar.name} — Markette Aç`}
          title={
            isUnlocked
              ? 'Oyna'
              : `${currentChar.name} (${currentChar.price.toLocaleString('tr-TR')} Altın) — Markette Aç`
          }
          className={`flex h-14 w-14 cursor-pointer items-center justify-center rounded-full text-stone-950 shadow-[0_10px_28px_rgba(245,158,11,0.42)] transition-transform hover:scale-105 active:scale-95 ${
            isUnlocked
              ? 'bg-amber-500 hover:bg-amber-400'
              : 'bg-amber-400/90 hover:bg-amber-300'
          }`}
        >
          {isUnlocked ? (
            <Play className="ml-0.5 h-7 w-7 fill-stone-950" />
          ) : (
            <Lock className="h-6 w-6 stroke-[2.5]" />
          )}
        </button>

        {isUnlocked && (
          <button
            type="button"
            data-testid="title-free-roam-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartFreeRoam();
            }}
            className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 text-xs font-extrabold tracking-wide text-emerald-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] transition-colors hover:text-emerald-100"
          >
            <Compass className="h-3.5 w-3.5 text-emerald-300" />
            <span>Antakya Gezisi &amp; Fotoğraf Turu</span>
          </button>
        )}
      </div>
    </div>
  );
}
