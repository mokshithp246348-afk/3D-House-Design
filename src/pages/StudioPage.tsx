import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Layers,
  Plus,
  RotateCcw,
  Sun,
  Moon,
  Trash2,
  Move,
  RotateCw,
  Maximize2,
} from 'lucide-react';
import { FURNITURE_CATALOG } from '../data/themesAndCatalog';
import { useStudioStore } from '../store/useStudioStore';
import { RoomCanvas3D } from '../components/studio3d/RoomCanvas3D';
import { RoomUploadPanel } from '../components/upload/RoomUploadPanel';
import { ThemeAndBudgetPanel } from '../components/themes/ThemeAndBudgetPanel';
import { ComparisonAndExportBar } from '../components/comparison/ComparisonAndExportBar';
import { LivePhotoEditor } from '../components/editor/LivePhotoEditor';

export const StudioPage: React.FC = () => {
  const {
    project,
    sceneItems,
    selectedItemId,
    transformMode,
    lightingMode,
    sunAzimuth,
    wallColor,
    floorColor,
    setDimensions,
    setWallColor,
    setFloorColor,
    setTransformMode,
    setCameraPreset,
    setLightingMode,
    setSunAzimuth,
    addSceneItem,
    updateSceneItem,
    removeSceneItem,
    resetLayout,
  } = useStudioStore();

  const [editorMode, setEditorMode] = useState<'3d' | 'photo'>('3d');
  const selectedItem = sceneItems.find((i) => i.id === selectedItemId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="h-14 border-b border-slate-800 px-4 flex items-center justify-between bg-slate-900/70">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="text-sm font-bold text-white flex items-center gap-1.5">
            <Box className="w-5 h-5 text-indigo-400" />
            StudioSpace AI
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-xs text-slate-300 font-medium truncate max-w-[180px]">
            {project.title}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg bg-slate-950 border border-slate-800 p-0.5 text-xs">
            <button
              onClick={() => setEditorMode('photo')}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                editorMode === 'photo' ? 'bg-[#D4A853] text-[#1C1B19]' : 'text-slate-400 hover:text-white'
              }`}
            >
              Live Photo
            </button>
            <button
              onClick={() => setEditorMode('3d')}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                editorMode === '3d' ? 'bg-[#D4A853] text-[#1C1B19]' : 'text-slate-400 hover:text-white'
              }`}
            >
              3D Studio
            </button>
          </div>
          <ComparisonAndExportBar />
        </div>
      </header>

      {/* Main 3-Column Desktop / Responsive Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 p-3">
        {/* Left Column: Upload + Dimensions/Materials + Catalog */}
        <aside className="lg:col-span-3 space-y-3 overflow-y-auto max-h-[calc(100vh-5rem)]">
          <RoomUploadPanel />

          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-white">Room Dimensions & Finishes</h3>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1 text-slate-400">
                <span>Length (ft)</span>
                <input
                  type="number"
                  min={6}
                  max={40}
                  value={project.roomDimensions.lengthFt}
                  onChange={(e) =>
                    setDimensions({ ...project.roomDimensions, lengthFt: Number(e.target.value) || 10 })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white"
                />
              </label>
              <label className="space-y-1 text-slate-400">
                <span>Width (ft)</span>
                <input
                  type="number"
                  min={6}
                  max={40}
                  value={project.roomDimensions.widthFt}
                  onChange={(e) =>
                    setDimensions({ ...project.roomDimensions, widthFt: Number(e.target.value) || 10 })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white"
                />
              </label>
              <label className="space-y-1 text-slate-400">
                <span>Height (ft)</span>
                <input
                  type="number"
                  min={7}
                  max={20}
                  value={project.roomDimensions.heightFt}
                  onChange={(e) =>
                    setDimensions({ ...project.roomDimensions, heightFt: Number(e.target.value) || 10 })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white"
                />
              </label>
            </div>
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-slate-300">
                Wall
                <input
                  type="color"
                  value={wallColor}
                  onChange={(e) => setWallColor(e.target.value)}
                  className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                />
              </label>
              <label className="flex items-center gap-2 text-slate-300">
                Floor
                <input
                  type="color"
                  value={floorColor}
                  onChange={(e) => setFloorColor(e.target.value)}
                  className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-400" />
              3D Asset Catalog
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {FURNITURE_CATALOG.map((asset) => (
                <button
                  key={asset.name}
                  onClick={() =>
                    addSceneItem({
                      id: `item-${Date.now()}`,
                      name: asset.name,
                      category: asset.category,
                      position: [0, 0, 0],
                      rotation: [0, 0, 0],
                      scale: [1, 1, 1],
                      color: asset.defaultColor,
                      dimensions: asset.dimensions,
                    })
                  }
                  className="p-2 rounded-lg border border-slate-800 bg-slate-950/70 hover:border-indigo-500 text-left text-xs transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-200 truncate">{asset.name}</span>
                    <Plus className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  </div>
                  <span className="text-[10px] text-slate-400">{asset.category}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Center Column: 3D Viewport + Controls */}
        <main className="lg:col-span-6 flex flex-col gap-2 min-h-[420px] lg:h-[calc(100vh-5rem)]">
          {/* 3D Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2">
            <div className="flex items-center gap-1">
              <button
                onClick={() => setTransformMode('translate')}
                className={`p-1.5 rounded text-xs flex items-center gap-1 ${
                  transformMode === 'translate' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Move className="w-3.5 h-3.5" /> Move
              </button>
              <button
                onClick={() => setTransformMode('rotate')}
                className={`p-1.5 rounded text-xs flex items-center gap-1 ${
                  transformMode === 'rotate' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" /> Rotate
              </button>
              <button
                onClick={() => setTransformMode('scale')}
                className={`p-1.5 rounded text-xs flex items-center gap-1 ${
                  transformMode === 'scale' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" /> Scale
              </button>
            </div>

            <div className="flex items-center gap-1 text-xs">
              <button
                onClick={() => setCameraPreset('isometric')}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                Iso
              </button>
              <button
                onClick={() => setCameraPreset('top')}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                Top
              </button>
              <button
                onClick={() => setCameraPreset('eye')}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                Eye
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setLightingMode(lightingMode === 'day' ? 'night' : 'day')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-amber-300"
              >
                {lightingMode === 'day' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                {lightingMode === 'day' ? 'Day' : 'Night'}
              </button>
              {lightingMode === 'day' && (
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={sunAzimuth}
                  onChange={(e) => setSunAzimuth(Number(e.target.value))}
                  className="w-16"
                  title="Sun Azimuth"
                />
              )}
              <button
                onClick={resetLayout}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          {/* Center Viewport: Live Photo or 3D Canvas */}
          <div className="flex-1 min-h-[360px]">
            {editorMode === 'photo' ? <LivePhotoEditor /> : <RoomCanvas3D />}
          </div>

          {/* Selected Item Inspector */}
          {selectedItem && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between text-xs">
              <span className="font-medium text-white">{selectedItem.name}</span>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 text-slate-400">
                  Color
                  <input
                    type="color"
                    value={selectedItem.color}
                    onChange={(e) => updateSceneItem(selectedItem.id, { color: e.target.value })}
                    className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                  />
                </label>
                <button
                  onClick={() => removeSceneItem(selectedItem.id)}
                  className="inline-flex items-center gap-1 text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Right Column: Themes, Vastu, INR Budget */}
        <aside className="lg:col-span-3 space-y-3 overflow-y-auto max-h-[calc(100vh-5rem)]">
          <ThemeAndBudgetPanel />
        </aside>
      </div>
    </div>
  );
};
