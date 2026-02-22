import React, { useState, useEffect } from 'react';

interface SettingsProps {
  onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onClose }) => {
  const [musicVolume, setMusicVolume] = useState(50);
  const [sfxVolume, setSfxVolume] = useState(70);
  const [voiceVolume, setVoiceVolume] = useState(80);
  const [textSize, setTextSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [highContrast, setHighContrast] = useState(false);

  // Esc to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-[#0a0a2e] to-[#1a1a4e]">
      <div className="w-96 bg-[#2a2a5a] rounded-lg p-6 border border-[#4a4a8a]">
        <h2 className="font-game text-lg text-yellow-400 text-center mb-6">Settings</h2>

        {/* Audio */}
        <div className="space-y-4 mb-6">
          <h3 className="font-game text-xs text-blue-300">Audio</h3>

          <div className="flex items-center justify-between">
            <label className="font-ui text-sm text-gray-300">Music</label>
            <input
              type="range" min="0" max="100" value={musicVolume}
              onChange={(e) => setMusicVolume(Number(e.target.value))}
              className="w-40 accent-yellow-400"
            />
            <span className="font-ui text-xs text-gray-400 w-8 text-right">{musicVolume}%</span>
          </div>

          <div className="flex items-center justify-between">
            <label className="font-ui text-sm text-gray-300">Sound FX</label>
            <input
              type="range" min="0" max="100" value={sfxVolume}
              onChange={(e) => setSfxVolume(Number(e.target.value))}
              className="w-40 accent-yellow-400"
            />
            <span className="font-ui text-xs text-gray-400 w-8 text-right">{sfxVolume}%</span>
          </div>

          <div className="flex items-center justify-between">
            <label className="font-ui text-sm text-gray-300">Voice</label>
            <input
              type="range" min="0" max="100" value={voiceVolume}
              onChange={(e) => setVoiceVolume(Number(e.target.value))}
              className="w-40 accent-yellow-400"
            />
            <span className="font-ui text-xs text-gray-400 w-8 text-right">{voiceVolume}%</span>
          </div>
        </div>

        {/* Accessibility */}
        <div className="space-y-4 mb-6">
          <h3 className="font-game text-xs text-blue-300">Accessibility</h3>

          <div className="flex items-center justify-between">
            <label className="font-ui text-sm text-gray-300">Text Size</label>
            <div className="flex gap-2">
              {(['small', 'medium', 'large'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => setTextSize(size)}
                  className={`px-3 py-1 rounded text-xs font-ui ${
                    textSize === size ? 'bg-yellow-500 text-black' : 'bg-[#444466] text-gray-300'
                  }`}
                >
                  {size.charAt(0).toUpperCase() + size.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="font-ui text-sm text-gray-300">High Contrast</label>
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={`px-4 py-1 rounded text-xs font-ui ${
                highContrast ? 'bg-yellow-500 text-black' : 'bg-[#444466] text-gray-300'
              }`}
            >
              {highContrast ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Controls info */}
        <div className="space-y-2 mb-6">
          <h3 className="font-game text-xs text-blue-300">Controls</h3>
          <div className="grid grid-cols-2 gap-1 text-xs font-ui text-gray-400">
            <span>Move:</span><span className="text-gray-200">Arrow Keys / WASD</span>
            <span>Throw Net:</span><span className="text-gray-200">Spacebar</span>
            <span>Interact:</span><span className="text-gray-200">Enter</span>
            <span>Speed Skate:</span><span className="text-gray-200">Down + Left/Right</span>
            <span>Pause:</span><span className="text-gray-200">Escape</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-yellow-500 hover:bg-yellow-400 rounded-lg py-2 font-game text-xs text-black transition-colors"
        >
          Done
        </button>
      </div>
    </div>
  );
};
