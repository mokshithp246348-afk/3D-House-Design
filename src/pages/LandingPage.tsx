import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Camera,
  Clock,
  IndianRupee,
  Layers,
  MessageSquare,
  Palette,
  Rocket,
  Save,
  Share2,
  Sparkles,
  SunMoon,
  Wand2,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E293B]">
      {/* Dark Charcoal & Warm Gold Top Header */}
      <header className="bg-[#1C1B19] text-white border-b border-white/10 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#D4A853]/20 border border-[#D4A853]/40 flex items-center justify-center">
              <Box className="w-5 h-5 text-[#D4A853]" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white">StudioSpace AI</span>
              <p className="text-[10px] text-[#E8DFD2]/70 -mt-0.5">Your Room, Your Imagination</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#E8DFD2]/80">
            <Link to="/dashboard" className="hover:text-[#D4A853] transition-colors">Dashboard</Link>
            <Link to="/studio" className="hover:text-[#D4A853] transition-colors">Live Photo Editor</Link>
            <Link to="/studio" className="hover:text-[#D4A853] transition-colors">3D Room Editor</Link>
            <Link to="/auth" className="hover:text-[#D4A853] transition-colors">Sign In</Link>
          </nav>

          <Link
            to="/auth"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D4A853] hover:bg-[#c49742] text-[#1C1B19] text-xs font-bold transition-colors"
          >
            Get Started <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Banner matching Section 9 ("Redesign Your Space with AI Magic") */}
      <section className="max-w-6xl mx-auto px-6 pt-8 pb-12">
        <div className="relative rounded-2xl overflow-hidden bg-[#1C1B19] text-white border border-[#E8DFD2] shadow-xl p-8 md:p-14 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div
            className="absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(circle at 75% 30%, rgba(212, 168, 83, 0.35), transparent 55%), radial-gradient(circle at 20% 80%, rgba(91, 123, 107, 0.3), transparent 50%)',
            }}
          />
          <div className="relative z-10 md:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A853]/20 border border-[#D4A853]/40 text-[#D4A853] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              AI Powered Interior Design
            </span>
            <h1 className="text-3xl md:text-5xl font-bold leading-tight">
              Redesign Your Space
              <br />
              <span className="text-[#D4A853]">with AI Magic</span>
            </h1>
            <p className="text-sm text-[#E8DFD2]/85">
              Upload • Design • Transform — From real room photos to Live Photo &amp; 3D Studio
              editing with Vastu &amp; INR budget planning.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D4A853] hover:bg-[#c49742] text-[#1C1B19] font-bold text-sm transition-colors"
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/studio"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/15 hover:bg-white/15 text-white font-medium text-sm transition-colors"
              >
                Open 3D Studio
              </Link>
            </div>
          </div>

          <div className="relative z-10 md:col-span-5 grid grid-cols-2 gap-3 text-xs">
            {[
              { icon: Sparkles, label: 'AI Powered Design' },
              { icon: Camera, label: 'Live Photo Editor' },
              { icon: Box, label: '3D Room Editor' },
              { icon: Save, label: 'Save & Share' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm space-y-2"
                >
                  <Icon className="w-5 h-5 text-[#D4A853]" />
                  <p className="font-semibold text-white">{item.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Extra Features Grid matching Section 8 */}
      <section className="max-w-6xl mx-auto px-6 pb-16 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#1E293B]">Complete Studio Capabilities</h2>
          <Link to="/studio" className="text-xs font-semibold text-[#5B7B6B] hover:underline">
            Explore in Studio →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Palette, title: 'AI Mood Board', desc: '7 curated interior themes', bg: 'bg-amber-50 border-amber-200' },
            { icon: Layers, title: 'Furniture Catalogue', desc: 'Interactive 3D & photo assets', bg: 'bg-orange-50 border-orange-200' },
            { icon: IndianRupee, title: 'Budget Planner', desc: 'Itemized INR cost estimates', bg: 'bg-emerald-50 border-emerald-200' },
            { icon: Wand2, title: 'Design Variations', desc: 'Multiple layout options', bg: 'bg-purple-50 border-purple-200' },
            { icon: SunMoon, title: 'Day & Night Preview', desc: 'Real-time lighting simulation', bg: 'bg-sky-50 border-sky-200' },
            { icon: Clock, title: 'Version History', desc: 'Undo, redo & reset layouts', bg: 'bg-rose-50 border-rose-200' },
            { icon: MessageSquare, title: 'AI Assistant Chat', desc: 'Multilingual & voice ready', bg: 'bg-indigo-50 border-indigo-200' },
            { icon: Share2, title: 'Share & Export PDF', desc: 'Client-ready jsPDF reports', bg: 'bg-teal-50 border-teal-200' },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.title}
                to="/studio"
                className={`rounded-xl border p-4 space-y-2 hover:shadow-md transition-shadow ${feat.bg}`}
              >
                <Icon className="w-5 h-5 text-[#1E293B]" />
                <h3 className="text-sm font-bold text-[#1E293B]">{feat.title}</h3>
                <p className="text-xs text-slate-600">{feat.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};
