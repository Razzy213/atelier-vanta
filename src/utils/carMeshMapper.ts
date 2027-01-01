import * as THREE from 'three';

/**
 * ============================================================================
 * CAR MESH & MATERIAL OVERRIDES (Quick-Edit Zone)
 * ============================================================================
 * Every 3D car .glb exports different mesh/material names.
 * Open DevTools Console in dev mode (`npm run dev`) to inspect the logged
 * hierarchy and add exact mesh or material substrings below to fine-tune
 * detection in under 10 seconds.
 */
export const MESH_OVERRIDES = {
  /** Exact or partial mesh/material names forced into the exterior PAINT bucket */
  paintExactMaterials: ['body_main'],
  paintKeywords: ['body_main', 'carpaint', 'car_paint', 'paint', 'bodywork', 'coat'],
  paintExcludeKeywords: [
    'invisible',
    'plastic',
    'reisin',
    'window',
    'glass',
    'tire',
    'wheel',
    'rim',
    'leather',
    'interior',
    'carbon',
    'brake',
    'disc',
    'mirror',
    'light',
    'chrome',
    'pipe',
    'logo',
    'plate',
    'rug',
    'belt',
    'upholstery',
  ],

  /** Glass & transparent window meshes */
  glassExactMaterials: ['windows', 'windows_dots'],
  glassKeywords: ['window', 'glass', 'windshield', 'windscreen'],

  /** Wheels, tires, rims, rotors & brake calipers */
  wheelExactMaterials: ['tires', 'rim_black', 'rim_chrome', 'Discs', 'brakes'],
  wheelKeywords: ['wheel', 'tire', 'tyre', 'rim', 'brake', 'caliper', 'disc', 'rotor'],

  /** Cockpit & interior surfaces */
  interiorExactMaterials: [
    'leather_int',
    'leather_seam',
    'leather_perforated',
    'pl_leather_int',
    'carbon_int',
    'upholstery',
    'rug_interior',
    'bl_pl_M_int',
    'chrom_int',
    'interior_grid',
    'belts',
    'dynamics',
    'monitor',
  ],
  interiorKeywords: [
    'interior',
    'leather',
    'seat',
    'dash',
    'steering',
    'console',
    'cabin',
    'cockpit',
    'upholstery',
    'carpet',
    'rug',
    'belt',
    'carbon_int',
    'monitor',
  ],

  /** Optional named door parent nodes for real-time cabin entry door choreography */
  driverDoorNodeNames: ['door_2', 'door_left', 'driver_door', 'Door_L'],
  passengerDoorNodeNames: ['door_1', 'door_right', 'passenger_door', 'Door_R'],
};

/**
 * Exact A-pillar door hinge coordinates in RootNode centimeter space for the
 * provided Porsche 911 GLB (solved analytically from the model's 45° door_2 matrix).
 */
const PORSCHE_DOOR_2_HINGE = {
  hx: -162.726,
  hz: -83.067,
};

export type MeshCategory = 'paint' | 'glass' | 'wheels' | 'interior' | 'trim';

export interface MappedCarParts {
  paintMeshes: THREE.Mesh[];
  glassMeshes: THREE.Mesh[];
  wheelMeshes: THREE.Mesh[];
  interiorMeshes: THREE.Mesh[];
  trimMeshes: THREE.Mesh[];
  driverDoorNode: THREE.Object3D | null;
  passengerDoorNode: THREE.Object3D | null;
  /** Computed bounding box after closing doors in raw model coordinates */
  rawBounds: THREE.Box3;
  /** Raw center offset & Y lift needed to rest wheels cleanly at Y=0 centered at X=0, Z=0 */
  normalizationOffset: THREE.Vector3;
  /** Whether the model's longest axis is X (needs -90° Y rotation so front faces +Z) */
  rotateXToZ: boolean;
}

function getMaterialName(mat: THREE.Material | THREE.Material[]): string {
  if (Array.isArray(mat)) {
    return mat.map((m) => m.name || '').join(' ');
  }
  return mat?.name || '';
}

function matchesAny(haystack: string, needles: string[]): boolean {
  const lower = haystack.toLowerCase();
  return needles.some((n) => lower.includes(n.toLowerCase()));
}

function exactMaterialMatch(mat: THREE.Material | THREE.Material[], exactNames: string[]): boolean {
  const list = Array.isArray(mat) ? mat : [mat];
  const lowerSet = new Set(exactNames.map((n) => n.toLowerCase()));
  return list.some((m) => m && lowerSet.has((m.name || '').toLowerCase()));
}

/**
 * Applies an analytically exact hinge rotation to `door_2` (driver door)
 * in the Porsche 911 GLB's RootNode space:
 *   angleDeg = 0  -> flush closed with chassis (matches door_1 mirrored)
 *   angleDeg = 55 -> wide open for smooth camera fly-in into the cockpit
 */
export function setPorscheDriverDoorAngle(doorNode: THREE.Object3D | null, angleDeg: number): void {
  if (!doorNode) return;

  const rad = THREE.MathUtils.degToRad(angleDeg);
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const { hx, hz } = PORSCHE_DOOR_2_HINGE;

  // M(theta) = T(hx, 0, hz) * RotY(-theta) * T(-hx, 0, -hz) * RotX(-90°)
  const tx = (1 - c) * hx + s * hz;
  const tz = -s * hx + (1 - c) * hz;

  const m = new THREE.Matrix4().set(
    c, s, 0, tx,
    0, 0, 1, 0,
    s, -c, 0, tz,
    0, 0, 0, 1
  );

  doorNode.matrixAutoUpdate = false;
  doorNode.matrix.copy(m);
  doorNode.matrixWorldNeedsUpdate = true;
}

