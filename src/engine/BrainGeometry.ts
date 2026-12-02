import * as THREE from 'three';
import { corticalFold, noise3D } from './noise';
import { REGION_MAP } from '../data/neuroscience';

export interface SubcorticalMeshes {
  thalamus: THREE.Group;
  hippocampus: THREE.Group;
  amygdala: THREE.Group;
  nac: THREE.Group;
  hypothalamus: THREE.Group;
  acc: THREE.Group;
  insula: THREE.Group;
  corpusCallosum: THREE.Mesh;
}

export interface CorticalPatchEntry {
  regionId: string;
  side: -1 | 1;
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Computes anatomical vertex displacement & curvature for a unit-sphere point (nx, ny, nz)
 * on cerebral hemisphere `side` (-1 Left, +1 Right).
 * Shared by both the base hemisphere mesh and the gyri-conforming cortical territory meshes.
 */
function evaluateHemispherePoint(
  nx: number,
  ny: number,
  nz: number,
  side: -1 | 1
): { x: number; y: number; z: number; depth: number; lat: number } {
  const lat = nx * side;
  let x = nx;
  let y = ny;
  let z = nz;

  if (lat < 0) {
    const medialFactor = Math.pow(1 + lat, 0.55);
    x = side * (0.042 + 0.16 * (1 - medialFactor) * (1 - Math.abs(lat)));
    if (ny < 0.15 && Math.abs(nz) < 0.58) {
      const arch = Math.exp(-((nz * nz) / 0.24 + ((ny + 0.18) * (ny + 0.18)) / 0.16));
      x += side * arch * 0.14;
    }
  } else {
    x = side * (0.045 + Math.pow(lat, 0.88) * 1.44);
  }

  z = nz * 2.12;
  y = ny * 1.34;

  // Frontal pole tapering & orbital concavity
  if (nz > 0.2) {
    const fT = (nz - 0.2) / 0.8;
    x *= 1.0 - 0.22 * fT * fT;
    if (ny < 0) {
      y += 0.28 * fT * Math.abs(ny);
    }
  }

  // Occipital pole tapering & tentorial cerebellar notch
  if (nz < -0.2) {
    const oT = (-nz - 0.2) / 0.8;
    x *= 1.0 - 0.26 * oT * oT;
    if (ny < 0.05) {
      const tent = Math.max(0, 0.05 - ny);
      y += 0.62 * oT * tent;
    }
  }

  // Parietal superior-posterior dome
  const parietalDome = Math.exp(
    -((nz + 0.22) * (nz + 0.22) / 0.42 + (ny - 0.72) * (ny - 0.72) / 0.28)
  );
  y += parietalDome * 0.18;
  if (lat > 0) x += side * parietalDome * 0.08;

  // Temporal lobe ventrolateral bulge
  const tempZ = (nz - 0.06) / 0.52;
  const tempY = (ny + 0.42) / 0.36;
  const tempLat = Math.max(0, (lat - 0.22) / 0.78);
  const temporalMask = Math.exp(-(tempZ * tempZ + tempY * tempY)) * tempLat;
  x += side * temporalMask * 0.28;
  y -= temporalMask * 0.22;
  z += temporalMask * 0.14;

  // Major anatomical fissures & sulci
  let sylvianIndent = 0;
  if (lat > 0.35 && nz > -0.45 && nz < 0.65) {
    const yLine = -0.10 - 0.26 * nz;
    const dSyl = (ny - yLine) / 0.11;
    const zWindow = Math.sin(Math.max(0, Math.min(1, (nz + 0.45) / 1.1)) * Math.PI);
    sylvianIndent = Math.exp(-dSyl * dSyl) * zWindow * Math.min(1, (lat - 0.35) / 0.4);
  }

  let centralIndent = 0;
  if (lat > 0.15 && ny > 0.05) {
    const zLine = -0.06 + (0.65 - ny) * 0.32;
    const dCen = (nz - zLine) / 0.08;
    const yWindow = Math.sin(Math.max(0, Math.min(1, (ny - 0.05) / 0.9)) * Math.PI);
    centralIndent = Math.exp(-dCen * dCen) * yWindow * Math.min(1, (lat - 0.15) / 0.45);
  }

  let poIndent = 0;
  if (ny > 0.0) {
    const zPO = -0.62 + (0.5 - ny) * 0.18;
    const dPO = (nz - zPO) / 0.09;
    poIndent = Math.exp(-dPO * dPO) * Math.max(0, ny) * 0.55;
  }

  // Smooth domain-warped gyri/sulci folding
  const foldVal = corticalFold(x * 1.05 + side * 0.17, y * 1.05, z * 1.05);
  const medialDamp = lat < 0.04 ? 0.28 : 1.0;

  const outDir = new THREE.Vector3(
    lat < 0 ? -side * 0.25 : x,
    y * 0.95,
    z * 0.72
  ).normalize();

  const sulcusCarve =
    (foldVal - 0.52) * 0.092 * medialDamp -
    sylvianIndent * 0.15 -
    centralIndent * 0.055 -
    poIndent * 0.042;

  x += outDir.x * sulcusCarve;
  y += outDir.y * sulcusCarve;
  z += outDir.z * sulcusCarve;

  if (side === 1 && x < 0.028) x = 0.028;
  if (side === -1 && x > -0.028) x = -0.028;

  const depth = Math.max(0, Math.min(1, foldVal - sylvianIndent * 0.65 - centralIndent * 0.3));
  return { x, y, z, depth, lat };
}

/**
 * Generates an anatomically sculpted cerebral hemisphere (side = -1 Left, +1 Right)
 * and stores its original unit-sphere coordinates in userData for exact cortical territory mapping.
 */
export function createHemisphereGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 112, 84);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const count = pos.count;
  const colors = new Float32Array(count * 3);
  const sphereCoords = new Float32Array(count * 3);
  const gyriDepth = new Float32Array(count);

  const v = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    v.fromBufferAttribute(pos, i);
    sphereCoords[i * 3] = v.x;
    sphereCoords[i * 3 + 1] = v.y;
    sphereCoords[i * 3 + 2] = v.z;

    const pt = evaluateHemispherePoint(v.x, v.y, v.z, side);
    pos.setXYZ(i, pt.x, pt.y, pt.z);
    gyriDepth[i] = pt.depth;

    colors[i * 3] = 0.18 + pt.depth * 0.72;
    colors[i * 3 + 1] = 0.24 + pt.depth * 0.70;
    colors[i * 3 + 2] = 0.34 + pt.depth * 0.62;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.userData.sphereCoords = sphereCoords;
  geo.userData.gyriDepth = gyriDepth;
  return geo;
}

