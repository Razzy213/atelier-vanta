import * as THREE from 'three';

export interface PaintShaderUniforms {
  uWashEdgeZ: { value: number };
  uWashActive: { value: number };
  uDirtOpacity: { value: number };
  uSwirlIntensity: { value: number };
  uWaxSheen: { value: number };
  uTime: { value: number };
}

export interface AtelierPaintHandle {
  material: THREE.MeshPhysicalMaterial;
  uniforms: PaintShaderUniforms;
}

/**
 * Creates an automotive-grade MeshPhysicalMaterial augmented via `onBeforeCompile`
 * with real-time 3D world-space shader stages:
 *
 * 1. Section 1 (Deep Hand Wash):
 *    Procedural road grime & matte mineral dust overlay concentrated organically
 *    along lower sills & body curvature. A crisp world-space wash sweep plane
 *    (`uWashEdgeZ`) travels from nose (+Z) to rear (-Z), stripping dirt and
 *    lowering roughness right behind a glistening wet sweep meniscus.
 *
 * 2. Section 2 (Paint Correction & Waxing):
 *    Anisotropic circular micro-swirl / wash-marring pattern in the clearcoat
 *    roughness layer (`uSwirlIntensity`) that catches overhead studio light bars
 *    and visibly dissolves into liquid mirror glass (`uWaxSheen`).
 *
 * 3. Section 3+ (Wrapping & Finale):
 *    All native PBR properties (color, metalness, roughness, clearcoat,
 *    clearcoatRoughness, envMapIntensity) remain 100% animatable via GSAP!
 */
