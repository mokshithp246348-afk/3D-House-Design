import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Sparkles, UploadCloud } from 'lucide-react';

interface QuickSuggestion {
  id: string;
  title: string;
  description: string;
  wallTint: string;
  brightness: number;
  previewUrl?: string;
}

type RoomPurpose = 'Living Room' | 'Bedroom' | 'Gaming Room' | 'Study Room' | 'Kitchen' | 'Home Office';

const SAMPLE_ROOMS: { label: RoomPurpose; url: string }[] = [
  { label: 'Living Room', url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=720&q=80' },
  { label: 'Bedroom', url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=720&q=80' },
  { label: 'Gaming Room', url: 'https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=720&q=80' },
  { label: 'Study Room', url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=720&q=80' },
  { label: 'Kitchen', url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=720&q=80' },
  { label: 'Home Office', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=720&q=80' },
];

const ROOM_STYLE_GALLERY: Record<RoomPurpose, { title: string; url: string; wallTint: string; brightness: number }[]> = {
  'Living Room': [
    { title: 'Modern Warm Ivory', url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=480&q=80', wallTint: '#E8DFD2', brightness: 1.05 },
    { title: 'Sage & Oak Lounge', url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=480&q=80', wallTint: '#5B7B6B', brightness: 1.02 },
    { title: 'Warm Gold Evening', url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=480&q=80', wallTint: '#D4A853', brightness: 0.96 },
    { title: 'Minimalist Alabaster', url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=480&q=80', wallTint: '#FAF8F5', brightness: 1.08 },
    { title: 'Scandinavian Light', url: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?w=480&q=80', wallTint: '#EAECEF', brightness: 1.06 },
    { title: 'Contemporary Earth', url: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?w=480&q=80', wallTint: '#D8D2C9', brightness: 1.0 },
  ],
  Bedroom: [
    { title: 'Cozy Modern Suite', url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=480&q=80', wallTint: '#E8DFD2', brightness: 1.04 },
    { title: 'Warm Teak & Linen', url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=480&q=80', wallTint: '#D4A853', brightness: 1.0 },
    { title: 'Minimalist Retreat', url: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=480&q=80', wallTint: '#FAF8F5', brightness: 1.06 },
    { title: 'Sage Calm Bedroom', url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=480&q=80', wallTint: '#5B7B6B', brightness: 1.02 },
    { title: 'Boutique Hotel Glow', url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=480&q=80', wallTint: '#D8D2C9', brightness: 0.96 },
    { title: 'Scandinavian Pastel', url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=480&q=80', wallTint: '#EAECEF', brightness: 1.05 },
  ],
  'Gaming Room': [
    { title: 'Cyber RGB Setup', url: 'https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=480&q=80', wallTint: '#1E293B', brightness: 0.95 },
    { title: 'Dual-Monitor Pro', url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=480&q=80', wallTint: '#334155', brightness: 0.98 },
    { title: 'Minimalist Battlestation', url: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=480&q=80', wallTint: '#475569', brightness: 1.02 },
    { title: 'Warm Wood & LED', url: 'https://images.unsplash.com/photo-1616588589676-62b3bd4ff6d2?w=480&q=80', wallTint: '#D4A853', brightness: 0.96 },
    { title: 'Acoustic Studio Den', url: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=480&q=80', wallTint: '#1C1B19', brightness: 0.94 },
    { title: 'Streamer Neon Loft', url: 'https://images.unsplash.com/photo-1603481588273-2f908a9a7a1b?w=480&q=80', wallTint: '#4F46E5', brightness: 0.95 },
  ],
  'Study Room': [
    { title: 'Bright Oak Study', url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=480&q=80', wallTint: '#FAF8F5', brightness: 1.06 },
    { title: 'Library & Bookshelf', url: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=480&q=80', wallTint: '#E8DFD2', brightness: 1.02 },
    { title: 'Sage Focus Desk', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=480&q=80', wallTint: '#5B7B6B', brightness: 1.04 },
    { title: 'Minimalist Corner', url: 'https://images.unsplash.com/photo-1486946255434-2466348c2166?w=480&q=80', wallTint: '#EAECEF', brightness: 1.06 },
    { title: 'Warm Lamp Reading', url: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=480&q=80', wallTint: '#D4A853', brightness: 0.98 },
    { title: 'Compact Student Nook', url: 'https://images.unsplash.com/photo-1519974719765-e6559eac2575?w=480&q=80', wallTint: '#D8D2C9', brightness: 1.03 },
  ],
  Kitchen: [
    { title: 'White Modular', url: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=480&q=80', wallTint: '#FAF8F5', brightness: 1.06 },
    { title: 'Warm Wood & Marble', url: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=480&q=80', wallTint: '#E8DFD2', brightness: 1.04 },
    { title: 'Sage Shaker Kitchen', url: 'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=480&q=80', wallTint: '#5B7B6B', brightness: 1.02 },
    { title: 'Modern Island', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=480&q=80', wallTint: '#D8D2C9', brightness: 1.03 },
    { title: 'Pendant Warmth', url: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=480&q=80', wallTint: '#D4A853', brightness: 0.98 },
    { title: 'Compact Urban Galley', url: 'https://images.unsplash.com/photo-1588854337221-4cf9fa96059c?w=480&q=80', wallTint: '#EAECEF', brightness: 1.05 },
  ],
  'Home Office': [
    { title: 'Executive Minimal', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=480&q=80', wallTint: '#EAECEF', brightness: 1.05 },
    { title: 'Warm Wood Studio', url: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=480&q=80', wallTint: '#E8DFD2', brightness: 1.03 },
    { title: 'Creative Loft Desk', url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=480&q=80', wallTint: '#FAF8F5', brightness: 1.06 },
    { title: 'Sage Productivity', url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=480&q=80', wallTint: '#5B7B6B', brightness: 1.02 },
    { title: 'Standing Desk Setup', url: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=480&q=80', wallTint: '#D8D2C9', brightness: 1.0 },
    { title: 'Evening Task Light', url: 'https://images.unsplash.com/photo-1486946255434-2466348c2166?w=480&q=80', wallTint: '#D4A853', brightness: 0.97 },
  ],
};

const ROOM_REQUIREMENTS: Record<RoomPurpose, string[]> = {
  'Living Room': ['3-Seater Sofa', 'TV Console', 'Coffee Table', 'Warm Floor Lamp'],
  Bedroom: ['Queen Bed', 'Wardrobe', 'Bedside Lamps', 'Dressing Mirror'],
  'Gaming Room': ['Gaming PC & Dual Monitors', 'RGB Ambient Lighting', 'Ergonomic Chair', 'Acoustic Wall Panels'],
  'Study Room': ['Bookshelf & Storage', 'Study Lamp', 'Ergonomic Desk', 'Books & Pen Organizer'],
  Kitchen: ['Modular Cabinets', 'Pendant Lights', 'Breakfast Counter', 'Spice Rack'],
  'Home Office': ['Standing Desk', 'Monitor Arm', 'Task Lighting', 'Filing Cabinet'],
};

const downsampleImage = (file: File, maxDim = 512): Promise<string> =>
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

export const QuickDesignPage: React.FC = () => {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [purpose, setPurpose] = useState<RoomPurpose>('Living Room');
  const [selectedReqs, setSelectedReqs] = useState<string[]>(['3-Seater Sofa', 'Warm Floor Lamp']);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<QuickSuggestion[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lastBase64, setLastBase64] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const toggleReq = (req: string) => {
    setSelectedReqs((prev) =>
      prev.includes(req) ? prev.filter((r) => r !== req) : [...prev, req]
    );
  };

  const generateSuggestions = async (base64: string | null, roomPurpose: RoomPurpose, reqs: string[]) => {
    setLoading(true);
    setSuggestions([]);
    setSelectedId(null);

    const reqText = reqs.length > 0 ? reqs.join(', ') : 'standard essentials';
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch('http://127.0.0.1:11434/api/chat', {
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
              content: `Analyze the exact room structure in this photo (walls, ceiling, windows, doors, layout, existing fixtures). Room type: ${roomPurpose}. User wants: ${reqText}. Return strict JSON: {"structureSummary":"brief 1-sentence description of the room structure","suggestions":[{"id":"1","title":"...","description":"specific placement & color advice based on the room structure","wallTint":"#E8DFD2","brightness":1.05}]} with 4 structure-aware designs.`,
              ...(base64 ? { images: [base64] } : {}),
            },
          ],
        }),
      });
      clearTimeout(timeoutId);
      if (!res.ok) throw new Error('Ollama error');
      const data = await res.json();
      const parsed = JSON.parse(data.message.content);
      if (Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0) {
        setSuggestions(parsed.suggestions);
        setLoading(false);
        return;
      }
    } catch {
      // Fast deterministic fallback if Ollama times out or is offline
    }

    const gallery = ROOM_STYLE_GALLERY[roomPurpose] || ROOM_STYLE_GALLERY['Living Room'];
    setSuggestions(
      gallery.map((g, idx) => ({
        id: String(idx + 1),
        title: `${g.title} ${roomPurpose}`,
        description: `Tailored ${roomPurpose.toLowerCase()} layout featuring ${reqText}.`,
        wallTint: g.wallTint,
        brightness: g.brightness,
        previewUrl: g.url,
      }))
    );
    setLoading(false);
  };

  const handleUpload = async (file: File) => {
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    const b64 = await downsampleImage(file, 512);
    setLastBase64(b64);
    await generateSuggestions(b64, purpose, selectedReqs);
  };

  const handleSelectSample = async (sample: { label: RoomPurpose; url: string }) => {
    setPhotoUrl(sample.url);
    setPurpose(sample.label);
    const defaultReqs = ROOM_REQUIREMENTS[sample.label].slice(0, 2);
    setSelectedReqs(defaultReqs);
    setLastBase64(null);
    await generateSuggestions(null, sample.label, defaultReqs);
  };

  const activeSuggestion = suggestions.find((s) => s.id === selectedId);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E293B] p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1E293B]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <span className="text-xs font-semibold text-[#5B7B6B]">AI Suggestions Dashboard</span>
        </div>

        <div className="rounded-2xl bg-white border border-[#E8DFD2] p-6 space-y-5 shadow-sm">
          <h1 className="text-xl font-bold text-[#1E293B]">Upload Room or Pick a Sample</h1>

          {/* 6 Sample Room Images */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {SAMPLE_ROOMS.map((s) => (
              <button
                key={s.label}
                onClick={() => handleSelectSample(s)}
                className={`rounded-lg overflow-hidden border text-left transition-all ${purpose === s.label && photoUrl === s.url
                    ? 'border-[#5B7B6B] ring-2 ring-[#5B7B6B]/30'
                    : 'border-[#E8DFD2] hover:border-[#D4A853]'
                  }`}
              >
                <img src={s.url} alt={s.label} className="w-full h-14 object-cover" />
                <p className="text-[10px] font-semibold p-1 truncate text-center">{s.label}</p>
              </button>
            ))}
          </div>

          <div
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-[#E8DFD2] hover:border-[#5B7B6B] rounded-xl p-5 text-center cursor-pointer bg-[#FAF8F5]"
          >
            <UploadCloud className="w-7 h-7 text-[#5B7B6B] mx-auto mb-1.5" />
            <p className="text-xs font-medium">Or click to upload your own room photo (JPG, PNG, WEBP)</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUpload(f);
              }}
            />
          </div>

          {photoUrl && (
            <div className="relative rounded-xl overflow-hidden border border-[#E8DFD2] bg-slate-950">
              <img
                src={photoUrl}
                alt="Uploaded room"
                style={{
                  filter: activeSuggestion ? `brightness(${activeSuggestion.brightness}) saturate(1.1)` : 'none',
                }}
                className="w-full max-h-[380px] object-contain mx-auto transition-all duration-300"
              />
              {activeSuggestion && (
                <div
                  className="absolute inset-0 pointer-events-none mix-blend-soft-light opacity-40"
                  style={{ backgroundColor: activeSuggestion.wallTint }}
                />
              )}
            </div>
          )}

          {/* Room Purpose & Requirement Questions */}
          {photoUrl && (
            <div className="rounded-xl bg-[#FAF8F5] border border-[#E8DFD2] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#1E293B]">
                  1. What type of room is this?
                </span>
                <select
                  value={purpose}
                  onChange={(e) => {
                    const next = e.target.value as RoomPurpose;
                    setPurpose(next);
                    setSelectedReqs(ROOM_REQUIREMENTS[next].slice(0, 2));
                  }}
                  className="bg-white border border-[#E8DFD2] rounded-lg px-2.5 py-1 text-xs font-medium"
                >
                  {(Object.keys(ROOM_REQUIREMENTS) as RoomPurpose[]).map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#1E293B]">
                  2. What do you need in this {purpose}?
                </span>
                <div className="flex flex-wrap gap-2">
                  {ROOM_REQUIREMENTS[purpose].map((req) => {
                    const active = selectedReqs.includes(req);
                    return (
                      <button
                        key={req}
                        onClick={() => toggleReq(req)}
                        className={`px-3 py-1 rounded-full text-xs border transition-colors ${active
                            ? 'bg-[#5B7B6B] text-white border-[#5B7B6B]'
                            : 'bg-white text-slate-600 border-[#E8DFD2]'
                          }`}
                      >
                        {req}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={() => generateSuggestions(lastBase64, purpose, selectedReqs)}
                className="px-4 py-2 rounded-lg bg-[#D4A853] hover:bg-[#c49742] text-[#1C1B19] text-xs font-bold"
              >
                Update Recommendations
              </button>
            </div>
          )}

          {loading && (
            <p className="text-xs text-[#5B7B6B] font-medium">
              Generating tailored {purpose} suggestions (3–5 sec)...
            </p>
          )}

          {suggestions.length > 0 && (
            <div className="space-y-3 pt-1">
              <h2 className="text-sm font-bold text-[#1E293B] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#D4A853]" />
                Select a Design Below
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {suggestions.map((s) => {
                  const selected = s.id === selectedId;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSelectedId(s.id)}
                      className={`text-left p-4 rounded-xl border transition-all ${selected
                          ? 'border-[#5B7B6B] bg-[#5B7B6B]/10'
                          : 'border-[#E8DFD2] bg-[#FAF8F5] hover:border-[#D4A853]'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#1E293B]">{s.title}</span>
                        {selected && <Check className="w-4 h-4 text-[#5B7B6B] shrink-0" />}
                      </div>
                      {s.previewUrl && (
                        <img
                          src={s.previewUrl}
                          alt={s.title}
                          className="w-full h-28 object-cover rounded-lg mt-2 border border-[#E8DFD2]"
                        />
                      )}
                      <p className="text-xs text-slate-600 mt-2">{s.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
