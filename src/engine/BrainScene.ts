import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  createBrainstemGeometry,
  createCerebellumGeometry,
  createCorticalTerritoryMeshes,
  createHemisphereGeometry,
  createSubcorticalStructures,
  type CorticalPatchEntry,
  type SubcorticalMeshes,
} from './BrainGeometry';
import { NeuralPathwaySystem } from './NeuralPathways';
import { BRAIN_REGIONS, REGION_MAP, type PathwayTract, type Vec3Tuple } from '../data/neuroscience';

export type ViewStyle = 'translucent' | 'split' | 'connectome' | 'cortex';

export interface SceneCallbacks {
  onRegionSelect: (regionId: string) => void;
  onRegionHover: (regionId: string | null, x: number, y: number) => void;
  onStageChange: (stageIndex: number) => void;
}

export class BrainScene {
  private readonly container: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly labelsLayer: HTMLElement;
  private readonly callbacks: SceneCallbacks;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;

  private readonly brainRoot = new THREE.Group();
  private readonly leftHemi: THREE.Mesh;
  private readonly rightHemi: THREE.Mesh;
  private readonly leftHemiRim: THREE.Mesh;
  private readonly rightHemiRim: THREE.Mesh;
  private readonly leftCorticalGroup: THREE.Group;
  private readonly rightCorticalGroup: THREE.Group;
  private readonly corticalPatches: CorticalPatchEntry[];
  private readonly cerebellum: THREE.Mesh;
  private readonly brainstem: THREE.Mesh;
  private readonly subcortical: SubcorticalMeshes;
  private readonly subcorticalRegionMeshes: Map<string, THREE.Mesh[]>;
  private readonly pathways: NeuralPathwaySystem;

  private readonly leftMat: THREE.MeshPhysicalMaterial;
  private readonly rightMat: THREE.MeshPhysicalMaterial;
  private readonly rimMat: THREE.ShaderMaterial;
  private readonly cerebellumMat: THREE.MeshPhysicalMaterial;
  private readonly brainstemMat: THREE.MeshPhysicalMaterial;

  private readonly coreLight: THREE.PointLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly ambientStars: THREE.Points;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2(-99, -99);
  private readonly labelElements = new Map<string, HTMLButtonElement>();

  private viewStyle: ViewStyle = 'translucent';
  private showLabels = true;
  private showAtlasMap = false;
  private autoRotate = true;
  private playing = true;
  private speedMultiplier = 1.0;

  private selectedRegionId: string | null = null;
  private hoveredRegionId: string | null = null;
  private activeRegionIds = new Set<string>();
  private currentStageRegionId: string | null = null;
  private lastReportedStage = -1;

  private camGoalPos: THREE.Vector3 | null = null;
  private camGoalTarget: THREE.Vector3 | null = null;
  private targetCoreColor = new THREE.Color('#38bdf8');
  private rightSplitProgress = 0;

  private clock = new THREE.Clock();
  private rafId = 0;
  private isPointerDown = false;
  private pointerDownPos = { x: 0, y: 0 };

