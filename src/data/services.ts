export type VehicleTypeId = 'coupe' | 'sedan' | 'suv' | 'supercar';
export type ServiceId = 'wash' | 'polish' | 'wax' | 'wrap' | 'interior';
export type WrapFinishId =
  | 'factory-obsidian'
  | 'obsidian-satin'
  | 'british-racing-gloss'
  | 'frozen-tungsten-bronze'
  | 'stealth-matte-carbon'
  | 'nardo-grey';

export type InteriorHotspotId = 'leather' | 'steam' | 'ozone';

export interface VehicleTier {
  id: VehicleTypeId;
  label: string;
  subtitle: string;
  examples: string;
  priceMultiplier: number;
  durationMultiplier: number;
}

export interface DetailingService {
  id: ServiceId;
  code: string;
  nameDe: string;
  nameEn: string;
  tagline: string;
  basePriceEur: number;
  baseHours: number;
  deliverables: string[];
}

export interface WrapFinish {
  id: WrapFinishId;
  name: string;
  germanLabel: string;
  swatchHex: string;
  swatchSecondaryHex: string;
  color: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  envMapIntensity: number;
  filmSpec: string;
  priceDeltaEur: number;
  selectableInStudio: boolean;
}

export interface InteriorHotspot {
  id: InteriorHotspotId;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  metrics: string;
  /** 3D position in Studio World coordinates (car centered at origin, front +Z, driver +X) */
  position: [number, number, number];
  /** Focused camera world position when user clicks this hotspot */
  cameraPos: [number, number, number];
  /** Focused camera lookAt target when user clicks this hotspot */
  cameraTarget: [number, number, number];
}

export interface ChapterMeta {
  index: number;
  id: string;
  code: string;
  labelDe: string;
  labelEn: string;
  shortLabel: string;
  scrollTargetRatio: number;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    index: 0,
    id: 'wash',
    code: '01',
    labelDe: 'Handwäsche',
    labelEn: 'Deep Wash',
    shortLabel: 'Wash',
    scrollTargetRatio: 0.0,
  },
  {
    index: 1,
    id: 'polish',
    code: '02',
    labelDe: 'Politur & Wachs',
    labelEn: 'Polish & Wax',
    shortLabel: 'Polish',
    scrollTargetRatio: 0.34,
  },
  {
    index: 2,
    id: 'wrap',
    code: '03',
    labelDe: 'Vollfolierung',
    labelEn: 'Wrap Studio',
    shortLabel: 'Wrap',
    scrollTargetRatio: 0.54,
  },
  {
    index: 3,
    id: 'interior',
    code: '04',
    labelDe: 'Innenraum',
    labelEn: 'Interior Craft',
    shortLabel: 'Interior',
    scrollTargetRatio: 0.8,
  },
  {
    index: 4,
    id: 'finale',
    code: '05',
    labelDe: 'Übergabe',
    labelEn: 'The Finale',
    shortLabel: 'Finale',
    scrollTargetRatio: 1.0,
  },
];

export const VEHICLE_TIERS: VehicleTier[] = [
  {
    id: 'coupe',
    label: 'Coupe / GT',
    subtitle: '2-Door Sport & Grand Tourer',
    examples: '911 · AMG GT · Vantage',
    priceMultiplier: 1.0,
    durationMultiplier: 1.0,
  },
  {
    id: 'sedan',
    label: 'Sedan / Touring',
    subtitle: 'Executive & Performance Saloon',
    examples: 'Taycan · M3 · RS6',
    priceMultiplier: 1.12,
    durationMultiplier: 1.1,
  },
  {
    id: 'suv',
    label: 'Performance SUV',
    subtitle: 'Full-Size Utility & Luxury 4×4',
    examples: 'Cayenne · Urus · G63',
    priceMultiplier: 1.28,
    durationMultiplier: 1.25,
  },
  {
    id: 'supercar',
    label: 'Supercar / Exotic',
    subtitle: 'Track-Spec & Bespoke Carbon Body',
    examples: 'GT3 RS · 296 GTB · 750S',
    priceMultiplier: 1.45,
    durationMultiplier: 1.35,
  },
];

