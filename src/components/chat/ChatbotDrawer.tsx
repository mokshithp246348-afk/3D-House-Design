import React, { useState } from 'react';
import { MessageSquare, Mic, Send, Sparkles } from 'lucide-react';
import { useStudioStore } from '../../store/useStudioStore';

export const ChatbotDrawer: React.FC = () => {
  const { messages, addChatMessage, project, updateSceneItem, sceneItems } = useStudioStore();
  const [input, setInput] = useState('');
  const [lang, setLang] = useState('en-IN');

  const handleSend = async () => {
    if (!input.trim()) return;
    const userText = input;
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user' as const,
      content: userText,
      createdAt: new Date().toISOString(),
    };
    addChatMessage(userMsg);
    setInput('');

    const target = sceneItems[0];
    try {
      const res = await fetch('http://127.0.0.1:11434/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen3-vl:8b',
          stream: false,
          messages: [
            {
              role: 'system',
              content: `You are StudioSpace AI, an interior design assistant. Current room: ${project.title}, theme: ${project.selectedTheme}, dimensions: ${project.roomDimensions.lengthFt}x${project.roomDimensions.widthFt}ft, Vastu: ${project.vastuEnabled ? 'ON' : 'OFF'}. Reply concisely in ${lang}.`,
            },
            { role: 'user', content: userText },
          ],
        }),
      });
      if (!res.ok) throw new Error('Ollama offline');
      const data = await res.json();
      addChatMessage({
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.message?.content || 'Here is my suggestion for your room.',
        createdAt: new Date().toISOString(),
        patchSuggestion: target ? { targetId: target.id, position: [-0.4, 0, 1.0] } : undefined,
      });
    } catch {
      addChatMessage({
        id: `a-${Date.now()}`,
        role: 'assistant',
        content:
          'Local Ollama (127.0.0.1:11434) is not running. Start it with `ollama run qwen3-vl:8b` to get live local AI answers.',
        createdAt: new Date().toISOString(),
      });
    }
  };

  const startVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const rec = new SpeechRecognition();
    rec.lang = lang;
    rec.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
    };
    rec.start();
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/90 flex flex-col h-80">
      <div className="p-3 border-b border-slate-800 flex items-center justify-between">
        <span className="text-xs font-semibold text-white flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
          AI Design Assistant
        </span>
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="bg-slate-950 border border-slate-700 rounded text-[11px] px-1.5 py-0.5 text-slate-300"
        >
          <option value="en-IN">English</option>
          <option value="hi-IN">हिन्दी</option>
          <option value="kn-IN">ಕನ್ನಡ</option>
          <option value="ta-IN">தமிழ்</option>
          <option value="te-IN">తెలుగు</option>
          <option value="mr-IN">मराठी</option>
          <option value="bn-IN">বাংলা</option>
          <option value="ml-IN">മലയാളം</option>
        </select>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 text-xs">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`p-2.5 rounded-lg max-w-[90%] ${
              m.role === 'user'
                ? 'ml-auto bg-indigo-600 text-white'
                : 'bg-slate-950 border border-slate-800 text-slate-200'
            }`}
          >
            <p>{m.content}</p>
            {m.patchSuggestion?.targetId && (
              <button
                onClick={() =>
                  updateSceneItem(m.patchSuggestion!.targetId!, {
                    position: m.patchSuggestion!.position,
                  })
                }
                className="mt-2 inline-flex items-center gap-1 px-2 py-1 rounded bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 text-[11px]"
              >
                <Sparkles className="w-3 h-3" />
                Apply to 3D
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="p-2 border-t border-slate-800 flex items-center gap-1.5">
        <button
          onClick={startVoice}
          title="Voice Input"
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
        >
          <Mic className="w-3.5 h-3.5" />
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask in English or Hindi..."
          className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
        />
        <button
          onClick={handleSend}
          className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