/**
 * Evaluates smooth anatomical territory membership [0, 1] for each cortical region
 * directly aligned with the sculpted Central Sulcus, Sylvian Fissure, and Parieto-Occipital Sulcus.
 */
function corticalRegionMask(
  regionId: string,
  nx: number,
  ny: number,
  nz: number,
  side: -1 | 1
): number {
  const lat = nx * side;
  const zCentral = -0.06 + (0.65 - ny) * 0.32;
  const ySylvian = -0.10 - 0.26 * nz;
  const zPO = -0.62 + (0.5 - ny) * 0.18;

  switch (regionId) {
    case 'pfc': {
      // Anterior frontal pole & dorsolateral prefrontal cortex (BA 9, 10, 46)
      const zIn = smoothstep(0.42, 0.56, nz);
      const yIn = smoothstep(-0.22, -0.06, ny);
      const latIn = smoothstep(-0.22, 0.05, lat);
      return zIn * yIn * latIn;
    }
    case 'ofc': {
      // Ventral orbital surface of frontal lobe (BA 11, 47)
      const zIn = smoothstep(0.24, 0.40, nz);
      const yIn = 1.0 - smoothstep(-0.28, -0.10, ny);
      const latIn = smoothstep(-0.15, 0.10, lat);
      return zIn * yIn * latIn;
    }
    case 'm1': {
      // Precentral Gyrus ribbon right anterior to Central Sulcus (BA 4)
      const dz = nz - zCentral;
      const stripFront = 1.0 - smoothstep(0.15, 0.25, dz);
      const stripBack = smoothstep(-0.01, 0.05, dz);
      const yLow = smoothstep(0.04, 0.18, ny);
      const latIn = smoothstep(0.02, 0.16, lat);
      return stripFront * stripBack * yLow * latIn;
    }
    case 's1': {
      // Postcentral Gyrus ribbon right posterior to Central Sulcus (BA 1, 2, 3)
      const dz = nz - zCentral;
      const stripFront = 1.0 - smoothstep(-0.05, 0.01, dz);
      const stripBack = smoothstep(-0.25, -0.15, dz);
      const yLow = smoothstep(0.04, 0.18, ny);
      const latIn = smoothstep(0.02, 0.16, lat);
      return stripFront * stripBack * yLow * latIn;
    }
    case 'ppc': {
      // Posterior Parietal Association Cortex (BA 5, 7) between S1 and Parieto-Occipital sulcus
      const front = 1.0 - smoothstep(zCentral - 0.26, zCentral - 0.16, nz);
      const back = smoothstep(zPO - 0.06, zPO + 0.08, nz);
      const yLow = smoothstep(0.12, 0.28, ny);
      const latIn = smoothstep(0.02, 0.16, lat);
      return front * back * yLow * latIn;
    }
    case 'v1': {
      // Occipital Pole / Primary Visual Cortex (BA 17)
      const zIn = 1.0 - smoothstep(-0.80, -0.66, nz);
      const yHigh = 1.0 - smoothstep(0.36, 0.54, ny);
      const yLow = smoothstep(-0.55, -0.36, ny);
      const latIn = smoothstep(-0.25, 0.02, lat);
      return zIn * yHigh * yLow * latIn;
    }
    case 'a1': {
      // Superior Temporal Gyrus / Heschl's Primary Auditory Cortex (BA 41, 42)
      const zFront = 1.0 - smoothstep(0.08, 0.22, nz);
      const zBack = smoothstep(-0.34, -0.20, nz);
      const yTop = 1.0 - smoothstep(ySylvian - 0.04, ySylvian + 0.06, ny);
      const yBot = smoothstep(ySylvian - 0.34, ySylvian - 0.20, ny);
      const latIn = smoothstep(0.42, 0.58, lat);
      return zFront * zBack * yTop * yBot * latIn;
    }
    case 'broca': {
      // Left Inferior Frontal Gyrus (BA 44, 45)
      if (side !== -1) return 0;
      const zFront = 1.0 - smoothstep(0.42, 0.54, nz);
      const zBack = smoothstep(0.12, 0.24, nz);
      const yTop = 1.0 - smoothstep(ySylvian + 0.28, ySylvian + 0.42, ny);
      const yBot = smoothstep(ySylvian - 0.02, ySylvian + 0.08, ny);
      const latIn = smoothstep(0.44, 0.60, lat);
      return zFront * zBack * yTop * yBot * latIn;
    }
    case 'wernicke': {
      // Left Posterior Superior Temporal Gyrus (BA 22)
      if (side !== -1) return 0;
      const zFront = 1.0 - smoothstep(-0.30, -0.18, nz);
      const zBack = smoothstep(-0.66, -0.52, nz);
      const yTop = 1.0 - smoothstep(ySylvian + 0.14, ySylvian + 0.28, ny);
      const yBot = smoothstep(ySylvian - 0.30, ySylvian - 0.16, ny);
      const latIn = smoothstep(0.42, 0.58, lat);
      return zFront * zBack * yTop * yBot * latIn;
    }
    default:
      return 0;
  }
}

