import { Camera, CheckCircle2, Coins, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { PHOTO_DISCOVERY_BONUS_GOLD } from '../game/rules';
import {
  CINEMATIC_CAMERA_META,
  FREE_ROAM_LANDMARKS,
  type PhotoAlbumEntry,
  type PhotoAlbumSaveState,
} from '../game/types';

interface PhotoAlbumModalProps {
  album: PhotoAlbumSaveState;
  onDeletePhoto: (photoId: string) => void;
  onClose: () => void;
}

export function PhotoAlbumModal({
  album,
  onDeletePhoto,
  onClose,
}: PhotoAlbumModalProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoAlbumEntry | null>(null);
  const discoveredSet = new Set(album.discoveredLandmarks);

  return (
    <div
      data-testid="photo-album-modal"
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(10, 7, 5, 0.78)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-album-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-amber-200/20 shadow-[0_24px_70px_rgba(0,0,0,0.78)]"
        style={{
          background:
            'linear-gradient(165deg, rgba(36, 25, 18, 0.96) 0%, rgba(18, 13, 10, 0.98) 100%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="photo-album-title"
                className="font-display text-xl font-black text-amber-50 sm:text-2xl"
              >
                Antakya Fotoğraf Albümü
              </h2>
              <p className="text-xs font-medium text-amber-200/75">
                {album.discoveredLandmarks.length}/{FREE_ROAM_LANDMARKS.length} Tarihi Mekan Keşfedildi · {album.photos.length} Fotoğraf
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="close-album-btn"
            onClick={onClose}
            aria-label="Albümü Kapat"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/10 text-amber-100/80 transition-colors hover:border-amber-300/40 hover:text-white"
            style={{ backgroundColor: 'rgba(255, 255, 255, 0.06)' }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {/* Discovery Checklist */}
          <div className="rounded-2xl border border-white/10 bg-black/25 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Tarihi Mekan Keşif Listesi
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-200/80">
                <Coins className="h-3.5 w-3.5 text-amber-400" />
                İlk fotoğrafa +{PHOTO_DISCOVERY_BONUS_GOLD} Altın
              </span>
            </div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {FREE_ROAM_LANDMARKS.map((lm) => {
                const done = discoveredSet.has(lm.id);
                return (
                  <div
                    key={lm.id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                      done
                        ? 'border-emerald-400/40 bg-emerald-950/35 text-emerald-100'
                        : 'border-white/10 bg-white/5 text-amber-100/75'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-bold">{lm.title}</div>
                      <div className="truncate text-[10px] opacity-75">{lm.subtitle}</div>
                    </div>
                    {done ? (
                      <CheckCircle2 className="ml-2 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <span className="ml-2 shrink-0 text-[10px] font-bold text-amber-300">
                        +{PHOTO_DISCOVERY_BONUS_GOLD}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Captured Photos */}
          <div className="mt-4">
            <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-amber-200/80">
              Çekilen Kareler ({album.photos.length}/12)
            </h3>

            {album.photos.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 bg-black/20 p-8 text-center">
                <Camera className="mx-auto h-8 w-8 text-amber-300/60" />
                <p className="mt-2 text-sm font-bold text-amber-100">
                  Henüz fotoğraf çekilmedi
                </p>
                <p className="mt-1 text-xs text-amber-100/65">
                  Antakya Gezisi modunda St. Pierre Kilisesi, Meclis Binası, Antakya Evi ve kafelerin önünde [F] tuşuyla fotoğraf çek.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {album.photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative overflow-hidden rounded-2xl border border-white/12 bg-black/35"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedPhoto(photo)}
                      className="block w-full cursor-pointer text-left"
                    >
                      {photo.dataUrl ? (
                        <img
                          src={photo.dataUrl}
                          alt={photo.landmarkTitle}
                          className="aspect-video w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex aspect-video w-full items-center justify-center bg-stone-900 text-xs text-amber-200/60">
                          Önizleme yok
                        </div>
                      )}
                      <div className="p-2.5">
                        <div className="truncate font-display text-sm font-black text-white">
                          {photo.landmarkTitle}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] font-semibold text-sky-300">
                          {photo.cameraLabel} · {photo.dayPhaseLabel}
                        </div>
                        <div className="mt-0.5 truncate text-[10px] text-amber-100/70">
                          {photo.npcActivityNote}
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeletePhoto(photo.id)}
                      aria-label={`${photo.landmarkTitle} fotoğrafını sil`}
                      className="absolute right-2 top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-black/65 text-rose-300 transition-colors hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox preview */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.88)' }}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedPhoto(null);
          }}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-amber-300/30 bg-[#1a130e] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedPhoto.dataUrl && (
              <img
                src={selectedPhoto.dataUrl}
                alt={selectedPhoto.landmarkTitle}
                className="aspect-video w-full object-cover"
              />
            )}
            <div className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <h4 className="font-display text-lg font-black text-white">
                  {selectedPhoto.landmarkTitle}
                </h4>
                <p className="text-xs font-semibold text-amber-200/80">
                  {selectedPhoto.cameraLabel} · {selectedPhoto.dayPhaseLabel}
                </p>
                <p className="mt-0.5 text-[11px] text-sky-300">
                  {selectedPhoto.npcActivityNote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="shrink-0 cursor-pointer rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
