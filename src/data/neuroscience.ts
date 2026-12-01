export type Vec3Tuple = [number, number, number];

export type RegionCategory = 'cortex' | 'limbic' | 'subcortical' | 'hindbrain';

export interface BrainRegion {
  id: string;
  nameKo: string;
  nameEn: string;
  brodmann?: string;
  category: RegionCategory;
  categoryKo: string;
  position: Vec3Tuple;
  mirror?: boolean;
  radius: number;
  color: string;
  summary: string;
  functions: string[];
  neurotransmitters: string[];
  funFact: string;
  cameraOffset: Vec3Tuple;
}

export interface PathwayStage {
  regionId: string;
  labelKo: string;
  timeMs: string;
  detail: string;
}

export interface PathwayTract {
  from: Vec3Tuple;
  to: Vec3Tuple;
  control?: Vec3Tuple;
  stageIndex: number;
}

export interface NeuralPathway {
  id: string;
  category: 'sensory' | 'cognition';
  categoryKo: string;
  nameKo: string;
  nameEn: string;
  tagline: string;
  color: string;
  secondaryColor: string;
  totalLatencyMs: string;
  eegBand: string;
  eegHz: number;
  eegAmplitude: number;
  description: string;
  stages: PathwayStage[];
  tracts: PathwayTract[];
  activeRegions: string[];
  cameraPos: Vec3Tuple;
  cameraTarget: Vec3Tuple;
}

export interface NeurotransmitterLevel {
  nameKo: string;
  nameEn: string;
  level: number; // 0 to 100
  color: string;
  role: string;
}

export interface EmotionProfile {
  id: string;
  hanja: string;
  group: 'core' | 'life';
  nameKo: string;
  nameEn: string;
  poeticTitle: string;
  poeticQuote: string;
  color: string;
  secondaryColor: string;
  ambientTint: string;
  eegBand: string;
  eegHz: number;
  eegAmplitude: number;
  pulseSpeed: number;
  heartRateBpm: string;
  summary: string;
  neuroscience: string;
  activeRegions: string[];
  stages: PathwayStage[];
  tracts: PathwayTract[];
  neurotransmitters: NeurotransmitterLevel[];
  cameraPos: Vec3Tuple;
  cameraTarget: Vec3Tuple;
}

/**
 * 18 Scientifically Mapped Brain Regions
 * Coordinate Space: +Z Anterior (Frontal), -Z Posterior (Occipital),
 * +Y Superior (Parietal Crown), -Y Inferior (Brainstem), +X Right, -X Left
 */
