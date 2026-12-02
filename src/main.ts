import './style.css';
import {
  BRAIN_REGIONS,
  EMOTION_PROFILES,
  NEURAL_PATHWAYS,
  REGION_MAP,
  type BrainRegion,
  type EmotionProfile,
  type NeuralPathway,
} from './data/neuroscience';
import { BrainScene, type ViewStyle } from './engine/BrainScene';
import { EEGOscilloscope } from './ui/eegCanvas';
import { NeuralSoundscape } from './ui/ambientAudio';

type AppMode = 'anatomy' | 'pathways' | 'emotions';

class CerebraApp {
  private readonly scene: BrainScene;
  private readonly eeg = new EEGOscilloscope();
  private readonly sound = new NeuralSoundscape();

  private mode: AppMode = 'pathways';
  private activeRegionId: string = 'pfc';
  private activePathwayId: string = 'vision';
  private activeEmotionId: string = 'joy';
  private playing = true;
  private showLabels = true;
  private showAtlasMap = false;
  private autoRotate = true;
  private liveStageIndex = 0;

  // DOM References
  private readonly leftKicker = document.getElementById('left-panel-kicker')!;
  private readonly leftTitle = document.getElementById('left-panel-title')!;
  private readonly leftList = document.getElementById('left-list')!;
  private readonly inspectorContent = document.getElementById('inspector-content')!;
  private readonly atmosphere = document.getElementById('emotion-atmosphere')!;
  private readonly tooltip = document.getElementById('region-tooltip')!;
  private readonly tooltipName = this.tooltip.querySelector('.tooltip-name')!;
  private readonly tooltipLatin = this.tooltip.querySelector('.tooltip-latin')!;
  private readonly hint = document.getElementById('interaction-hint')!;
  private readonly atlasBtn = document.getElementById('btn-atlas')!;

  constructor() {
    const viewport = document.getElementById('viewport-container')!;
    const canvas = document.getElementById('brain-canvas') as HTMLCanvasElement;
    const labelsLayer = document.getElementById('labels-layer')!;

    this.scene = new BrainScene(viewport, canvas, labelsLayer, {
      onRegionSelect: (regionId) => this.handleDirectRegionSelect(regionId),
      onRegionHover: (regionId, x, y) => this.handleRegionHover(regionId, x, y),
      onStageChange: (stageIdx) => this.handleLiveStageUpdate(stageIdx),
    });

    this.bindControls();

    // Support URL hash presets (great for sharing specific views & screenshots!)
    this.applyInitialStateFromHash();
    window.addEventListener('hashchange', () => this.applyInitialStateFromHash());

    // Auto-fade interaction hint after user starts interacting
    window.setTimeout(() => this.hint.classList.add('faded'), 8500);
    canvas.addEventListener('pointerdown', () => this.hint.classList.add('faded'), { once: true });
  }

  private applyInitialStateFromHash(): void {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const mode = params.get('mode') as AppMode | null;
    const id = params.get('id');
    const view = params.get('view') as ViewStyle | null;

    if (view && ['translucent', 'split', 'connectome', 'cortex'].includes(view)) {
      this.setViewStyle(view);
    }

    if (mode === 'emotions') {
      if (id && EMOTION_PROFILES.some((e) => e.id === id)) this.activeEmotionId = id;
      this.setMode('emotions');
    } else if (mode === 'anatomy') {
      if (id && REGION_MAP.has(id)) this.activeRegionId = id;
      this.setMode('anatomy');
    } else {
      if (id && NEURAL_PATHWAYS.some((p) => p.id === id)) this.activePathwayId = id;
      this.setMode('pathways');
    }

    if (params.get('atlas') === '1') {
      this.setAtlasMap(true);
    }

    if (params.get('snap') === '1') {
      this.scene.snapToGoal();
    }
  }

  private setAtlasMap(enabled: boolean): void {
    this.showAtlasMap = enabled;
    this.atlasBtn.classList.toggle('active', enabled);
    this.scene.setAtlasOverview(enabled);
  }