const CORTICAL_REGION_IDS = ['pfc', 'ofc', 'm1', 's1', 'ppc', 'v1', 'a1', 'broca', 'wernicke'] as const;

/**
 * Builds gyri-conforming, silky-outlined 3D anatomical surface meshes for all 9 cortical regions
 * directly from the sculpted left & right hemisphere geometries.
 */
export function createCorticalTerritoryMeshes(
  leftHemiGeo: THREE.BufferGeometry,
  rightHemiGeo: THREE.BufferGeometry
): {
  leftGroup: THREE.Group;
  rightGroup: THREE.Group;
  patches: CorticalPatchEntry[];
} {
  const leftGroup = new THREE.Group();
  leftGroup.name = 'LeftCorticalTerritories';
  const rightGroup = new THREE.Group();
  rightGroup.name = 'RightCorticalTerritories';
  const patches: CorticalPatchEntry[] = [];

  const hemiPairs: { side: -1 | 1; geo: THREE.BufferGeometry; group: THREE.Group }[] = [
    { side: -1, geo: leftHemiGeo, group: leftGroup },
    { side: 1, geo: rightHemiGeo, group: rightGroup },
  ];

  for (const { side, geo, group } of hemiPairs) {
    const srcPos = geo.attributes.position as THREE.BufferAttribute;
    const srcNorm = geo.attributes.normal as THREE.BufferAttribute;
    const srcIdx = geo.index!;
    const sphereCoords = geo.userData.sphereCoords as Float32Array;
    const gyriDepth = geo.userData.gyriDepth as Float32Array;
    const vertCount = srcPos.count;

    for (const regionId of CORTICAL_REGION_IDS) {
      const reg = REGION_MAP.get(regionId);
      if (!reg) continue;
      if (regionId === 'broca' || regionId === 'wernicke') {
        if (side !== -1) continue;
      }

      // Compute mask value per vertex
      const masks = new Float32Array(vertCount);
      let anyInside = false;
      for (let i = 0; i < vertCount; i++) {
        const m = corticalRegionMask(
          regionId,
          sphereCoords[i * 3],
          sphereCoords[i * 3 + 1],
          sphereCoords[i * 3 + 2],
          side
        );
        masks[i] = m;
        if (m > 0.04) anyInside = true;
      }
      if (!anyInside) continue;

      // Extract only triangles overlapping this anatomical region
      const newIndices: number[] = [];
      const oldToNew = new Int32Array(vertCount).fill(-1);
      const outPos: number[] = [];
      const outNorm: number[] = [];
      const outMask: number[] = [];
      const outGyri: number[] = [];

      const triCount = srcIdx.count / 3;
      const offsetDist = 0.016; // Hugs exact gyri/sulci with zero z-fighting

      for (let t = 0; t < triCount; t++) {
        const a = srcIdx.getX(t * 3);
        const b = srcIdx.getX(t * 3 + 1);
        const c = srcIdx.getX(t * 3 + 2);
        if (masks[a] < 0.02 && masks[b] < 0.02 && masks[c] < 0.02) continue;

        for (const vi of [a, b, c]) {
          let ni = oldToNew[vi];
          if (ni === -1) {
            ni = outPos.length / 3;
            oldToNew[vi] = ni;
            const nx = srcNorm.getX(vi);
            const ny = srcNorm.getY(vi);
            const nz = srcNorm.getZ(vi);
            outPos.push(
              srcPos.getX(vi) + nx * offsetDist,
              srcPos.getY(vi) + ny * offsetDist,
              srcPos.getZ(vi) + nz * offsetDist
            );
            outNorm.push(nx, ny, nz);
            outMask.push(masks[vi]);
            outGyri.push(gyriDepth[vi]);
          }
          newIndices.push(ni);
        }
      }

      if (newIndices.length === 0) continue;

      const patchGeo = new THREE.BufferGeometry();
      patchGeo.setAttribute('position', new THREE.Float32BufferAttribute(outPos, 3));
      patchGeo.setAttribute('normal', new THREE.Float32BufferAttribute(outNorm, 3));
      patchGeo.setAttribute('aMask', new THREE.Float32BufferAttribute(outMask, 1));
      patchGeo.setAttribute('aGyri', new THREE.Float32BufferAttribute(outGyri, 1));
      patchGeo.setIndex(newIndices);

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(reg.color) },
          uFillOpacity: { value: 0.16 },
          uBorderOpacity: { value: 0.32 },
          uGlow: { value: 0.25 },
          uPulse: { value: 0.0 },
        },
        vertexShader: `
          attribute float aMask;
          attribute float aGyri;
          varying float vMask;
          varying float vGyri;
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            vMask = aMask;
            vGyri = aGyri;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mvPos.xyz;
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uFillOpacity;
          uniform float uBorderOpacity;
          uniform float uGlow;
          uniform float uPulse;
          varying float vMask;
          varying float vGyri;
          varying vec3 vNormal;
          varying vec3 vViewPos;
          void main() {
            // Silky anti-aliased anatomical territory boundary at vMask = 0.36
            float inside = smoothstep(0.30, 0.44, vMask);
            if (inside < 0.005) discard;

            // Crisp glowing contour border tracing the exact anatomical shape
            float borderBand = smoothstep(0.28, 0.39, vMask) * (1.0 - smoothstep(0.41, 0.56, vMask));

            vec3 N = normalize(vNormal);
            vec3 V = normalize(vViewPos);
            vec3 L = normalize(vec3(0.55, 0.72, 0.62));
            float ndotl = max(dot(N, L), 0.0);
            float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.1);

            // Preserve 3D gyri & sulci folding detail right inside the highlighted region!
            float gyriShade = 0.42 + 0.58 * vGyri;
            float lighting = (0.48 + 0.52 * ndotl) * gyriShade;

            vec3 fillCol = uColor * (lighting + uGlow * 0.62 + uPulse * 0.25);
            vec3 rimCol = mix(uColor, vec3(1.0, 0.98, 0.92), 0.52);

            vec3 finalCol = mix(fillCol, rimCol, clamp(borderBand * 0.85 + fresnel * 0.42, 0.0, 1.0));
            float alpha = inside * uFillOpacity * (0.68 + 0.48 * fresnel + 0.32 * vGyri)
                        + borderBand * uBorderOpacity;

            gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.92));
          }
        `,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        side: THREE.FrontSide,
      });

      const mesh = new THREE.Mesh(patchGeo, mat);
      mesh.userData.regionId = regionId;
      mesh.userData.isCorticalPatch = true;
      mesh.renderOrder = 20;
      group.add(mesh);

      patches.push({
        regionId,
        side,
        mesh,
        material: mat,
      });
    }
  }

  return { leftGroup, rightGroup, patches };
}