export const BRAIN_REGIONS: BrainRegion[] = [
  {
    id: 'pfc',
    nameKo: '전전두엽 피질',
    nameEn: 'Prefrontal Cortex (dlPFC / mPFC)',
    brodmann: 'BA 9, 10, 46',
    category: 'cortex',
    categoryKo: '대뇌 신피질',
    position: [-0.62, 0.36, 1.56],
    mirror: true,
    radius: 0.44,
    color: '#e8c47a',
    summary: '인간 고유의 이성적 판단, 미래 예측, 감정 조절 및 도덕적 의사결정을 총괄하는 뇌의 지휘자입니다.',
    functions: ['작업기억 유지 및 논리적 추론', '편도체의 충동적 감정 반응 억제·조절', '장기 목표 수립 및 결과 시뮬레이션'],
    neurotransmitters: ['도파민', '노르에피네프린', '글루탐산'],
    funFact: '전전두엽은 인간 뇌에서 가장 늦게(만 25세 전후) 완전히 성숙하며, 대뇌 피질 면적의 약 30%를 차지합니다.',
    cameraOffset: [-2.8, 1.4, 4.4],
  },
  {
    id: 'ofc',
    nameKo: '안와전두피질',
    nameEn: 'Orbitofrontal Cortex (OFC)',
    brodmann: 'BA 11, 47',
    category: 'cortex',
    categoryKo: '대뇌 신피질',
    position: [0.46, -0.26, 1.38],
    mirror: true,
    radius: 0.34,
    color: '#f5b971',
    summary: '보상의 주관적 가치와 쾌락의 깊이를 평가하고, 사회적 맥락에 맞는 선택을 조율합니다.',
    functions: ['감각적 쾌감과 보상 가치 계산', '후회와 기대의 감정적 비교', '사회적 규범에 따른 행동 유연성'],
    neurotransmitters: ['세로토닌', '도파민', '엔도르핀'],
    funFact: '맛있는 음식의 풍미나 아름다운 음악을 들을 때의 ‘주관적 황홀함’이 바로 안와전두피질에서 계산됩니다.',
    cameraOffset: [2.8, -0.2, 4.2],
  },
  {
    id: 'm1',
    nameKo: '일차운동피질',
    nameEn: 'Primary Motor Cortex (M1)',
    brodmann: 'BA 4',
    category: 'cortex',
    categoryKo: '대뇌 신피질',
    position: [-0.88, 1.18, 0.16],
    mirror: true,
    radius: 0.36,
    color: '#fb923c',
    summary: '중심고랑 앞쪽에서 손가락의 섬세한 움직임부터 표정, 보행까지 모든 수의 운동 명령을 내려보냅니다.',
    functions: ['근육 수축 강도와 방향의 정밀 제어', '피질척수로를 통한 운동 신호 하행 전달', '운동 호문쿨루스 신체 지도 형성'],
    neurotransmitters: ['글루탐산', '아세틸콜린'],
    funFact: '손과 입술·혀를 담당하는 운동피질 영역은 몸통 전체보다 훨씬 넓어 인간만의 도구 사용과 언어를 가능케 합니다.',
    cameraOffset: [-3.4, 2.8, 2.2],
  },
  {
    id: 's1',
    nameKo: '일차체성감각피질',
    nameEn: 'Primary Somatosensory Cortex (S1)',
    brodmann: 'BA 1, 2, 3',
    category: 'cortex',
    categoryKo: '대뇌 신피질',
    position: [-0.92, 1.14, -0.26],
    mirror: true,
    radius: 0.36,
    color: '#38bdf8',
    summary: '피부에 닿는 바람, 온기, 압력, 통증 및 관절의 위치 감각을 가장 먼저 지도화하여 지각합니다.',
    functions: ['촉각·진동·압력·온도 감각의 정밀 해독', '신체 부위별 감각 지도(호문쿨루스) 유지', '고유수용감각을 통한 자세 인식'],
    neurotransmitters: ['글루탐산', 'GABA'],
    funFact: '누군가 손을 잡을 때의 부드러운 온기는 C-촉각 섬유를 통해 S1뿐 아니라 뇌섬엽의 감정 회로까지 동시에 울립니다.',
    cameraOffset: [-3.6, 2.5, -1.2],
  },
  {
    id: 'ppc',
    nameKo: '두정연합피질',
    nameEn: 'Posterior Parietal Cortex (PPC)',
    brodmann: 'BA 5, 7',
    category: 'cortex',
    categoryKo: '대뇌 신피질',
    position: [0.88, 0.92, -0.96],
    mirror: true,
    radius: 0.38,
    color: '#60a5fa',
    summary: '시각·촉각·청각 정보를 3차원 공간 좌표계로 통합해 세상과 나 사이의 거리를 계산합니다.',
    functions: ['다감각 정보 통합 및 3D 공간 인지', '시선과 주의 집중(Attention) 방향 제어', '물체를 잡기 위한 손-눈 협응 계산'],
    neurotransmitters: ['아세틸콜린', '글루탐산'],
    funFact: '눈을 감고도 코끝을 정확히 만질 수 있는 이유는 두정연합피질이 실시간 신체 3D 모델을 갱신하기 때문입니다.',
    cameraOffset: [3.6, 2.2, -2.8],
  },
  {
    id: 'v1',
    nameKo: '일차시각피질',
    nameEn: 'Primary Visual Cortex (V1)',
    brodmann: 'BA 17',
    category: 'cortex',
    categoryKo: '대뇌 신피질',
    position: [0.38, -0.04, -1.94],
    mirror: true,
    radius: 0.42,
    color: '#22d3ee',
    summary: '후두엽 끝에 자리하여 망막에서 들어온 빛을 윤곽선, 색채, 깊이, 움직임으로 분해하고 재조립합니다.',
    functions: ['빛의 명암·방향성·색채 신호 1차 분석', '양안 시차를 통한 3차원 깊이감 추출', '복측(무엇)·배측(어디) 시각 경로로 정보 분배'],
    neurotransmitters: ['글루탐산', 'GABA'],
    funFact: '대뇌 피질 전체 뉴런의 약 25~30%가 시각 처리에 관여할 만큼 인간은 압도적인 시각 중심 생명체입니다.',
    cameraOffset: [2.2, 0.8, -4.8],
  },
  {
    id: 'a1',
    nameKo: '일차청각피질',
    nameEn: 'Primary Auditory Cortex (A1)',
    brodmann: 'BA 41, 42',
    category: 'cortex',
    categoryKo: '대뇌 신피질',
    position: [-1.38, -0.08, -0.22],
    mirror: true,
    radius: 0.32,
    color: '#34d399',
    summary: '측두엽 상단에서 공기의 진동을 주파수(음높이), 음색, 리듬의 음악적·언어적 패턴으로 변환합니다.',
    functions: ['주파수 지도(Tonotopic Map) 기반 음높이 분석', '말소리의 음소 구분 및 시간적 리듬 해독', '소리의 방향과 거리 공간 추적'],
    neurotransmitters: ['글루탐산', 'GABA'],
    funFact: '피아노 건반처럼 일차청각피질에도 저음에서 고음까지 주파수 순서대로 뉴런들이 가지런히 배열되어 있습니다.',
    cameraOffset: [-4.6, 0.5, -0.6],
  },
  {
    id: 'broca',
    nameKo: '브로카 영역',
    nameEn: "Broca's Area",
    brodmann: 'BA 44, 45',
    category: 'cortex',
    categoryKo: '언어 피질',
    position: [-1.26, 0.14, 0.78],
    mirror: false,
    radius: 0.30,
    color: '#fbbf24',
    summary: '머릿속 생각과 감정을 문법적 구조와 정교한 발성 운동 계획으로 엮어 언어로 표현합니다.',
    functions: ['문장 구조화 및 문법적 구문 생성', '입술·혀·성대의 발화 운동 순서 조율', '내면의 독백(Inner Speech) 생성'],
    neurotransmitters: ['도파민', '글루탐산'],
    funFact: '수어(수화)를 사용하는 사람에게서도 음성 언어와 똑같이 브로카 영역이 활성화됩니다.',
    cameraOffset: [-4.4, 0.8, 2.2],
  },
  {
    id: 'wernicke',
    nameKo: '베르니케 영역',
    nameEn: "Wernicke's Area",
    brodmann: 'BA 22',
    category: 'cortex',
    categoryKo: '언어 피질',
    position: [-1.32, 0.08, -0.84],
    mirror: false,
    radius: 0.32,
    color: '#2dd4bf',
    summary: '들리거나 읽은 단어 속에서 맥락과 의미를 해석하여 언어에 생명을 불어넣습니다.',
    functions: ['음성·문자 언어의 의미론적 이해', '기억 저장소와 어휘 연결', '궁상다발(Arcuate Fasciculus)을 통해 브로카 영역과 소통'],
    neurotransmitters: ['글루탐산', '아세틸콜린'],
    funFact: '타인의 말을 듣는 순간 베르니케 영역은 0.2초 이내에 수많은 어휘 후보 가운데 정확한 의미를 골라냅니다.',
    cameraOffset: [-4.5, 0.7, -2.0],
  },
  {
    id: 'acc',
    nameKo: '전대상피질',
    nameEn: 'Anterior Cingulate Cortex (ACC)',
    brodmann: 'BA 24, 32, 25',
    category: 'limbic',
    categoryKo: '변연계 · 감정 다리',
    position: [0.16, 0.44, 0.62],
    mirror: true,
    radius: 0.32,
    color: '#fb7185',
    summary: '이성(전전두엽)과 감정(변연계)을 잇는 핵심 가교로, 갈등 감지·공감·마음의 고통을 처리합니다.',
    functions: ['인지적 갈등과 오류 실시간 감지', '사회적 배제와 상실의 ‘정서적 통증’ 처리', '타인의 아픔에 공명하는 공감 회로 핵심'],
    neurotransmitters: ['세로토닌', '도파민', '엔도르핀'],
    funFact: '실연이나 상실의 슬픔을 느낄 때 전대상피질의 활성 패턴은 실제 신체적 통증을 겪을 때와 놀라울 만큼 닮아 있습니다.',
    cameraOffset: [3.2, 1.2, 2.6],
  },
  {
    id: 'insula',
    nameKo: '뇌섬엽',
    nameEn: 'Insular Cortex (Insula)',
    brodmann: 'BA 13, 14',
    category: 'limbic',
    categoryKo: '변연계 · 내수용 감각',
    position: [-0.94, -0.04, 0.24],
    mirror: true,
    radius: 0.30,
    color: '#38bdf8',
    summary: '실비우스 고랑 깊숙이 숨어 심장 박동, 호흡, 가슴 먹먹함 같은 몸의 상태를 ‘느낌’으로 번역합니다.',
    functions: ['내수용 감각(심박·호흡·장기 상태) 자각', '감정의 신체화(설렘의 두근거림, 슬픔의 먹먹함)', '직관적 예감(Gut Feeling)과 공감 능력'],
    neurotransmitters: ['세로토닌', '옥시토신', '글루탐산'],
    funFact: '“가슴이 뛴다”, “속이 쓰리다”처럼 감정을 신체 언어로 표현하는 이유가 바로 뇌섬엽의 작용 때문입니다.',
    cameraOffset: [-3.9, 0.4, 1.4],
  },
  {
    id: 'thalamus',
    nameKo: '시상',
    nameEn: 'Thalamus',
    category: 'subcortical',
    categoryKo: '심부 피질하 구조',
    position: [0.28, 0.02, -0.14],
    mirror: true,
    radius: 0.30,
    color: '#7dd3fc',
    summary: '후각을 제외한 시각·촉각·청각·미각 모든 감각 정보가 대뇌 피질로 향하기 전 반드시 거치는 중앙 관제탑입니다.',
    functions: ['감각 신호의 필터링 및 해당 피질로 중계 (LGN/MGN/VPL)', '수면과 각성, 의식 수준 조절', '주의가 필요한 정보만 증폭시키는 게이트키핑'],
    neurotransmitters: ['글루탐산', 'GABA', '아세틸콜린'],
    funFact: '시상은 매초 쏟아지는 수백만 비트의 감각 신호 중 지금 생존과 집중에 중요한 소수만 통과시킵니다.',
    cameraOffset: [3.4, 0.9, 1.8],
  },
  {
    id: 'hippocampus',
    nameKo: '해마',
    nameEn: 'Hippocampus',
    category: 'limbic',
    categoryKo: '변연계 · 기억 중추',
    position: [-0.56, -0.44, -0.34],
    mirror: true,
    radius: 0.32,
    color: '#34d399',
    summary: '오늘의 소중한 순간과 공간의 지도를 단기기억에서 장기기억으로 직조해 내는 인생의 서기관입니다.',
    functions: ['일화기억(언제·어디서·무엇을) 부호화', '장소세포·격자세포를 통한 공간 내비게이션', '수면 중 기억을 신피질로 공고화(Consolidation)'],
    neurotransmitters: ['아세틸콜린', '글루탐산', 'BDNF'],
    funFact: '해마는 성인이 된 이후에도 새로운 신경세포가 탄생하는(신경발생) 드문 영역 중 하나입니다.',
    cameraOffset: [-3.5, -0.2, -1.6],
  },
  {
    id: 'amygdala',
    nameKo: '편도체',
    nameEn: 'Amygdala',
    category: 'limbic',
    categoryKo: '변연계 · 감정 경보',
    position: [-0.54, -0.48, 0.22],
    mirror: true,
    radius: 0.24,
    color: '#f97316',
    summary: '아몬드 모양의 초고속 감정 경보기로, 위협·분노·공포를 0.05초 만에 포착하고 기억에 감정 꼬리표를 붙입니다.',
    functions: ['위협과 위험의 초고속 자동 탐지', '분노·공포·놀람 반응의 즉각 점화', '강렬한 감정이 실린 기억을 해마에 각인'],
    neurotransmitters: ['노르에피네프린', '글루탐산', '코르티솔 수용체'],
    funFact: '시각 정보가 의식적 시각피질에 닿기도 전에 시상을 거쳐 편도체로 직행하는 ‘초고속 지름길’이 존재합니다.',
    cameraOffset: [-3.4, -0.5, 2.2],
  },
  {
    id: 'nac',
    nameKo: '측좌핵 (보상회로)',
    nameEn: 'Nucleus Accumbens (NAc)',
    category: 'subcortical',
    categoryKo: '심부 보상 시스템',
    position: [0.24, -0.22, 0.68],
    mirror: true,
    radius: 0.24,
    color: '#facc15',
    summary: '도파민 보상회로의 심장으로, 기쁨의 예감·동기부여·성취의 환희를 황금빛 신경 신호로 점화합니다.',
    functions: ['도파민 수용을 통한 보상 예측 및 동기 생성', '기쁨·즐거움·사랑의 설렘 증폭', '학습과 습관 형성의 강화 신호'],
    neurotransmitters: ['도파민', '엔도르핀', '옥시토신'],
    funFact: '측좌핵은 보상을 얻은 순간보다 ‘기쁜 일이 곧 일어날 것이라는 기대의 순간’에 더 강하게 불타오릅니다.',
    cameraOffset: [2.8, 0.1, 3.2],
  },
  {
    id: 'hypothalamus',
    nameKo: '시상하부',
    nameEn: 'Hypothalamus',
    category: 'subcortical',
    categoryKo: '자율신경·호르몬 중추',
    position: [0.0, -0.46, 0.16],
    mirror: false,
    radius: 0.22,
    color: '#f43f5e',
    summary: '완두콩 크기지만 심박·체온·수면·스트레스 호르몬·옥시토신 분비까지 감정과 신체를 즉각 동기화합니다.',
    functions: ['교감·부교감 자율신경계 균형 제어', 'HPA 축을 통한 코르티솔·아드레날린 분비 유도', '애착과 유대의 호르몬 옥시토신 생성'],
    neurotransmitters: ['옥시토신', '바소프레신', '노르에피네프린'],
    funFact: '분노하면 얼굴이 달아오르고 사랑하면 마음이 포근해지는 모든 신체 반응의 출발점이 시상하부입니다.',
    cameraOffset: [2.8, -0.8, 2.8],
  },
  {
    id: 'cerebellum',
    nameKo: '소뇌',
    nameEn: 'Cerebellum',
    category: 'hindbrain',
    categoryKo: '후뇌 · 정밀 조율',
    position: [0.0, -1.02, -1.24],
    mirror: false,
    radius: 0.56,
    color: '#94a3b8',
    summary: '전체 뇌 부피의 10%에 불과하지만 전체 뉴런의 80%가 밀집되어 움직임의 우아함과 감정의 균형을 미세 조율합니다.',
    functions: ['운동의 타이밍·균형·협응 정밀 보정', '악기 연주·자전거 등 절차적 운동 기억 저장', '인지 흐름과 감정 리듬의 미세 안정화'],
    neurotransmitters: ['GABA', '글루탐산'],
    funFact: '소뇌에는 약 690억 개의 뉴런이 촘촘한 주름(Folia) 속에 접혀 있어 대뇌 피질보다 훨씬 많은 뉴런을 품고 있습니다.',
    cameraOffset: [2.8, -1.2, -4.4],
  },
  {
    id: 'brainstem',
    nameKo: '뇌간 (중뇌·교뇌·연수)',
    nameEn: 'Brainstem (VTA / Pons / Medulla)',
    category: 'hindbrain',
    categoryKo: '후뇌 · 생명 & 원천핵',
    position: [0.0, -1.28, -0.36],
    mirror: false,
    radius: 0.36,
    color: '#cbd5e1',
    summary: '호흡과 심박을 지키는 생명의 줄기이자, 도파민(VTA)·세로토닌(봉선핵)·노르에피네프린(청반핵)의 발원지입니다.',
    functions: ['호흡·심장 박동·혈압 등 필수 생명 유지', '척수와 대뇌를 잇는 감각·운동 고속도로', '감정 신경전달물질(도파민·세로토닌) 합성 및 투사'],
    neurotransmitters: ['도파민 (VTA)', '세로토닌 (봉선핵)', '노르에피네프린 (청반핵)'],
    funFact: '우리가 느끼는 모든 희노애락의 화학적 불씨는 바로 뇌간 깊숙한 작은 신경핵들에서 솟아오릅니다.',
    cameraOffset: [3.2, -1.5, 2.2],
  },
];

