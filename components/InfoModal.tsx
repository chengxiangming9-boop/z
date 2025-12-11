import React from 'react';

interface InfoModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={onClose}>
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
                <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Lizi 粒子</h2>
                <p className="text-gray-400 mb-6 text-sm">AI-Driven Particle Flow Simulation</p>
                
                <div className="space-y-4 text-gray-300 text-sm leading-relaxed">
                    <p>
                        This experiment connects <strong>Google's Gemini API</strong> to a high-performance particle physics engine.
                    </p>
                    <p>
                        Type any description, emotion, or physical phenomenon into the input box. Gemini will interpret your request and reconfigure the laws of physics—gravity, friction, color palettes, and behavioral modes—in real-time.
                    </p>
                    <div className="bg-neutral-800 p-3 rounded-lg border border-neutral-700">
                        <p className="text-xs text-gray-400 mb-1">Try typing:</p>
                        <ul className="list-disc list-inside space-y-1 text-blue-300">
                            <li>"A black hole consuming a galaxy"</li>
                            <li>"Gentle cherry blossoms falling"</li>
                            <li>"Chaotic data stream"</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InfoModal;