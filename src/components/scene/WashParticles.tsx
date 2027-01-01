import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { sceneMotion } from '../../store/experienceStore';

const PARTICLE_COUNT = 260;

/**
 * Subtle water-droplet & micro-foam mist particles emerging right along
 * the moving Section 1 wash light-bar plane (`sceneMotion.washEdgeZ`).
 */
export function WashParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.PointsMaterial>(null);

  const { positions, seeds, speeds } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const sd = new Float32Array(PARTICLE_COUNT * 3);
    const spd = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Spread across car width (-1.05..+1.05) and vertical arc (0.15..1.45)
      const angle = Math.random() * Math.PI;
      const radiusX = 0.25 + Math.random() * 0.92;
      const x = Math.cos(angle) * radiusX;
      const y = 0.18 + Math.sin(angle) * (0.95 + Math.random() * 0.35);
      const zJitter = (Math.random() - 0.5) * 0.32;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = 2.65 + zJitter;

      sd[i * 3] = x;
      sd[i * 3 + 1] = y;
      sd[i * 3 + 2] = zJitter;
      spd[i] = 0.35 + Math.random() * 0.95;
    }

    return { positions: pos, seeds: sd, speeds: spd };
  }, []);

  // Soft circular droplet sprite generated procedurally on an offscreen canvas
  const dropletTexture = useMemo(() => {
    const size = 64;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
      grad.addColorStop(0, 'rgba(242, 239, 233, 0.95)');
      grad.addColorStop(0.35, 'rgba(229, 214, 190, 0.55)');
      grad.addColorStop(0.75, 'rgba(229, 154, 56, 0.12)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  useFrame((state) => {
    const points = pointsRef.current;
    const mat = materialRef.current;
    if (!points || !mat) return;

    const activity = sceneMotion.washBarOpacity;
    points.visible = activity > 0.015;
    if (!points.visible) return;

    mat.opacity = activity * 0.58;

    const t = state.clock.elapsedTime;
    const attr = points.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const edgeZ = sceneMotion.washEdgeZ;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const sx = seeds[i * 3];
      const sy = seeds[i * 3 + 1];
      const sz = seeds[i * 3 + 2];
      const sp = speeds[i];

      // Droplets cascade downward and drift gently behind the wash sweep
      const phase = (t * sp + i * 0.071) % 1;
      const dropY = sy - phase * 0.55;
      const spreadX = sx + Math.sin(t * 1.4 + i) * 0.045;
      const driftZ = edgeZ + sz - phase * 0.24;

      arr[i * 3] = spreadX;
      arr[i * 3 + 1] = Math.max(0.06, dropY);
      arr[i * 3 + 2] = driftZ;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        map={dropletTexture}
        color="#f2efe9"
        size={0.055}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
