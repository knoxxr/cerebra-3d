import * as THREE from 'three';
import { type PathwayTract, type Vec3Tuple } from '../data/neuroscience';

interface ActiveTractVisual {
  curve: THREE.CatmullRomCurve3;
  tube: THREE.Mesh;
  tubeMat: THREE.MeshBasicMaterial;
  stageIndex: number;
  pulses: {
    head: THREE.Sprite;
    trail: THREE.Sprite[];
    phaseOffset: number;
  }[];
}

/**
 * Generates a soft radial spark texture on an offscreen canvas for synaptic pulses & particles.
 */
function createGlowTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, innerRgba);
  grad.addColorStop(0.28, midRgba);
  grad.addColorStop(0.62, 'rgba(255,255,255,0.06)');
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export class NeuralPathwaySystem {
  public readonly root = new THREE.Group();
  public readonly connectomeGroup = new THREE.Group();
  public readonly activeGroup = new THREE.Group();
  public readonly particleSystem: THREE.Points;

  private readonly glowTexture: THREE.CanvasTexture;
  private readonly sparkTexture: THREE.CanvasTexture;
  private readonly particleGeo: THREE.BufferGeometry;
  private readonly particleMat: THREE.PointsMaterial;
  private readonly particleBasePositions: Float32Array;
  private readonly particleSeeds: Float32Array;
  private readonly particleCount = 380;

  private activeTracts: ActiveTractVisual[] = [];
  private ambientFibers: THREE.Line[] = [];
  private ambientPulses: {
    curve: THREE.CatmullRomCurve3;
    sprite: THREE.Sprite;
    speed: number;
    offset: number;
  }[] = [];

  private primaryColor = new THREE.Color('#38bdf8');
  private secondaryColor = new THREE.Color('#e8c47a');
  private stageRegions: string[] = [];
  private maxStage = 3;
  private emotionMotionMode: 'flow' | 'rise' | 'surge' | 'drift' | 'harmony' = 'flow';
  private simTime = 0;

  constructor() {
    this.root.name = 'NeuralPathwaySystem';
    this.glowTexture = createGlowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.42)');
    this.sparkTexture = createGlowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0.68)');

    this.root.add(this.connectomeGroup);
    this.root.add(this.activeGroup);

    this.buildAmbientConnectome();

    // Neurotransmitter & Synaptic Particle Field
    this.particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.particleCount * 3);
    const colors = new Float32Array(this.particleCount * 3);
    this.particleBasePositions = new Float32Array(this.particleCount * 3);
    this.particleSeeds = new Float32Array(this.particleCount * 3);

    let seed = 48271;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < this.particleCount; i++) {
      const u = rand() * Math.PI * 2;
      const cosTheta = rand() * 2 - 1;
      const sinTheta = Math.sqrt(1 - cosTheta * cosTheta);
      const r = Math.cbrt(rand());

      const px = r * sinTheta * Math.cos(u) * 1.46;
      const py = r * cosTheta * 1.12 - 0.05;
      const pz = r * sinTheta * Math.sin(u) * 1.88;

      positions[i * 3] = px;
      positions[i * 3 + 1] = py;
      positions[i * 3 + 2] = pz;

      this.particleBasePositions[i * 3] = px;
      this.particleBasePositions[i * 3 + 1] = py;
      this.particleBasePositions[i * 3 + 2] = pz;

      this.particleSeeds[i * 3] = rand() * Math.PI * 2;
      this.particleSeeds[i * 3 + 1] = 0.5 + rand() * 1.2;
      this.particleSeeds[i * 3 + 2] = rand();

      colors[i * 3] = 0.7;
      colors[i * 3 + 1] = 0.85;
      colors[i * 3 + 2] = 1.0;
    }

    this.particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.particleMat = new THREE.PointsMaterial({
      size: 0.085,
      map: this.sparkTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.particleSystem = new THREE.Points(this.particleGeo, this.particleMat);
    this.particleSystem.renderOrder = 13;
    this.root.add(this.particleSystem);
  }

  /**
   * Builds 74 DTI-inspired white-matter connectome fiber tracts inside the brain.
   */
  private buildAmbientConnectome(): void {
    const fiberPairs: [Vec3Tuple, Vec3Tuple, Vec3Tuple][] = [];

    const zSteps = [-0.85, -0.58, -0.32, -0.06, 0.22, 0.48, 0.74, 0.96];
    for (const z of zSteps) {
      const yArch = 0.36 - Math.abs(z) * 0.16;
      const spreadX = 1.05 - Math.abs(z) * 0.25;
      const endY = 0.78 - Math.abs(z) * 0.28;
      fiberPairs.push([
        [-spreadX, endY, z * 1.35],
        [spreadX, endY, z * 1.35],
        [0, yArch, z * 0.85],
      ]);
      fiberPairs.push([
        [-spreadX * 1.15, 0.18, z * 1.15],
        [spreadX * 1.15, 0.18, z * 1.15],
        [0, yArch + 0.08, z * 0.82],
      ]);
    }

    for (const side of [-1, 1] as const) {
      for (let k = 0; k < 4; k++) {
        const yOff = 0.22 + k * 0.20;
        const xOff = side * (0.62 + (3 - k) * 0.14);
        fiberPairs.push([
          [side * (0.48 + k * 0.08), yOff - 0.1, 1.48 - k * 0.12],
          [side * (0.45 + k * 0.09), yOff - 0.15, -1.56 + k * 0.12],
          [xOff, yOff + 0.36, -0.05],
        ]);
      }

      fiberPairs.push([
        [side * 0.44, -0.08, -1.72],
        [side * 1.15, -0.42, 0.46],
        [side * 1.06, -0.35, -0.62],
      ]);
      fiberPairs.push([
        [side * 1.02, -0.44, 0.56],
        [side * 0.52, -0.18, 1.46],
        [side * 0.76, -0.22, 1.06],
      ]);

      const crownTargets: Vec3Tuple[] = [
        [side * 0.62, 1.16, 0.68],
        [side * 0.86, 1.16, 0.14],
        [side * 0.88, 1.12, -0.32],
        [side * 0.78, 0.94, -0.96],
        [side * 0.42, 0.24, -1.78],
        [side * 1.24, -0.08, -0.18],
      ];
      for (const tgt of crownTargets) {
        fiberPairs.push([
          [side * 0.12, -1.18, -0.36],
          tgt,
          [side * 0.36, 0.08, tgt[2] * 0.3],
        ]);
      }

      fiberPairs.push([
        [side * 0.14, -0.98, -0.38],
        [side * 0.68, -1.04, -1.34],
        [side * 0.48, -0.96, -0.92],
      ]);
    }

    fiberPairs.forEach(([from, to, ctrl], idx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(...from),
        new THREE.Vector3(...ctrl),
        new THREE.Vector3(...to),
      ]);
      const pts = curve.getPoints(32);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: idx % 3 === 0 ? 0x6ec3e8 : 0x94a9c9,
        transparent: true,
        opacity: 0.18,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const line = new THREE.Line(geo, mat);
      this.ambientFibers.push(line);
      this.connectomeGroup.add(line);

      if (idx % 4 === 0) {
        const sMat = new THREE.SpriteMaterial({
          map: this.sparkTexture,
          color: idx % 8 === 0 ? 0xe8c47a : 0x38bdf8,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const sprite = new THREE.Sprite(sMat);
        sprite.scale.setScalar(0.085);
        this.connectomeGroup.add(sprite);
        this.ambientPulses.push({
          curve,
          sprite,
          speed: 0.14 + (idx % 5) * 0.035,
          offset: (idx * 0.173) % 1,
        });
      }
    });
  }

  public setConnectomeIntensity(intensity: number): void {
    for (const line of this.ambientFibers) {
      (line.material as THREE.LineBasicMaterial).opacity = 0.18 * intensity;
    }
    for (const p of this.ambientPulses) {
      (p.sprite.material as THREE.SpriteMaterial).opacity = Math.min(0.88, 0.48 * intensity);
    }
  }

  public hasActiveTracts(): boolean {
    return this.activeTracts.length > 0;
  }

  public setActiveCircuit(config: {
    tracts: PathwayTract[];
    stageRegions: string[];
    color: string;
    secondaryColor: string;
    motionMode?: 'flow' | 'rise' | 'surge' | 'drift' | 'harmony';
  }): void {
    this.clearActiveCircuit();

    this.primaryColor = new THREE.Color(config.color);
    this.secondaryColor = new THREE.Color(config.secondaryColor);
    this.stageRegions = config.stageRegions;
    this.emotionMotionMode = config.motionMode ?? 'flow';
    this.simTime = 0;

    let maxStage = 0;
    for (const t of config.tracts) {
      if (t.stageIndex > maxStage) maxStage = t.stageIndex;
    }
    this.maxStage = Math.max(1, maxStage);

    this.recolorParticles(this.primaryColor, this.secondaryColor);

    config.tracts.forEach((tract, idx) => {
      const p0 = new THREE.Vector3(...tract.from);
      const p2 = new THREE.Vector3(...tract.to);
      const p1 = tract.control
        ? new THREE.Vector3(...tract.control)
        : p0.clone().add(p2).multiplyScalar(0.5);

      const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
      const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.0145, 10, false);
      const col = this.primaryColor
        .clone()
        .lerp(this.secondaryColor, tract.stageIndex / Math.max(1, this.maxStage));

      const tubeMat = new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      tube.renderOrder = 12;
      this.activeGroup.add(tube);

      const pulses: ActiveTractVisual['pulses'] = [];
      const pulseCount = 2;
      for (let p = 0; p < pulseCount; p++) {
        const headMat = new THREE.SpriteMaterial({
          map: this.sparkTexture,
          color: new THREE.Color('#ffffff').lerp(col, 0.35),
          transparent: true,
          opacity: 0.98,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const head = new THREE.Sprite(headMat);
        head.scale.setScalar(0.20);
        head.renderOrder = 12.2;
        this.activeGroup.add(head);

        const trail: THREE.Sprite[] = [];
        for (let tr = 0; tr < 4; tr++) {
          const trMat = new THREE.SpriteMaterial({
            map: this.glowTexture,
            color: col.clone(),
            transparent: true,
            opacity: 0.62 - tr * 0.14,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const ts = new THREE.Sprite(trMat);
          ts.scale.setScalar(0.15 - tr * 0.028);
          ts.renderOrder = 12.1;
          this.activeGroup.add(ts);
          trail.push(ts);
        }

        pulses.push({
          head,
          trail,
          phaseOffset: (p / pulseCount + (idx % 3) * 0.08) % 1,
        });
      }

      this.activeTracts.push({
        curve,
        tube,
        tubeMat,
        stageIndex: tract.stageIndex,
        pulses,
      });
    });
  }

  public setSelectedRegionColor(hex: string): void {
    this.clearActiveCircuit();
    this.stageRegions = [];
    this.emotionMotionMode = 'flow';
    this.primaryColor = new THREE.Color(hex);
    this.secondaryColor = new THREE.Color('#e8c47a');
    this.recolorParticles(this.primaryColor, this.secondaryColor);
  }

  private recolorParticles(c1: THREE.Color, c2: THREE.Color): void {
    const pColors = this.particleGeo.attributes.color as THREE.BufferAttribute;
    const mixColor = new THREE.Color();
    for (let i = 0; i < this.particleCount; i++) {
      const k = this.particleSeeds[i * 3 + 2];
      mixColor.copy(c1).lerp(c2, k);
      pColors.setXYZ(i, mixColor.r, mixColor.g, mixColor.b);
    }
    pColors.needsUpdate = true;
  }

  public clearActiveCircuit(): void {
    for (const t of this.activeTracts) {
      t.tube.geometry.dispose();
      t.tubeMat.dispose();
      this.activeGroup.remove(t.tube);
      for (const p of t.pulses) {
        (p.head.material as THREE.SpriteMaterial).dispose();
        this.activeGroup.remove(p.head);
        for (const tr of p.trail) {
          (tr.material as THREE.SpriteMaterial).dispose();
          this.activeGroup.remove(tr);
        }
      }
    }
    this.activeTracts = [];
  }

  /**
   * Advances neural pulse propagation and returns both the active stage index and regionId.
   */
  public update(
    dt: number,
    elapsed: number,
    speedMultiplier: number,
    playing: boolean
  ): { stageIndex: number; stageRegionId: string | null } {
    if (playing) {
      this.simTime += dt * speedMultiplier;
    }

    const pt = new THREE.Vector3();
    for (const ap of this.ambientPulses) {
      const u = (elapsed * ap.speed * 0.45 + ap.offset) % 1;
      ap.curve.getPointAt(u, pt);
      ap.sprite.position.copy(pt);
    }

    const stageCount = Math.max(1, this.stageRegions.length);
    const cycleDuration = stageCount * 1.45;
    const cyclePos = (this.simTime % cycleDuration) / 1.45;
    const currentStage = Math.min(stageCount - 1, Math.floor(cyclePos));

    for (const tract of this.activeTracts) {
      const stageDist = Math.abs(cyclePos - (tract.stageIndex + 0.5));
      const wrapDist = Math.min(stageDist, Math.abs(stageDist - stageCount));
      const prominence = Math.exp(-wrapDist * wrapDist * 1.15);

      tract.tubeMat.opacity = 0.24 + 0.62 * prominence;

      for (const p of tract.pulses) {
        const u = (this.simTime * 0.58 - tract.stageIndex * 0.22 + p.phaseOffset + 10) % 1;
        tract.curve.getPointAt(u, pt);
        p.head.position.copy(pt);
        p.head.scale.setScalar(0.14 + 0.14 * prominence);
        (p.head.material as THREE.SpriteMaterial).opacity = 0.55 + 0.45 * prominence;

        for (let tr = 0; tr < p.trail.length; tr++) {
          const tu = Math.max(0, u - (tr + 1) * 0.042);
          tract.curve.getPointAt(tu, pt);
          p.trail[tr].position.copy(pt);
          const fade = u < 0.04 ? u / 0.04 : 1.0;
          (p.trail[tr].material as THREE.SpriteMaterial).opacity =
            (0.52 - tr * 0.12) * (0.45 + 0.55 * prominence) * fade;
        }
      }
    }

    // Neurotransmitter Particle Field choreography
    const pPos = this.particleGeo.attributes.position as THREE.BufferAttribute;
    const tAnim = this.simTime;
    for (let i = 0; i < this.particleCount; i++) {
      const bx = this.particleBasePositions[i * 3];
      const by = this.particleBasePositions[i * 3 + 1];
      const bz = this.particleBasePositions[i * 3 + 2];
      const phase = this.particleSeeds[i * 3];
      const rate = this.particleSeeds[i * 3 + 1];

      let ox = 0;
      let oy = 0;
      let oz = 0;

      if (this.emotionMotionMode === 'rise') {
        const lift = ((tAnim * 0.24 * rate + phase) % 1.4) - 0.7;
        ox = Math.sin(tAnim * 1.1 + phase) * 0.08;
        oy = lift * 0.34;
        oz = Math.cos(tAnim * 1.0 + phase) * 0.08;
      } else if (this.emotionMotionMode === 'surge') {
        ox = Math.sin(tAnim * 6.5 * rate + phase) * 0.075;
        oy = Math.cos(tAnim * 7.2 * rate + phase * 1.3) * 0.075;
        oz = Math.sin(tAnim * 5.8 * rate + phase * 0.7) * 0.075;
      } else if (this.emotionMotionMode === 'drift') {
        const sink = -(((tAnim * 0.14 * rate + phase) % 1.2) - 0.6);
        ox = Math.sin(tAnim * 0.45 + phase) * 0.05;
        oy = sink * 0.28;
        oz = Math.cos(tAnim * 0.4 + phase) * 0.05;
      } else if (this.emotionMotionMode === 'harmony') {
        const breathe = 1.0 + 0.06 * Math.sin(tAnim * 1.1 + phase);
        ox = bx * (breathe - 1.0) + Math.sin(tAnim * 0.7 + phase) * 0.05;
        oy = by * (breathe - 1.0) + Math.cos(tAnim * 0.7 + phase) * 0.05;
        oz = bz * (breathe - 1.0);
      } else {
        ox = Math.sin(tAnim * 0.9 + phase) * 0.05;
        oy = Math.cos(tAnim * 0.8 + phase) * 0.05;
        oz = Math.sin(tAnim * 0.7 + phase * 1.2) * 0.05;
      }

      pPos.setXYZ(i, bx + ox, by + oy, bz + oz);
    }
    pPos.needsUpdate = true;

    return {
      stageIndex: currentStage,
      stageRegionId: this.activeTracts.length > 0 ? this.stageRegions[currentStage] ?? null : null,
    };
  }
}