export const REGION_MAP = new Map<string, BrainRegion>(
  BRAIN_REGIONS.map((r) => [r.id, r])
);

/**
 * 5 Sensory, Memory & Cognitive Decision Pathways
 */
export const NEURAL_PATHWAYS: NeuralPathway[] = [
  {
    id: 'vision',
    category: 'sensory',
    categoryKo: '감각 처리',
    nameKo: '시각 인식 경로',
    nameEn: 'Visual Processing Pathway',
    tagline: '빛의 입자가 의미와 공간으로 깨어나는 0.15초의 여정',
    color: '#38bdf8',
    secondaryColor: '#e8c47a',
    totalLatencyMs: '140 ms',
    eegBand: 'Alpha · Gamma',
    eegHz: 26,
    eegAmplitude: 0.72,
    description:
      '망막의 광수용체에서 변환된 전기 신호는 시신경 교차와 시상(LGN)을 거쳐 후두엽 일차시각피질(V1)에 도착합니다. 이후 사물의 정체를 밝히는 복측 경로(What)와 위치를 파악하는 배측 경로(Where)로 나뉘어 전전두엽의 의식적 지각으로 통합됩니다.',
    activeRegions: ['brainstem', 'thalamus', 'v1', 'ppc', 'pfc'],
    stages: [
      {
        regionId: 'thalamus',
        labelKo: '1. 시상 외측슬상핵 (LGN) 중계',
        timeMs: '35 ms',
        detail: '망막에서 들어온 좌·우 시야의 빛 신호가 시상에서 명암·대비별로 분류되어 후두엽으로 투사됩니다.',
      },
      {
        regionId: 'v1',
        labelKo: '2. 일차시각피질 (V1) 해독',
        timeMs: '65 ms',
        detail: '후두엽 시방사(Optic Radiation)를 통해 도착한 신호가 선분, 색채, 윤곽, 깊이로 정밀 분해됩니다.',
      },
      {
        regionId: 'ppc',
        labelKo: '3. 배측·복측 시각 경로 통합',
        timeMs: '105 ms',
        detail: '두정연합피질이 사물의 3D 위치와 움직임을 계산하고, 측두엽이 얼굴과 사물의 정체를 식별합니다.',
      },
      {
        regionId: 'pfc',
        labelKo: '4. 전전두엽 의식적 자각',
        timeMs: '140 ms',
        detail: '전전두엽이 ‘내가 지금 무엇을 보고 있는가’를 의식하고 시선 이동과 반응 행동을 결정합니다.',
      },
    ],
    tracts: [
      // Optic nerve / anterior base to Thalamus (bilateral)
      { from: [-0.32, -0.52, 0.92], to: [-0.28, 0.02, -0.14], control: [-0.25, -0.28, 0.35], stageIndex: 0 },
      { from: [0.32, -0.52, 0.92], to: [0.28, 0.02, -0.14], control: [0.25, -0.28, 0.35], stageIndex: 0 },
      // Optic Radiation: Thalamus -> V1
      { from: [-0.28, 0.02, -0.14], to: [-0.38, -0.04, -1.94], control: [-0.88, -0.12, -1.05], stageIndex: 1 },
      { from: [0.28, 0.02, -0.14], to: [0.38, -0.04, -1.94], control: [0.88, -0.12, -1.05], stageIndex: 1 },
      // Dorsal stream: V1 -> PPC
      { from: [0.38, -0.04, -1.94], to: [0.88, 0.92, -0.96], control: [0.82, 0.56, -1.62], stageIndex: 2 },
      { from: [-0.38, -0.04, -1.94], to: [-0.88, 0.92, -0.96], control: [-0.82, 0.56, -1.62], stageIndex: 2 },
      // Superior Longitudinal Fasciculus: PPC -> PFC
      { from: [0.88, 0.92, -0.96], to: [0.62, 0.36, 1.56], control: [0.96, 0.88, 0.32], stageIndex: 3 },
      { from: [-0.88, 0.92, -0.96], to: [-0.62, 0.36, 1.56], control: [-0.96, 0.88, 0.32], stageIndex: 3 },
    ],
    cameraPos: [3.8, 1.4, -3.5],
    cameraTarget: [0.0, 0.1, -0.2],
  },
  {
    id: 'touch',
    category: 'sensory',
    categoryKo: '감각 처리',
    nameKo: '촉각 · 체성감각 경로',
    nameEn: 'Somatosensory & Tactile Pathway',
    tagline: '손끝의 온기와 질감이 뇌 정상(S1)을 거쳐 행동으로 이어지는 흐름',
    color: '#2dd4bf',
    secondaryColor: '#fb923c',
    totalLatencyMs: '95 ms',
    eegBand: 'Beta (Mu Rhythm)',
    eegHz: 19,
    eegAmplitude: 0.65,
    description:
      '피부 기계수용기에서 발생한 촉각 신호는 척수와 뇌간(연수·교뇌)을 타고 올라가 시상(VPL)에서 교차 중계된 뒤 일차체성감각피질(S1)에 도달합니다. 이어 두정엽과 뇌섬엽이 질감과 온기의 정서를 판독하고 운동피질(M1)이 즉각 반응합니다.',
    activeRegions: ['brainstem', 'thalamus', 's1', 'insula', 'm1'],
    stages: [
      {
        regionId: 'brainstem',
        labelKo: '1. 뇌간 상행로 (배측기둥-내측섬유띠)',
        timeMs: '20 ms',
        detail: '말초 신경과 척수를 타고 올라온 촉각·압력 전기 펄스가 뇌간을 거쳐 대뇌 중심으로 진입합니다.',
      },
      {
        regionId: 'thalamus',
        labelKo: '2. 시상 (VPL 핵) 감각 필터링',
        timeMs: '40 ms',
        detail: '시상의 복측후외측핵이 불필요한 배경 촉각을 걸러내고 새로운 접촉 자극을 증폭합니다.',
      },
      {
        regionId: 's1',
        labelKo: '3. 일차체성감각피질 (S1) 지도화',
        timeMs: '62 ms',
        detail: '신체 감각 지도 위 정확한 위치에서 질감, 온도, 미세한 압력의 세기가 선명히 지각됩니다.',
      },
      {
        regionId: 'm1',
        labelKo: '4. 뇌섬엽 정서 통합 & 운동피질 (M1) 반응',
        timeMs: '95 ms',
        detail: '뇌섬엽이 촉감의 쾌적함/통증을 해석하고 인접한 일차운동피질이 쥐거나 피하는 움직임을 실행합니다.',
      },
    ],
    tracts: [
      { from: [0.0, -1.68, -0.42], to: [-0.28, 0.02, -0.14], control: [-0.14, -0.82, -0.28], stageIndex: 0 },
      { from: [0.0, -1.68, -0.42], to: [0.28, 0.02, -0.14], control: [0.14, -0.82, -0.28], stageIndex: 0 },
      { from: [-0.28, 0.02, -0.14], to: [-0.92, 1.14, -0.26], control: [-0.72, 0.62, -0.22], stageIndex: 1 },
      { from: [0.28, 0.02, -0.14], to: [0.92, 1.14, -0.26], control: [0.72, 0.62, -0.22], stageIndex: 1 },
      // S1 -> Insula (emotional touch)
      { from: [-0.92, 1.14, -0.26], to: [-0.94, -0.04, 0.24], control: [-1.14, 0.56, 0.04], stageIndex: 2 },
      // S1 -> M1 (sensorimotor loop)
      { from: [-0.92, 1.14, -0.26], to: [-0.88, 1.18, 0.16], control: [-0.96, 1.32, -0.04], stageIndex: 3 },
      { from: [0.92, 1.14, -0.26], to: [0.88, 1.18, 0.16], control: [0.96, 1.32, -0.04], stageIndex: 3 },
      // M1 -> Brainstem descending feedback
      { from: [-0.88, 1.18, 0.16], to: [0.0, -1.52, -0.34], control: [-0.52, -0.18, -0.05], stageIndex: 3 },
    ],
    cameraPos: [-4.4, 2.2, 1.6],
    cameraTarget: [-0.2, 0.2, -0.1],
  },
  {
    id: 'hearing',
    category: 'sensory',
    categoryKo: '감각 · 언어',
    nameKo: '청각 · 언어 소통 경로',
    nameEn: 'Auditory & Language Circuit',
    tagline: '소리가 말의 의미가 되고, 다시 내 목소리로 빚어지는 좌반구 회로',
    color: '#34d399',
    secondaryColor: '#fbbf24',
    totalLatencyMs: '320 ms',
    eegBand: 'Theta · Gamma Coupling',
    eegHz: 22,
    eegAmplitude: 0.70,
    description:
      '달팽이관에서 변환된 음파 신호는 뇌간과 시상(MGN)을 지나 측두엽 일차청각피질(A1)에 울려 퍼집니다. 이어 베르니케 영역이 의미를 해독하고, 활처럼 휜 궁상다발(Arcuate Fasciculus)을 타고 브로카 영역으로 전해져 대답할 문장을 조립합니다.',
    activeRegions: ['brainstem', 'thalamus', 'a1', 'wernicke', 'broca', 'm1'],
    stages: [
      {
        regionId: 'thalamus',
        labelKo: '1. 뇌간 → 시상 내측슬상핵 (MGN)',
        timeMs: '25 ms',
        detail: '귀에서 들어온 소리 진동이 뇌간 청각핵을 지나 시상에서 음높이와 방향 정보로 정돈됩니다.',
      },
      {
        regionId: 'a1',
        labelKo: '2. 일차청각피질 (A1) 음향 분석',
        timeMs: '60 ms',
        detail: '측두엽 상단에서 말소리의 자음·모음 음소와 억양, 음악적 리듬이 정밀하게 분해됩니다.',
      },
      {
        regionId: 'wernicke',
        labelKo: '3. 베르니케 영역 의미 해독',
        timeMs: '180 ms',
        detail: '소리의 패턴이 장기 기억 속 어휘 및 문맥과 결합하여 말의 깊은 의미를 이해합니다.',
      },
      {
        regionId: 'broca',
        labelKo: '4. 궁상다발 → 브로카 영역 발화 계획',
        timeMs: '320 ms',
        detail: '백질 섬유 다발을 건너 브로카 영역이 문장을 설계하고, 운동피질로 보내 목소리를 만들어냅니다.',
      },
    ],
    tracts: [
      { from: [0.0, -1.25, -0.36], to: [-0.28, 0.02, -0.14], control: [-0.18, -0.62, -0.26], stageIndex: 0 },
      { from: [-0.28, 0.02, -0.14], to: [-1.38, -0.08, -0.22], control: [-0.85, -0.12, -0.22], stageIndex: 1 },
      { from: [-1.38, -0.08, -0.22], to: [-1.32, 0.08, -0.84], control: [-1.46, 0.02, -0.54], stageIndex: 2 },
      // Classic Arcuate Fasciculus arch from Wernicke -> Broca
      { from: [-1.32, 0.08, -0.84], to: [-1.26, 0.14, 0.78], control: [-1.34, 0.92, -0.02], stageIndex: 3 },
      { from: [-1.26, 0.14, 0.78], to: [-0.88, 1.18, 0.16], control: [-1.22, 0.78, 0.56], stageIndex: 3 },
    ],
    cameraPos: [-5.1, 0.8, 0.6],
    cameraTarget: [-0.7, 0.15, -0.1],
  },
  {
    id: 'memory',
    category: 'cognition',
    categoryKo: '기억 · 학습',
    nameKo: '기억 형성 · 공고화 (파페츠 회로)',
    nameEn: 'Memory Encoding & Consolidation',
    tagline: '스쳐가는 현재가 해마와 신피질의 공명으로 영원한 추억이 되는 과정',
    color: '#34d399',
    secondaryColor: '#e8c47a',
    totalLatencyMs: '450 ms (부호화)',
    eegBand: 'Theta (4–8 Hz) · Sharp-Wave Ripples',
    eegHz: 7.2,
    eegAmplitude: 0.78,
    description:
      '새로운 경험은 감각·연합 피질에서 해마로 모여듭니다. 이때 편도체가 감정의 중요도를 표시해 두면, 해마와 뇌궁(Fornix)·시상·전대상피질을 잇는 파페츠 회로(Papez Circuit)가 반복 공명하며 시냅스 연결을 강화해 신피질의 장기 기억으로 새겨집니다.',
    activeRegions: ['ppc', 'hippocampus', 'amygdala', 'thalamus', 'acc', 'pfc'],
    stages: [
      {
        regionId: 'ppc',
        labelKo: '1. 다감각 경험 통합',
        timeMs: '90 ms',
        detail: '그 순간의 풍경, 소리, 냄새, 공간 정보가 연합 피질에서 하나의 장면으로 묶여 내측 측두엽으로 흘러듭니다.',
      },
      {
        regionId: 'hippocampus',
        labelKo: '2. 해마 (Hippocampus) 부호화 & 색인',
        timeMs: '210 ms',
        detail: '해마가 ‘언제·어디서·무엇이’ 일어났는지 시냅스 장기강화(LTP)를 통해 기억의 색인을 생성합니다.',
      },
      {
        regionId: 'amygdala',
        labelKo: '3. 편도체 감정 태깅 (중요도 각인)',
        timeMs: '290 ms',
        detail: '강한 기쁨이나 충격이 동반되면 편도체가 해마를 자극해 그 기억을 평생 잊지 못할 선명한 흔적으로 보존합니다.',
      },
      {
        regionId: 'pfc',
        labelKo: '4. 파페츠 회로 공명 → 신피질 장기 저장',
        timeMs: '450 ms+',
        detail: '뇌궁과 시상, 대상피질을 순환한 기억이 수면 중 전전두엽과 신피질 전체로 분산되어 장기기억이 됩니다.',
      },
    ],
    tracts: [
      // Association cortex -> Hippocampus
      { from: [-0.88, 0.92, -0.96], to: [-0.56, -0.44, -0.34], control: [-1.05, 0.18, -0.88], stageIndex: 0 },
      { from: [0.88, 0.92, -0.96], to: [0.56, -0.44, -0.34], control: [1.05, 0.18, -0.88], stageIndex: 0 },
      // Hippocampus <-> Amygdala emotional tagging
      { from: [-0.56, -0.44, -0.34], to: [-0.54, -0.48, 0.22], control: [-0.66, -0.52, -0.06], stageIndex: 2 },
      { from: [0.56, -0.44, -0.34], to: [0.54, -0.48, 0.22], control: [0.66, -0.52, -0.06], stageIndex: 2 },
      // Classic Fornix arch: Hippocampus -> Mammillary/Thalamus
      { from: [-0.56, -0.44, -0.34], to: [-0.28, 0.02, -0.14], control: [-0.36, 0.34, -0.58], stageIndex: 1 },
      { from: [0.56, -0.44, -0.34], to: [0.28, 0.02, -0.14], control: [0.36, 0.34, -0.58], stageIndex: 1 },
      // Thalamus -> Anterior Cingulate (Papez loop)
      { from: [-0.28, 0.02, -0.14], to: [-0.16, 0.44, 0.62], control: [-0.20, 0.32, 0.24], stageIndex: 3 },
      { from: [0.28, 0.02, -0.14], to: [0.16, 0.44, 0.62], control: [0.20, 0.32, 0.24], stageIndex: 3 },
      // ACC -> PFC consolidation
      { from: [-0.16, 0.44, 0.62], to: [-0.62, 0.36, 1.56], control: [-0.38, 0.56, 1.15], stageIndex: 3 },
      { from: [0.16, 0.44, 0.62], to: [0.62, 0.36, 1.56], control: [0.38, 0.56, 1.15], stageIndex: 3 },
    ],
    cameraPos: [-3.9, 0.9, 2.7],
    cameraTarget: [-0.1, -0.1, 0.1],
  },
  {
    id: 'decision',
    category: 'cognition',
    categoryKo: '판단 · 의사결정',
    nameKo: '이성적 판단 · 의사결정 회로',
    nameEn: 'Executive Judgment & Decision Network',
    tagline: '직관(편도체)·기억(해마)·갈등(ACC)을 저울질해 최선의 선택을 내리는 전전두엽',
    color: '#e8c47a',
    secondaryColor: '#38bdf8',
    totalLatencyMs: '620 ms',
    eegBand: 'Beta · High Gamma',
    eegHz: 31,
    eegAmplitude: 0.76,
    description:
      '선택의 기로에서 뇌는 감정과 이성의 정교한 토론을 벌입니다. 편도체가 위험 신호를, 해마가 과거 경험을, 측좌핵이 기대 보상을 제출하면 전대상피질이 갈등을 감지하고 전전두엽(dlPFC·OFC)이 미래 결과를 시뮬레이션해 최종 결단을 운동피질로 전달합니다.',
    activeRegions: ['amygdala', 'hippocampus', 'nac', 'acc', 'ofc', 'pfc', 'm1'],
    stages: [
      {
        regionId: 'amygdala',
        labelKo: '1. 직관·기억·보상 신호 집결',
        timeMs: '120 ms',
        detail: '편도체의 위험 직관, 해마의 과거 기억, 측좌핵의 기대 보상이 동시에 전두엽으로 보고됩니다.',
      },
      {
        regionId: 'acc',
        labelKo: '2. 전대상피질 (ACC) 갈등·불확실성 감지',
        timeMs: '260 ms',
        detail: '‘이득과 위험 중 무엇이 더 큰가?’ 선택지 사이의 충돌을 감지하고 더 깊은 숙고를 요청합니다.',
      },
      {
        regionId: 'pfc',
        labelKo: '3. 전전두엽 & 안와전두피질 가치 저울질',
        timeMs: '460 ms',
        detail: '안와전두피질이 주관적 가치를 계산하고 배외측 전전두엽이 충동을 억제하며 최선의 시나리오를 채택합니다.',
      },
      {
        regionId: 'm1',
        labelKo: '4. 운동피질 최종 실행 명령',
        timeMs: '620 ms',
        detail: '확정된 결심이 일차운동피질로 전달되어 실제 말과 행동으로 세상 속에 구현됩니다.',
      },
    ],
    tracts: [
      // Amygdala -> OFC
      { from: [-0.54, -0.48, 0.22], to: [-0.46, -0.26, 1.38], control: [-0.62, -0.42, 0.85], stageIndex: 0 },
      { from: [0.54, -0.48, 0.22], to: [0.46, -0.26, 1.38], control: [0.62, -0.42, 0.85], stageIndex: 0 },
      // Hippocampus -> PFC
      { from: [-0.56, -0.44, -0.34], to: [-0.62, 0.36, 1.56], control: [-0.72, 0.14, 0.65], stageIndex: 0 },
      // NAc -> ACC & OFC
      { from: [0.24, -0.22, 0.68], to: [0.16, 0.44, 0.62], control: [0.28, 0.12, 0.72], stageIndex: 1 },
      { from: [-0.24, -0.22, 0.68], to: [-0.16, 0.44, 0.62], control: [-0.28, 0.12, 0.72], stageIndex: 1 },
      // ACC -> PFC executive deliberation
      { from: [0.16, 0.44, 0.62], to: [0.62, 0.36, 1.56], control: [0.44, 0.56, 1.12], stageIndex: 2 },
      { from: [-0.16, 0.44, 0.62], to: [-0.62, 0.36, 1.56], control: [-0.44, 0.56, 1.12], stageIndex: 2 },
      // OFC -> PFC
      { from: [0.46, -0.26, 1.38], to: [0.62, 0.36, 1.56], control: [0.64, 0.08, 1.58], stageIndex: 2 },
      // PFC -> M1 action execution
      { from: [-0.62, 0.36, 1.56], to: [-0.88, 1.18, 0.16], control: [-0.94, 0.96, 0.96], stageIndex: 3 },
      { from: [0.62, 0.36, 1.56], to: [0.88, 1.18, 0.16], control: [0.94, 0.96, 0.96], stageIndex: 3 },
    ],
    cameraPos: [3.6, 1.5, 4.1],
    cameraTarget: [0.0, 0.18, 0.5],
  },
];

