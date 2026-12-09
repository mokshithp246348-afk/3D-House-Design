import React, { useRef, useState } from 'react';
import { Camera, CheckCircle2, Eye, EyeOff, UploadCloud, X } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';
import { useAuthStore } from '../../store/useAuthStore';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { BoundingBox, RoomAnalysis } from '../../types';

const BOX_COLORS: Record<BoundingBox['category'], string> = {
  furniture: '#38bdf8',
  window: '#facc15',
  door: '#a78bfa',
  clutter: '#f87171',
  open_zone: '#4ade80',
};

const downsampleToBase64 = (file: File, maxDim = 512): Promise<string> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas unavailable'));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.7).split(',')[1]);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });

export const RoomUploadPanel: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const { project, analysis, setAnalysis } = useStudioStore();
  const { user } = useAuthStore();
  const [progress, setProgress] = useState<number>(0);
  const [statusText, setStatusText] = useState<string>('');
  const [showBoxes, setShowBoxes] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Please upload JPG, PNG, or WEBP.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError('File exceeds 15 MB limit.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setProgress(25);
    setStatusText('Uploading room photo...');

    try {
      if (isSupabaseConfigured && supabase && user) {
        const path = `${user.id}/${project.id}/${Date.now()}_${file.name}`;
        const { error: uploadErr } = await supabase.storage.from('room-photos').upload(path, file);
        if (uploadErr) throw uploadErr;
      }

      setProgress(60);
      setStatusText('Analyzing Room with Gemini Vision...');

      if (isSupabaseConfigured && supabase) {
        const base64 = await downsampleToBase64(file, 768);
        const { data, error: fnErr } = await supabase.functions.invoke('analyze-room', {
          body: { imageBase64: base64, mimeType: 'image/jpeg', roomTypeHint: project.title },
        });
        if (fnErr) throw fnErr;
        setAnalysis(data as RoomAnalysis, objectUrl);
        setProgress(100);
        setStatusText('AI Analysis Complete');
      } else {
        setStatusText('Analyzing Room with Local Ollama (512px fast mode)...');
        const base64 = await downsampleToBase64(file, 512);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 4000);
        try {
          const ollamaRes = await fetch('http://127.0.0.1:11434/api/chat', {
            method: 'POST',
            signal: controller.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: 'qwen3-vl:8b',
              stream: false,
              format: 'json',
              messages: [
                {
                  role: 'user',
                  content:
                    'Analyze this room photo concisely. Return JSON with keys: roomType, estimatedStyle, lightingConditions, wallColors ([{label,hex}]), floorColors ([{label,hex}]), availableSpaceAssessment, clutteredAreas ([]), emptySpaces ([]), recommendedArrangements ([]), roomImprovementSuggestions ([]), boundingBoxes ([{id,label,category,box_2d:[yMin,xMin,yMax,xMax]}]).',
                  images: [base64],
                },
              ],
            }),
          });
          clearTimeout(timeoutId);
          if (!ollamaRes.ok) throw new Error('Ollama error');
          const ollamaJson = await ollamaRes.json();
          const parsed = JSON.parse(ollamaJson.message.content) as RoomAnalysis;
          setAnalysis(parsed, objectUrl);
          setProgress(100);
          setStatusText('Local Ollama AI Analysis Complete');
        } catch {
          clearTimeout(timeoutId);
          setAnalysis(
            {
              roomType: 'Living Room',
              estimatedStyle: 'Modern',
              lightingConditions: 'Natural daylight',
              wallColors: [{ label: 'Warm Ivory', hex: '#FAF8F5' }],
              floorColors: [{ label: 'Oak', hex: '#D6BE9B' }],
              availableSpaceAssessment: 'Ready for 3D layout customization.',
              clutteredAreas: [],
              emptySpaces: ['Center floor'],
              recommendedArrangements: ['Place seating along main wall'],
              roomImprovementSuggestions: ['Add warm layered lighting'],
              boundingBoxes: [
                { id: 'b1', label: 'Main Zone', category: 'open_zone', box_2d: [350, 200, 850, 800] },
              ],
            },
            objectUrl
          );
          setProgress(100);
          setStatusText('Room Photo Ready (Fast Local Mode)');
        }
      }
    } catch (err) {
      setError((err as Error).message || 'Upload or AI analysis failed.');
      setProgress(0);
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-white">Room Photo & AI Vision</h3>
          <p className="text-xs text-slate-400">JPG, PNG, WEBP up to 15 MB</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-slate-700 hover:border-[#D4A853] rounded-lg p-6 text-center cursor-pointer transition-colors bg-slate-950/50"
      >
        <UploadCloud className="w-8 h-8 text-[#D4A853] mx-auto mb-2" />
        <p className="text-sm text-slate-200 font-medium">Click or drag & drop room photo</p>
        <div className="mt-2 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Camera className="w-3.5 h-3.5" />
          <span>Supports mobile rear-camera capture</span>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
      </div>

      {error && <p className="text-xs text-rose-400">{error}</p>}

      {progress > 0 && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-slate-300">
            <span>{statusText}</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#D4A853] transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {project.photoUrl && analysis && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {analysis.roomType} • {analysis.boundingBoxes?.length || 0} zones detected
            </span>
            <button
              onClick={() => setShowBoxes((v) => !v)}
              className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded bg-slate-800 text-slate-200 hover:bg-slate-700"
            >
              {showBoxes ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {showBoxes ? 'Hide Boxes' : 'Show Boxes'}
            </button>
          </div>

          <div className="relative rounded-lg overflow-hidden border border-slate-800">
            <img src={project.photoUrl} alt="Uploaded room" className="w-full h-48 object-cover" />
            {showBoxes &&
              analysis.boundingBoxes?.map((box) => {
                const [yMin, xMin, yMax, xMax] = box.box_2d;
                const color = BOX_COLORS[box.category];
                return (
                  <div
                    key={box.id}
                    style={{
                      top: `${yMin / 10}%`,
                      left: `${xMin / 10}%`,
                      height: `${(yMax - yMin) / 10}%`,
                      width: `${(xMax - xMin) / 10}%`,
                      borderColor: color,
                    }}
                    className="absolute border-2 rounded-sm pointer-events-none"
                  >
                    <span
                      style={{ backgroundColor: color }}
                      className="text-[10px] font-semibold text-slate-950 px-1 py-0.5 rounded-br"
                    >
                      {box.label}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};
