import React, { useState, useEffect } from 'react';
import type { SaveManager } from '../game/systems/SaveManager';

interface MainMenuProps {
  saveManager: SaveManager | null;
  onNewGame: (slotId: number, playerName: string) => void;
  onLoadGame: (slotId: number) => void;
  onOpenSettings: () => void;
  onOpenParentDashboard: () => void;
}

interface SlotInfo {
  slotId: number;
  timestamp: number;
  playerName?: string;
  rank?: number;
  treasures?: number;
}

export const MainMenu: React.FC<MainMenuProps> = ({ saveManager, onNewGame, onLoadGame, onOpenSettings, onOpenParentDashboard }) => {
  const [slots, setSlots] = useState<Array<SlotInfo | null>>([null, null, null]);
  const [showNewGame, setShowNewGame] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [playerName, setPlayerName] = useState('');

  useEffect(() => {
    if (!saveManager) return;
    saveManager.listSlots().then(setSlots);
  }, [saveManager]);

  // Esc from new-game form returns to slot selection
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showNewGame) {
        setShowNewGame(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showNewGame]);

  const handleStartNew = () => {
    if (playerName.trim().length > 0) {
      onNewGame(selectedSlot, playerName.trim());
    }
  };

  const rankStars = (rank: number) => '★'.repeat(rank) + '☆'.repeat(Math.max(0, 7 - rank));

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-[#0a0a2e] to-[#1a1a4e]">
      {/* Title */}
      <h1 className="font-game text-4xl text-yellow-400 mb-2 drop-shadow-lg" style={{ textShadow: '3px 3px 0 #4a2800' }}>
        Treasure Peak
      </h1>
      <p className="font-ui text-sm text-blue-200 mb-8">A Math Mountain Adventure</p>

      {!showNewGame ? (
        <div className="flex flex-col gap-3 w-80">
          {/* Save slots */}
          {slots.map((slot, i) => (
            <button
              key={i}
              autoFocus={i === 0}
              onClick={() => slot ? onLoadGame(i) : (setSelectedSlot(i), setShowNewGame(true))}
              className="bg-[#2a2a5a] hover:bg-[#3a3a7a] border border-[#4a4a8a] rounded-lg p-3 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-400"
            >
              <div className="flex justify-between items-center">
                <span className="font-game text-xs text-yellow-400">Slot {i + 1}</span>
                {slot && <span className="text-xs text-gray-400">{new Date(slot.timestamp).toLocaleDateString()}</span>}
              </div>
              {slot ? (
                <div className="mt-1">
                  <div className="font-ui font-bold text-white">{slot.playerName || 'Explorer'}</div>
                  <div className="flex justify-between text-xs text-gray-300 mt-1">
                    <span>{rankStars(slot.rank ?? 1)}</span>
                    <span>{slot.treasures ?? 0}/450 treasures</span>
                  </div>
                </div>
              ) : (
                <div className="mt-1 font-ui text-gray-400">Empty — Start New Adventure</div>
              )}
            </button>
          ))}

          {/* Bottom buttons */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={onOpenSettings}
              className="flex-1 bg-[#333355] hover:bg-[#444477] rounded-lg py-2 font-game text-xs text-white transition-colors"
            >
              Settings
            </button>
            <button
              onClick={onOpenParentDashboard}
              className="flex-1 bg-[#333355] hover:bg-[#444477] rounded-lg py-2 font-game text-xs text-white transition-colors"
            >
              For Parents
            </button>
          </div>
        </div>
      ) : (
        /* New game form */
        <div className="flex flex-col gap-4 w-80 bg-[#2a2a5a] rounded-lg p-6 border border-[#4a4a8a]">
          <h2 className="font-game text-sm text-yellow-400 text-center">New Adventure</h2>
          <div>
            <label className="font-ui text-sm text-gray-300 block mb-1">What's your name, Explorer?</label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={16}
              placeholder="Enter your name"
              className="w-full bg-[#1a1a3a] border border-[#4a4a8a] rounded px-3 py-2 text-white font-ui focus:outline-none focus:border-yellow-400"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleStartNew()}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleStartNew}
              disabled={playerName.trim().length === 0}
              className="flex-1 bg-yellow-500 hover:bg-yellow-400 disabled:bg-gray-600 disabled:text-gray-400 rounded-lg py-2 font-game text-xs text-black transition-colors"
            >
              Start!
            </button>
            <button
              onClick={() => setShowNewGame(false)}
              className="flex-1 bg-[#444444] hover:bg-[#555555] rounded-lg py-2 font-game text-xs text-white transition-colors"
            >
              Back
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <p className="text-xs text-gray-500 mt-8 font-ui">
        Inspired by Treasure MathStorm! by The Learning Company
      </p>
    </div>
  );
};