/**
 * 희노애락 (喜怒哀樂) — Core Human Emotions + Complex Life Moments
 * Scientifically rooted in Affective Neuroscience (Damasio, Panksepp, LeDoux, Barrett)
 */
export const EMOTION_PROFILES: EmotionProfile[] = [
  {
    id: 'joy',
    hanja: '喜',
    group: 'core',
    nameKo: '희 · 기쁨',
    nameEn: 'Joy & Elevation',
    poeticTitle: '황금빛 도파민이 피어오르는 환희의 순간',
    poeticQuote: '“오랜 기다림 끝에 마주한 반가운 얼굴, 불가능을 넘어선 성취의 첫 숨결.”',
    color: '#f5c451',
    secondaryColor: '#38bdf8',
    ambientTint: 'rgba(245, 196, 81, 0.14)',
    eegBand: 'Alpha–Gamma 조화 (10 / 40 Hz)',
    eegHz: 14,
    eegAmplitude: 0.76,
    pulseSpeed: 1.25,
    heartRateBpm: '76–88 BPM',
    summary:
      '기쁨은 뇌간 복측피개영역(VTA)에서 분출된 도파민이 측좌핵과 내측전전두엽으로 솟아오르며 뇌 전체의 연결성을 넓히는 상승의 회로입니다.',
    neuroscience:
      '중뇌변연계 도파민 경로(VTA → 측좌핵 → 안와·내측전전두엽)가 황금빛으로 활성화되며, 좌측 전전두엽 우세 활성(접근 동기)과 세로토닌 안정이 동반됩니다. 해마가 이 빛나는 장면을 선명히 각인하여 앞으로의 삶을 지탱하는 회복탄력성의 자산으로 남깁니다.',
    activeRegions: ['brainstem', 'nac', 'ofc', 'pfc', 'hippocampus'],
    stages: [
      {
        regionId: 'brainstem',
        labelKo: '1. 중뇌 VTA 도파민 점화',
        timeMs: '80 ms',
        detail: '예상보다 더 좋은 소식이나 성취를 마주하는 순간, 뇌간 복측피개영역에서 도파민 뉴런이 일제히 발화합니다.',
      },
      {
        regionId: 'nac',
        labelKo: '2. 측좌핵 (보상회로) 환희 증폭',
        timeMs: '180 ms',
        detail: '측좌핵에 도파민이 쏟아지며 가슴이 벅차오르는 생동감과 긍정적 에너지가 퍼져나갑니다.',
      },
      {
        regionId: 'pfc',
        labelKo: '3. 좌측 전전두엽 & 안와전두피질 개방',
        timeMs: '320 ms',
        detail: '시야와 사고가 넓어지고 창의성·호기심·타인을 향한 열린 태도가 극대화됩니다.',
      },
      {
        regionId: 'hippocampus',
        labelKo: '4. 해마에 빛나는 기억으로 저장',
        timeMs: '480 ms',
        detail: '도파민이 해마의 시냅스 가소성을 높여 기쁜 날의 표정과 공기를 오랫동안 간직하게 합니다.',
      },
    ],
    tracts: [
      // Mesolimbic pathway: VTA (brainstem) -> Nucleus Accumbens
      { from: [0.0, -1.12, -0.32], to: [0.24, -0.22, 0.68], control: [0.22, -0.68, 0.24], stageIndex: 0 },
      { from: [0.0, -1.12, -0.32], to: [-0.24, -0.22, 0.68], control: [-0.22, -0.68, 0.24], stageIndex: 0 },
      // NAc -> OFC & mPFC (Mesocortical bloom)
      { from: [0.24, -0.22, 0.68], to: [0.46, -0.26, 1.38], control: [0.42, -0.28, 1.05], stageIndex: 1 },
      { from: [-0.24, -0.22, 0.68], to: [-0.46, -0.26, 1.38], control: [-0.42, -0.28, 1.05], stageIndex: 1 },
      { from: [0.24, -0.22, 0.68], to: [0.62, 0.36, 1.56], control: [0.54, 0.16, 1.24], stageIndex: 2 },
      { from: [-0.24, -0.22, 0.68], to: [-0.62, 0.36, 1.56], control: [-0.54, 0.16, 1.24], stageIndex: 2 },
      // Radiant cortical spread PFC -> Hippocampus
      { from: [-0.62, 0.36, 1.56], to: [-0.56, -0.44, -0.34], control: [-0.92, 0.42, 0.56], stageIndex: 3 },
      { from: [0.62, 0.36, 1.56], to: [0.56, -0.44, -0.34], control: [0.92, 0.42, 0.56], stageIndex: 3 },
    ],
    neurotransmitters: [
      { nameKo: '도파민', nameEn: 'Dopamine', level: 92, color: '#f5c451', role: '보상·환희·생동감 점화' },
      { nameKo: '세로토닌', nameEn: 'Serotonin', level: 84, color: '#38bdf8', role: '충만한 정서적 안정감' },
      { nameKo: '엔도르핀', nameEn: 'Endorphin', level: 74, color: '#34d399', role: '몸이 가벼워지는 쾌감' },
      { nameKo: '코르티솔', nameEn: 'Cortisol', level: 18, color: '#fb7185', role: '스트레스 반응 이완' },
    ],
    cameraPos: [3.4, 1.1, 3.8],
    cameraTarget: [0.0, 0.05, 0.35],
  },
  {
    id: 'anger',
    hanja: '怒',
    group: 'core',
    nameKo: '노 · 분노',
    nameEn: 'Anger & Surge',
    poeticTitle: '편도체의 섬광과 이성의 제동이 맞부딪히는 순간',
    poeticQuote: '“부당한 경계 침범 앞에서 심장이 요동치고, 스스로를 지키려는 불꽃이 치솟는다.”',
    color: '#f95335',
    secondaryColor: '#fbbf24',
    ambientTint: 'rgba(249, 83, 53, 0.15)',
    eegBand: 'High Beta (22–32 Hz) 과각성',
    eegHz: 29,
    eegAmplitude: 0.92,
    pulseSpeed: 1.85,
    heartRateBpm: '105–132 BPM',
    summary:
      '분노는 편도체가 위협이나 불공정을 즉각 감지해 시상하부와 교감신경계를 폭발적으로 각성시키고, 전전두엽의 억제력과 팽팽히 대립하는 고에너지 상태입니다.',
    neuroscience:
      '편도체(Amygdala)가 0.05초 만에 강렬히 발화하여 시상하부와 뇌간 청반핵을 통해 노르에피네프린·아드레날린을 분출시킵니다. 동시에 전대상피질(ACC)과 안와전두피질(OFC)이 ‘분노를 표출할 것인가, 제어할 것인가’를 두고 격렬한 하향 억제 신호를 주고받습니다.',
    activeRegions: ['amygdala', 'hypothalamus', 'brainstem', 'acc', 'insula', 'pfc'],
    stages: [
      {
        regionId: 'amygdala',
        labelKo: '1. 편도체 (Amygdala) 경보 폭발',
        timeMs: '50 ms',
        detail: '모욕, 위협, 불공정을 인지하는 순간 편도체가 초고속으로 점화하여 방어 태세를 발령합니다.',
      },
      {
        regionId: 'hypothalamus',
        labelKo: '2. 시상하부 → 자율신경 투쟁 반응',
        timeMs: '130 ms',
        detail: '시상하부와 뇌간이 심박수를 급상승시키고 혈류를 근육으로 몰아 에너지를 즉각 동원합니다.',
      },
      {
        regionId: 'insula',
        labelKo: '3. 뇌섬엽 & ACC 격앙된 신체 자각',
        timeMs: '240 ms',
        detail: '열감, 호흡 가빠짐, 불공정에 대한 도덕적 분개가 뇌섬엽과 전대상피질에서 강렬히 타오릅니다.',
      },
      {
        regionId: 'pfc',
        labelKo: '4. 전전두엽 하향 억제 (이성의 제동)',
        timeMs: '480 ms',
        detail: '전전두엽이 편도체로 억제 신호를 내려보내 충동을 제어할지, 단호히 맞설지 조율합니다.',
      },
    ],
    tracts: [
      // Amygdala -> Hypothalamus (Stria Terminalis)
      { from: [-0.54, -0.48, 0.22], to: [0.0, -0.46, 0.16], control: [-0.32, -0.22, 0.28], stageIndex: 0 },
      { from: [0.54, -0.48, 0.22], to: [0.0, -0.46, 0.16], control: [0.32, -0.22, 0.28], stageIndex: 0 },
      // Hypothalamus -> Brainstem (Fight-or-Flight surge)
      { from: [0.0, -0.46, 0.16], to: [0.0, -1.28, -0.36], control: [0.08, -0.88, -0.08], stageIndex: 1 },
      // Amygdala -> Insula & ACC
      { from: [-0.54, -0.48, 0.22], to: [-0.94, -0.04, 0.24], control: [-0.84, -0.32, 0.28], stageIndex: 2 },
      { from: [0.54, -0.48, 0.22], to: [0.94, -0.04, 0.24], control: [0.84, -0.32, 0.28], stageIndex: 2 },
      { from: [-0.54, -0.48, 0.22], to: [-0.16, 0.44, 0.62], control: [-0.42, 0.04, 0.54], stageIndex: 2 },
      { from: [0.54, -0.48, 0.22], to: [0.16, 0.44, 0.62], control: [0.42, 0.04, 0.54], stageIndex: 2 },
      // PFC -> Amygdala top-down regulatory tension
      { from: [-0.62, 0.36, 1.56], to: [-0.54, -0.48, 0.22], control: [-0.74, 0.06, 0.98], stageIndex: 3 },
      { from: [0.62, 0.36, 1.56], to: [0.54, -0.48, 0.22], control: [0.74, 0.06, 0.98], stageIndex: 3 },
    ],
    neurotransmitters: [
      { nameKo: '노르에피네프린', nameEn: 'Norepinephrine', level: 95, color: '#f95335', role: '투쟁 각성·심박 급상승' },
      { nameKo: '코르티솔', nameEn: 'Cortisol', level: 82, color: '#fb923c', role: '긴급 스트레스 에너지 동원' },
      { nameKo: '도파민', nameEn: 'Dopamine', level: 68, color: '#fbbf24', role: '접근·맞서기 충동 에너지' },
      { nameKo: '세로토닌', nameEn: 'Serotonin', level: 26, color: '#38bdf8', role: '억제력 저하 시 격앙 증폭' },
    ],
    cameraPos: [-3.8, 0.4, 3.4],
    cameraTarget: [-0.1, -0.2, 0.25],
  },
  {
    id: 'sorrow',
    hanja: '哀',
    group: 'core',
    nameKo: '애 · 슬픔',
    nameEn: 'Sorrow & Longing',
    poeticTitle: '심해의 푸른 파동처럼 내면으로 가라앉아 치유를 준비하는 시간',
    poeticQuote: '“소중한 것을 떠나보낸 빈자리, 뇌는 멈추어 서서 상실의 의미를 조용히 되새긴다.”',
    color: '#4f8df7',
    secondaryColor: '#7dd3fc',
    ambientTint: 'rgba(79, 141, 247, 0.16)',
    eegBand: 'Slow Theta · Alpha (5–9 Hz)',
    eegHz: 6.2,
    eegAmplitude: 0.62,
    pulseSpeed: 0.62,
    heartRateBpm: '58–66 BPM',
    summary:
      '슬픔은 단순한 결핍이 아닙니다. 슬하 전대상피질(sgACC)과 해마, 뇌섬엽이 깊은 내면 공명을 일으키며 상실을 애도하고 타인의 위로를 끌어당기는 진화적 회복 신호입니다.',
    neuroscience:
      '슬하 전대상피질(Brodmann 25)과 전측 뇌섬엽의 대사가 깊어지며 가슴이 먹먹한 신체적 아픔을 만들어냅니다. 동시에 배외측 전전두엽의 외향적 활동은 서서히 잦아들고, 해마가 소중했던 기억을 천천히 되감으며 내면의 재정비를 수행합니다.',
    activeRegions: ['acc', 'insula', 'hippocampus', 'amygdala', 'hypothalamus'],
    stages: [
      {
        regionId: 'hippocampus',
        labelKo: '1. 해마의 기억 회상 & 상실 인지',
        timeMs: '180 ms',
        detail: '기억 속 존재와 지금의 빈자리가 대조되며 깊은 그리움의 파동이 변연계로 스며듭니다.',
      },
      {
        regionId: 'acc',
        labelKo: '2. 슬하 전대상피질 (sgACC · BA25) 공명',
        timeMs: '340 ms',
        detail: '정서적 고통의 중심인 슬하 전대상피질이 깊고 느린 리듬으로 울리며 애도의 감정을 형성합니다.',
      },
      {
        regionId: 'insula',
        labelKo: '3. 전측 뇌섬엽의 먹먹한 신체 감각',
        timeMs: '520 ms',
        detail: '목이 메고 가슴이 내려앉는 듯한 깊은 신체 내수용 감각이 의식에 스며듭니다.',
      },
      {
        regionId: 'hypothalamus',
        labelKo: '4. 시상하부 눈물샘 자극 & 부교감 회복',
        timeMs: '760 ms',
        detail: '감정적 눈물을 통해 스트레스 물질을 배출하고, 에너지를 보존하며 회복과 공감의 연결을 준비합니다.',
      },
    ],
    tracts: [
      // Hippocampus -> Amygdala -> sgACC (Deep blue reflective loop)
      { from: [-0.56, -0.44, -0.34], to: [-0.54, -0.48, 0.22], control: [-0.68, -0.54, -0.05], stageIndex: 0 },
      { from: [0.56, -0.44, -0.34], to: [0.54, -0.48, 0.22], control: [0.68, -0.54, -0.05], stageIndex: 0 },
      { from: [-0.54, -0.48, 0.22], to: [-0.16, 0.44, 0.62], control: [-0.36, -0.04, 0.56], stageIndex: 1 },
      { from: [0.54, -0.48, 0.22], to: [0.16, 0.44, 0.62], control: [0.36, -0.04, 0.56], stageIndex: 1 },
      // ACC <-> Insula (visceral ache)
      { from: [-0.16, 0.44, 0.62], to: [-0.94, -0.04, 0.24], control: [-0.66, 0.34, 0.52], stageIndex: 2 },
      { from: [0.16, 0.44, 0.62], to: [0.94, -0.04, 0.24], control: [0.66, 0.34, 0.52], stageIndex: 2 },
      // ACC -> Hypothalamus (tears & slowing down)
      { from: [0.16, 0.44, 0.62], to: [0.0, -0.46, 0.16], control: [0.12, -0.02, 0.44], stageIndex: 3 },
      { from: [-0.16, 0.44, 0.62], to: [0.0, -0.46, 0.16], control: [-0.12, -0.02, 0.44], stageIndex: 3 },
    ],
    neurotransmitters: [
      { nameKo: '세로토닌', nameEn: 'Serotonin', level: 32, color: '#4f8df7', role: '정서적 가라앉음·내면 성찰' },
      { nameKo: '도파민', nameEn: 'Dopamine', level: 28, color: '#7dd3fc', role: '외부 활동 동기 잠시 정지' },
      { nameKo: '코르티솔', nameEn: 'Cortisol', level: 64, color: '#94a3b8', role: '상실 스트레스에 대한 생리 반응' },
      { nameKo: '옥시토신', nameEn: 'Oxytocin', level: 52, color: '#34d399', role: '위로와 유대를 향한 갈망' },
    ],
    cameraPos: [3.6, 0.7, 3.2],
    cameraTarget: [0.0, -0.1, 0.2],
  },
  {
    id: 'pleasure',
    hanja: '樂',
    group: 'core',
    nameKo: '락 · 즐거움과 평온',
    nameEn: 'Pleasure & Serenity',
    poeticTitle: '엔도르핀과 옥시토신이 빚어내는 온화한 충만과 몰입의 하모니',
    poeticQuote: '“따뜻한 햇살 아래 사랑하는 이의 웃음소리, 음악과 호흡이 하나 되는 깊은 안도감.”',
    color: '#34d399',
    secondaryColor: '#f4a261',
    ambientTint: 'rgba(52, 211, 153, 0.14)',
    eegBand: 'Alpha (8–12 Hz) 평온 공명',
    eegHz: 10.2,
    eegAmplitude: 0.70,
    pulseSpeed: 0.92,
    heartRateBpm: '62–72 BPM',
    summary:
      '락(樂)은 순간적인 도파민 흥분을 넘어, 엔도르핀·옥시토신·세로토닌이 안와전두피질, 측좌핵, 뇌섬엽, 소뇌 전체에 부드러운 조화를 이루는 지속적 행복 상태입니다.',
    neuroscience:
      '쾌락의 ‘원함(Wanting)’을 넘어 ‘만족하며 음미함(Liking)’을 담당하는 측좌핵 쾌락 핫스팟과 안와전두피질(OFC)이 활성화됩니다. 시상하부의 옥시토신이 편도체의 불안을 잠재우고, 뇌섬엽과 소뇌가 몸과 마음의 완벽한 이완과 리듬을 맞춥니다.',
    activeRegions: ['nac', 'ofc', 'insula', 'pfc', 'hypothalamus', 'cerebellum'],
    stages: [
      {
        regionId: 'ofc',
        labelKo: '1. 안와전두피질 (OFC) 감각의 음미',
        timeMs: '110 ms',
        detail: '음악의 선율, 따뜻한 차의 향기, 사랑하는 사람의 온기가 ‘온전한 좋음’으로 깊이 음미됩니다.',
      },
      {
        regionId: 'nac',
        labelKo: '2. 측좌핵 쾌락 핫스팟 (엔도르핀 공명)',
        timeMs: '220 ms',
        detail: '내인성 오피오이드(엔도르핀)가 분비되어 조급함 없는 부드럽고 충만한 즐거움이 퍼집니다.',
      },
      {
        regionId: 'hypothalamus',
        labelKo: '3. 시상하부 옥시토신 분비 & 불안 진정',
        timeMs: '350 ms',
        detail: '옥시토신이 편도체의 경계심을 녹이고 부교감신경을 깨워 심박과 호흡이 편안히 고르게 됩니다.',
      },
      {
        regionId: 'cerebellum',
        labelKo: '4. 뇌섬엽 · 전전두엽 · 소뇌 전뇌 하모니',
        timeMs: '520 ms',
        detail: '신체 감각, 감정, 생각이 하나의 잔잔한 알파파 물결로 동기화되어 깊은 평온과 몰입(Flow)에 이릅니다.',
      },
    ],
    tracts: [
      // OFC -> NAc hedonic resonance
      { from: [0.46, -0.26, 1.38], to: [0.24, -0.22, 0.68], control: [0.38, -0.20, 1.05], stageIndex: 0 },
      { from: [-0.46, -0.26, 1.38], to: [-0.24, -0.22, 0.68], control: [-0.38, -0.20, 1.05], stageIndex: 0 },
      // NAc -> Insula & Hypothalamus warmth
      { from: [-0.24, -0.22, 0.68], to: [-0.94, -0.04, 0.24], control: [-0.66, -0.06, 0.56], stageIndex: 1 },
      { from: [0.24, -0.22, 0.68], to: [0.94, -0.04, 0.24], control: [0.66, -0.06, 0.56], stageIndex: 1 },
      { from: [0.24, -0.22, 0.68], to: [0.0, -0.46, 0.16], control: [0.16, -0.34, 0.46], stageIndex: 2 },
      // Harmonic frontal-cerebellar wave
      { from: [0.62, 0.36, 1.56], to: [0.0, -1.02, -1.24], control: [0.76, 0.52, -0.15], stageIndex: 3 },
      { from: [-0.62, 0.36, 1.56], to: [0.0, -1.02, -1.24], control: [-0.76, 0.52, -0.15], stageIndex: 3 },
    ],
    neurotransmitters: [
      { nameKo: '엔도르핀', nameEn: 'Endorphin', level: 90, color: '#34d399', role: '충만한 만족감과 통증 완화' },
      { nameKo: '옥시토신', nameEn: 'Oxytocin', level: 88, color: '#f4a261', role: '신뢰·따뜻한 유대·안도감' },
      { nameKo: '세로토닌', nameEn: 'Serotonin', level: 86, color: '#38bdf8', role: '잔잔하고 깊은 평온함' },
      { nameKo: '코르티솔', nameEn: 'Cortisol', level: 12, color: '#fb7185', role: '스트레스 완전 이완' },
    ],
    cameraPos: [3.9, 1.3, 3.1],
    cameraTarget: [0.0, -0.1, 0.1],
  },
  {
    id: 'love',
    hanja: '愛',
    group: 'life',
    nameKo: '인생의 순간 · 사랑과 설렘',
    nameEn: 'Love & Deep Attachment',
    poeticTitle: '도파민의 두근거림과 옥시토신의 포근함이 겹쳐지는 경이로운 회로',
    poeticQuote: '“누군가의 존재만으로 세상의 채도가 달라지고, 경계심이 신뢰로 변하는 순간.”',
    color: '#fb7185',
    secondaryColor: '#f5c451',
    ambientTint: 'rgba(251, 113, 133, 0.14)',
    eegBand: 'Alpha · Gamma 동기화',
    eegHz: 16,
    eegAmplitude: 0.74,
    pulseSpeed: 1.15,
    heartRateBpm: '82–98 BPM',
    summary:
      '사랑에 빠진 뇌에서는 보상회로(VTA·측좌핵)가 강하게 빛나는 동시에, 타인을 비판하고 경계하는 편도체와 일부 전전두엽의 경계 스위치가 부드럽게 내려갑니다.',
    neuroscience:
      'fMRI 연구에 따르면 사랑하는 사람의 얼굴을 볼 때 도파민 보상핵(VTA·측좌핵), 공명의 뇌섬엽, 유대의 시상하부(옥시토신·바소프레신)가 동시 발화하며, 사회적 경계를 담당하는 편도체 활성은 오히려 감소해 깊은 신뢰를 형성합니다.',
    activeRegions: ['brainstem', 'nac', 'hypothalamus', 'insula', 'acc', 'ofc'],
    stages: [
      {
        regionId: 'brainstem',
        labelKo: '1. VTA 도파민 급류 (첫눈의 설렘)',
        timeMs: '90 ms',
        detail: '사랑하는 이의 목소리나 얼굴을 마주하면 중뇌 VTA가 강력한 도파민 파동을 쏘아 올립니다.',
      },
      {
        regionId: 'nac',
        labelKo: '2. 측좌핵 & 안와전두피질 끌림 집중',
        timeMs: '210 ms',
        detail: '세상의 모든 주의가 한 사람에게로 모이며 존재 자체에서 깊은 기쁨을 느낍니다.',
      },
      {
        regionId: 'insula',
        labelKo: '3. 뇌섬엽 & ACC 가슴 두근거림과 공감',
        timeMs: '340 ms',
        detail: '심장 박동이 빨라지고 상대의 기쁨과 아픔이 곧 나의 감정처럼 거울처럼 공명합니다.',
      },
      {
        regionId: 'hypothalamus',
        labelKo: '4. 시상하부 옥시토신 — 깊은 유대와 신뢰',
        timeMs: '500 ms',
        detail: '옥시토신이 분비되어 경계심을 녹이고 오래도록 함께하고 싶은 따뜻한 애착을 뿌리내립니다.',
      },
    ],
    tracts: [
      { from: [0.0, -1.12, -0.32], to: [0.24, -0.22, 0.68], control: [0.20, -0.62, 0.25], stageIndex: 0 },
      { from: [0.0, -1.12, -0.32], to: [-0.24, -0.22, 0.68], control: [-0.20, -0.62, 0.25], stageIndex: 0 },
      { from: [0.24, -0.22, 0.68], to: [0.46, -0.26, 1.38], control: [0.40, -0.18, 1.04], stageIndex: 1 },
      { from: [-0.24, -0.22, 0.68], to: [-0.94, -0.04, 0.24], control: [-0.62, -0.04, 0.56], stageIndex: 2 },
      { from: [0.24, -0.22, 0.68], to: [0.16, 0.44, 0.62], control: [0.26, 0.14, 0.76], stageIndex: 2 },
      { from: [0.16, 0.44, 0.62], to: [0.0, -0.46, 0.16], control: [0.14, -0.02, 0.46], stageIndex: 3 },
      { from: [-0.94, -0.04, 0.24], to: [0.0, -0.46, 0.16], control: [-0.52, -0.28, 0.26], stageIndex: 3 },
    ],
    neurotransmitters: [
      { nameKo: '옥시토신', nameEn: 'Oxytocin', level: 96, color: '#fb7185', role: '깊은 애착·신뢰·포옹 호르몬' },
      { nameKo: '도파민', nameEn: 'Dopamine', level: 90, color: '#f5c451', role: '설렘·강렬한 끌림과 집중' },
      { nameKo: '노르에피네프린', nameEn: 'Norepinephrine', level: 68, color: '#fb923c', role: '가슴 두근거림·생생한 기억' },
      { nameKo: '엔도르핀', nameEn: 'Endorphin', level: 82, color: '#34d399', role: '함께 있을 때의 안정과 위안' },
    ],
    cameraPos: [3.2, 0.9, 3.6],
    cameraTarget: [0.0, -0.08, 0.35],
  },
  {
    id: 'awe',
    hanja: '驚',
    group: 'life',
    nameKo: '인생의 순간 · 경외와 깨달음',
    nameEn: 'Awe & Epiphany',
    poeticTitle: '밤하늘의 은하수 앞에서 자아의 경계가 녹아내리는 고요한 전율',
    poeticQuote: '“거대한 자연이나 깊은 진실 앞에서 작은 ‘나’는 조용해지고, 세상과 하나 되는 시야가 열린다.”',
    color: '#38bdf8',
    secondaryColor: '#e8c47a',
    ambientTint: 'rgba(56, 189, 248, 0.14)',
    eegBand: 'Gamma Burst (40 Hz) · Alpha 정적',
    eegHz: 36,
    eegAmplitude: 0.80,
    pulseSpeed: 1.05,
    heartRateBpm: '64–74 BPM',
    summary:
      '경외감(Awe)을 느낄 때 자아 집착을 담당하는 디폴트 모드 네트워크(DMN)의 소음이 고요히 가라앉고, 시각·두정·전전두엽 전체에 40Hz 감마파 섬광이 번져 새로운 깨달음이 탄생합니다.',
    neuroscience:
      '광활한 시각 자극(V1 → 두정연합피질)이 기존 인지 틀을 넘어서면 전전두엽이 세계관을 확장(Accommodation)하고, 미주신경 활성과 함께 뇌섬엽에서 소름 돋는 전율(Chills)과 깊은 겸허함이 동시에 일어납니다.',
    activeRegions: ['v1', 'ppc', 'insula', 'pfc', 'hippocampus'],
    stages: [
      {
        regionId: 'v1',
        labelKo: '1. 일차시각피질 & 두정엽의 광활한 공간 지각',
        timeMs: '85 ms',
        detail: '압도적인 풍경이나 예술이 시각피질과 두정연합피질을 통해 자아보다 훨씬 큰 시공간으로 펼쳐집니다.',
      },
      {
        regionId: 'insula',
        labelKo: '2. 뇌섬엽의 경이로운 전율 (Chills)',
        timeMs: '210 ms',
        detail: '등줄기에 번지는 잔잔한 소름과 함께 호흡이 깊어지며 현재 순간에 온전히 깨어납니다.',
      },
      {
        regionId: 'hippocampus',
        labelKo: '3. 해마의 기억 재연결 (통찰의 불꽃)',
        timeMs: '360 ms',
        detail: '멀리 떨어져 있던 기억 조각들이 해마와 연합피질 사이에서 새로운 의미로 연결됩니다.',
      },
      {
        regionId: 'pfc',
        labelKo: '4. 전전두엽 자아 경계 완화 & 세계관 확장',
        timeMs: '540 ms',
        detail: '일상의 작은 걱정이 잦아들고, 타인과 우주에 대한 깊은 연결감과 영감이 자리 잡습니다.',
      },
    ],
    tracts: [
      { from: [0.38, -0.04, -1.94], to: [0.88, 0.92, -0.96], control: [0.85, 0.56, -1.58], stageIndex: 0 },
      { from: [-0.38, -0.04, -1.94], to: [-0.88, 0.92, -0.96], control: [-0.85, 0.56, -1.58], stageIndex: 0 },
      { from: [-0.88, 0.92, -0.96], to: [-0.94, -0.04, 0.24], control: [-1.18, 0.46, -0.35], stageIndex: 1 },
      { from: [0.88, 0.92, -0.96], to: [0.56, -0.44, -0.34], control: [0.98, 0.22, -0.78], stageIndex: 2 },
      { from: [-0.56, -0.44, -0.34], to: [-0.62, 0.36, 1.56], control: [-0.82, 0.34, 0.62], stageIndex: 3 },
      { from: [0.88, 0.92, -0.96], to: [0.62, 0.36, 1.56], control: [0.94, 0.92, 0.34], stageIndex: 3 },
    ],
    neurotransmitters: [
      { nameKo: '도파민', nameEn: 'Dopamine', level: 82, color: '#e8c47a', role: '발견과 통찰의 쾌감' },
      { nameKo: '옥시토신', nameEn: 'Oxytocin', level: 78, color: '#38bdf8', role: '세상과의 깊은 연결감' },
      { nameKo: '세로토닌', nameEn: 'Serotonin', level: 84, color: '#34d399', role: '고요하고 경건한 평정' },
      { nameKo: '코르티솔', nameEn: 'Cortisol', level: 15, color: '#fb7185', role: '자아 불안·긴장 해소' },
    ],
    cameraPos: [-3.9, 1.8, -3.2],
    cameraTarget: [0.0, 0.1, -0.2],
  },
];
