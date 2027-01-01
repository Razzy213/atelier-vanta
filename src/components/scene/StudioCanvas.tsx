import { Component, Suspense, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { CarModel } from './CarModel';
import { StudioLights } from './StudioLights';
import { CameraRig } from './CameraRig';
import { WashParticles } from './WashParticles';
import { InteriorHotspots } from './InteriorHotspots';
import { useExperienceStore } from '../../store/experienceStore';

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('[ATELIER VANTA] WebGL Scene Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-[#050505] text-[#F2EFE9] p-6">
          <div className="glass-panel max-w-md p-6 text-center space-y-3">
            <p className="font-mono text-xs tracking-[0.22em] text-[#E59A38] uppercase">
              WEBGL CONTEXT INTERRUPTED
            </p>
            <p className="font-sans text-sm text-[#8A8782]">
              Please ensure hardware acceleration is enabled in your browser and reload Atelier Vanta.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function StudioCanvas() {
  const freeInspectMode = useExperienceStore((s) => s.freeInspectMode);
  const activeSection = useExperienceStore((s) => s.activeSection);

  // Enable pointer events on the canvas when in 360° Free Inspect OR interacting with interior 3D hotspots
  const interactiveCanvas = freeInspectMode || activeSection === 3;

  return (
    <SceneErrorBoundary>
      <div
        className={`fixed inset-0 z-0 bg-[#050505] ${
          interactiveCanvas ? 'pointer-events-auto' : 'pointer-events-none'
        } ${freeInspectMode ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [-4.25, 1.24, 4.88], fov: 35, near: 0.08, far: 65 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
        >
          <StudioLights />
          <Suspense fallback={null}>
            <CarModel />
            <WashParticles />
            <InteriorHotspots />
          </Suspense>
          <CameraRig />

          <EffectComposer multisampling={4}>
            <Bloom
              mipmapBlur
              luminanceThreshold={1.12}
              intensity={0.48}
              radius={0.62}
            />
            <Vignette eskil={false} offset={0.22} darkness={0.58} />
          </EffectComposer>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
