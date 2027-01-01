import { STUDIO_WRAP_OPTIONS, getWrapById } from '../../data/services';
import { useExperienceStore } from '../../store/experienceStore';

/**
 * Real-time 3D Wrap Studio palette floating cleanly over Section 3.
 * Controls the live Porsche 911 body-paint material via GSAP PBR transitions
 * and automatically pre-fills the user's choice inside the Booking Drawer.
 */
export function WrapConfigurator() {
  const selectedWrapId = useExperienceStore((s) => s.selectedWrapId);
  const selectWrap = useExperienceStore((s) => s.selectWrap);
  const setBookingOpen = useExperienceStore((s) => s.setBookingOpen);

  const activeFinish = getWrapById(selectedWrapId);

  return (
    <div className="glass-panel rounded-[2px] p-4 sm:p-5 w-full max-w-[390px] pointer-events-auto">
      <div className="flex items-center justify-between border-b border-[#F2EFE9]/10 pb-3 mb-3.5">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#E59A38]">
            LIVE MATERIAL ENGINE · FOLIERUNG
          </p>
          <h3 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F2EFE9] mt-0.5">
            {activeFinish.name}
          </h3>
        </div>
        <div className="text-right font-mono text-[10px] text-[#8A8782]">
          <div>{activeFinish.priceDeltaEur > 0 ? `+€${activeFinish.priceDeltaEur}` : 'INCLUDED'}</div>
          <div className="text-[9px] text-[#F2EFE9]/60">CC {activeFinish.clearcoat.toFixed(2)}</div>
        </div>
      </div>

      {/* Tactile Swatch Matrix */}
      <div className="grid grid-cols-5 gap-2">
        {STUDIO_WRAP_OPTIONS.map((finish) => {
          const isSelected = selectedWrapId === finish.id;
          return (
            <button
              key={finish.id}
              type="button"
              onClick={() => selectWrap(finish.id)}
              title={finish.name}
              aria-label={`Apply ${finish.name} wrap`}
              className={`group relative flex flex-col items-center gap-1.5 p-1.5 rounded-[2px] border transition-all duration-300 ${
                isSelected
                  ? 'border-[#E59A38] bg-[#E59A38]/12 shadow-[0_0_20px_rgba(229,154,56,0.22)]'
                  : 'border-[#F2EFE9]/10 hover:border-[#F2EFE9]/30 bg-[#0C0C0D]/60'
              }`}
            >
              <span
                className="w-full aspect-square rounded-[1px] border border-[#F2EFE9]/15 relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${finish.swatchHex} 0%, ${finish.swatchSecondaryHex} 55%, ${finish.swatchHex} 100%)`,
                }}
              >
                {finish.clearcoat > 0.7 && (
                  <span className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-transparent" />
                )}
              </span>
              <span className="font-mono text-[8px] tracking-wider uppercase text-[#8A8782] group-hover:text-[#F2EFE9] truncate w-full text-center">
                {finish.name.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Technical Film Spec Footer */}
      <div className="mt-3.5 pt-3 border-t border-[#F2EFE9]/10 flex items-center justify-between gap-3">
        <div className="font-mono text-[10px] text-[#8A8782] space-y-0.5">
          <div className="text-[#F2EFE9]/90">{activeFinish.filmSpec}</div>
          <div>
            MET {Math.round(activeFinish.metalness * 100)}% · RGH {Math.round(activeFinish.roughness * 100)}%
          </div>
        </div>

        <button
          type="button"
          onClick={() => setBookingOpen(true)}
          className="shrink-0 px-3 py-2 rounded-[2px] bg-[#E59A38] text-[#050505] font-mono text-[10px] font-semibold tracking-[0.16em] uppercase hover:bg-[#f0aa4b] transition-colors"
        >
          BOOK THIS WRAP
        </button>
      </div>
    </div>
  );
}
