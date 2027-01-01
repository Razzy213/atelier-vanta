import { create } from 'zustand';
import type { InteriorHotspotId, WrapFinishId } from '../data/services';

/**
 * High-frequency mutable state updated by GSAP ScrollTrigger & read directly
 * inside Three.js `useFrame` loops at 60fps with ZERO React re-renders.
 */
export const sceneMotion = {
  /** Normalized full-page scroll progress: 0..1 */
  scrollProgress: 0,
  /** Section 1 wash sweep progress: 0 (dirty) -> 1 (spotless) */
  washProgress: 0,
  /** World-space Z coordinate of the wash light-bar sweep (+2.65 nose -> -2.65 rear) */
  washEdgeZ: 2.65,
  /** Visibility of the overhead wash light bar & water/foam particles (0..1) */
  washBarOpacity: 0,
  /** Section 2 polish/wax completion progress: 0..1 */
  polishProgress: 0,
  /** Visible micro-swirl scratch intensity during early Section 2 (0..1) */
  swirlIntensity: 0,
  /** Driver door (door_2) opening angle in degrees: 0 (shut) -> 56 (open) */
  doorOpenDeg: 0,
  /** Window glass transparency factor during interior entry (1 = normal, 0.15 = subtle fade) */
  glassVisibility: 1,
  /** Warm tungsten interior cabin illumination (0..1) */
  interiorLight: 0,
  /** Section 5 golden-hour molten tungsten garage backlight (0..1) */
  goldenHour: 0,
  /** Subtle pointer normalized coordinates (-1..1) for parallax */
  pointerX: 0,
  pointerY: 0,
  /** Live camera telemetry snapshot for HUD readout */
  camX: 3.1,
  camY: 1.15,
  camZ: 3.8,
  camFov: 34,
};

interface ExperienceState {
  activeSection: number;
  setActiveSection: (section: number) => void;

  /** Discrete sub-phases inside Section 1 (0 = dirty, 1 = washing) & Section 2 (0 = swirls, 1 = glass) */
  washSubPhase: 0 | 1;
  setWashSubPhase: (phase: 0 | 1) => void;
  polishSubPhase: 0 | 1;
  setPolishSubPhase: (phase: 0 | 1) => void;

  /** Preloader & model readiness */
  modelReady: boolean;
  setModelReady: (ready: boolean) => void;
  preloaderDone: boolean;
  setPreloaderDone: (done: boolean) => void;

  /** Section 2: Interactive Gloss / Wax inspection slider (0..1) */
  glossInspectLevel: number;
  glossInspectUserActive: boolean;
  setGlossInspectLevel: (level: number, userTriggered?: boolean) => void;
  resetGlossInspectOverride: () => void;

  /** Section 3: Interactive Wrap Configurator */
  selectedWrapId: WrapFinishId;
  hasUserSelectedWrap: boolean;
  selectWrap: (id: WrapFinishId) => void;

  /** Section 4: Interior Interactive Hotspots */
  activeHotspotId: InteriorHotspotId | null;
  setActiveHotspotId: (id: InteriorHotspotId | null) => void;

  /** Section 5: 360° Free Inspect Orbit Mode */
  freeInspectMode: boolean;
  setFreeInspectMode: (enabled: boolean) => void;

  /** Booking Drawer */
  bookingOpen: boolean;
  setBookingOpen: (open: boolean) => void;

  /** Smooth programmatic scroll hook registered by App */
  scrollToProgress: ((ratio: number) => void) | null;
  registerScrollToProgress: (fn: (ratio: number) => void) => void;
}

export const useExperienceStore = create<ExperienceState>((set) => ({
  activeSection: 0,
  setActiveSection: (section) =>
    set((state) => (state.activeSection === section ? state : { activeSection: section })),

  washSubPhase: 0,
  setWashSubPhase: (phase) =>
    set((state) => (state.washSubPhase === phase ? state : { washSubPhase: phase })),
  polishSubPhase: 0,
  setPolishSubPhase: (phase) =>
    set((state) => (state.polishSubPhase === phase ? state : { polishSubPhase: phase })),

  modelReady: false,
  setModelReady: (ready) => set({ modelReady: ready }),
  preloaderDone: false,
  setPreloaderDone: (done) => set({ preloaderDone: done }),

  glossInspectLevel: 0.72,
  glossInspectUserActive: false,
  setGlossInspectLevel: (level, userTriggered = true) =>
    set({
      glossInspectLevel: Math.max(0, Math.min(1, level)),
      glossInspectUserActive: userTriggered,
    }),
  resetGlossInspectOverride: () => set({ glossInspectUserActive: false }),

  selectedWrapId: 'factory-obsidian',
  hasUserSelectedWrap: false,
  selectWrap: (id) =>
    set({
      selectedWrapId: id,
      hasUserSelectedWrap: id !== 'factory-obsidian',
    }),

  activeHotspotId: null,
  setActiveHotspotId: (id) => set({ activeHotspotId: id }),

  freeInspectMode: false,
  setFreeInspectMode: (enabled) => set({ freeInspectMode: enabled }),

  bookingOpen: false,
  setBookingOpen: (open) => set({ bookingOpen: open }),

  scrollToProgress: null,
  registerScrollToProgress: (fn) => set({ scrollToProgress: fn }),
}));