/**
 * Generates an anatomically sculpted Cerebellum (two hemispheres + vermis + fine horizontal folia).
 */
export function createCerebellumGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 72, 54);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x;
    const ny = v.y;
    const nz = v.z;

    const vermisPinch = 1.0 - 0.24 * Math.exp(-(nx * nx) / 0.08);

    let x = nx * 1.08;
    let y = ny * 0.56 * vermisPinch;
    let z = nz * 0.68 * vermisPinch;

    if (ny > 0) {
      y *= 0.85;
      z += ny * 0.08;
    }

    if (nz > 0.2) {
      const notch = Math.exp(-(nx * nx) / 0.16) * (nz - 0.2);
      z -= notch * 0.35;
    }

    const warp = 0.08 * noise3D(x * 2.5, y * 2.5, z * 2.5);
    const foliaWave = Math.sin((y + warp) * 34.0 + Math.abs(x) * 3.5);
    const folia = 0.5 + 0.5 * foliaWave;
    const disp = (folia - 0.5) * 0.036;

    const dir = new THREE.Vector3(x, y, z).normalize();
    x += dir.x * disp;
    y += dir.y * disp;
    z += dir.z * disp;

    pos.setXYZ(i, x, y - 1.02, z - 1.22);

    const shade = 0.32 + folia * 0.56;
    colors[i * 3] = shade * 0.88;
    colors[i * 3 + 1] = shade * 0.92;
    colors[i * 3 + 2] = shade * 1.0;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an organic Brainstem (Midbrain -> anterior bulging Pons -> tapering Medulla).
 */