  constructor(
    container: HTMLElement,
    canvas: HTMLCanvasElement,
    labelsLayer: HTMLElement,
    callbacks: SceneCallbacks
  ) {
    this.container = container;
    this.canvas = canvas;
    this.labelsLayer = labelsLayer;
    this.callbacks = callbacks;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. WebGL Renderer with cinematic ACES Filmic tone mapping
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    // 2. Scene & Deep Midnight Observatory Atmosphere
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#060a12');
    this.scene.fog = new THREE.FogExp2('#060a12', 0.04);

    // 3. Camera & OrbitControls
    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    this.camera.position.set(6.2, 2.0, 5.6);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.055;
    this.controls.enablePan = false;
    this.controls.minDistance = 3.8;
    this.controls.maxDistance = 13.5;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.46;
    this.controls.target.set(0, -0.12, 0);

    this.controls.addEventListener('start', () => {
      this.camGoalPos = null;
      this.camGoalTarget = null;
    });

    // 4. Studio + Bioluminescent Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.74);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.65);
    keyLight.position.set(4.5, 5.5, 4.8);
    this.scene.add(keyLight);

    this.rimLight = new THREE.DirectionalLight(0x56c2f5, 1.2);
    this.rimLight.position.set(-5.2, 2.6, -4.4);
    this.scene.add(this.rimLight);

    const bottomFill = new THREE.DirectionalLight(0x284366, 0.55);
    bottomFill.position.set(0.5, -4.8, 1.5);
    this.scene.add(bottomFill);

    this.coreLight = new THREE.PointLight(0x38bdf8, 2.0, 6.5, 1.6);
    this.coreLight.position.set(0, -0.1, 0.1);
    this.brainRoot.add(this.coreLight);

    // 5. Build High-Resolution Anatomical Brain Meshes & Exact Cortical Territory Patches
    const leftGeo = createHemisphereGeometry(-1);
    const rightGeo = createHemisphereGeometry(1);

    const makeCortexMat = () =>
      new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        color: new THREE.Color('#b8cbe0'),
        emissive: new THREE.Color('#0c1829'),
        emissiveIntensity: 0.42,
        roughness: 0.34,
        metalness: 0.06,
        clearcoat: 0.55,
        clearcoatRoughness: 0.28,
        transparent: true,
        opacity: 0.27,
        depthWrite: false,
        side: THREE.FrontSide,
      });

    this.leftMat = makeCortexMat();
    this.rightMat = makeCortexMat();

    this.leftHemi = new THREE.Mesh(leftGeo, this.leftMat);
    this.rightHemi = new THREE.Mesh(rightGeo, this.rightMat);
    this.leftHemi.renderOrder = 3;
    this.rightHemi.renderOrder = 3;

    // Fresnel glass-rim shell overlay (masked cleanly on the medial fissure wall)
    this.rimMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#7cc8f0') },
        uOpacity: { value: 0.42 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vColor;
        varying float vAbsX;
        void main() {
          vColor = color;
          vAbsX = abs(position.x);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        varying vec3 vColor;
        varying float vAbsX;
        void main() {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPos);
          float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);
          float gyri = smoothstep(0.32, 0.88, vColor.r);
          float medialMask = smoothstep(0.08, 0.36, vAbsX);
          float alpha = fresnel * (0.35 + 0.65 * gyri) * medialMask * uOpacity;
          vec3 col = mix(uColor, vec3(0.95, 0.92, 0.85), gyri * 0.35);
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    this.leftHemiRim = new THREE.Mesh(leftGeo, this.rimMat);
    this.rightHemiRim = new THREE.Mesh(rightGeo, this.rimMat);
    this.leftHemiRim.renderOrder = 4;
    this.rightHemiRim.renderOrder = 4;

    // Gyri-conforming 3D anatomical surface patches for all 9 cortical regions!
    const corticalData = createCorticalTerritoryMeshes(leftGeo, rightGeo);
    this.leftCorticalGroup = corticalData.leftGroup;
    this.rightCorticalGroup = corticalData.rightGroup;
    this.corticalPatches = corticalData.patches;

    // Cerebellum
    this.cerebellumMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      color: new THREE.Color('#9db4cd'),
      emissive: new THREE.Color('#0c1726'),
      emissiveIntensity: 0.32,
      roughness: 0.42,
      metalness: 0.05,
      clearcoat: 0.35,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
    });
    this.cerebellum = new THREE.Mesh(createCerebellumGeometry(), this.cerebellumMat);
    this.cerebellum.userData.regionId = 'cerebellum';
    this.cerebellum.renderOrder = 2;

    // Brainstem
    this.brainstemMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      color: new THREE.Color('#a8bed4'),
      emissive: new THREE.Color('#0e1a2b'),
      emissiveIntensity: 0.30,
      roughness: 0.38,
      metalness: 0.05,
      clearcoat: 0.3,
      transparent: true,
      opacity: 0.50,
      depthWrite: false,
    });
    this.brainstem = new THREE.Mesh(createBrainstemGeometry(), this.brainstemMat);
    this.brainstem.userData.regionId = 'brainstem';
    this.brainstem.renderOrder = 2;

    // Sculpted Deep Subcortical Limbic Organs
    const subData = createSubcorticalStructures();
    this.subcortical = subData.structures;
    this.subcorticalRegionMeshes = subData.regionMeshes;

    // Neural Pathways, Connectome & Neurotransmitter Particle Field (ZERO dot markers!)
    this.pathways = new NeuralPathwaySystem();

    this.brainRoot.add(
      subData.root,
      this.pathways.root,
      this.cerebellum,
      this.brainstem,
      this.leftHemi,
      this.rightHemi,
      this.leftHemiRim,
      this.rightHemiRim,
      this.leftCorticalGroup,
      this.rightCorticalGroup
    );
    this.scene.add(this.brainRoot);

    this.ambientStars = this.createBackgroundDust();
    this.scene.add(this.ambientStars);

    // 6. Subtle Bioluminescent Post-Processing Bloom
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.40, 0.50, 0.62);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    // 7. Create 3D Projected Anatomical Labels
    this.initLabelElements();
    this.bindEvents();
    this.applyViewStyle('translucent');
    this.animate();
  }

  private createBackgroundDust(): THREE.Points {
    const count = 200;
    const pos = new Float32Array(count * 3);
    let seed = 918273;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      const r = 7.5 + rand() * 14;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0x94a3b8,
      size: 0.042,
      transparent: true,
      opacity: 0.30,
      depthWrite: false,
    });
    return new THREE.Points(geo, mat);
  }

  private initLabelElements(): void {
    this.labelsLayer.innerHTML = '';
    for (const region of BRAIN_REGIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pin-label';
      btn.dataset.regionId = region.id;
      btn.innerHTML = `<span class="pin-dot" style="background:${region.color}"></span><span class="pin-text">${region.nameKo}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.callbacks.onRegionSelect(region.id);
      });
      this.labelsLayer.appendChild(btn);
      this.labelElements.set(region.id, btn);
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointerup', this.handlePointerUp);
  }

  private handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  };

  private getPickableObjects(): THREE.Object3D[] {
    const targets: THREE.Object3D[] = [];
    // Subcortical organs & hindbrain
    for (const meshes of this.subcorticalRegionMeshes.values()) {
      targets.push(...meshes);
    }
    targets.push(this.cerebellum, this.brainstem);
    // All 9 gyri-conforming cortical anatomical territory meshes
    for (const patch of this.corticalPatches) {
      targets.push(patch.mesh);
    }
    return targets;
  }

  /**
   * Raycasts directly against the true 3D anatomical meshes (verifying smooth cortical boundary mask
   * so clicking outside a cortical contour passes cleanly to underlying subcortical structures!).
   */
  private pickRegion(clientX: number, clientY: number): string | null {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.getPickableObjects(), false);

    for (const hit of hits) {
      const obj = hit.object as THREE.Mesh;
      const rid = obj.userData.regionId as string | undefined;
      if (!rid) continue;

      if (obj.userData.isCorticalPatch && hit.face) {
        const maskAttr = obj.geometry.getAttribute('aMask') as THREE.BufferAttribute | undefined;
        if (maskAttr) {
          const avgMask =
            (maskAttr.getX(hit.face.a) + maskAttr.getX(hit.face.b) + maskAttr.getX(hit.face.c)) / 3;
          // Ignore feather margin outside the visible anatomical contour
          if (avgMask < 0.34) continue;
        }
      }
      return rid;
    }
    return null;
  }

  private handlePointerMove = (e: PointerEvent): void => {
    if (this.isPointerDown) return;
    const rid = this.pickRegion(e.clientX, e.clientY);
    if (rid !== this.hoveredRegionId) {
      this.hoveredRegionId = rid;
      this.canvas.style.cursor = rid ? 'pointer' : 'grab';
    }
    this.callbacks.onRegionHover(rid, e.clientX, e.clientY);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.isPointerDown = true;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.canvas.style.cursor = 'grabbing';
  };

  private handlePointerUp = (e: PointerEvent): void => {
    this.isPointerDown = false;
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist < 6) {
      const rid = this.pickRegion(e.clientX, e.clientY);
      if (rid) {
        this.callbacks.onRegionSelect(rid);
      }
    }
    this.canvas.style.cursor = this.hoveredRegionId ? 'pointer' : 'grab';
  };

  public applyViewStyle(style: ViewStyle): void {
    this.viewStyle = style;

    if (style === 'translucent') {
      this.leftMat.opacity = 0.27;
      this.leftMat.depthWrite = false;
      this.rightMat.opacity = 0.27;
      this.rightMat.depthWrite = false;
      this.rimMat.uniforms.uOpacity.value = 0.44;
      this.cerebellumMat.opacity = 0.46;
      this.cerebellumMat.depthWrite = false;
      this.brainstemMat.opacity = 0.50;
      this.brainstemMat.depthWrite = false;
      this.pathways.setConnectomeIntensity(1.1);
      this.bloomPass.strength = 0.40;
    } else if (style === 'split') {
      this.leftMat.opacity = 0.42;
      this.leftMat.depthWrite = false;
      this.rightMat.opacity = 0.20;
      this.rightMat.depthWrite = false;
      this.rimMat.uniforms.uOpacity.value = 0.46;
      this.cerebellumMat.opacity = 0.64;
      this.cerebellumMat.depthWrite = false;
      this.brainstemMat.opacity = 0.68;
      this.brainstemMat.depthWrite = false;
      this.pathways.setConnectomeIntensity(1.05);
      this.bloomPass.strength = 0.42;
    } else if (style === 'connectome') {
      this.leftMat.opacity = 0.08;
      this.leftMat.depthWrite = false;
      this.rightMat.opacity = 0.08;
      this.rightMat.depthWrite = false;
      this.rimMat.uniforms.uOpacity.value = 0.26;
      this.cerebellumMat.opacity = 0.16;
      this.cerebellumMat.depthWrite = false;
      this.brainstemMat.opacity = 0.22;
      this.brainstemMat.depthWrite = false;
      this.pathways.setConnectomeIntensity(2.35);
      this.bloomPass.strength = 0.54;
    } else if (style === 'cortex') {
      this.leftMat.opacity = 0.94;
      this.leftMat.depthWrite = true;
      this.rightMat.opacity = 0.94;
      this.rightMat.depthWrite = true;
      this.rimMat.uniforms.uOpacity.value = 0.18;
      this.cerebellumMat.opacity = 0.95;
      this.cerebellumMat.depthWrite = true;
      this.brainstemMat.opacity = 0.95;
      this.brainstemMat.depthWrite = true;
      this.pathways.setConnectomeIntensity(0.42);
      this.bloomPass.strength = 0.28;
    }
  }

  public setAtlasOverview(enabled: boolean): void {
    this.showAtlasMap = enabled;
  }

  public setCircuit(config: {
    tracts: PathwayTract[];
    activeRegions: string[];
    stageRegions: string[];
    color: string;
    secondaryColor: string;
    motionMode?: 'flow' | 'rise' | 'surge' | 'drift' | 'harmony';
    cameraPos?: Vec3Tuple;
    cameraTarget?: Vec3Tuple;
  }): void {
    this.selectedRegionId = null;
    this.activeRegionIds = new Set(config.activeRegions);
    this.targetCoreColor = new THREE.Color(config.color);
    this.lastReportedStage = -1;

    this.pathways.setActiveCircuit({
      tracts: config.tracts,
      stageRegions: config.stageRegions,
      color: config.color,
      secondaryColor: config.secondaryColor,
      motionMode: config.motionMode,
    });

    if (config.cameraPos && config.cameraTarget) {
      this.flyTo(config.cameraPos, config.cameraTarget);
    }
  }

  public focusRegion(regionId: string): void {
    const reg = REGION_MAP.get(regionId);
    if (!reg) return;
    this.selectedRegionId = regionId;
    this.activeRegionIds = new Set([regionId]);
    this.targetCoreColor = new THREE.Color(reg.color);
    this.pathways.setSelectedRegionColor(reg.color);

    this.flyTo(reg.cameraOffset, [
      reg.position[0] * 0.22,
      reg.position[1] * 0.22 - 0.1,
      reg.position[2] * 0.22,
    ]);
  }

  public flyTo(pos: Vec3Tuple, target: Vec3Tuple, immediate = false): void {
    const tgt = new THREE.Vector3(...target);
    const rawPos = new THREE.Vector3(...pos);
    const offset = rawPos.clone().sub(tgt).multiplyScalar(1.56);
    const scaledPos = tgt.clone().add(offset);

    if (immediate) {
      this.camera.position.copy(scaledPos);
      this.controls.target.copy(tgt);
      this.camGoalPos = null;
      this.camGoalTarget = null;
    } else {
      this.camGoalPos = scaledPos;
      this.camGoalTarget = tgt;
    }
  }

  public resetCamera(): void {
    this.flyTo([4.1, 1.35, 3.85], [0, -0.14, 0]);
  }

  public snapToGoal(): void {
    if (this.camGoalPos && this.camGoalTarget) {
      this.camera.position.copy(this.camGoalPos);
      this.controls.target.copy(this.camGoalTarget);
      this.camGoalPos = null;
      this.camGoalTarget = null;
      this.controls.update();
    }
    this.rightSplitProgress = this.viewStyle === 'split' ? 1 : 0;
  }

  public setShowLabels(show: boolean): void {
    this.showLabels = show;
    this.labelsLayer.style.opacity = show ? '1' : '0';
    this.labelsLayer.style.pointerEvents = show ? 'auto' : 'none';
  }

  public setAutoRotate(enabled: boolean): void {
    this.autoRotate = enabled;
    this.controls.autoRotate = enabled;
  }

  public setPlaying(playing: boolean): void {
    this.playing = playing;
  }

  public setSpeed(multiplier: number): void {
    this.speedMultiplier = multiplier;
  }

  /**
   * Smoothly animates all 18 anatomical 3D region shapes:
   * - 9 gyri-conforming cortical territory patches
   * - 7 sculpted deep subcortical limbic organs
   * - Cerebellum & Brainstem
   */
  private updateAnatomicalRegionHighlights(elapsed: number): void {
    const slowPulse = 0.5 + 0.5 * Math.sin(elapsed * 2.8);
    const livePulse = 0.5 + 0.5 * Math.sin(elapsed * 5.2);

    // 1. Cortical Surface Territory Patches (real gyri-conforming shapes!)
    const atlasOn = this.showAtlasMap || this.viewStyle === 'cortex';
    for (const patch of this.corticalPatches) {
      const id = patch.regionId;
      const isSelected = id === this.selectedRegionId;
      const isHovered = id === this.hoveredRegionId;
      const isActive = this.activeRegionIds.has(id);
      const isCurrentStage = id === this.currentStageRegionId;

      let targetFill = atlasOn ? 0.16 : 0.0;
      let targetBorder = atlasOn ? 0.34 : 0.0;
      let targetGlow = atlasOn ? 0.18 : 0.0;
      let targetPulseVal = 0.0;

      if (isActive) {
        targetFill = isCurrentStage ? 0.48 : 0.28;
        targetBorder = isCurrentStage ? 0.92 : 0.58;
        targetGlow = isCurrentStage ? 0.72 : 0.36;
        targetPulseVal = isCurrentStage ? livePulse : slowPulse * 0.4;
      }

      if (isSelected) {
        targetFill = 0.56;
        targetBorder = 0.96;
        targetGlow = 0.78;
        targetPulseVal = slowPulse;
      } else if (isHovered) {
        targetFill = Math.max(targetFill, 0.42);
        targetBorder = Math.max(targetBorder, 0.85);
        targetGlow = Math.max(targetGlow, 0.55);
      }

      // Slightly stronger contrast when looking at opaque cortex specimen
      if (this.viewStyle === 'cortex' && (isSelected || isActive || isHovered)) {
        targetFill = Math.min(0.76, targetFill * 1.25);
      }

      const u = patch.material.uniforms;
      u.uFillOpacity.value += (targetFill - u.uFillOpacity.value) * 0.11;
      u.uBorderOpacity.value += (targetBorder - u.uBorderOpacity.value) * 0.11;
      u.uGlow.value += (targetGlow - u.uGlow.value) * 0.11;
      u.uPulse.value = targetPulseVal;

      patch.mesh.visible = u.uFillOpacity.value > 0.004 || u.uBorderOpacity.value > 0.004 || this.showAtlasMap;
    }

    // 2. Deep Sculpted Subcortical Limbic Organs
    for (const [regionId, meshes] of this.subcorticalRegionMeshes.entries()) {
      const isSelected = regionId === this.selectedRegionId;
      const isHovered = regionId === this.hoveredRegionId;
      const isActive = this.activeRegionIds.has(regionId);
      const isCurrentStage = regionId === this.currentStageRegionId;

      for (const m of meshes) {
        const mat = m.material as THREE.MeshPhysicalMaterial;
        let targetIntensity = this.showAtlasMap ? 0.24 : 0.10;
        let targetOpacity = this.viewStyle === 'split' ? 0.42 : this.showAtlasMap ? 0.36 : 0.18;

        if (isActive) {
          targetIntensity = isCurrentStage ? 0.85 + 0.45 * livePulse : 0.50 + 0.22 * slowPulse;
          targetOpacity = isCurrentStage ? 0.90 : 0.72;
        }
        if (isSelected) {
          targetIntensity = 0.92 + 0.35 * slowPulse;
          targetOpacity = 0.94;
        } else if (isHovered) {
          targetIntensity = Math.max(targetIntensity, 0.72);
          targetOpacity = Math.max(targetOpacity, 0.82);
        }

        if (this.viewStyle === 'cortex' && !isSelected && !isActive) {
          targetOpacity = 0.22;
        }

        mat.emissiveIntensity += (targetIntensity - mat.emissiveIntensity) * 0.10;
        mat.opacity += (targetOpacity - mat.opacity) * 0.10;
      }
    }

    // 3. Cerebellum & Brainstem full-organ anatomical highlight
    const highlightHindbrain = (
      regionId: string,
      mat: THREE.MeshPhysicalMaterial,
      baseEmissiveHex: string,
      activeColorHex: string
    ) => {
      const isSelected = regionId === this.selectedRegionId;
      const isHovered = regionId === this.hoveredRegionId;
      const isActive = this.activeRegionIds.has(regionId);
      const isLive = regionId === this.currentStageRegionId;

      const targetEmissive = new THREE.Color(
        isSelected || isActive || isHovered ? activeColorHex : baseEmissiveHex
      );
      mat.emissive.lerp(targetEmissive, 0.10);

      let targetInt = 0.30;
      if (isSelected) targetInt = 0.82 + 0.25 * slowPulse;
      else if (isLive) targetInt = 0.78 + 0.32 * livePulse;
      else if (isActive) targetInt = 0.52 + 0.18 * slowPulse;
      else if (isHovered) targetInt = 0.62;
      mat.emissiveIntensity += (targetInt - mat.emissiveIntensity) * 0.10;
    };

    highlightHindbrain('cerebellum', this.cerebellumMat, '#0c1726', '#60a5fa');
    highlightHindbrain('brainstem', this.brainstemMat, '#0e1a2b', '#e8c47a');

    // Corpus callosum visibility
    const ccMat = this.subcortical.corpusCallosum.material as THREE.MeshPhysicalMaterial;
    const ccTargetOp = this.viewStyle === 'split' ? 0.68 : this.viewStyle === 'connectome' ? 0.20 : 0.26;
    ccMat.opacity += (ccTargetOp - ccMat.opacity) * 0.09;
  }

  private updateProjectedLabels(): void {
    if (!this.showLabels) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const proj = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);

    const isImmersive = document.body.classList.contains('immersive-mode');
    const minX = !isImmersive && width >= 1020 ? 312 : 24;
    const maxX = !isImmersive && width >= 1020 ? width - 384 : width - 24;

    for (const region of BRAIN_REGIONS) {
      const el = this.labelElements.get(region.id);
      if (!el) continue;

      const isActive = this.activeRegionIds.has(region.id);
      const isSelected = this.selectedRegionId === region.id;
      const isHovered = this.hoveredRegionId === region.id;

      const shouldShow =
        isSelected ||
        isHovered ||
        isActive ||
        (this.activeRegionIds.size === 0 &&
          ['pfc', 'm1', 's1', 'v1', 'hippocampus', 'amygdala', 'cerebellum'].includes(region.id));

      if (!shouldShow) {
        el.classList.remove('visible');
        continue;
      }

      proj.set(region.position[0], region.position[1], region.position[2]);
      // Shift right-hemisphere labels cleanly along with split cutaway
      if (region.position[0] > 0.35 && this.rightSplitProgress > 0.01) {
        proj.x += this.rightSplitProgress * 1.48;
      }
      proj.applyMatrix4(this.brainRoot.matrixWorld);

      const toPoint = proj.clone().sub(this.camera.position);
      if (toPoint.dot(camDir) < 0) {
        el.classList.remove('visible');
        continue;
      }

      proj.project(this.camera);
      const x = (proj.x * 0.5 + 0.5) * width;
      const y = (-proj.y * 0.5 + 0.5) * height;

      if (x < minX || x > maxX || y < 74 || y > height - 86) {
        el.classList.remove('visible');
        continue;
      }

      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -135%)`;
      el.classList.add('visible');
      el.classList.toggle('is-selected', isSelected);
      el.classList.toggle('is-active', isActive && !isSelected);
    }
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    this.brainRoot.position.y = Math.sin(elapsed * 0.9) * 0.04;
    this.ambientStars.rotation.y = elapsed * 0.012;

    // Smooth hemisphere split-cutaway interpolation (keeping right cortical territory patches synced!)
    const splitGoal = this.viewStyle === 'split' ? 1 : 0;
    this.rightSplitProgress += (splitGoal - this.rightSplitProgress) * 0.085;
    const splitOffset = this.rightSplitProgress * 1.48;
    const splitRot = this.rightSplitProgress * 0.16;

    this.rightHemi.position.x = splitOffset;
    this.rightHemiRim.position.x = splitOffset;
    this.rightCorticalGroup.position.x = splitOffset;
    this.rightHemi.rotation.y = splitRot;
    this.rightHemiRim.rotation.y = splitRot;
    this.rightCorticalGroup.rotation.y = splitRot;

    this.coreLight.color.lerp(this.targetCoreColor, 0.06);
    this.rimMat.uniforms.uColor.value.lerp(this.targetCoreColor, 0.045);
    this.rimLight.color.lerp(this.targetCoreColor, 0.04);
    this.coreLight.intensity = 1.9 + 0.4 * Math.sin(elapsed * 2.4);

    if (this.camGoalPos && this.camGoalTarget) {
      this.camera.position.lerp(this.camGoalPos, 0.095);
      this.controls.target.lerp(this.camGoalTarget, 0.105);
      if (
        this.camera.position.distanceTo(this.camGoalPos) < 0.03 &&
        this.controls.target.distanceTo(this.camGoalTarget) < 0.02
      ) {
        this.camGoalPos = null;
        this.camGoalTarget = null;
      }
    }

    this.controls.autoRotate = this.autoRotate && !this.camGoalPos;
    this.controls.update();

    const pulseState = this.pathways.update(dt, elapsed, this.speedMultiplier, this.playing);
    this.currentStageRegionId = pulseState.stageRegionId;
    if (pulseState.stageIndex !== this.lastReportedStage) {
      this.lastReportedStage = pulseState.stageIndex;
      this.callbacks.onStageChange(pulseState.stageIndex);
    }

    this.updateAnatomicalRegionHighlights(elapsed);
    this.brainRoot.updateMatrixWorld();
    this.updateProjectedLabels();

    this.composer.render();
  };

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
