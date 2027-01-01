import { Html } from '@react-three/drei';
import { INTERIOR_HOTSPOTS, type InteriorHotspotId } from '../../data/services';
import { useExperienceStore } from '../../store/experienceStore';

/**
 * Interactive 3D HTML hotspots anchored inside the Porsche 911 cockpit.
 * Only visible during Section 4 (Interior Detailing) and hidden cleanly
 * in 360° Free Inspect or while the Booking Drawer is open.
 */
export function InteriorHotspots() {
  const activeSection = useExperienceStore((s) => s.activeSection);
  const activeHotspotId = useExperienceStore((s) => s.activeHotspotId);
  const setActiveHotspotId = useExperienceStore((s) => s.setActiveHotspotId);
  const bookingOpen = useExperienceStore((s) => s.bookingOpen);
  const freeInspectMode = useExperienceStore((s) => s.freeInspectMode);

  const visible = activeSection === 3 && !bookingOpen && !freeInspectMode;
  if (!visible) return null;

  const handleToggle = (id: InteriorHotspotId) => {
    setActiveHotspotId(activeHotspotId === id ? null : id);
  };

  return (
    <group name="atelier-interior-hotspots">
      {INTERIOR_HOTSPOTS.map((spot) => {
        const isActive = activeHotspotId === spot.id;
        const dimmed = activeHotspotId !== null && !isActive;

        return (
          <Html
            key={spot.id}
            position={spot.position}
            center
            zIndexRange={[15, 0]}
          >
            <div
              className={`relative flex items-center gap-1.5 select-none pointer-events-auto transition-opacity duration-300 ${
                dimmed ? 'opacity-40 hover:opacity-100' : 'opacity-100'
              }`}
            >
              <button
                type="button"
                onClick={() => handleToggle(spot.id)}
                aria-label={`Inspect ${spot.title}`}
                className={`group relative flex items-center justify-center w-6 h-6 rounded-full border transition-all duration-300 ${
                  isActive
                    ? 'bg-[#E59A38] border-[#F2EFE9] shadow-[0_0_20px_rgba(229,154,56,0.8)] scale-105'
                    : 'bg-[#141416]/85 border-[#E59A38]/80 hover:border-[#F2EFE9] hover:scale-110'
                }`}
              >
                <span
                  className={`absolute inset-0 rounded-full border border-[#E59A38]/75 hotspot-ring ${
                    isActive ? 'opacity-90' : 'opacity-60'
                  }`}
                />
                <span
                  className={`w-1.5 h-1.5 rounded-full transition-colors ${
                    isActive ? 'bg-[#050505]' : 'bg-[#E59A38] group-hover:bg-[#F2EFE9]'
                  }`}
                />
              </button>

              {!dimmed && (
                <button
                  type="button"
                  onClick={() => handleToggle(spot.id)}
                  className={`px-2 py-1 text-left rounded-[2px] backdrop-blur-md border transition-all duration-300 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#141416]/95 border-[#E59A38]/70 text-[#F2EFE9]'
                      : 'bg-[#0C0C0D]/80 border-[#F2EFE9]/15 text-[#F2EFE9]/90 hover:border-[#E59A38]/50'
                  }`}
                >
                  <div className="font-mono text-[8px] tracking-[0.18em] uppercase text-[#E59A38] leading-none">
                    {spot.code}
                  </div>
                  <div className="font-sans text-[10px] font-medium leading-tight tracking-tight mt-0.5">
                    {spot.title.split('&')[0].trim()}
                  </div>
                </button>
              )}
            </div>
          </Html>
        );
      })}
    </group>
  );
}