export function createBrainstemGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.32, 0.19, 1.72, 40, 48, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = (v.y + 0.86) / 1.72;
    let x = v.x;
    let y = v.y;
    let z = v.z;

    const topFlare = Math.pow(Math.max(0, t - 0.65) / 0.35, 1.5);
    x *= 1.0 + topFlare * 0.52;
    z *= 1.0 + topFlare * 0.25;

    const ponsEnv = Math.exp(-Math.pow((t - 0.56) / 0.18, 2));
    if (z > -0.05) {
      z += ponsEnv * 0.22 * Math.max(0, (z + 0.05) / 0.35);
    }
    x *= 1.0 + ponsEnv * 0.38;

    const curveZ = -0.34 - (1 - t) * 0.22 + ponsEnv * 0.08;
    const fineNoise = noise3D(x * 5, y * 4, z * 5) * 0.015;

    pos.setXYZ(i, x + fineNoise, y - 1.24, z + curveZ + fineNoise);

    const shade = 0.45 + 0.35 * ponsEnv + 0.15 * t;
    colors[i * 3] = shade * 0.85;
    colors[i * 3 + 1] = shade * 0.90;
    colors[i * 3 + 2] = shade * 0.98;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates the C-shaped Corpus Callosum white-matter bridge spanning the midline.
 */
