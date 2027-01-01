import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { sceneMotion, useExperienceStore } from '../../store/experienceStore';

/**
 * Procedural automotive studio lighting & reflective obsidian floor:
 * - Zero external HDRI files: 100% procedural <Environment> with animated <Lightformer> softboxes
 * - Section 1: Moving overhead wash light-bar synchronized with shader washEdgeZ
 * - Section 2: Gliding studio inspection light tubes reflecting across hood/fender curves
 * - Section 4: Warm tungsten interior cockpit accent illumination
 * - Section 5: Golden-hour molten tungsten garage bay portal behind the car
 */
export function StudioLights() {
  // Soft volumetric golden-hour sunlight falloff texture (no flat/hard-edged rectangle blowout)
  const goldenHorizonTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 512, 256);
      const grad = ctx.createRadialGradient(256, 175, 18, 256, 155, 250);
      grad.addColorStop(0, 'rgba(255, 214, 145, 0.96)');
      grad.addColorStop(0.28, 'rgba(229, 154, 56, 0.78)');
      grad.addColorStop(0.62, 'rgba(154, 99, 36, 0.34)');
      grad.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);
  const washBarGroupRef = useRef<THREE.Group>(null);
  const washLightRef = useRef<THREE.SpotLight>(null);
  const washBarMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const envWashStripRef = useRef<THREE.Mesh>(null);
  const envPolishStripARef = useRef<THREE.Mesh>(null);
  const envPolishStripBRef = useRef<THREE.Mesh>(null);
  const envGoldenPortalRef = useRef<THREE.Mesh>(null);

  const interiorLightMainRef = useRef<THREE.PointLight>(null);
  const interiorLightConsoleRef = useRef<THREE.PointLight>(null);
  const interiorDoorFillRef = useRef<THREE.PointLight>(null);

  const goldenPortalGroupRef = useRef<THREE.Group>(null);
  const goldenRimLightRef = useRef<THREE.SpotLight>(null);
  const goldenFloorBounceRef = useRef<THREE.PointLight>(null);
  const goldenCoreMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const goldenHaloMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const store = useExperienceStore.getState();

    // 1. Overhead Wash Sweep Light-Bar (Section 1)
    const washVis = sceneMotion.washBarOpacity;
    const washZ = sceneMotion.washEdgeZ;

    if (washBarGroupRef.current) {
      washBarGroupRef.current.position.z = washZ;
      washBarGroupRef.current.visible = washVis > 0.01;
    }
    if (washBarMatRef.current) {
      washBarMatRef.current.opacity = washVis;
    }
    if (washLightRef.current) {
      washLightRef.current.position.set(0, 3.1, washZ);
      washLightRef.current.target.position.set(0, 0.4, washZ);
      washLightRef.current.target.updateMatrixWorld();
      washLightRef.current.intensity = washVis * 28;
    }
    if (envWashStripRef.current) {
      envWashStripRef.current.position.set(0, 4.2, washZ * 1.4);
      envWashStripRef.current.scale.set(7.5, 0.45 + washVis * 0.65, 1);
    }

    // 2. Section 2 Gloss / Wax Inspection Lightformer Ribbons
    const glossShift = store.glossInspectUserActive
      ? store.glossInspectLevel
      : sceneMotion.polishProgress;
    const sweepOffset = (glossShift - 0.5) * 4.8 + Math.sin(t * 0.45) * 0.35;

    if (envPolishStripARef.current) {
      envPolishStripARef.current.position.set(-2.4 + sweepOffset * 0.75, 3.9, 1.8 + sweepOffset * 0.4);
      envPolishStripARef.current.rotation.z = 0.28 + glossShift * 0.32;
    }
    if (envPolishStripBRef.current) {
      envPolishStripBRef.current.position.set(2.2 - sweepOffset * 0.55, 3.5, 0.6 - sweepOffset * 0.35);
    }

    // 3. Section 4 Warm Tungsten Cockpit Interior Accents
    const intGlow = sceneMotion.interiorLight;
    if (interiorLightMainRef.current) {
      interiorLightMainRef.current.intensity = intGlow * 3.4;
    }
    if (interiorLightConsoleRef.current) {
      interiorLightConsoleRef.current.intensity = intGlow * 1.85;
    }
    if (interiorDoorFillRef.current) {
      interiorDoorFillRef.current.intensity = intGlow * 4.2;
    }

    // 4. Section 5 Golden-Hour Molten Tungsten Garage Bay Backdrop
    const gold = sceneMotion.goldenHour;
    if (goldenPortalGroupRef.current) {
      goldenPortalGroupRef.current.visible = gold > 0.01;
    }
    if (goldenCoreMatRef.current) {
      goldenCoreMatRef.current.opacity = gold * 0.92;
    }
    if (goldenHaloMatRef.current) {
      goldenHaloMatRef.current.opacity = gold * 0.48;
    }
    if (goldenRimLightRef.current) {
      goldenRimLightRef.current.intensity = gold * 56;
    }
    if (goldenFloorBounceRef.current) {
      goldenFloorBounceRef.current.intensity = gold * 14;
    }
    if (envGoldenPortalRef.current) {
      envGoldenPortalRef.current.scale.set(14 * (0.2 + gold * 0.8), 6.5 * (0.2 + gold * 0.8), 1);
      envGoldenPortalRef.current.visible = gold > 0.02;
    }
  });

  return (
    <>
      {/* Pitch obsidian void & subtle depth fog */}
      <color attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 11, 28]} />

      {/* Base architectural fill lights (strictly neutral warm/obsidian studio tones) */}
      <ambientLight intensity={0.22} color="#e8e2d8" />
      <hemisphereLight args={['#f2efe9', '#09090b', 0.35]} />

      {/* Primary architectural overhead key */}
      <spotLight
        position={[-4.5, 6.2, 4.8]}
        angle={0.48}
        penumbra={0.85}
        intensity={26}
        color="#fff4e4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />

      {/* Secondary warm bronze rim light carving the Porsche haunches */}
      <spotLight
        position={[5.2, 3.6, -4.4]}
        angle={0.55}
        penumbra={0.9}
        intensity={18}
        color="#e59a38"
      />

      {/* Soft front-low fill to keep obsidian grilles, brakes & wheels legible */}
      <pointLight position={[0, 1.3, 4.6]} intensity={4.2} distance={10} color="#f2efe9" />

      {/* Section 1: Active overhead wash light-bar & synchronized downward spotlight */}
      <group ref={washBarGroupRef} position={[0, 2.38, 2.65]} visible={false}>
        {/* Architectural matte-carbon housing */}
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[3.4, 0.055, 0.14]} />
          <meshStandardMaterial color="#141416" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Glowing linear studio LED tube */}
        <mesh position={[0, 0.025, 0]}>
          <boxGeometry args={[3.26, 0.032, 0.07]} />
          <meshBasicMaterial
            ref={washBarMatRef}
            color={[2.8, 2.55, 2.15]}
            toneMapped={false}
            transparent
            opacity={0}
          />
        </mesh>
      </group>
      <spotLight
        ref={washLightRef}
        position={[0, 3.1, 2.65]}
        angle={0.36}
        penumbra={0.72}
        intensity={0}
        distance={8}
        color="#fff5e6"
      />

      {/* Section 4: Warm tungsten cockpit interior lighting */}
      <pointLight
        ref={interiorLightMainRef}
        position={[0.02, 1.08, 0.08]}
        intensity={0}
        distance={2.8}
        decay={1.8}
        color="#ffbe73"
      />
      <pointLight
        ref={interiorLightConsoleRef}
        position={[0.18, 0.72, 0.28]}
        intensity={0}
        distance={2.0}
        decay={2.0}
        color="#e59a38"
      />
      <pointLight
        ref={interiorDoorFillRef}
        position={[1.55, 1.15, -0.18]}
        intensity={0}
        distance={4.2}
        decay={1.7}
        color="#ffd49c"
      />

      {/* Section 5: Volumetric Golden-Hour Garage Bay Portal behind the Porsche (KEYS BACK. JAW DROPS.) */}
      <group ref={goldenPortalGroupRef} position={[-2.6, 1.85, -8.2]} rotation={[0, 0.32, 0]} visible={false}>
        {/* Soft radiant molten golden-hour sunset gradient */}
        <mesh position={[0, 0, -0.15]}>
          <planeGeometry args={[12.5, 5.4]} />
          <meshBasicMaterial
            ref={goldenCoreMatRef}
            map={goldenHorizonTexture}
            color={[1.9, 1.35, 0.72]}
            toneMapped={false}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
        {/* Wide atmospheric bronze bloom haze */}
        <mesh position={[0, 0.05, -0.3]}>
          <planeGeometry args={[17.0, 7.6]} />
          <meshBasicMaterial
            ref={goldenHaloMatRef}
            map={goldenHorizonTexture}
            color="#9a6324"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
        {/* Architectural dark garage bay lintel & subtle overhead louvers */}
        <mesh position={[0, 2.35, 0.04]}>
          <boxGeometry args={[14.0, 0.32, 0.22]} />
          <meshStandardMaterial color="#09090b" roughness={0.85} metalness={0.2} />
        </mesh>
        <mesh position={[0, 1.88, 0.05]}>
          <boxGeometry args={[11.2, 0.07, 0.08]} />
          <meshStandardMaterial color="#111113" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.48, 0.05]}>
          <boxGeometry args={[11.2, 0.05, 0.08]} />
          <meshStandardMaterial color="#111113" roughness={0.75} />
        </mesh>
      </group>

      {/* Golden-hour backlight casting warm molten rim highlights onto the 911 & wet floor */}
      <spotLight
        ref={goldenRimLightRef}
        position={[-2.2, 3.0, -7.2]}
        angle={0.72}
        penumbra={0.85}
        intensity={0}
        distance={19}
        color="#ffaa42"
      />
      <pointLight
        ref={goldenFloorBounceRef}
        position={[-1.4, 0.9, -4.4]}
        intensity={0}
        distance={12}
        color="#e59a38"
      />

      {/* Live Procedural Studio Environment with animated Lightformers (ZERO external HDRIs) */}
      <Environment resolution={256} frames={Infinity} environmentIntensity={1.0}>
        {/* Primary architectural ceiling diffuser */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#f7f2ea"
          position={[0, 5.8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[6.5, 11.5, 1]}
        />

        {/* Animated Wash Sweep Lightformer bar */}
        <Lightformer
          ref={envWashStripRef}
          form="rect"
          intensity={3.6}
          color="#fff6e8"
          position={[0, 4.2, 3.2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[7.5, 0.55, 1]}
        />

        {/* Animated Section 2 Macro Gloss & Swirl Inspection Ribbons */}
        <Lightformer
          ref={envPolishStripARef}
          form="rect"
          intensity={4.2}
          color="#ffffff"
          position={[-2.4, 3.9, 1.8]}
          rotation={[Math.PI / 2.4, 0.35, 0.28]}
          scale={[1.0, 9.5, 1]}
        />
        <Lightformer
          ref={envPolishStripBRef}
          form="rect"
          intensity={2.8}
          color="#ffe3be"
          position={[2.2, 3.5, 0.6]}
          rotation={[Math.PI / 2.3, -0.35, -0.22]}
          scale={[0.85, 8.5, 1]}
        />

        {/* Side architectural softboxes defining Porsche 911 body lines */}
        <Lightformer
          form="rect"
          intensity={1.7}
          color="#f2efe9"
          position={[-7.5, 1.6, 0.5]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[9.5, 1.4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.65}
          color="#e59a38"
          position={[7.5, 1.5, -0.4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[9.0, 1.25, 1]}
        />

        {/* Front subtle low horizontal fill strip */}
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#f5efe6"
          position={[0, 1.1, 8.0]}
          rotation={[0, Math.PI, 0]}
          scale={[7.0, 0.9, 1]}
        />

        {/* Golden-Hour Molten Tungsten Rear Portal Lightformer (Section 5 Finale) */}
        <Lightformer
          ref={envGoldenPortalRef}
          form="rect"
          intensity={5.4}
          color="#ff9e36"
          position={[-2.8, 2.5, -8.5]}
          rotation={[0, 0.25, 0]}
          scale={[12, 5.5, 1]}
          visible={false}
        />
      </Environment>

      {/* Subtle architectural dark studio ceiling trusses in deep background */}
      <group position={[0, 4.4, 0]}>
        {[-4.2, 0, 4.2].map((zPos) => (
          <mesh key={zPos} position={[0, 0, zPos]}>
            <boxGeometry args={[14, 0.08, 0.12]} />
            <meshStandardMaterial color="#111113" roughness={0.85} metalness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Grounded smooth baked contact shadow right beneath tires (zero floor dither) */}
      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.62}
        scale={9.2}
        blur={2.5}
        far={1.8}
        resolution={1024}
        frames={2}
        color="#020202"
      />

      {/* Dark Reflective Obsidian Studio Epoxy Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[42, 42]} />
        <MeshReflectorMaterial
          blur={[380, 95]}
          resolution={512}
          mixBlur={0.95}
          mixStrength={2.25}
          roughness={0.44}
          depthScale={1.15}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.45}
          color="#09090b"
          metalness={0.62}
          mirror={0.48}
        />
      </mesh>
    </>
  );
}