export const DETAILING_SERVICES: DetailingService[] = [
  {
    id: 'wash',
    code: 'SVC-01',
    nameDe: 'Handwäsche & Dekontamination',
    nameEn: 'Deep Hand Wash',
    tagline: 'pH-neutral snow foam, two-bucket contact wash, iron fallout & clay decontamination.',
    basePriceEur: 190,
    baseHours: 2.5,
    deliverables: ['De-ionized rinse', 'Iron & tar removal', 'Wheel barrel detailing'],
  },
  {
    id: 'polish',
    code: 'SVC-02',
    nameDe: 'Lackaufbereitung & Politur',
    nameEn: 'Multi-Stage Paint Correction',
    tagline: 'Ultrasonic depth mapping and 2-to-3 stage rotary/DA correction eliminating 95%+ swirls.',
    basePriceEur: 740,
    baseHours: 9.0,
    deliverables: ['Micron paint gauge map', 'Swirl & hologram removal', 'Jeweling finish pass'],
  },
  {
    id: 'wax',
    code: 'SVC-03',
    nameDe: 'Carnauba Wachs & Glass Seal',
    nameEn: 'Waxing & Hydrophobic Glass Coat',
    tagline: 'Hand-applied Swiss carnauba wax & SiO2 topcoat delivering mirror gloss and extreme beading.',
    basePriceEur: 360,
    baseHours: 3.5,
    deliverables: ['Warm optical gloss depth', 'Hydrophobic glass layer', 'Infrared curing'],
  },
  {
    id: 'wrap',
    code: 'SVC-04',
    nameDe: 'Vollfolierung & Stealth PPF',
    nameEn: 'Bespoke Wrapping & PPF',
    tagline: 'Seamless panel-wrapped architectural vinyl or self-healing urethane protection with tucked edges.',
    basePriceEur: 3600,
    baseHours: 34.0,
    deliverables: ['Zero visible seams', 'Trim-removed tucking', '5-year studio warranty'],
  },
  {
    id: 'interior',
    code: 'SVC-05',
    nameDe: 'Innenraumreinigung & Pflege',
    nameEn: 'Interior Detailing & Ozone',
    tagline: 'Dry-vapor steam extraction, matte leather/Alcantara nourishment, carbon polish & ozone sterilization.',
    basePriceEur: 420,
    baseHours: 5.0,
    deliverables: ['Matte OEM leather finish', 'Alcantara fiber revival', 'Medical-grade ozone cycle'],
  },
];

