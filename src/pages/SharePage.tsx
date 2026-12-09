import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Box } from 'lucide-react';
import { RoomCanvas3D } from '../components/studio3d/RoomCanvas3D';
import { useStudioStore } from '../store/useStudioStore';

export const SharePage: React.FC = () => {
  const { shareToken } = useParams();
  const { project } = useStudioStore();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="h-14 border-b border-slate-800 px-6 flex items-center justify-between bg-slate-900/70">
        <div className="flex items-center gap-2 font-bold text-white">
          <Box className="w-5 h-5 text-indigo-400" />
          StudioSpace AI — Read-Only Share ({shareToken})
        </div>
        <Link
          to="/studio"
          className="px-3 py-1.5 rounded-lg bg-indigo-600 text-xs font-medium text-white"
        >
          Open Studio
        </Link>
      </header>
      <div className="p-4 flex-1 h-[calc(100vh-3.5rem)]">
        <p className="text-xs text-slate-400 mb-2">
          Viewing: <span className="text-white font-medium">{project.title}</span> ({project.selectedTheme})
        </p>
        <div className="h-[calc(100%-2rem)]">
          <RoomCanvas3D readOnly />
        </div>
      </div>
    </div>
  );
};
