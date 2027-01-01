import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { INTERIOR_HOTSPOTS } from '../../data/services';
import { sceneMotion, useExperienceStore } from '../../store/experienceStore';

interface CameraKeyframe {
  t: number;
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
}

/**
 * Calibrated 3D camera choreography for the Porsche 911 Studio World:
 *   Front nose = +Z (+2.27m), Rear = -Z (-2.27m)
 *   Driver side (openable door_2) = +X (+0.95m), Passenger side = -X (-0.95m)
 *   Wheels rest cleanly at Y = 0.00m, Roof peak at Y = 1.31m
 *
 * Notice the rear orbital bridge waypoint (t=0.67) and cabin exit bridge (t=0.885)
 * guarantee smooth exterior-to-cockpit-to-finale transitions with ZERO clipping.
 */
const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Section 1: Hero Arrival & Deep Hand Wash ("BRING IT DIRTY." -> "SCROLL TO WASH IT.")
  // Framed wide enough for full nose-to-tail Porsche 911 silhouette seated cleanly above bottom headlines
  { t: 0.0, pos: [-4.25, 1.24, 4.88], target: [0.0, 0.34, 0.0], fov: 35 },
  { t: 0.18, pos: [-3.55, 1.32, 5.05], target: [0.0, 0.36, -0.05], fov: 35 },

  // Section 2: Extreme Macro Polishing & Waxing ("LOOK CLOSER." -> "SWIRLS OUT. GLASS ON.")
  { t: 0.27, pos: [-1.72, 1.20, 2.34], target: [-0.30, 0.62, 1.12], fov: 30 },
  { t: 0.41, pos: [-1.14, 1.14, 2.58], target: [-0.24, 0.60, 1.02], fov: 30 },

  // Section 3: Car Wrapping / Folierung Studio (Full Side-Profile -> Rear-3/4 Showcase)
  { t: 0.50, pos: [-6.45, 1.78, 2.55], target: [0.0, 0.24, 0.0], fov: 34 },
  { t: 0.62, pos: [-5.85, 1.88, -2.95], target: [0.0, 0.24, 0.0], fov: 35 },

  // Orbital bridge smoothly circling behind the Porsche 911 toward the driver side (+X)
  { t: 0.675, pos: [0.65, 1.76, -4.65], target: [0.0, 0.52, 0.0], fov: 35 },

  // Section 4: Interior Detailing — Driver door_2 swings open to 56°, camera glides straight inside!
  { t: 0.72, pos: [2.82, 1.22, -0.80], target: [0.08, 0.74, 0.16], fov: 37 },
  { t: 0.78, pos: [0.92, 1.02, -0.24], target: [-0.06, 0.72, 0.24], fov: 46 },
  { t: 0.845, pos: [0.86, 1.00, -0.28], target: [-0.02, 0.73, 0.26], fov: 46 },

  // Smooth pull-out through open doorway before closing door_2
  { t: 0.895, pos: [3.10, 1.18, 1.05], target: [0.04, 0.54, 0.08], fov: 36 },

  // Section 5: Golden-Hour Garage Finale ("KEYS BACK. JAW DROPS.")
  { t: 0.95, pos: [3.98, 1.16, 4.76], target: [-0.06, 0.34, 0.0], fov: 35 },
  { t: 1.0, pos: [4.18, 1.12, 4.86], target: [-0.08, 0.34, 0.0], fov: 35 },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const v = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return v * v * (3 - 2 * v);
}

