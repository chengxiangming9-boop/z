import React, { useState } from 'react';
import ParticleCanvas from './components/ParticleCanvas';
import ControlPanel from './components/ControlPanel';
import InfoModal from './components/InfoModal';
import { PhysicsConfig, SimulationMode } from './types';
import { DEFAULT_CONFIG } from './services/geminiService';

const App: React.FC = () => {
  const [config, setConfig] = useState<PhysicsConfig>(DEFAULT_CONFIG);
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black selection:bg-blue-500 selection:text-white">
      {/* Background Canvas */}
      <ParticleCanvas config={config} />

      {/* Header / Logo */}
      <header className="absolute top-0 left-0 w-full p-6 z-10 flex justify-between items-start pointer-events-none">
        <div>
           <h1 className="text-2xl font-bold tracking-tight text-white/90 font-mono">Lizi 粒子</h1>
           <p className="text-xs text-white/50 tracking-widest mt-1">AI PARTICLE FLOW</p>
        </div>
        <button 
            onClick={() => setIsInfoOpen(true)}
            className="pointer-events-auto p-2 bg-white/10 hover:bg-white/20 rounded-full text-white/80 transition-all backdrop-blur-md"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        </button>
      </header>

      {/* Controls */}
      <ControlPanel onConfigChange={setConfig} currentConfig={config} />

      {/* Info Modal */}
      <InfoModal isOpen={isInfoOpen} onClose={() => setIsInfoOpen(false)} />
    </div>
  );
};

export default App;
