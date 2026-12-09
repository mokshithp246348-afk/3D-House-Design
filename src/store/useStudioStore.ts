import { create } from 'zustand';
import {
  BudgetBreakdownINR,
  ChatMessage,
  DesignProject,
  DesignThemeId,
  RoomAnalysis,
  RoomDimensions,
  SceneItem,
} from '../types';
import { INITIAL_SCENE_ITEMS, SEVEN_THEMES } from '../data/themesAndCatalog';

export type CameraPreset = 'isometric' | 'top' | 'eye';
export type TransformMode = 'translate' | 'rotate' | 'scale';

interface StudioState {
  project: DesignProject;
  analysis: RoomAnalysis | null;
  sceneItems: SceneItem[];
  selectedItemId: string | null;
  transformMode: TransformMode;
  cameraPreset: CameraPreset;
  lightingMode: 'day' | 'night';
  sunAzimuth: number;
  wallColor: string;
  floorColor: string;
  messages: ChatMessage[];
  lastSavedAt: string | null;

  setDimensions: (dims: RoomDimensions) => void;
  setTheme: (theme: DesignThemeId) => void;
  toggleVastu: () => void;
  setCompassDirection: (dir: DesignProject['compassDirection']) => void;
  setAnalysis: (analysis: RoomAnalysis, photoUrl?: string) => void;
  selectItem: (id: string | null) => void;
  setTransformMode: (mode: TransformMode) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  setLightingMode: (mode: 'day' | 'night') => void;
  setSunAzimuth: (deg: number) => void;
  setWallColor: (hex: string) => void;
  setFloorColor: (hex: string) => void;
  addSceneItem: (item: SceneItem) => void;
  updateSceneItem: (id: string, patch: Partial<SceneItem>) => void;
  removeSceneItem: (id: string) => void;
  resetLayout: () => void;
  addChatMessage: (msg: ChatMessage) => void;
  getBudgetINR: () => BudgetBreakdownINR;
  togglePublicShare: () => void;
}

const DEFAULT_PROJECT: DesignProject = {
  id: 'proj-living-001',
  title: 'Modern Bengaluru Living Room',
  status: 'ready',
  roomDimensions: { lengthFt: 14, widthFt: 12, heightFt: 10 },
  selectedTheme: 'Contemporary',
  vastuEnabled: true,
  compassDirection: 'North-East',
  lastViewedAt: new Date().toISOString(),
  isPublic: false,
  shareToken: 'ss-demo-9f4a2c',
};

export const useStudioStore = create<StudioState>((set, get) => ({
  project: DEFAULT_PROJECT,
  analysis: null,
  sceneItems: INITIAL_SCENE_ITEMS,
  selectedItemId: null,
  transformMode: 'translate',
  cameraPreset: 'isometric',
  lightingMode: 'day',
  sunAzimuth: 45,
  wallColor: SEVEN_THEMES.Contemporary.wallPaint.hex,
  floorColor: SEVEN_THEMES.Contemporary.flooring.hex,
  messages: [
    {
      id: 'msg-welcome',
      role: 'assistant',
      content:
        'Namaste! I am your StudioSpace AI assistant. Ask me anything about your room layout, Vastu alignment, or INR budget in English or 7 Indian languages.',
      createdAt: new Date().toISOString(),
    },
  ],
  lastSavedAt: null,

  setDimensions: (roomDimensions) =>
    set((s) => ({
      project: { ...s.project, roomDimensions },
      lastSavedAt: new Date().toISOString(),
    })),

  setTheme: (selectedTheme) => {
    const theme = SEVEN_THEMES[selectedTheme];
    set((s) => ({
      project: { ...s.project, selectedTheme },
      wallColor: theme.wallPaint.hex,
      floorColor: theme.flooring.hex,
      lastSavedAt: new Date().toISOString(),
    }));
  },

  toggleVastu: () =>
    set((s) => ({
      project: { ...s.project, vastuEnabled: !s.project.vastuEnabled },
    })),

  setCompassDirection: (compassDirection) =>
    set((s) => ({
      project: { ...s.project, compassDirection },
    })),

  setAnalysis: (analysis, photoUrl) =>
    set((s) => ({
      analysis,
      project: {
        ...s.project,
        photoUrl: photoUrl ?? s.project.photoUrl,
        status: 'ready',
      },
    })),

  selectItem: (selectedItemId) => set({ selectedItemId }),
  setTransformMode: (transformMode) => set({ transformMode }),
  setCameraPreset: (cameraPreset) => set({ cameraPreset }),
  setLightingMode: (lightingMode) => set({ lightingMode }),
  setSunAzimuth: (sunAzimuth) => set({ sunAzimuth }),
  setWallColor: (wallColor) => set({ wallColor, lastSavedAt: new Date().toISOString() }),
  setFloorColor: (floorColor) => set({ floorColor, lastSavedAt: new Date().toISOString() }),

  addSceneItem: (item) =>
    set((s) => ({
      sceneItems: [...s.sceneItems, item],
      selectedItemId: item.id,
      lastSavedAt: new Date().toISOString(),
    })),

  updateSceneItem: (id, patch) =>
    set((s) => ({
      sceneItems: s.sceneItems.map((it) => (it.id === id ? { ...it, ...patch } : it)),
      lastSavedAt: new Date().toISOString(),
    })),

  removeSceneItem: (id) =>
    set((s) => ({
      sceneItems: s.sceneItems.filter((it) => it.id !== id),
      selectedItemId: s.selectedItemId === id ? null : s.selectedItemId,
      lastSavedAt: new Date().toISOString(),
    })),

  resetLayout: () =>
    set({
      sceneItems: INITIAL_SCENE_ITEMS,
      selectedItemId: null,
      lastSavedAt: new Date().toISOString(),
    }),

  addChatMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),

  getBudgetINR: () => {
    const { roomDimensions, selectedTheme } = get().project;
    const areaSqFt = roomDimensions.lengthFt * roomDimensions.widthFt;
    const multiplier = SEVEN_THEMES[selectedTheme].tierMultiplier;
    const baseTotal = Math.round(areaSqFt * 450 * multiplier);
    return {
      total: baseTotal,
      furniture: Math.round(baseTotal * 0.4),
      wallPaint: Math.round(baseTotal * 0.2),
      lighting: Math.round(baseTotal * 0.1),
      decorCurtainsCarpets: Math.round(baseTotal * 0.1),
      laborContingency: Math.round(baseTotal * 0.2),
    };
  },

  togglePublicShare: () =>
    set((s) => ({
      project: { ...s.project, isPublic: !s.project.isPublic },
    })),
}));