export function CameraRig() {
  const { camera, size } = useThree();
  const freeInspectMode = useExperienceStore((s) => s.freeInspectMode);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const desiredPos = useRef(new THREE.Vector3(-3.15, 1.02, 3.68));
  const desiredTarget = useRef(new THREE.Vector3(0.08, 0.56, 0.14));
  const currentTarget = useRef(new THREE.Vector3(0.08, 0.56, 0.14));
  const tempPosA = useMemo(() => new THREE.Vector3(), []);
  const tempPosB = useMemo(() => new THREE.Vector3(), []);
  const tempTgtA = useMemo(() => new THREE.Vector3(), []);
  const tempTgtB = useMemo(() => new THREE.Vector3(), []);

  // Track subtle pointer movement for tactile parallax
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      sceneMotion.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneMotion.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  // Sync OrbitControls target cleanly whenever 360° Free Inspect is toggled on
  useEffect(() => {
    if (freeInspectMode && controlsRef.current) {
      controlsRef.current.target.copy(currentTarget.current);
      controlsRef.current.update();
    }
  }, [freeInspectMode]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const p = THREE.MathUtils.clamp(sceneMotion.scrollProgress, 0, 1);

    // Derive continuous scene states directly from scroll progress p
    // 1. Wash Sweep (p: 0.01 -> 0.19)
    const washP = smoothstep(0.01, 0.19, p);
    sceneMotion.washProgress = washP;
    sceneMotion.washEdgeZ = THREE.MathUtils.lerp(2.65, -2.65, washP);
    const washBarIn = smoothstep(0.005, 0.03, p);
    const washBarOut = 1 - smoothstep(0.18, 0.22, p);
    sceneMotion.washBarOpacity = washBarIn * washBarOut;

    // 2. Polishing & Waxing (p: 0.25 -> 0.41)
    sceneMotion.polishProgress = smoothstep(0.25, 0.41, p);
    const swirlIn = smoothstep(0.20, 0.26, p);
    const swirlOut = 1 - smoothstep(0.41, 0.46, p);
    sceneMotion.swirlIntensity = swirlIn * swirlOut;

    // 3. Driver Door Opening & Interior Lighting (p: 0.67 -> 0.92)
    const doorOpen = smoothstep(0.67, 0.74, p) * (1 - smoothstep(0.875, 0.925, p));
    sceneMotion.doorOpenDeg = doorOpen * 56;
    sceneMotion.interiorLight = smoothstep(0.69, 0.77, p) * (1 - smoothstep(0.86, 0.92, p));

    // Gently lower glass opacity only while inside the cockpit so zero obstruction occurs
    const insideCabin = smoothstep(0.74, 0.78, p) * (1 - smoothstep(0.84, 0.88, p));
    sceneMotion.glassVisibility = THREE.MathUtils.lerp(1.0, 0.22, insideCabin);

    // 4. Golden-Hour Garage Finale Backlight (p: 0.87 -> 0.97)
    sceneMotion.goldenHour = smoothstep(0.87, 0.97, p);

    // Keep live telemetry synchronized
    sceneMotion.camX = camera.position.x;
    sceneMotion.camY = camera.position.y;
    sceneMotion.camZ = camera.position.z;

    if (freeInspectMode) {
      return;
    }

    // Interpolate camera keyframe segment
    let kfA = CAMERA_KEYFRAMES[0];
    let kfB = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];
    for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
      if (p >= CAMERA_KEYFRAMES[i].t && p <= CAMERA_KEYFRAMES[i + 1].t) {
        kfA = CAMERA_KEYFRAMES[i];
        kfB = CAMERA_KEYFRAMES[i + 1];
        break;
      }
    }

    const segSpan = Math.max(0.0001, kfB.t - kfA.t);
    const localT = smoothstep(0, 1, (p - kfA.t) / segSpan);

    tempPosA.set(...kfA.pos);
    tempPosB.set(...kfB.pos);
    tempTgtA.set(...kfA.target);
    tempTgtB.set(...kfB.target);

    desiredPos.current.lerpVectors(tempPosA, tempPosB, localT);
    desiredTarget.current.lerpVectors(tempTgtA, tempTgtB, localT);
    let desiredFov = THREE.MathUtils.lerp(kfA.fov, kfB.fov, localT);

    // If an interior hotspot is actively selected in Section 4, glide gently to inspect it
    const store = useExperienceStore.getState();
    if (store.activeSection === 3 && store.activeHotspotId) {
      const spot = INTERIOR_HOTSPOTS.find((h) => h.id === store.activeHotspotId);
      if (spot) {
        desiredPos.current.set(...spot.cameraPos);
        desiredTarget.current.set(...spot.cameraTarget);
        desiredFov = 42;
      }
    }

    // Responsive viewport aspect compensation so the entire 911 stays framed on square/laptop/mobile panes
    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 1.55) {
      const narrowBoost = (1.55 - aspect) * 14.5;
      desiredFov += Math.min(16, narrowBoost);
    }

    // Subtle tactile pointer parallax (gentle inside cabin, slightly livelier on wide exterior shots)
    const parallaxScale = insideCabin > 0.4 ? 0.045 : 0.16;
    desiredPos.current.x += sceneMotion.pointerX * parallaxScale;
    desiredPos.current.y -= sceneMotion.pointerY * (parallaxScale * 0.5);

    // Critically damped exponential smoothing for silky 60fps cinema camera motion
    const damp = 1 - Math.exp(-5.4 * delta);
    camera.position.lerp(desiredPos.current, damp);
    currentTarget.current.lerp(desiredTarget.current, damp);
    camera.lookAt(currentTarget.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, damp);
      camera.updateProjectionMatrix();
      sceneMotion.camFov = camera.fov;
    }
  });

  return freeInspectMode ? (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      minDistance={2.35}
      maxDistance={8.5}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2 - 0.04}
    />
  ) : null;
}
