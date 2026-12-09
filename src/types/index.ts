export type DesignThemeId =
  | 'Minimalist'
  | 'Scandinavian'
  | 'Traditional Indian'
  | 'Contemporary'
  | 'Industrial'
  | 'Luxury'
  | 'Bohemian';

export type RoomType =
  | 'Living Room'
  | 'Bedroom'
  | 'Kitchen'
  | 'Dining Room'
  | 'Home Office'
  | 'Bathroom';

export interface BoundingBox {
  id: string;
  label: string;
  category: 'furniture' | 'window' | 'door' | 'clutter' | 'open_zone';
  /** Normalized [y_min, x_min, y_max, x_max] scaled to [0, 1000] */
  box_2d: [number, number, number, number];
}

export interface RoomAnalysis {
  roomType: RoomType;
  estimatedStyle: string;
  lightingConditions: string;
  wallColors: { label: string; hex: string }[];
  floorColors: { label: string; hex: string }[];
  availableSpaceAssessment: string;
  clutteredAreas: string[];
  emptySpaces: string[];
  recommendedArrangements: string[];
  roomImprovementSuggestions: string[];
  boundingBoxes: BoundingBox[];
}

export interface ThemeRecommendation {
  id: DesignThemeId;
  title: string;
  wallPaint: { name: string; hex: string; finish: string };
  flooring: { name: string; material: 'oak' | 'marble' | 'parquet' | 'concrete'; hex: string };
  furnitureCombo: string[];
  curtainFabric: string;
  carpetPairing: string;
  lightingFixtures: string[];
  decorativeAccents: string[];
  layoutVariations: string[];
  aiRationale: string;
  vastuNotes: string;
  tierMultiplier: number;
}

export interface RoomDimensions {
  lengthFt: number;
  widthFt: number;
  heightFt: number;
}

export interface BudgetBreakdownINR {
  total: number;
  furniture: number;
  wallPaint: number;
  lighting: number;
  decorCurtainsCarpets: number;
  laborContingency: number;
}

export type FurnitureCategory =
  | 'Seating'
  | 'TV Units'
  | 'Storage'
  | 'Lighting'
  | 'Curtains'
  | 'Carpets'
  | 'Wall Decorations';

export interface SceneItem {
  id: string;
  name: string;
  category: FurnitureCategory;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  dimensions: [number, number, number]; // width, height, depth in meters
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  patchSuggestion?: Partial<SceneItem> & { targetId?: string };
}

export interface DesignProject {
  id: string;
  title: string;
  status: 'uploading' | 'analyzing' | 'ready' | 'customized' | 'archived';
  roomDimensions: RoomDimensions;
  selectedTheme: DesignThemeId;
  vastuEnabled: boolean;
  compassDirection: 'North' | 'East' | 'South' | 'West' | 'North-East';
  photoUrl?: string;
  lastViewedAt: string;
  isPublic: boolean;
  shareToken: string;
}
