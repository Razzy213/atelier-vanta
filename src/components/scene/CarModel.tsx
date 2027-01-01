import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import {
  mapCarScene,
  setPorscheDriverDoorAngle,
  type MappedCarParts,
} from '../../utils/carMeshMapper';
import { createAtelierPaintMaterial } from '../../utils/paintShader';
import { getWrapById } from '../../data/services';
import { sceneMotion, useExperienceStore } from '../../store/experienceStore';

const MODEL_URL = '/models/car.glb';
const DRACO_PATH = '/draco/';

// Preload immediately with local Draco decoder support
useGLTF.preload(MODEL_URL, DRACO_PATH);

interface GlassOrigEntry {
  material: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
  baseOpacity: number;
}

export function CarModel() {
  const gltf = useGLTF(MODEL_URL, DRACO_PATH);
  const selectedWrapId = useExperienceStore((s) => s.selectedWrapId);
  const setModelReady = useExperienceStore((s) => s.setModelReady);

  const paintHandle = useMemo(() => createAtelierPaintMaterial(), []);
  const mappedRef = useRef<MappedCarParts | null>(null);
  const glassEntriesRef = useRef<GlassOrigEntry[]>([]);
  const lastDoorDegRef = useRef<number>(-1);

  // Target PBR values for active wrap finish (morphed smoothly via GSAP)
  const wrapAnimState = useRef({
    r: 0.039,
    g: 0.043,
    b: 0.051,
    metalness: 0.36,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.025,
    envMapIntensity: 1.85,
  });

  // Map meshes, apply custom automotive paint shader, refine trim/glass/lights once
  const mapped = useMemo(() => {
    const parts = mapCarScene(gltf.scene);
    mappedRef.current = parts;

    // 1. Apply unified Atelier Vanta physical paint shader to all detected body paint meshes
    for (const mesh of parts.paintMeshes) {
      mesh.material = paintHandle.material;
    }

    // 2. Tune glass transparency for clean reflections & smooth Section 4 cabin transition
    const glassList: GlassOrigEntry[] = [];
    const seenGlassMats = new Set<THREE.Material>();
    for (const mesh of parts.glassMeshes) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if (!m || seenGlassMats.has(m)) continue;
        seenGlassMats.add(m);
        const std = m as THREE.MeshStandardMaterial;
        const nameLower = (std.name || '').toLowerCase();
        if (nameLower === 'windows') {
          std.transparent = true;
          std.opacity = 0.36;
          std.roughness = 0.05;
          std.metalness = 0.1;
          std.envMapIntensity = 1.9;
          std.depthWrite = false;
          glassList.push({ material: std, baseOpacity: 0.36 });
        } else if (nameLower === 'windows_dots') {
          std.transparent = true;
          std.depthWrite = false;
          glassList.push({ material: std, baseOpacity: std.opacity ?? 0.9 });
        }
      }
    }
    glassEntriesRef.current = glassList;

    // 3. Elevate wheels, brake calipers, headlights, rear lightbar, and interior leather
    const seenMisc = new Set<THREE.Material>();
    const enhance = (meshes: THREE.Mesh[]) => {
      for (const mesh of meshes) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (!m || seenMisc.has(m)) continue;
          seenMisc.add(m);
          const std = m as THREE.MeshStandardMaterial;
          const n = (std.name || '').toLowerCase();

          if (n === 'rim_black') {
            std.color.set('#141518');
            std.metalness = 0.85;
            std.roughness = 0.18;
            std.envMapIntensity = 1.65;
          } else if (n === 'rim_chrome' || n === 'pipes_chrom' || n === 'chrom_int') {
            std.metalness = 0.95;
            std.roughness = 0.14;
            std.envMapIntensity = 1.7;
          } else if (n === 'brakes') {
            // Iconic molten tungsten/bronze brake calipers matching Atelier Vanta palette
            std.color.set('#c47420');
            std.metalness = 0.52;
            std.roughness = 0.24;
          } else if (n === 'tires') {
            std.color.set('#0e0f11');
            std.roughness = 0.62;
            std.metalness = 0.05;
          } else if (n === 'red_light_main') {
            // Subtle signature Porsche 911 continuous crimson tail light glow
            std.color.set('#5a0b0e');
            std.emissive = new THREE.Color('#c81d18');
            std.emissiveIntensity = 1.65;
            std.roughness = 0.12;
          } else if (n === 'lights' || n === 'headlights_pattern') {
            if (mesh.name.toLowerCase().includes('headlights_flash')) {
              std.emissive = new THREE.Color('#fff1dc');
              std.emissiveIntensity = 1.8;
            }
          } else if (n === 'leather_int' || n === 'leather_perforated' || n === 'pl_leather_int') {
            std.roughness = Math.min(std.roughness ?? 0.65, 0.58);
            std.envMapIntensity = 0.95;
          } else if (n === 'carbon_int') {
            std.roughness = 0.24;
            std.envMapIntensity = 1.45;
          } else if (n === 'monitor') {
            std.emissive = new THREE.Color('#1d1711');
            std.emissiveIntensity = 0.6;
          }
        }
      }
    };
    enhance(parts.wheelMeshes);
    enhance(parts.interiorMeshes);
    enhance(parts.trimMeshes);

    return parts;
  }, [gltf.scene, paintHandle]);

  useEffect(() => {
    setModelReady(true);
  }, [setModelReady]);

  // Smooth GSAP wrap material transition whenever user switches wraps in Section 3
  useEffect(() => {
    const finish = getWrapById(selectedWrapId);
    const targetColor = new THREE.Color(finish.color);

    const tween = gsap.to(wrapAnimState.current, {
      r: targetColor.r,
      g: targetColor.g,
      b: targetColor.b,
      metalness: finish.metalness,
      roughness: finish.roughness,
      clearcoat: finish.clearcoat,
      clearcoatRoughness: finish.clearcoatRoughness,
      envMapIntensity: finish.envMapIntensity,
      duration: 0.95,
      ease: 'power3.out',
      overwrite: 'auto',
    });

    return () => {
      tween.kill();
    };
  }, [selectedWrapId]);

  useFrame((state) => {
    const mat = paintHandle.material;
    const u = paintHandle.uniforms;
    const wrap = wrapAnimState.current;
    const store = useExperienceStore.getState();

    // Update shader time & wash uniforms
    u.uTime.value = state.clock.elapsedTime;
    u.uWashEdgeZ.value = sceneMotion.washEdgeZ;
    u.uWashActive.value = sceneMotion.washBarOpacity;

    // Dirt is fully present at p=0 and stays off once washed past Section 1
    const dirtRemaining = sceneMotion.scrollProgress < 0.26 ? 1.0 : 0.0;
    u.uDirtOpacity.value = dirtRemaining;

    // Section 2 Polishing & Waxing clearcoat / swirl dynamics
    const inPolishZone = sceneMotion.scrollProgress > 0.18 && sceneMotion.scrollProgress < 0.48;
    const effectivePolish =
      inPolishZone && store.glossInspectUserActive
        ? store.glossInspectLevel
        : sceneMotion.polishProgress;

    // Swirl scratches peak at start of Section 2 ("LOOK CLOSER.") and vanish as polish -> 1
    const swirlVisibility =
      inPolishZone ? Math.max(0, 1 - effectivePolish * 1.15) * sceneMotion.swirlIntensity : 0;
    u.uSwirlIntensity.value = swirlVisibility;
    u.uWaxSheen.value = effectivePolish;

    // Blend base wrap material with Section 2 polishing clearcoat progression
    mat.color.setRGB(wrap.r, wrap.g, wrap.b);
    mat.metalness = wrap.metalness;

    if (inPolishZone) {
      // Visually animate clearcoat 0 -> 1 & clearcoatRoughness 0.42 -> 0.025 during Polish & Wax
      const p = effectivePolish;
      mat.roughness = THREE.MathUtils.lerp(0.28, wrap.roughness, p);
      mat.clearcoat = THREE.MathUtils.lerp(0.08, Math.max(wrap.clearcoat, 1.0), p);
      mat.clearcoatRoughness = THREE.MathUtils.lerp(0.42, 0.022, p);
      mat.envMapIntensity = THREE.MathUtils.lerp(1.15, 2.25, p);
    } else {
      mat.roughness = wrap.roughness;
      mat.clearcoat = wrap.clearcoat;
      mat.clearcoatRoughness = wrap.clearcoatRoughness;
      // Subtle extra reflection pop during golden-hour finale
      mat.envMapIntensity = wrap.envMapIntensity + sceneMotion.goldenHour * 0.45;
    }

    // Animate Porsche 911 driver door hinge (door_2) cleanly for Section 4 interior entry
    const targetDoor = sceneMotion.doorOpenDeg;
    if (mapped.driverDoorNode && Math.abs(targetDoor - lastDoorDegRef.current) > 0.02) {
      if (mapped.driverDoorNode.name === 'door_2') {
        setPorscheDriverDoorAngle(mapped.driverDoorNode, targetDoor);
      } else {
        mapped.driverDoorNode.rotation.y = THREE.MathUtils.degToRad(-targetDoor);
      }
      lastDoorDegRef.current = targetDoor;
    }

    // Gently fade side/windshield glass while inside cabin so zero visual obstruction occurs
    const gVis = sceneMotion.glassVisibility;
    for (const entry of glassEntriesRef.current) {
      entry.material.opacity = entry.baseOpacity * gVis;
    }
  });

  return (
    <group
      name="atelier-car-rig"
      rotation={[0, mapped.rotateXToZ ? -Math.PI / 2 : 0, 0]}
    >
      <primitive
        object={gltf.scene}
        position={[
          mapped.normalizationOffset.x,
          mapped.normalizationOffset.y,
          mapped.normalizationOffset.z,
        ]}
      />
    </group>
  );
}
