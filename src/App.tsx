import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { StudioCanvas } from './components/scene/StudioCanvas';
import { Preloader } from './components/ui/Preloader';
import { NavigationHUD } from './components/ui/NavigationHUD';
import { ScrollSections } from './components/ui/ScrollSections';
import { BookingDrawer } from './components/ui/BookingDrawer';
import { sceneMotion, useExperienceStore } from './store/experienceStore';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const freeInspectMode = useExperienceStore((s) => s.freeInspectMode);
  const bookingOpen = useExperienceStore((s) => s.bookingOpen);
  const registerScrollToProgress = useExperienceStore((s) => s.registerScrollToProgress);

  // Initialize Lenis smooth scrolling synchronized 1:1 with GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const rafTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);

    // Master ScrollTrigger driving `sceneMotion.scrollProgress` (0 -> 1)
    const masterTrigger = ScrollTrigger.create({
      trigger: '#vanta-scroll-track',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        sceneMotion.scrollProgress = p;

        const store = useExperienceStore.getState();

        // Map scroll progress cleanly onto the 5 studio chapters
        let section = 0;
        if (p < 0.215) section = 0;
        else if (p < 0.445) section = 1;
        else if (p < 0.675) section = 2;
        else if (p < 0.875) section = 3;
        else section = 4;

        store.setActiveSection(section);
        store.setWashSubPhase(p > 0.08 ? 1 : 0);
        store.setPolishSubPhase(p > 0.33 ? 1 : 0);

        // Clear active interior hotspot automatically if user scrolls out of Section 4
        if (section !== 3 && store.activeHotspotId !== null) {
          store.setActiveHotspotId(null);
        }
      },
    });

    // Expose programmatic chapter jump for NavigationHUD
    registerScrollToProgress((ratio: number) => {
      const track = document.getElementById('vanta-scroll-track');
      if (!track) return;
      const maxScroll = Math.max(0, track.scrollHeight - window.innerHeight);
      lenis.scrollTo(maxScroll * ratio, { duration: 1.65 });
    });

    return () => {
      masterTrigger.kill();
      gsap.ticker.remove(rafTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [registerScrollToProgress]);

  // Pause background page scroll when in 360° Free Inspect or while Booking Drawer is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (freeInspectMode || bookingOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [freeInspectMode, bookingOpen]);

  return (
    <div className="studio-grain relative min-h-screen bg-[#050505] text-[#F2EFE9]">
      {/* Persistent Full-Viewport Fixed 3D Studio Canvas */}
      <StudioCanvas />

      {/* Editorial Floating Navigation HUD & Telemetry */}
      <NavigationHUD />

      {/* 5-Chapter Scrollytelling Choreography & Interactive Overlays */}
      <ScrollSections />

      {/* 4-Step Slide-Over Glassmorphic Booking Drawer */}
      <BookingDrawer />

      {/* Real-Progress Studio Preloader */}
      <Preloader />
    </div>
  );
}

export default App;
