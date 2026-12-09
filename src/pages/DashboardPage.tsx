import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Box,
  CheckCircle2,
  FolderOpen,
  Heart,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { ChatbotDrawer } from '../components/chat/ChatbotDrawer';

interface DashboardDesign {
  id: string;
  title: string;
  room_type: string;
  status: string;
  selected_theme: string;
  estimated_budget_inr: number;
  is_favorite: boolean;
  updated_at: string;
}

export const DashboardPage: React.FC = () => {
  const { user, signOut } = useAuthStore();
  const navigate = useNavigate();
  const [designs, setDesigns] = useState<DashboardDesign[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'rooms' | 'assistant'>('rooms');

  useEffect(() => {
    const loadDesigns = async () => {
      if (!isSupabaseConfigured || !supabase || !user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const { data, error } = await supabase
        .from('designs')
        .select('id, title, room_type, status, selected_theme, estimated_budget_inr, is_favorite, updated_at')
        .order('updated_at', { ascending: false });
      if (!error && data) {
        setDesigns(data);
      }
      setLoading(false);
    };
    loadDesigns();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    await supabase.from('designs').delete().eq('id', id);
    setDesigns((prev) => prev.filter((d) => d.id !== id));
  };

  const handleToggleFavorite = async (id: string, current: boolean) => {
    if (!supabase) return;
    await supabase.from('designs').update({ is_favorite: !current }).eq('id', id);
    setDesigns((prev) => prev.map((d) => (d.id === id ? { ...d, is_favorite: !current } : d)));
  };

  const filtered = designs.filter((d) => {
    const matchesSearch =
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.room_type.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || d.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const completedCount = designs.filter((d) => d.status === 'completed').length;
  const totalBudget = designs.reduce((acc, d) => acc + (Number(d.estimated_budget_inr) || 0), 0);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1E293B] flex flex-col md:flex-row">
      {/* Dark Charcoal Sidebar */}
      <aside className="w-full md:w-60 bg-[#1C1B19] text-[#E8DFD2] flex flex-col justify-between p-4 shrink-0">
        <div className="space-y-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-white px-2">
            <Box className="w-5 h-5 text-[#D4A853]" />
            <span>StudioSpace AI</span>
          </Link>

          <nav className="space-y-1 text-xs font-medium">
            <button
              onClick={() => setActiveTab('rooms')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg ${
                activeTab === 'rooms' ? 'bg-[#D4A853]/15 text-[#D4A853]' : 'hover:bg-white/5 text-[#E8DFD2]/80'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </button>
            <Link
              to="/quick-design"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/5 text-[#E8DFD2]/80"
            >
              <Sparkles className="w-4 h-4" /> AI Suggestions
            </Link>
            <button
              onClick={() => setActiveTab('assistant')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg ${
                activeTab === 'assistant' ? 'bg-[#D4A853]/15 text-[#D4A853]' : 'hover:bg-white/5 text-[#E8DFD2]/80'
              }`}
            >
              <MessageSquare className="w-4 h-4" /> AI Assistant
            </button>
            <Link
              to="/dashboard"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/5 text-[#E8DFD2]/80"
            >
              <Settings className="w-4 h-4" /> Settings
            </Link>
          </nav>
        </div>

        <button
          onClick={async () => {
            await signOut();
            navigate('/auth');
          }}
          className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-white/5 text-xs text-rose-300 mt-4"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </aside>

      {/* Main Warm Ivory Content */}
      <main className="flex-1 p-6 md:p-8 max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#1E293B]">
              Good Morning, {user?.fullName || 'Designer'}!
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">Your dream home starts here.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/quick-design"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B7B6B] hover:bg-[#4A6859] text-white text-xs font-bold shadow-sm transition-colors"
            >
              AI Suggestions
            </Link>
            <Link
              to="/studio"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4A853] hover:bg-[#c49742] text-[#1C1B19] text-xs font-bold shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" /> Create New Room
            </Link>
          </div>
        </div>

        {/* 3 Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white border border-[#E8DFD2] p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-[#FAF8F5] border border-[#E8DFD2] flex items-center justify-center">
              <FolderOpen className="w-5 h-5 text-[#D4A853]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#1E293B]">{designs.length}</p>
              <p className="text-xs text-slate-500">My Rooms</p>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#E8DFD2] p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-[#5B7B6B]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#1E293B]">{completedCount}</p>
              <p className="text-xs text-slate-500">Completed</p>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-[#E8DFD2] p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
              <IndianRupee className="w-5 h-5 text-[#D4A853]" />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#1E293B]">
                ₹{totalBudget.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-slate-500">Total Estimated Budget</p>
            </div>
          </div>
        </div>

        {/* Search & Filter or AI Assistant */}
        {activeTab === 'assistant' ? (
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#1E293B]">AI Design Assistant (Local Ollama)</h2>
            <ChatbotDrawer />
          </div>
        ) : (
        <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#1E293B]">My Rooms</h2>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rooms..."
                className="bg-white border border-[#E8DFD2] rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#5B7B6B]"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-white border border-[#E8DFD2] rounded-lg px-2.5 py-1.5 text-xs"
            >
              <option value="all">All Status</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        {/* Room Cards or Empty State */}
        {loading ? (
          <p className="text-xs text-slate-500">Loading your rooms...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E8DFD2] p-10 text-center space-y-3">
            <FolderOpen className="w-10 h-10 text-[#5B7B6B] mx-auto" />
            <h3 className="text-sm font-semibold text-[#1E293B]">No rooms yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Create your first room, upload a photograph, and let StudioSpace AI analyze and
              redesign it.
            </p>
            <Link
              to="/studio"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5B7B6B] text-white text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" /> Create New Room
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filtered.map((room) => (
              <div
                key={room.id}
                className="rounded-xl bg-white border border-[#E8DFD2] p-4 space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#1E293B]">{room.title}</h3>
                    <p className="text-[11px] text-slate-500">
                      {room.room_type} • {room.selected_theme}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleToggleFavorite(room.id, room.is_favorite)}
                      className={room.is_favorite ? 'text-rose-500' : 'text-slate-300 hover:text-rose-400'}
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>
                    <button
                      onClick={() => handleDelete(room.id)}
                      className="text-slate-300 hover:text-rose-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1E293B]">
                    ₹{(Number(room.estimated_budget_inr) || 0).toLocaleString('en-IN')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E8DFD2] text-[10px] capitalize">
                    {room.status.replace('_', ' ')}
                  </span>
                </div>

                <Link
                  to="/studio"
                  className="block w-full text-center py-2 rounded-lg bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-medium"
                >
                  Continue →
                </Link>
              </div>
            ))}
          </div>
        )}
        </>
        )}
      </main>
    </div>
  );
};