export function createCorpusCallosumGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, 0.72),
    new THREE.Vector3(0, 0.22, 0.86),
    new THREE.Vector3(0, 0.42, 0.34),
    new THREE.Vector3(0, 0.40, -0.26),
    new THREE.Vector3(0, 0.18, -0.78),
  ]);

  const tube = new THREE.TubeGeometry(curve, 48, 0.11, 16, false);
  tube.scale(3.1, 1.0, 1.0);
  tube.computeVertexNormals();
  return tube;
}

/**
 * Sculpted anatomical Insula lobe with radiating short & long insular gyri.
 */
function createInsulaGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 36, 28);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Triangular fan-shaped cortical island (apex inferior-anterior, broad superior border)
    const fan = 1.0 + v.y * 0.32;
    let x = v.x * 0.095;
    let y = v.y * 0.24;
    let z = v.z * 0.34 * fan;

    // Characteristic radiating insular gyri fanning upward from limen insulae
    const angle = Math.atan2(y + 0.22, z - 0.05);
    const gyri = Math.sin(angle * 11.0) * 0.018 * (v.x * side > 0 ? 1 : 0.3);
    x += side * gyri;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted Thalamus ovoid with subtle posterior pulvinar fullness and lateral contour.
 */
function createThalamusLobeGeometry(side: -1 | 1): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 32, 24);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Narrower anteriorly (anterior tubercle), broader posteriorly (pulvinar)
    const postFull = 1.0 - v.z * 0.22;
    let x = v.x * 0.175 * postFull;
    let y = v.y * 0.165 * postFull;
    let z = v.z * 0.29;
    // Slight medial flattening facing third ventricle
    if (v.x * side < 0) x *= 0.72;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates richly sculpted deep subcortical & limbic anatomical organs:
 * Thalamus (+ interthalamic adhesion), Hippocampus + Fornix (with pes hippocampi ridges),
 * Amygdala (+ Stria Terminalis arch), Nucleus Accumbens (+ ventral striatum contour),
 * Hypothalamus (+ pituitary stalk), Anterior Cingulate Gyrus ribbon, Insula (with radiating gyri).
 */