  private bindControls(): void {
    // Top Mode Tabs
    document.querySelectorAll<HTMLButtonElement>('.mode-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.mode as AppMode;
        if (nextMode) this.setMode(nextMode);
      });
    });

    // View Style Buttons
    document.querySelectorAll<HTMLButtonElement>('.view-modes .dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const style = btn.dataset.view as ViewStyle;
        if (style) this.setViewStyle(style);
      });
    });

    // Play / Pause
    const playPauseBtn = document.getElementById('btn-play-pause')!;
    const iconPause = document.getElementById('icon-pause')!;
    const iconPlay = document.getElementById('icon-play')!;
    playPauseBtn.addEventListener('click', () => {
      this.playing = !this.playing;
      this.scene.setPlaying(this.playing);
      this.eeg.setPlaying(this.playing);
      iconPause.classList.toggle('hidden', !this.playing);
      iconPlay.classList.toggle('hidden', this.playing);
    });

    // Speed Slider
    const speedSlider = document.getElementById('speed-slider') as HTMLInputElement;
    const speedValue = document.getElementById('speed-value')!;
    speedSlider.addEventListener('input', () => {
      const v = parseFloat(speedSlider.value);
      speedValue.textContent = `${v.toFixed(1)}×`;
      this.scene.setSpeed(v);
    });

    // Full Cortical Region Shape Map Toggle
    this.atlasBtn.addEventListener('click', () => {
      this.setAtlasMap(!this.showAtlasMap);
    });

    // Labels Toggle
    const labelsBtn = document.getElementById('btn-labels')!;
    labelsBtn.addEventListener('click', () => {
      this.showLabels = !this.showLabels;
      labelsBtn.classList.toggle('active', this.showLabels);
      this.scene.setShowLabels(this.showLabels);
    });

    // Auto-Rotate Toggle
    const rotateBtn = document.getElementById('btn-autorotate')!;
    rotateBtn.addEventListener('click', () => {
      this.autoRotate = !this.autoRotate;
      rotateBtn.classList.toggle('active', this.autoRotate);
      this.scene.setAutoRotate(this.autoRotate);
    });

    // Reset Camera
    document.getElementById('btn-reset-cam')!.addEventListener('click', () => {
      this.scene.resetCamera();
    });

    // Soundscape Toggle
    const soundBtn = document.getElementById('btn-sound')!;
    soundBtn.addEventListener('click', () => {
      const on = this.sound.toggle();
      soundBtn.setAttribute('aria-pressed', String(on));
      if (on) {
        this.sound.setMood(this.mode === 'emotions' ? this.activeEmotionId : 'default');
      }
    });

    // Immersive Observation Mode Toggle
    const panelsBtn = document.getElementById('btn-toggle-panels')!;
    panelsBtn.addEventListener('click', () => {
      const immersive = document.body.classList.toggle('immersive-mode');
      panelsBtn.setAttribute('aria-pressed', String(immersive));
    });
  }

  private setViewStyle(style: ViewStyle): void {
    this.scene.applyViewStyle(style);
    document.querySelectorAll<HTMLButtonElement>('.view-modes .dock-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === style);
    });
  }

  public setMode(mode: AppMode): void {
    this.mode = mode;

    document.querySelectorAll<HTMLButtonElement>('.mode-tab').forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (mode === 'anatomy') {
      this.leftKicker.textContent = 'ANATOMICAL ATLAS · 18 REGIONS';
      this.leftTitle.textContent = '대뇌 · 변연계 · 심부 구조';
      this.atmosphere.style.boxShadow = 'none';
      this.sound.setMood('default');
      this.setAtlasMap(true);
      this.renderAnatomyList();
      this.selectRegion(this.activeRegionId);
    } else if (mode === 'pathways') {
      this.leftKicker.textContent = 'NEURAL PATHWAYS';
      this.leftTitle.textContent = '감각 · 기억 · 판단 회로';
      this.atmosphere.style.boxShadow = 'none';
      this.sound.setMood('default');
      this.setAtlasMap(false);
      this.renderPathwayList();
      this.selectPathway(this.activePathwayId);
    } else {
      this.leftKicker.textContent = 'AFFECTIVE NEUROSCIENCE';
      this.leftTitle.textContent = '인생의 희노애락 · 감정 회로';
      this.setAtlasMap(false);
      this.renderEmotionList();
      this.selectEmotion(this.activeEmotionId);
    }
  }

  private handleDirectRegionSelect(regionId: string): void {
    if (!REGION_MAP.has(regionId)) return;
    this.activeRegionId = regionId;
    if (this.mode !== 'anatomy') {
      this.setMode('anatomy');
    } else {
      this.selectRegion(regionId);
    }
  }

  private handleRegionHover(regionId: string | null, x: number, y: number): void {
    if (!regionId) {
      this.tooltip.classList.add('hidden');
      return;
    }
    const reg = REGION_MAP.get(regionId);
    if (!reg) return;
    this.tooltipName.textContent = reg.nameKo;
    this.tooltipLatin.textContent = reg.nameEn;
    this.tooltip.style.left = `${x}px`;
    this.tooltip.style.top = `${y}px`;
    this.tooltip.classList.remove('hidden');
  }

  private handleLiveStageUpdate(stageIdx: number): void {
    this.liveStageIndex = stageIdx;
    const stageEls = this.inspectorContent.querySelectorAll<HTMLElement>('.stage-item');
    stageEls.forEach((el, idx) => {
      el.classList.toggle('is-live', idx === stageIdx);
    });
  }

  /* =========================================================
     1. ANATOMY ATLAS MODE
     ========================================================= */
  private renderAnatomyList(): void {
    const groups: { key: BrainRegion['category']; label: string }[] = [
      { key: 'cortex', label: '대뇌 신피질 · Cortex' },
      { key: 'limbic', label: '변연계 · Limbic System' },
      { key: 'subcortical', label: '심부 피질하 · Subcortical' },
      { key: 'hindbrain', label: '후뇌 · Cerebellum & Brainstem' },
    ];

    this.leftList.innerHTML = groups
      .map((g) => {
        const items = BRAIN_REGIONS.filter((r) => r.category === g.key);
        return `
          <div class="group-heading">${g.label}</div>
          ${items
            .map(
              (r) => `
            <button type="button" class="selector-item ${r.id === this.activeRegionId ? 'active' : ''}" data-id="${r.id}">
              <span class="item-swatch" style="background:${r.color}"></span>
              <div class="item-meta">
                <div class="item-name">${r.nameKo}</div>
                <div class="item-sub">${r.nameEn}</div>
              </div>
            </button>
          `
            )
            .join('')}
        `;
      })
      .join('');

    this.leftList.querySelectorAll<HTMLButtonElement>('.selector-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.id) this.selectRegion(btn.dataset.id);
      });
    });
  }

  private selectRegion(regionId: string): void {
    const reg = REGION_MAP.get(regionId);
    if (!reg) return;
    this.activeRegionId = regionId;

    this.leftList.querySelectorAll<HTMLButtonElement>('.selector-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === regionId);
    });

    this.scene.focusRegion(regionId);
    this.eeg.detach();

    // Find pathways & emotions involving this region for seamless cross-exploration
    const relatedPathways = NEURAL_PATHWAYS.filter((p) => p.activeRegions.includes(regionId));
    const relatedEmotions = EMOTION_PROFILES.filter((e) => e.activeRegions.includes(regionId));

    this.inspectorContent.innerHTML = `
      <div class="insp-kicker-row">
        <span class="insp-kicker">${reg.categoryKo}</span>
        ${reg.brodmann ? `<span class="insp-metric">${reg.brodmann}</span>` : ''}
      </div>
      <div class="insp-title">${reg.nameKo}</div>
      <div class="insp-latin">${reg.nameEn}</div>
      <p class="insp-desc">${reg.summary}</p>

      <div class="insp-section">
        <div class="insp-section-title"><span>핵심 신경 기능</span></div>
        <ul class="fn-list">
          ${reg.functions.map((f) => `<li>${f}</li>`).join('')}
        </ul>
      </div>

      <div class="insp-section">
        <div class="insp-section-title"><span>주요 신경전달물질</span></div>
        <div class="chip-row">
          ${reg.neurotransmitters
            .map(
              (nt) =>
                `<span class="region-chip" style="cursor:default"><span class="pin-dot" style="background:${reg.color}"></span>${nt}</span>`
            )
            .join('')}
        </div>
      </div>

      <div class="insp-section">
        <div class="insp-section-title"><span>뇌과학 인사이트</span></div>
        <div class="fact-note">${reg.funFact}</div>
      </div>

      ${
        relatedPathways.length > 0 || relatedEmotions.length > 0
          ? `
        <div class="insp-section">
          <div class="insp-section-title"><span>연결된 신경 회로 탐색</span></div>
          <div class="chip-row">
            ${relatedPathways
              .map(
                (p) => `
              <button type="button" class="region-chip jump-pathway" data-id="${p.id}">
                <span class="pin-dot" style="background:${p.color}"></span>${p.nameKo}
              </button>
            `
              )
              .join('')}
            ${relatedEmotions
              .map(
                (e) => `
              <button type="button" class="region-chip jump-emotion" data-id="${e.id}">
                <span class="pin-dot" style="background:${e.color}"></span>${e.hanja} · ${e.nameKo.replace(/^.*·\s*/, '')}
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      `
          : ''
      }
    `;

    this.inspectorContent.querySelectorAll<HTMLButtonElement>('.jump-pathway').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.id) {
          this.activePathwayId = btn.dataset.id;
          this.setMode('pathways');
        }
      });
    });

    this.inspectorContent.querySelectorAll<HTMLButtonElement>('.jump-emotion').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.id) {
          this.activeEmotionId = btn.dataset.id;
          this.setMode('emotions');
        }
      });
    });
  }

  /* =========================================================
     2. SENSORY, MEMORY & JUDGMENT PATHWAYS MODE
     ========================================================= */
  private renderPathwayList(): void {
    const groups: { key: NeuralPathway['category']; label: string }[] = [
      { key: 'sensory', label: '감각 · 지각 회로 (Sensory)' },
      { key: 'cognition', label: '기억 · 판단 회로 (Cognition)' },
    ];

    this.leftList.innerHTML = groups
      .map((g) => {
        const items = NEURAL_PATHWAYS.filter((p) => p.category === g.key);
        return `
          <div class="group-heading">${g.label}</div>
          ${items
            .map(
              (p) => `
            <button type="button" class="selector-item ${p.id === this.activePathwayId ? 'active' : ''}" data-id="${p.id}">
              <span class="item-swatch" style="background:${p.color}"></span>
              <div class="item-meta">
                <div class="item-name">${p.nameKo}</div>
                <div class="item-sub">${p.tagline}</div>
                <div class="item-badge">전달 지연 ${p.totalLatencyMs} · ${p.stages.length}단계</div>
              </div>
            </button>
          `
            )
            .join('')}
        `;
      })
      .join('');

    this.leftList.querySelectorAll<HTMLButtonElement>('.selector-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.id) this.selectPathway(btn.dataset.id);
      });
    });
  }

  private selectPathway(pathwayId: string): void {
    const pathway = NEURAL_PATHWAYS.find((p) => p.id === pathwayId);
    if (!pathway) return;
    this.activePathwayId = pathwayId;

    this.leftList.querySelectorAll<HTMLButtonElement>('.selector-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === pathwayId);
    });

    this.scene.setCircuit({
      tracts: pathway.tracts,
      activeRegions: pathway.activeRegions,
      stageRegions: pathway.stages.map((s) => s.regionId),
      color: pathway.color,
      secondaryColor: pathway.secondaryColor,
      motionMode: 'flow',
      cameraPos: pathway.cameraPos,
      cameraTarget: pathway.cameraTarget,
    });

    this.inspectorContent.innerHTML = `
      <div class="insp-kicker-row">
        <span class="insp-kicker">${pathway.categoryKo}</span>
        <span class="insp-metric">총 전달 ${pathway.totalLatencyMs}</span>
      </div>
      <div class="insp-title">${pathway.nameKo}</div>
      <div class="insp-latin">${pathway.nameEn}</div>
      <p class="insp-desc">${pathway.description}</p>

      <div class="insp-section">
        <div class="insp-section-title">
          <span>실시간 뇌파 공명 (EEG)</span>
          <span>${pathway.eegBand}</span>
        </div>
        <div class="eeg-box">
          <div class="eeg-meta">
            <span>CORTICAL OSCILLATION</span>
            <span>~${pathway.eegHz} Hz</span>
          </div>
          <canvas id="eeg-canvas"></canvas>
        </div>
      </div>

      <div class="insp-section">
        <div class="insp-section-title">
          <span>신경 신호 전달 단계 (실시간 동기화)</span>
        </div>
        <div class="stage-list">
          ${pathway.stages
            .map(
              (s, i) => `
            <div class="stage-item ${i === this.liveStageIndex ? 'is-live' : ''}" data-region="${s.regionId}">
              <div class="stage-head">
                <span class="stage-label">${s.labelKo}</span>
                <span class="stage-time">${s.timeMs}</span>
              </div>
              <p class="stage-detail">${s.detail}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="insp-section">
        <div class="insp-section-title"><span>활성 참여 영역 (클릭하여 해부 보기)</span></div>
        <div class="chip-row">
          ${pathway.activeRegions
            .map((rid) => {
              const r = REGION_MAP.get(rid);
              if (!r) return '';
              return `
                <button type="button" class="region-chip jump-region" data-id="${r.id}">
                  <span class="pin-dot" style="background:${r.color}"></span>${r.nameKo}
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    this.bindInspectorRegionLinks();

    const eegCanvas = document.getElementById('eeg-canvas') as HTMLCanvasElement | null;
    if (eegCanvas) {
      this.eeg.configure({
        hz: pathway.eegHz,
        amplitude: pathway.eegAmplitude,
        color: pathway.color,
        secondaryColor: pathway.secondaryColor,
      });
      this.eeg.attach(eegCanvas);
    }
  }

  /* =========================================================
     3. EMOTIONS OF LIFE (희노애락) MODE
     ========================================================= */
  private renderEmotionList(): void {
    const groups: { key: EmotionProfile['group']; label: string }[] = [
      { key: 'core', label: '희노애락 · 핵심 감정 (喜怒哀樂)' },
      { key: 'life', label: '인생의 깊은 순간 (Life Moments)' },
    ];

    this.leftList.innerHTML = groups
      .map((g) => {
        const items = EMOTION_PROFILES.filter((e) => e.group === g.key);
        return `
          <div class="group-heading">${g.label}</div>
          ${items
            .map(
              (e) => `
            <button type="button" class="selector-item ${e.id === this.activeEmotionId ? 'active' : ''}" data-id="${e.id}">
              <span class="item-hanja" style="color:${e.color}">${e.hanja}</span>
              <div class="item-meta">
                <div class="item-name">${e.nameKo}</div>
                <div class="item-sub">${e.poeticTitle}</div>
                <div class="item-badge">${e.eegBand}</div>
              </div>
            </button>
          `
            )
            .join('')}
        `;
      })
      .join('');

    this.leftList.querySelectorAll<HTMLButtonElement>('.selector-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.id) this.selectEmotion(btn.dataset.id);
      });
    });
  }

  private selectEmotion(emotionId: string): void {
    const emotion = EMOTION_PROFILES.find((e) => e.id === emotionId);
    if (!emotion) return;
    this.activeEmotionId = emotionId;

    this.leftList.querySelectorAll<HTMLButtonElement>('.selector-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === emotionId);
    });

    // Map each emotion to its bespoke neurotransmitter particle choreography
    const motionMap: Record<string, 'rise' | 'surge' | 'drift' | 'harmony' | 'flow'> = {
      joy: 'rise',
      anger: 'surge',
      sorrow: 'drift',
      pleasure: 'harmony',
      love: 'rise',
      awe: 'harmony',
    };

    // Soft emotional aura around viewport edge
    this.atmosphere.style.boxShadow = `inset 0 0 150px ${emotion.ambientTint}`;
    this.sound.setMood(emotion.id);

    this.scene.setCircuit({
      tracts: emotion.tracts,
      activeRegions: emotion.activeRegions,
      stageRegions: emotion.stages.map((s) => s.regionId),
      color: emotion.color,
      secondaryColor: emotion.secondaryColor,
      motionMode: motionMap[emotion.id] ?? 'flow',
      cameraPos: emotion.cameraPos,
      cameraTarget: emotion.cameraTarget,
    });

    this.inspectorContent.innerHTML = `
      <div class="insp-kicker-row">
        <span class="insp-kicker" style="color:${emotion.color}">EMOTIONAL CIRCUIT</span>
        <span class="insp-metric">심박 ${emotion.heartRateBpm}</span>
      </div>
      <div class="insp-title-row">
        <span class="insp-hanja-lg" style="color:${emotion.color}">${emotion.hanja}</span>
        <div>
          <div class="insp-title">${emotion.nameKo}</div>
          <div class="insp-latin">${emotion.nameEn}</div>
        </div>
      </div>

      <blockquote class="poetic-quote" style="border-left-color:${emotion.color}">
        ${emotion.poeticQuote}
      </blockquote>

      <p class="insp-desc">${emotion.neuroscience}</p>

      <div class="insp-section">
        <div class="insp-section-title">
          <span>신경전달물질 · 호르몬 스펙트럼</span>
        </div>
        <div class="nt-list">
          ${emotion.neurotransmitters
            .map(
              (nt) => `
            <div>
              <div class="nt-row-top">
                <span><span class="nt-name">${nt.nameKo}</span><span class="nt-en">${nt.nameEn}</span></span>
                <span class="nt-val">${nt.level}%</span>
              </div>
              <div class="nt-track">
                <div class="nt-fill" style="width:${nt.level}%; background:${nt.color}"></div>
              </div>
              <div class="nt-role">${nt.role}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="insp-section">
        <div class="insp-section-title">
          <span>감정 뇌파 파동 (EEG)</span>
          <span>${emotion.eegBand}</span>
        </div>
        <div class="eeg-box">
          <div class="eeg-meta">
            <span>AFFECTIVE RESONANCE</span>
            <span>${emotion.eegHz} Hz</span>
          </div>
          <canvas id="eeg-canvas"></canvas>
        </div>
      </div>

      <div class="insp-section">
        <div class="insp-section-title">
          <span>뇌 속 감정 처리 단계</span>
        </div>
        <div class="stage-list">
          ${emotion.stages
            .map(
              (s, i) => `
            <div class="stage-item ${i === this.liveStageIndex ? 'is-live' : ''}" data-region="${s.regionId}">
              <div class="stage-head">
                <span class="stage-label">${s.labelKo}</span>
                <span class="stage-time">${s.timeMs}</span>
              </div>
              <p class="stage-detail">${s.detail}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="insp-section">
        <div class="insp-section-title"><span>핵심 관여 부위</span></div>
        <div class="chip-row">
          ${emotion.activeRegions
            .map((rid) => {
              const r = REGION_MAP.get(rid);
              if (!r) return '';
              return `
                <button type="button" class="region-chip jump-region" data-id="${r.id}">
                  <span class="pin-dot" style="background:${r.color}"></span>${r.nameKo}
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    this.bindInspectorRegionLinks();

    const eegCanvas = document.getElementById('eeg-canvas') as HTMLCanvasElement | null;
    if (eegCanvas) {
      this.eeg.configure({
        hz: emotion.eegHz,
        amplitude: emotion.eegAmplitude,
        color: emotion.color,
        secondaryColor: emotion.secondaryColor,
      });
      this.eeg.attach(eegCanvas);
    }
  }

  private bindInspectorRegionLinks(): void {
    this.inspectorContent.querySelectorAll<HTMLButtonElement>('.jump-region').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.id) this.handleDirectRegionSelect(btn.dataset.id);
      });
    });

    this.inspectorContent.querySelectorAll<HTMLElement>('.stage-item').forEach((el) => {
      el.addEventListener('click', () => {
        const rid = el.dataset.region;
        if (!rid) return;
        const reg = REGION_MAP.get(rid);
        if (reg) {
          this.scene.flyTo(reg.cameraOffset, [
            reg.position[0] * 0.3,
            reg.position[1] * 0.3,
            reg.position[2] * 0.3,
          ]);
        }
      });
    });
  }
}

new CerebraApp();
