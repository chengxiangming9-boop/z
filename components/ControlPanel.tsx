import React, { useState } from 'react';
import { PhysicsConfig } from '../types';
import { generatePhysicsConfig } from '../services/geminiService';

interface ControlPanelProps {
  onConfigChange: (config: PhysicsConfig) => void;
  currentConfig: PhysicsConfig;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ onConfigChange, currentConfig }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const newConfig = await generatePhysicsConfig(prompt);
      onConfigChange(newConfig);
      setPrompt('');
    } catch (err) {
      setError("Failed to generate configuration. Please check your API key.");
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "A peaceful snowy night",
    "Furious red thunderstorm",
    "Digital matrix rain",
    "Cosmic vortex sucking everything in",
    "Exploding fireworks festival"
  ];

  return (
    <div className="absolute bottom-8 left-0 w-full z-10 flex flex-col items-center justify-end px-4 pointer-events-none">
      
      {/* Description Toast */}
      {currentConfig.description && (
        <div className="mb-6 max-w-lg text-center animate-fade-in pointer-events-auto">
          <p className="text-gray-400 text-xs uppercase tracking-widest mb-1 font-mono">Current Simulation</p>
          <p className="text-white text-lg font-light text-shadow-sm">{currentConfig.description}</p>
        </div>
      )}

      {/* Input Container */}
      <div className="w-full max-w-2xl bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl pointer-events-auto transition-all duration-300 hover:bg-black/50 hover:border-white/20">
        <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
            <div className="absolute left-4 text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"></path></svg>
            </div>
            <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe a scene... e.g., 'Golden fireflies in a forest'"
                className="w-full bg-transparent text-white placeholder-gray-500 pl-12 pr-14 py-3 outline-none font-light text-lg rounded-xl focus:bg-white/5 transition-colors"
                disabled={isLoading}
            />
            <button
                type="submit"
                disabled={isLoading || !prompt.trim()}
                className="absolute right-2 p-2 bg-white text-black rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
                {isLoading ? (
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                )}
            </button>
        </form>
        
        {/* Error Message */}
        {error && (
            <div className="mt-2 text-red-400 text-sm px-4">
                {error}
            </div>
        )}

        {/* Suggestions */}
        <div className="mt-4 flex flex-wrap gap-2 overflow-x-auto pb-1 hide-scrollbar">
            {suggestions.map((s) => (
                <button
                    key={s}
                    onClick={() => {
                        setPrompt(s);
                        // Optional: auto-submit
                        // generatePhysicsConfig(s).then(onConfigChange);
                    }}
                    className="px-3 py-1 text-xs bg-white/5 hover:bg-white/10 border border-white/5 rounded-full text-gray-300 transition-colors whitespace-nowrap"
                >
                    {s}
                </button>
            ))}
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