export function createSubcorticalStructures(): {
  root: THREE.Group;
  structures: SubcorticalMeshes;
  regionMeshes: Map<string, THREE.Mesh[]>;
} {
  const root = new THREE.Group();
  root.name = 'SubcorticalLimbicSystem';
  const regionMeshes = new Map<string, THREE.Mesh[]>();

  const register = (id: string, mesh: THREE.Mesh) => {
    mesh.userData.regionId = id;
    const arr = regionMeshes.get(id) ?? [];
    arr.push(mesh);
    regionMeshes.set(id, arr);
  };

  const makeOrgMat = (hex: string, opacity = 0.42) =>
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hex),
      emissive: new THREE.Color(hex),
      emissiveIntensity: 0.22,
      roughness: 0.28,
      metalness: 0.06,
      transparent: true,
      opacity,
      depthWrite: false,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
    });

  // 1. Corpus Callosum
  const ccMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cbd5e1'),
    emissive: new THREE.Color('#475569'),
    emissiveIntensity: 0.14,
    roughness: 0.38,
    metalness: 0.05,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
  const corpusCallosum = new THREE.Mesh(createCorpusCallosumGeometry(), ccMat);
  corpusCallosum.scale.set(0.82, 0.86, 0.94);
  corpusCallosum.name = 'CorpusCallosum';
  root.add(corpusCallosum);

  // 2. Thalamus (paired sculpted egg-shaped lobes + central interthalamic adhesion bridge)
  const thalamus = new THREE.Group();
  for (const side of [-1, 1] as const) {
    const m = new THREE.Mesh(createThalamusLobeGeometry(side), makeOrgMat('#7dd3fc', 0.42));
    m.position.set(side * 0.25, 0.02, -0.15);
    m.rotation.y = side * -0.14;
    register('thalamus', m);
    thalamus.add(m);
  }
  const adhesionGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.28, 16);
  adhesionGeo.rotateZ(Math.PI / 2);
  const adhesion = new THREE.Mesh(adhesionGeo, makeOrgMat('#7dd3fc', 0.38));
  adhesion.position.set(0, 0.02, -0.10);
  register('thalamus', adhesion);
  thalamus.add(adhesion);
  root.add(thalamus);

  // 3. Hippocampus + Fornix (paired seahorse-curved bodies with pes hippocampi digitations + arching fornix)
  const hippocampus = new THREE.Group();
  for (const side of [-1, 1] as const) {
    const hipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.56, -0.49, 0.07),
      new THREE.Vector3(side * 0.60, -0.44, -0.34),
      new THREE.Vector3(side * 0.47, -0.15, -0.66),
      new THREE.Vector3(side * 0.24, 0.23, -0.46),
      new THREE.Vector3(side * 0.11, 0.29, 0.04),
      new THREE.Vector3(side * 0.11, -0.16, 0.26),
    ]);
    const hipGeo = new THREE.TubeGeometry(hipCurve, 56, 0.072, 16, false);
    const p = hipGeo.attributes.position as THREE.BufferAttribute;
    const center = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const segIdx = Math.floor(i / 17);
      const u = segIdx / 56;
      hipCurve.getPointAt(Math.min(1, u), center);
      // Plump seahorse head (pes hippocampi) with subtle organic lobulation, tapering cleanly into fornix
      const pesLobule = u < 0.22 ? 1.0 + 0.18 * Math.sin(u * 42.0) : 1.0;
      const scale = (u < 0.44 ? 1.32 : 0.52 + 0.48 * (1 - (u - 0.44) / 0.56)) * pesLobule;
      p.setXYZ(
        i,
        center.x + (p.getX(i) - center.x) * scale,
        center.y + (p.getY(i) - center.y) * scale,
        center.z + (p.getZ(i) - center.z) * scale
      );
    }
    hipGeo.computeVertexNormals();
    const m = new THREE.Mesh(hipGeo, makeOrgMat('#34d399', 0.44));
    register('hippocampus', m);
    hippocampus.add(m);
  }
  root.add(hippocampus);

  // 4. Amygdala (paired almond-sculpted nuclei + delicate Stria Terminalis arch)
  const amygdala = new THREE.Group();
  const amygGeo = new THREE.SphereGeometry(0.135, 28, 22);
  const aPos = amygGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < aPos.count; i++) {
    const ax = aPos.getX(i);
    const ay = aPos.getY(i);
    const az = aPos.getZ(i);
    // Pointed almond taper anteriorly
    const taper = 1.0 - Math.max(0, az / 0.135) * 0.28;
    aPos.setXYZ(i, ax * 0.88 * taper, ay * 0.84 * taper, az * 1.24);
  }
  amygGeo.computeVertexNormals();

  for (const side of [-1, 1] as const) {
    const m = new THREE.Mesh(amygGeo, makeOrgMat('#f97316', 0.48));
    m.position.set(side * 0.54, -0.48, 0.22);
    register('amygdala', m);
    amygdala.add(m);

    // Delicate Stria Terminalis loop curving from amygdala over thalamus to hypothalamus
    const striaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.54, -0.46, 0.18),
      new THREE.Vector3(side * 0.52, -0.18, -0.48),
      new THREE.Vector3(side * 0.30, 0.18, -0.24),
      new THREE.Vector3(side * 0.12, -0.10, 0.20),
    ]);
    const striaGeo = new THREE.TubeGeometry(striaCurve, 32, 0.022, 8, false);
    const striaMesh = new THREE.Mesh(striaGeo, makeOrgMat('#f97316', 0.34));
    register('amygdala', striaMesh);
    amygdala.add(striaMesh);
  }
  root.add(amygdala);

  // 5. Nucleus Accumbens (paired curved ventral striatal reward shells)
  const nac = new THREE.Group();
  for (const side of [-1, 1] as const) {
    const nacCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.14, -0.26, 0.52),
      new THREE.Vector3(side * 0.26, -0.20, 0.72),
      new THREE.Vector3(side * 0.34, -0.06, 0.78),
    ]);
    const nacGeo = new THREE.TubeGeometry(nacCurve, 24, 0.095, 14, false);
    const m = new THREE.Mesh(nacGeo, makeOrgMat('#facc15', 0.45));
    register('nac', m);
    nac.add(m);
  }
  root.add(nac);

  // 6. Hypothalamus (funnel-shaped diencephalic floor + infundibular pituitary stalk & gland)
  const hypothalamus = new THREE.Group();
  const hypoGeo = new THREE.SphereGeometry(0.14, 24, 20);
  hypoGeo.scale(1.12, 0.78, 1.05);
  const hypoMesh = new THREE.Mesh(hypoGeo, makeOrgMat('#f43f5e', 0.46));
  hypoMesh.position.set(0, -0.42, 0.18);
  register('hypothalamus', hypoMesh);
  hypothalamus.add(hypoMesh);

  // Infundibulum stalk + Pituitary pea
  const stalkGeo = new THREE.CylinderGeometry(0.038, 0.022, 0.22, 14);
  const stalkMesh = new THREE.Mesh(stalkGeo, makeOrgMat('#f43f5e', 0.42));
  stalkMesh.position.set(0, -0.56, 0.23);
  stalkMesh.rotation.x = 0.28;
  register('hypothalamus', stalkMesh);
  hypothalamus.add(stalkMesh);

  const pitGeo = new THREE.SphereGeometry(0.068, 18, 14);
  pitGeo.scale(1.18, 0.85, 0.95);
  const pitMesh = new THREE.Mesh(pitGeo, makeOrgMat('#f43f5e', 0.46));
  pitMesh.position.set(0, -0.67, 0.27);
  register('hypothalamus', pitMesh);
  hypothalamus.add(pitMesh);
  root.add(hypothalamus);

  // 7. Anterior Cingulate Cortex (sculpted flat-ribbon cingulate gyrus hugging corpus callosum)
  const acc = new THREE.Group();
  for (const side of [-1, 1] as const) {
    const accCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.14, -0.06, 0.90),  // Subgenual BA25
      new THREE.Vector3(side * 0.14, 0.32, 1.04),   // Pregenual
      new THREE.Vector3(side * 0.14, 0.62, 0.56),   // Dorsal ACC
      new THREE.Vector3(side * 0.14, 0.64, -0.04),  // Mid-cingulate
    ]);
    const accGeo = new THREE.TubeGeometry(accCurve, 40, 0.078, 14, false);
    // Flatten slightly transversely like a true cortical gyrus along the medial wall
    const pos = accGeo.attributes.position as THREE.BufferAttribute;
    const ctr = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const seg = Math.floor(i / 15);
      accCurve.getPointAt(Math.min(1, seg / 40), ctr);
      pos.setXYZ(
        i,
        ctr.x + (pos.getX(i) - ctr.x) * 0.55,
        ctr.y + (pos.getY(i) - ctr.y) * 1.25,
        ctr.z + (pos.getZ(i) - ctr.z) * 1.15
      );
    }
    accGeo.computeVertexNormals();
    const m = new THREE.Mesh(accGeo, makeOrgMat('#fb7185', 0.36));
    register('acc', m);
    acc.add(m);
  }
  root.add(acc);

  // 8. Insula (sculpted fan-shaped triangular lobes with radiating insular gyri)
  const insula = new THREE.Group();
  for (const side of [-1, 1] as const) {
    const m = new THREE.Mesh(createInsulaGeometry(side), makeOrgMat('#38bdf8', 0.32));
    m.position.set(side * 0.94, -0.04, 0.24);
    m.rotation.z = side * 0.14;
    register('insula', m);
    insula.add(m);
  }
  root.add(insula);

  return {
    root,
    structures: {
      thalamus,
      hippocampus,
      amygdala,
      nac,
      hypothalamus,
      acc,
      insula,
      corpusCallosum,
    },
    regionMeshes,
  };
}
