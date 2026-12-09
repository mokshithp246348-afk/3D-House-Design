import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Lamp,
  Layers,
  PaintBucket,
  Plus,
  RotateCcw,
  Sofa,
  Sparkles,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

const WALL_SWATCHES = [
  '#FAF8F5',
  '#E8DFD2',
  '#5B7B6B',
  '#D4A853',
  '#334155',
  '#8D5B4C',
  '#BAE6FD',
  '#FDE68A',
];

const RECOMMENDED_ITEMS = [
  '3-Seater Sofa',
  'Study Table',
  'Ergonomic Chair',
  'Gaming Setup (Laptop & Monitor)',
  'Floor Lamp',
  'Wardrobe',
];

export const LivePhotoEditor: React.FC = () => {
  const { project, wallColor, setWallColor, lightingMode, setLightingMode } = useStudioStore();
  const [activeTool, setActiveTool] = useState<'wall' | 'floor' | 'furniture' | 'lighting'>('wall');
  const [zoom, setZoom] = useState(1);
  const [showOriginal, setShowOriginal] = useState(false);
  const [wallTintActive, setWallTintActive] = useState(true);
  const [existingItems, setExistingItems] = useState<string[]>(['Bed', 'Side Table', 'Floor Lamp', 'Rug']);
  const [addedItems, setAddedItems] = useState<string[]>([]);

  const handleSelectWallColor = (hex: string) => {
    setWallColor(hex);
    setWallTintActive(true);
    setShowOriginal(false);
  };

  const handleRemoveItem = (item: string) => {
    setExistingItems((prev) => prev.filter((i) => i !== item));
  };

  const handleRemoveAll = () => {
    setExistingItems([]);
  };

  const handleAddItem = (item: string) => {
    if (!addedItems.includes(item)) {
      setAddedItems((prev) => [...prev, item]);
    }
  };

  return (
    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 h-full">
      {/* Left Tool Rail */}
      <div className="lg:col-span-2 bg-[#1C1B19] border border-slate-800 rounded-xl p-2 flex lg:flex-col gap-1.5 overflow-x-auto">
        {[
          { id: 'wall', label: 'Wall', icon: PaintBucket },
          { id: 'floor', label: 'Floor', icon: Layers },
          { id: 'furniture', label: 'Furniture', icon: Sofa },
          { id: 'lighting', label: 'Lighting', icon: Lamp },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTool === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTool(t.id as any)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#D4A853] text-[#1C1B19]'
                  : 'text-[#E8DFD2]/80 hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Center Photo Canvas */}
      <div className="lg:col-span-7 bg-[#1C1B19] border border-slate-800 rounded-xl p-3 flex flex-col justify-between min-h-[380px]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-[#E8DFD2]/80 font-medium">Live Photo Editor</span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowOriginal((v) => !v)}
              className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-xs text-white"
            >
              {showOriginal ? 'Viewing: Before' : 'Viewing: After'}
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(2, z + 0.15))}
              className="p-1.5 rounded bg-white/10 text-white"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.75, z - 0.15))}
              className="p-1.5 rounded bg-white/10 text-white"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setZoom(1);
                setExistingItems(['Bed', 'Side Table', 'Floor Lamp', 'Rug']);
                setAddedItems([]);
              }}
              className="p-1.5 rounded bg-white/10 text-white"
              title="Reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center overflow-hidden rounded-lg bg-slate-950 border border-slate-800 relative">
          {project.photoUrl ? (
            <div className="relative flex items-center justify-center" style={{ transform: `scale(${zoom})` }}>
              <img
                src={project.photoUrl}
                alt="Room"
                style={{
                  filter: showOriginal
                    ? 'none'
                    : lightingMode === 'night'
                      ? 'brightness(0.75) contrast(1.08)'
                      : 'brightness(1.04) saturate(1.06)',
                }}
                className="max-h-[420px] object-contain transition-all duration-200"
              />
              {!showOriginal && wallTintActive && (
                <div
                  className="absolute inset-0 pointer-events-none mix-blend-multiply opacity-45 transition-colors duration-200"
                  style={{ backgroundColor: wallColor }}
                />
              )}
              {!showOriginal && addedItems.length > 0 && (
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1.5 pointer-events-none">
                  {addedItems.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-full bg-[#D4A853] text-[#1C1B19] text-[11px] font-bold shadow"
                    >
                      + {item}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center p-8 space-y-2">
              <ImageIcon className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">
                Upload a room photograph in the left panel to start Live Photo Editing.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Right Properties Panel */}
      <div className="lg:col-span-3 bg-[#1C1B19] border border-slate-800 rounded-xl p-4 space-y-4 overflow-y-auto max-h-[520px]">
        <h4 className="text-xs font-semibold text-[#D4A853] uppercase tracking-wider">
          {activeTool} Controls
        </h4>

        {/* Wall Colours + Custom Picker */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#E8DFD2]">Wall Colours</p>
            <input
              type="color"
              value={wallColor}
              onChange={(e) => handleSelectWallColor(e.target.value)}
              className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
              title="Pick any custom wall colour"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {WALL_SWATCHES.map((hex) => (
              <button
                key={hex}
                onClick={() => handleSelectWallColor(hex)}
                style={{ backgroundColor: hex }}
                className={`w-7 h-7 rounded-full border-2 transition-transform ${
                  wallColor === hex ? 'border-[#D4A853] scale-110' : 'border-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Furniture Remove & Add Recommendations */}
        <div className="space-y-2 border-t border-slate-800 pt-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#E8DFD2] font-medium">Room Items</p>
            {existingItems.length > 0 && (
              <button
                onClick={handleRemoveAll}
                className="text-[11px] text-rose-400 hover:text-rose-300"
              >
                Remove All
              </button>
            )}
          </div>

          {existingItems.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {existingItems.map((item) => (
                <button
                  key={item}
                  onClick={() => handleRemoveItem(item)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 hover:border-rose-500"
                >
                  <span>{item}</span>
                  <Trash2 className="w-3 h-3 text-rose-400" />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-emerald-400">
              All items cleared! Choose replacements below:
            </p>
          )}

          <p className="text-xs text-[#E8DFD2] font-medium pt-1">Add Recommended Items</p>
          <div className="flex flex-wrap gap-1.5">
            {RECOMMENDED_ITEMS.map((item) => (
              <button
                key={item}
                onClick={() => handleAddItem(item)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-900 border border-slate-700 hover:border-[#D4A853] text-[11px] text-slate-200"
              >
                <Plus className="w-3 h-3 text-[#D4A853]" />
                <span>{item}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Lighting Preset */}
        <div className="space-y-2 border-t border-slate-800 pt-3">
          <p className="text-xs text-[#E8DFD2]">Lighting Preset</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => setLightingMode('day')}
              className={`py-2 rounded-lg border ${
                lightingMode === 'day'
                  ? 'border-[#D4A853] bg-[#D4A853]/15 text-white'
                  : 'border-slate-800 text-slate-400'
              }`}
            >
              Natural Day
            </button>
            <button
              onClick={() => setLightingMode('night')}
              className={`py-2 rounded-lg border ${
                lightingMode === 'night'
                  ? 'border-[#D4A853] bg-[#D4A853]/15 text-white'
                  : 'border-slate-800 text-slate-400'
              }`}
            >
              Warm Evening
            </button>
          </div>
        </div>

        <button
          onClick={() => {
            setWallTintActive(true);
            setShowOriginal(false);
          }}
          className="w-full py-2.5 rounded-lg bg-[#D4A853] hover:bg-[#c49742] text-[#1C1B19] text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" /> Apply Changes
        </button>
      </div>
    </div>
  );
};