export function createAtelierPaintMaterial(): AtelierPaintHandle {
  const uniforms: PaintShaderUniforms = {
    uWashEdgeZ: { value: 2.65 },
    uWashActive: { value: 1.0 },
    uDirtOpacity: { value: 1.0 },
    uSwirlIntensity: { value: 0.0 },
    uWaxSheen: { value: 0.0 },
    uTime: { value: 0.0 },
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#0a0b0d'),
    metalness: 0.36,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.025,
    reflectivity: 1.0,
    envMapIntensity: 1.85,
    ior: 1.52,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWashEdgeZ = uniforms.uWashEdgeZ;
    shader.uniforms.uWashActive = uniforms.uWashActive;
    shader.uniforms.uDirtOpacity = uniforms.uDirtOpacity;
    shader.uniforms.uSwirlIntensity = uniforms.uSwirlIntensity;
    shader.uniforms.uWaxSheen = uniforms.uWaxSheen;
    shader.uniforms.uTime = uniforms.uTime;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vAtelierWorldPos;
        varying vec3 vAtelierWorldNormal;`
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 atelierWorldPosition = modelMatrix * vec4(transformed, 1.0);
        vAtelierWorldPos = atelierWorldPosition.xyz;
        vAtelierWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWashEdgeZ;
        uniform float uWashActive;
        uniform float uDirtOpacity;
        uniform float uSwirlIntensity;
        uniform float uWaxSheen;
        uniform float uTime;
        varying vec3 vAtelierWorldPos;
        varying vec3 vAtelierWorldNormal;

        float atelierHash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float atelierNoise(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(atelierHash(i + vec3(0,0,0)), atelierHash(i + vec3(1,0,0)), f.x),
                mix(atelierHash(i + vec3(0,1,0)), atelierHash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(atelierHash(i + vec3(0,0,1)), atelierHash(i + vec3(1,0,1)), f.x),
                mix(atelierHash(i + vec3(0,1,1)), atelierHash(i + vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }

        float atelierFbm(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * atelierNoise(p);
            p = p * 2.07 + vec3(13.1, 7.7, 5.3);
            a *= 0.5;
          }
          return v;
        }

        // Procedural automotive clearcoat micro-swirl / cobweb pattern
        float atelierSwirls(vec3 p) {
          vec2 uv = p.xz * 7.5 + vec2(p.y * 2.0);
          float acc = 0.0;
          for (int i = 0; i < 3; i++) {
            vec2 offset = vec2(float(i) * 1.73, float(i) * 2.41);
            vec2 cell = fract(uv * (1.0 + float(i) * 0.45) + offset) - 0.5;
            float r = length(cell);
            float ang = atan(cell.y, cell.x);
            float ring = sin(r * 78.0 + sin(ang * 3.0 + float(i)) * 1.2);
            float scratch = smoothstep(0.68, 0.98, ring) * smoothstep(0.52, 0.10, r);
            acc += scratch * (0.45 - float(i) * 0.08);
          }
          return clamp(acc, 0.0, 1.0);
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // 1 = unwashed (behind sweep edge toward -Z), 0 = washed (ahead toward +Z)
        float washSide = 1.0 - smoothstep(uWashEdgeZ - 0.16, uWashEdgeZ + 0.12, vAtelierWorldPos.z);
        float washMask = washSide * uDirtOpacity;

        // Organic road film: denser on lower rocker panels & upward-facing dust catchers
        float nLarge = atelierFbm(vAtelierWorldPos * 3.2);
        float nFine = atelierFbm(vAtelierWorldPos * 14.5);
        float lowerSplash = smoothstep(0.76, 0.16, vAtelierWorldPos.y);
        float topDust = smoothstep(0.25, 0.95, vAtelierWorldNormal.y) * 0.42;
        float grimeDensity = clamp((0.36 + lowerSplash * 0.58 + topDust) * (0.55 + nLarge * 0.55) + nFine * 0.16, 0.0, 0.94);
        float dirtFactor = washMask * grimeDensity;

        // Warm dry mineral road dust & dried rain mud tone
        vec3 dryDustColor = mix(vec3(0.28, 0.25, 0.21), vec3(0.42, 0.37, 0.31), nFine);
        diffuseColor.rgb = mix(diffuseColor.rgb, dryDustColor, dirtFactor * 0.78);

        // Wet glistening water-sheen & foam mist meniscus right at the moving wash light bar
        float edgeDist = abs(vAtelierWorldPos.z - uWashEdgeZ);
        float wetBand = exp(-pow(edgeDist / 0.15, 2.0)) * uWashActive;
        float microBeads = smoothstep(0.62, 0.85, atelierNoise(vAtelierWorldPos * 42.0 + vec3(0.0, uTime * 0.4, 0.0)));
        diffuseColor.rgb += vec3(0.85, 0.82, 0.76) * wetBand * (0.06 + microBeads * 0.14);

        // Subtle warm optical depth boost when Carnauba Wax layer is active
        diffuseColor.rgb *= mix(1.0, 0.94, uWaxSheen * 0.35);`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        float rWashSide = 1.0 - smoothstep(uWashEdgeZ - 0.16, uWashEdgeZ + 0.12, vAtelierWorldPos.z);
        float rDirtNoise = atelierFbm(vAtelierWorldPos * 5.0);
        float rLower = smoothstep(0.82, 0.18, vAtelierWorldPos.y);
        float rDirt = rWashSide * uDirtOpacity * clamp(0.55 + rLower * 0.45 + rDirtNoise * 0.25, 0.0, 1.0);
        roughnessFactor = mix(roughnessFactor, 0.86, rDirt * 0.88);

        // Swirl micro-marring slightly hazes base specular reflection before polishing
        float baseSwirl = atelierSwirls(vAtelierWorldPos) * uSwirlIntensity;
        roughnessFactor = clamp(roughnessFactor + baseSwirl * 0.22 + uSwirlIntensity * 0.10, 0.02, 0.96);

        // Ultra-slick wet strip right along the wash beam
        float rWetBand = exp(-pow((vAtelierWorldPos.z - uWashEdgeZ) / 0.13, 2.0)) * uWashActive;
        roughnessFactor = mix(roughnessFactor, 0.03, rWetBand * 0.85);`
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        #ifdef USE_CLEARCOAT
          float ccWashSide = 1.0 - smoothstep(uWashEdgeZ - 0.16, uWashEdgeZ + 0.12, vAtelierWorldPos.z);
          float ccDirt = ccWashSide * uDirtOpacity;
          material.clearcoat = mix(material.clearcoat, 0.02, ccDirt * 0.95);
          material.clearcoatRoughness = mix(material.clearcoatRoughness, 0.92, ccDirt * 0.92);

          // Concentric rotary/wash cobweb swirls in the clearcoat reflection layer
          float ccSwirl = atelierSwirls(vAtelierWorldPos) * uSwirlIntensity;
          material.clearcoatRoughness = clamp(
            material.clearcoatRoughness + ccSwirl * 0.34 + uSwirlIntensity * 0.16,
            0.02,
            0.96
          );

          // Wax glass-seal ultra-smoothness
          material.clearcoatRoughness = mix(
            material.clearcoatRoughness,
            0.02,
            uWaxSheen * (1.0 - ccDirt) * 0.85
          );
        #endif`
      );
  };

  material.customProgramCacheKey = () => 'atelier-vanta-automotive-paint-v1';

  return { material, uniforms };
}
