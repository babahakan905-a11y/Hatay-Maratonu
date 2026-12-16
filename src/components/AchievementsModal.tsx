import { Award, CheckCircle2, Coins, Crown, Flame, Medal, Sparkles, Trophy, X } from 'lucide-react';
import { getSortedAchievementRows } from '../game/rules';
import type { AchievementSaveState, AchievementTier } from '../game/types';

interface AchievementsModalProps {
  achievementState: AchievementSaveState;
  onClose: () => void;
}

const TIER_META: Record<
  AchievementTier,
  { label: string; badgeClass: string; rowClass: string; Icon: typeof Crown }
> = {
  efsane: {
    label: 'Efsane',
    badgeClass: 'border-amber-300/60 bg-amber-500/25 text-amber-200',
    rowClass: 'bg-amber-950/20',
    Icon: Crown,
  },
  elmas: {
    label: 'Elmas',
    badgeClass: 'border-cyan-300/55 bg-cyan-500/20 text-cyan-200',
    rowClass: 'bg-cyan-950/15',
    Icon: Sparkles,
  },
  altin: {
    label: 'Altın',
    badgeClass: 'border-yellow-400/50 bg-yellow-500/20 text-yellow-200',
    rowClass: '',
    Icon: Trophy,
  },
  gumus: {
    label: 'Gümüş',
    badgeClass: 'border-slate-300/40 bg-slate-500/20 text-slate-200',
    rowClass: '',
    Icon: Medal,
  },
  bronz: {
    label: 'Bronz',
    badgeClass: 'border-orange-400/40 bg-orange-500/20 text-orange-200',
    rowClass: '',
    Icon: Award,
  },
};

export function AchievementsModal({
  achievementState,
  onClose,
}: AchievementsModalProps) {
  const rows = getSortedAchievementRows(achievementState);
  const unlockedCount = rows.filter((r) => r.unlocked).length;

  return (
    <div
      data-testid="achievements-modal"
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(10, 7, 5, 0.84)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievements-modal-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-amber-400/40 shadow-2xl"
        style={{ backgroundColor: '#1a130e' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-amber-300/20 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-400" />
              <h2
                id="achievements-modal-title"
                className="font-display text-xl font-black tracking-tight text-white sm:text-2xl"
              >
                Başarı Tablosu
              </h2>
            </div>
            <p className="mt-0.5 text-xs font-medium text-amber-200/75">
              En yüksek başarımdan en düşük başarıma sıralı · Kazanılan ödüller otomatik kasana eklenir
            </p>
          </div>

          <button
            type="button"
            data-testid="close-achievements-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onClose();
            }}
            aria-label="Başarı Tablosunu Kapat"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-stone-800 text-amber-100 transition-colors hover:bg-stone-700 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-2 border-b border-white/10 bg-stone-900/70 px-5 py-3">
          <div className="rounded-xl border border-white/10 bg-black/30 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200/70">
              Tamamlanan Başarım
            </div>
            <div
              data-testid="achievements-unlocked-count"
              className="font-display mt-0.5 text-lg font-black text-white tabular-nums"
            >
              {unlockedCount} / {rows.length}
            </div>
          </div>

          <div className="rounded-xl border border-amber-400/30 bg-amber-950/25 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200/80">
              Kazanılan Toplam Ödül
            </div>
            <div
              data-testid="achievements-total-reward"
              className="font-display mt-0.5 flex items-center gap-1.5 text-lg font-black text-amber-300 tabular-nums"
            >
              <Coins className="h-4 w-4 text-amber-400" />
              {achievementState.totalRewardGoldEarned.toLocaleString('tr-TR')} Altın
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/30 px-3 py-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200/75">
              Toplam Mesafe / Et &amp; Künefe
            </div>
            <div className="font-display mt-0.5 flex items-center gap-1.5 text-sm font-extrabold text-emerald-300 tabular-nums">
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              {achievementState.stats.totalDistance.toLocaleString('tr-TR')}m ·{' '}
              {(achievementState.stats.totalMeat + achievementState.stats.totalDessert).toLocaleString('tr-TR')}
            </div>
          </div>
        </div>

        {/* Ranked Achievements Table (Highest -> Lowest) */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-stone-950/60">
            <table data-testid="achievements-table" className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-white/10 bg-stone-900/90 text-[11px] font-black uppercase tracking-wider text-amber-200/80">
                  <th className="px-3 py-2.5 text-center">#</th>
                  <th className="px-3 py-2.5">Seviye</th>
                  <th className="px-3 py-2.5">Başarım &amp; İlerleme</th>
                  <th className="px-3 py-2.5 text-right">Kazanılan Ödül</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-xs">
                {rows.map((row) => {
                  const { definition, currentValue, progressRatio, unlocked } = row;
                  const tierInfo = TIER_META[definition.tier];
                  const TierIcon = tierInfo.Icon;
                  const pct = Math.round(progressRatio * 100);

                  return (
                    <tr
                      key={definition.id}
                      data-testid={`achievement-row-${definition.id}`}
                      className={`transition-colors ${
                        unlocked ? 'bg-emerald-950/20' : tierInfo.rowClass
                      }`}
                    >
                      <td className="px-3 py-3 text-center font-display text-sm font-black text-amber-300 tabular-nums">
                        {definition.rank}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-extrabold ${tierInfo.badgeClass}`}
                        >
                          <TierIcon className="h-3 w-3" />
                          {tierInfo.label}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5 font-display text-sm font-extrabold text-white">
                          <span>{definition.title}</span>
                          {unlocked && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-amber-100/75">
                          {definition.description}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                            <div
                              className={`h-full transition-all ${
                                unlocked ? 'bg-emerald-400' : 'bg-amber-400'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-amber-200/80 tabular-nums">
                            {Math.min(currentValue, definition.target).toLocaleString('tr-TR')} /{' '}
                            {definition.target.toLocaleString('tr-TR')}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right whitespace-nowrap">
                        {unlocked ? (
                          <div className="inline-flex flex-col items-end">
                            <span className="inline-flex items-center gap-1 font-display text-sm font-black text-emerald-300 tabular-nums">
                              <Coins className="h-3.5 w-3.5 text-emerald-300" />
                              +{definition.rewardGold.toLocaleString('tr-TR')} Altın
                            </span>
                            <span className="text-[10px] font-bold text-emerald-200/80">
                              Kazanıldı
                            </span>
                          </div>
                        ) : (
                          <div className="inline-flex flex-col items-end">
                            <span className="inline-flex items-center gap-1 font-display text-sm font-black text-amber-300 tabular-nums">
                              <Coins className="h-3.5 w-3.5 text-amber-400" />
                              {definition.rewardGold.toLocaleString('tr-TR')} Altın
                            </span>
                            <span className="text-[10px] font-semibold text-amber-200/65">
                              Hedef Ödül
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
