import React, { useState } from 'react';
import { Download, FileText, Share2, SlidersHorizontal } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useStudioStore } from '../../store/useStudioStore';

export const ComparisonAndExportBar: React.FC = () => {
  const { project, sceneItems, getBudgetINR, togglePublicShare } = useStudioStore();
  const [showCompare, setShowCompare] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);

  const exportPDF = () => {
    const doc = new jsPDF();
    const budget = getBudgetINR();
    doc.setFontSize(18);
    doc.text('StudioSpace AI — Client Design Proposal', 14, 20);
    doc.setFontSize(11);
    doc.text(`Project: ${project.title}`, 14, 30);
    doc.text(`Theme: ${project.selectedTheme} | Vastu: ${project.vastuEnabled ? 'Enabled' : 'Off'}`, 14, 37);
    doc.text(
      `Dimensions: ${project.roomDimensions.lengthFt}ft x ${project.roomDimensions.widthFt}ft x ${project.roomDimensions.heightFt}ft`,
      14,
      44
    );

    doc.setFontSize(13);
    doc.text('Itemized 3D Furniture List', 14, 58);
    doc.setFontSize(10);
    sceneItems.forEach((item, idx) => {
      doc.text(`${idx + 1}. ${item.name} (${item.category})`, 16, 66 + idx * 6);
    });

    const yStart = 76 + sceneItems.length * 6;
    doc.setFontSize(13);
    doc.text('INR Budget Planning Estimate', 14, yStart);
    doc.setFontSize(10);
    doc.text(`Total Estimate: INR ${budget.total.toLocaleString('en-IN')}`, 16, yStart + 8);
    doc.text(`Furniture (~40%): INR ${budget.furniture.toLocaleString('en-IN')}`, 16, yStart + 14);
    doc.text(`Wall Paint (~20%): INR ${budget.wallPaint.toLocaleString('en-IN')}`, 16, yStart + 20);
    doc.text(`Lighting (~10%): INR ${budget.lighting.toLocaleString('en-IN')}`, 16, yStart + 26);
    doc.text(`Decor & Curtains (~10%): INR ${budget.decorCurtainsCarpets.toLocaleString('en-IN')}`, 16, yStart + 32);
    doc.text(`Labor & Contingency (~20%): INR ${budget.laborContingency.toLocaleString('en-IN')}`, 16, yStart + 38);
    doc.text('* Planning estimates only — not guaranteed retail quotes.', 14, yStart + 48);

    doc.save(`${project.title.replace(/\s+/g, '_')}_Proposal.pdf`);
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setShowCompare((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Before / After
        </button>

        <button
          onClick={exportPDF}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white"
        >
          <FileText className="w-3.5 h-3.5" />
          Export PDF
        </button>

        <button
          onClick={togglePublicShare}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
            project.isPublic
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
          }`}
        >
          <Share2 className="w-3.5 h-3.5" />
          {project.isPublic ? 'Shared (/share/...)' : 'Share Design'}
        </button>
      </div>

      {showCompare && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Before & After Comparison</h3>
              <button
                onClick={() => setShowCompare(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>
            <div className="relative h-72 rounded-lg overflow-hidden border border-slate-800 bg-slate-950 select-none">
              <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-sm">
                Original Room Photo
              </div>
              <div
                className="absolute inset-0 bg-indigo-950/80 flex items-center justify-center text-indigo-200 text-sm border-r-2 border-white"
                style={{ width: `${sliderPos}%` }}
              >
                Redesigned ({project.selectedTheme})
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-end">
              <button
                onClick={() => {
                  const canvas = document.querySelector('canvas');
                  if (!canvas) return;
                  const a = document.createElement('a');
                  a.href = canvas.toDataURL('image/png');
                  a.download = `${project.title}_3D_Snapshot.png`;
                  a.click();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-xs text-white"
              >
                <Download className="w-3.5 h-3.5" />
                Download 3D PNG
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