export function classifyMesh(mesh: THREE.Mesh): MeshCategory {
  const meshName = mesh.name || '';
  const matName = getMaterialName(mesh.material);
  const combined = `${meshName} ${matName}`;

  if (exactMaterialMatch(mesh.material, MESH_OVERRIDES.paintExactMaterials)) {
    return 'paint';
  }
  if (exactMaterialMatch(mesh.material, MESH_OVERRIDES.glassExactMaterials)) {
    return 'glass';
  }
  if (exactMaterialMatch(mesh.material, MESH_OVERRIDES.wheelExactMaterials)) {
    return 'wheels';
  }
  if (exactMaterialMatch(mesh.material, MESH_OVERRIDES.interiorExactMaterials)) {
    return 'interior';
  }

  // Fallback heuristics for custom/swapped .glb cars
  if (matchesAny(combined, MESH_OVERRIDES.glassKeywords) && !combined.toLowerCase().includes('edge')) {
    return 'glass';
  }
  if (matchesAny(combined, MESH_OVERRIDES.wheelKeywords)) {
    return 'wheels';
  }
  if (matchesAny(combined, MESH_OVERRIDES.interiorKeywords)) {
    return 'interior';
  }
  if (
    matchesAny(combined, MESH_OVERRIDES.paintKeywords) &&
    !matchesAny(combined, MESH_OVERRIDES.paintExcludeKeywords)
  ) {
    return 'paint';
  }

  return 'trim';
}

/**
 * Traverses the loaded GLTF scene, detects paint/glass/wheels/interior/trim meshes,
 * locates door nodes, shuts any pre-opened door before computing bounds, and logs
 * the complete hierarchy in dev mode.
 */
export function mapCarScene(root: THREE.Object3D): MappedCarParts {
  const paintMeshes: THREE.Mesh[] = [];
  const glassMeshes: THREE.Mesh[] = [];
  const wheelMeshes: THREE.Mesh[] = [];
  const interiorMeshes: THREE.Mesh[] = [];
  const trimMeshes: THREE.Mesh[] = [];

  let driverDoorNode: THREE.Object3D | null = null;
  let passengerDoorNode: THREE.Object3D | null = null;

  const devRows: Array<{
    mesh: string;
    material: string;
    category: MeshCategory;
    parent: string;
  }> = [];

  root.traverse((obj) => {
    const nameLower = (obj.name || '').toLowerCase();

    if (!driverDoorNode && MESH_OVERRIDES.driverDoorNodeNames.some((n) => n.toLowerCase() === nameLower)) {
      driverDoorNode = obj;
    }
    if (
      !passengerDoorNode &&
      MESH_OVERRIDES.passengerDoorNodeNames.some((n) => n.toLowerCase() === nameLower)
    ) {
      passengerDoorNode = obj;
    }

    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const category = classifyMesh(mesh);
      switch (category) {
        case 'paint':
          paintMeshes.push(mesh);
          break;
        case 'glass':
          glassMeshes.push(mesh);
          mesh.castShadow = false;
          break;
        case 'wheels':
          wheelMeshes.push(mesh);
          break;
        case 'interior':
          interiorMeshes.push(mesh);
          break;
        default:
          trimMeshes.push(mesh);
          break;
      }

      if (import.meta.env.DEV) {
        devRows.push({
          mesh: mesh.name || '(unnamed)',
          material: getMaterialName(mesh.material) || '(none)',
          category,
          parent: mesh.parent?.name || '(root)',
        });
      }
    }
  });

  // Ensure driver door is closed before measuring the car's centered bounding box
  if (driverDoorNode && (driverDoorNode as THREE.Object3D).name === 'door_2') {
    setPorscheDriverDoorAngle(driverDoorNode, 0);
  }

  root.updateMatrixWorld(true);
  const rawBounds = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  rawBounds.getSize(size);
  rawBounds.getCenter(center);

  // Offset so center is X=0, Z=0 and lowest tire point rests squarely on studio floor Y=0
  const normalizationOffset = new THREE.Vector3(-center.x, -rawBounds.min.y, -center.z);
  const rotateXToZ = size.x > size.z * 1.25;

  if (import.meta.env.DEV) {
    console.groupCollapsed(
      `[ATELIER VANTA] Car Mesh Mapper — ${paintMeshes.length} paint · ${glassMeshes.length} glass · ${wheelMeshes.length} wheels · ${interiorMeshes.length} interior · ${trimMeshes.length} trim`
    );
    console.log('Detected Dimensions (m):', {
      width: +size.z.toFixed(3),
      height: +size.y.toFixed(3),
      length: +size.x.toFixed(3),
      rotateXToZ,
      driverDoor: driverDoorNode ? (driverDoorNode as THREE.Object3D).name : null,
      passengerDoor: passengerDoorNode ? (passengerDoorNode as THREE.Object3D).name : null,
    });
    console.table(devRows);
    console.groupEnd();
  }

  return {
    paintMeshes,
    glassMeshes,
    wheelMeshes,
    interiorMeshes,
    trimMeshes,
    driverDoorNode,
    passengerDoorNode,
    rawBounds,
    normalizationOffset,
    rotateXToZ,
  };
}