export const WRAP_FINISHES: WrapFinish[] = [
  {
    id: 'factory-obsidian',
    name: 'Factory Obsidian Gloss',
    germanLabel: 'Werkslack Tiefschwarz',
    swatchHex: '#0b0c0e',
    swatchSecondaryHex: '#24262b',
    color: '#0a0b0d',
    metalness: 0.36,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.025,
    envMapIntensity: 1.85,
    filmSpec: 'OEM Deep Obsidian Lacquer',
    priceDeltaEur: 0,
    selectableInStudio: false,
  },
  {
    id: 'obsidian-satin',
    name: 'Obsidian Satin',
    germanLabel: 'Obsidian Seidenmatt',
    swatchHex: '#151619',
    swatchSecondaryHex: '#2e3035',
    color: '#111215',
    metalness: 0.42,
    roughness: 0.35,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
    envMapIntensity: 1.35,
    filmSpec: 'Satin Cast Film · 180 μm',
    priceDeltaEur: 0,
    selectableInStudio: true,
  },
  {
    id: 'british-racing-gloss',
    name: 'British Racing Gloss',
    germanLabel: 'British Racing Hochglanz',
    swatchHex: '#0d3221',
    swatchSecondaryHex: '#1f573d',
    color: '#092719',
    metalness: 0.34,
    roughness: 0.09,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.9,
    filmSpec: 'Liquid-Gloss Cast · 125 μm',
    priceDeltaEur: 350,
    selectableInStudio: true,
  },
  {
    id: 'frozen-tungsten-bronze',
    name: 'Frozen Tungsten Bronze',
    germanLabel: 'Wolfram Bronze Frozen',
    swatchHex: '#7d5326',
    swatchSecondaryHex: '#c4863d',
    color: '#6b4520',
    metalness: 0.82,
    roughness: 0.27,
    clearcoat: 0.42,
    clearcoatRoughness: 0.24,
    envMapIntensity: 1.75,
    filmSpec: 'Atelier Signature Metallic · 160 μm',
    priceDeltaEur: 650,
    selectableInStudio: true,
  },
  {
    id: 'stealth-matte-carbon',
    name: 'Stealth Matte Carbon',
    germanLabel: 'Stealth Matt Karbon PPF',
    swatchHex: '#232528',
    swatchSecondaryHex: '#3c3e43',
    color: '#1b1c1f',
    metalness: 0.56,
    roughness: 0.49,
    clearcoat: 0.06,
    clearcoatRoughness: 0.58,
    envMapIntensity: 1.25,
    filmSpec: 'Self-Healing Stealth PPF · 205 μm',
    priceDeltaEur: 850,
    selectableInStudio: true,
  },
  {
    id: 'nardo-grey',
    name: 'Nardo Grey',
    germanLabel: 'Nardograu Glanz',
    swatchHex: '#686d73',
    swatchSecondaryHex: '#8d9298',
    color: '#5c6167',
    metalness: 0.14,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.022,
    envMapIntensity: 1.7,
    filmSpec: 'Solid Architectural Cast · 115 μm',
    priceDeltaEur: 250,
    selectableInStudio: true,
  },
];

export const STUDIO_WRAP_OPTIONS = WRAP_FINISHES.filter((w) => w.selectableInStudio);

export function getWrapById(id: WrapFinishId): WrapFinish {
  return WRAP_FINISHES.find((w) => w.id === id) ?? WRAP_FINISHES[0];
}

export const INTERIOR_HOTSPOTS: InteriorHotspot[] = [
  {
    id: 'ozone',
    code: 'INT-01',
    title: 'Ozone & Cockpit Treatment',
    subtitle: 'Steering Column · Binnacle · Climate Ducts',
    description:
      'Active O3 molecular neutralization eliminates embedded cabin odors and bacteria across ventilation ducts while anti-static polymer dressing protects gauges and tactile switchgear.',
    metrics: '0.08 PPM O3 CYCLE · 45 MIN SEALED',
    position: [0.34, 0.80, 0.25],
    cameraPos: [0.76, 1.00, -0.34],
    cameraTarget: [0.22, 0.78, 0.32],
  },
  {
    id: 'steam',
    code: 'INT-02',
    title: 'Dry-Vapor Steam Extraction',
    subtitle: 'Carbon Console · Carpets · Entry Sills',
    description:
      '165 °C dry-vapor micro-steam lifts compacted grit from stitching channels, carbon weaves, and deep-pile carpets with near-zero moisture residue.',
    metrics: '165 °C DRY VAPOR · 5% RESIDUAL MOISTURE',
    position: [-0.02, 0.62, 0.14],
    cameraPos: [0.84, 1.02, -0.26],
    cameraTarget: [-0.04, 0.58, 0.18],
  },
  {
    id: 'leather',
    code: 'INT-03',
    title: 'Alcantara & Leather Conditioning',
    subtitle: 'Sport Bucket Bolsters · Perforated Inserts',
    description:
      'pH-balanced aniline cleaning followed by breathable matte-finish lanolin conditioning restores factory satin suppleness without greasy residue.',
    metrics: 'OEM MATTE SATIN · UV-BLOCK SHIELD',
    position: [-0.34, 0.74, -0.18],
    cameraPos: [0.86, 1.00, -0.05],
    cameraTarget: [-0.34, 0.70, -0.18],
  },
];
