import React from 'react';
import { Compass, IndianRupee, Sparkles } from 'lucide-react';
import { SEVEN_THEMES } from '../../data/themesAndCatalog';
import { useStudioStore } from '../../store/useStudioStore';
import { DesignThemeId } from '../../types';

const THEME_IDS = Object.keys(SEVEN_THEMES) as DesignThemeId[];

export const ThemeAndBudgetPanel: React.FC = () => {
  const {
    project,
    setTheme,
    toggleVastu,
    setCompassDirection,
    getBudgetINR,
  } = useStudioStore();

  const activeTheme = SEVEN_THEMES[project.selectedTheme];
  const budget = getBudgetINR();

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            7 Curated Themes
          </h3>
          <span className="text-xs text-slate-400">{project.selectedTheme}</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {THEME_IDS.map((id) => {
            const t = SEVEN_THEMES[id];
            const selected = project.selectedTheme === id;
            return (
              <button
                key={id}
                onClick={() => setTheme(id)}
                className={`text-left p-2.5 rounded-lg border text-xs transition-all ${
                  selected
                    ? 'border-indigo-500 bg-indigo-500/15 text-white'
                    : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium truncate">{t.title}</span>
                  <span
                    className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                    style={{ backgroundColor: t.wallPaint.hex }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">{t.flooring.name}</p>
              </button>
            );
          })}
        </div>

        <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-xs space-y-1.5">
          <p className="text-slate-200 font-medium">AI Rationale</p>
          <p className="text-slate-400 leading-relaxed">{activeTheme.aiRationale}</p>
        </div>
      </div>

      {/* Vastu Shastra Toggle */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-semibold text-white">Vastu Shastra Mode</span>
          </div>
          <button
            onClick={toggleVastu}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
              project.vastuEnabled ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {project.vastuEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {project.vastuEnabled && (
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Room Facing</span>
              <select
                value={project.compassDirection}
                onChange={(e) => setCompassDirection(e.target.value as any)}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-200"
              >
                <option value="North">North</option>
                <option value="East">East</option>
                <option value="South">South</option>
                <option value="West">West</option>
                <option value="North-East">North-East</option>
              </select>
            </div>
            <p className="text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded p-2">
              {activeTheme.vastuNotes}
            </p>
          </div>
        )}
      </div>

      {/* Dynamic INR Budget Estimator */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
            <IndianRupee className="w-4 h-4 text-emerald-400" />
            INR Budget Estimator
          </h3>
          <span className="text-sm font-bold text-emerald-400">
            ₹{budget.total.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="space-y-1.5 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Furniture (~40%)</span>
            <span>₹{budget.furniture.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Wall Paint & Textures (~20%)</span>
            <span>₹{budget.wallPaint.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Lighting (~10%)</span>
            <span>₹{budget.lighting.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Decor, Curtains & Carpets (~10%)</span>
            <span>₹{budget.decorCurtainsCarpets.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Labor & Contingency (~20%)</span>
            <span>₹{budget.laborContingency.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 italic border-t border-slate-800 pt-2">
          * Planning estimates only — not guaranteed retail quotes.
        </p>
      </div>
    </div>
  );
};
