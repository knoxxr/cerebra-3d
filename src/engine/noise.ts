/**
 * Deterministic 3D gradient noise & ridged multifractal utilities
 * Used to sculpt anatomically authentic cortical gyri (ridges) and sulci (grooves).
 */

const PERM = new Uint8Array(512);
const GRAD3 = [
  [1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0],
  [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
  [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1],
];

// Deterministic seeded permutation table (no flickering between reloads)
(function initPerm() {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let seed = 133742;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) {
    PERM[i] = p[i & 255];
  }
})();

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a);
}

function grad(hash: number, x: number, y: number, z: number): number {
  const g = GRAD3[hash % 12];
  return g[0] * x + g[1] * y + g[2] * z;
}

export function noise3D(x: number, y: number, z: number): number {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const Z = Math.floor(z) & 255;

  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);
  const zf = z - Math.floor(z);

  const u = fade(xf);
  const v = fade(yf);
  const w = fade(zf);

  const A = PERM[X] + Y;
  const AA = PERM[A] + Z;
  const AB = PERM[A + 1] + Z;
  const B = PERM[X + 1] + Y;
  const BA = PERM[B] + Z;
  const BB = PERM[B + 1] + Z;

  return lerp(
    lerp(
      lerp(grad(PERM[AA], xf, yf, zf), grad(PERM[BA], xf - 1, yf, zf), u),
      lerp(grad(PERM[AB], xf, yf - 1, zf), grad(PERM[BB], xf - 1, yf - 1, zf), u),
      v
    ),
    lerp(
      lerp(grad(PERM[AA + 1], xf, yf, zf - 1), grad(PERM[BA + 1], xf - 1, yf, zf - 1), u),
      lerp(grad(PERM[AB + 1], xf, yf - 1, zf - 1), grad(PERM[BB + 1], xf - 1, yf - 1, zf - 1), u),
      v
    ),
    w
  );
}

/**
 * Smooth domain-warped meandering gyri/sulci folding function.
 * Returns a value in [0, 1] where 0 = smooth rounded sulcus valley and 1 = plump gyrus crown.
 */
export function corticalFold(x: number, y: number, z: number): number {
  // Organic meandering domain warp producing realistic cerebral convolutions
  const wx = x + 0.42 * noise3D(x * 0.95 + 3.1, y * 0.95 - 1.7, z * 0.95 + 0.8);
  const wy = y + 0.42 * noise3D(x * 0.95 - 4.2, y * 0.95 + 2.4, z * 0.95 - 2.1);
  const wz = z + 0.42 * noise3D(x * 0.95 + 1.4, y * 0.95 + 3.9, z * 0.95 + 4.3);

  // Smooth differentiable valley using sqrt(n^2 + eps) so sulci never crease jaggedly
  const n1 = noise3D(wx * 2.05, wy * 2.05, wz * 2.05);
  const smoothAbs1 = Math.sqrt(n1 * n1 + 0.032) - Math.sqrt(0.032);
  const gyrus1 = 1.0 - Math.min(1.0, smoothAbs1 * 1.65);

  // Broad undulating secondary folds
  const n2 = noise3D(wx * 3.4 + 11.3, wy * 3.4 - 7.1, wz * 3.4 + 5.7);
  const smoothAbs2 = Math.sqrt(n2 * n2 + 0.045) - Math.sqrt(0.045);
  const gyrus2 = 1.0 - Math.min(1.0, smoothAbs2 * 1.55);

  const combined = gyrus1 * 0.78 + gyrus2 * 0.22;
  // Plump rounded crown curve (steep valleys, broad pillowy crowns)
  const t = Math.max(0, Math.min(1, (combined - 0.12) / 0.88));
  return Math.pow(t * t * (3 - 2 * t), 0.75);
}
