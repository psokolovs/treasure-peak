import React, { useState, useEffect } from 'react';

interface ParentDashboardProps {
  onClose: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({ onClose }) => {
  const [pin, setPin] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [tab, setTab] = useState<'overview' | 'skills' | 'settings'>('overview');

  // Esc to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // Placeholder data — in production, read from Zustand store
  const stats = {
    treasures: 0,
    rank: 1,
    rankTitle: 'Beginner',
    ascents: 0,
    timePlayed: '0h 0m',
    thawState: 'Frozen',
    problemsSolved: 0,
    accuracy: 0,
  };

  const skillBreakdown = [
    { name: 'Addition', accuracy: 0, total: 0 },
    { name: 'Subtraction', accuracy: 0, total: 0 },
    { name: 'Telling Time', accuracy: 0, total: 0 },
    { name: 'Money', accuracy: 0, total: 0 },
    { name: 'Place Value', accuracy: 0, total: 0 },
    { name: 'Counting', accuracy: 0, total: 0 },
    { name: 'Patterns', accuracy: 0, total: 0 },
    { name: 'Multiplication', accuracy: 0, total: 0 },
    { name: 'Fractions', accuracy: 0, total: 0 },
  ];

  if (!authenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-[#0a0a2e] to-[#1a1a4e]">
        <div className="w-80 bg-[#2a2a5a] rounded-lg p-6 border border-[#4a4a8a]">
          <h2 className="font-game text-sm text-yellow-400 text-center mb-4">Parent Dashboard</h2>
          <p className="font-ui text-sm text-gray-300 mb-4 text-center">
            Enter PIN to access (default: 1234)
          </p>
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            maxLength={4}
            placeholder="PIN"
            autoFocus
            className="w-full bg-[#1a1a3a] border border-[#4a4a8a] rounded px-3 py-2 text-white text-center font-game text-lg tracking-widest focus:outline-none focus:border-yellow-400 mb-4"
            onKeyDown={(e) => e.key === 'Enter' && setAuthenticated(true)}
          />
          <div className="flex gap-2">
            <button
              onClick={() => setAuthenticated(true)}
              className="flex-1 bg-yellow-500 hover:bg-yellow-400 rounded py-2 font-game text-xs text-black"
            >
              Enter
            </button>
            <button
              onClick={onClose}
              className="flex-1 bg-[#444444] hover:bg-[#555555] rounded py-2 font-game text-xs text-white"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0a0a2e] to-[#1a1a4e] p-4 overflow-auto">
      <div className="max-w-lg mx-auto w-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-game text-sm text-yellow-400">Parent Dashboard</h2>
          <button onClick={onClose} className="font-game text-xs text-gray-400 hover:text-white">
            ✕ Close
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-4">
          {(['overview', 'skills', 'settings'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-t font-game text-xs transition-colors ${
                tab === t ? 'bg-[#2a2a5a] text-yellow-400' : 'bg-[#1a1a3a] text-gray-500 hover:text-gray-300'
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <div className="bg-[#2a2a5a] rounded-lg p-4 border border-[#3a3a6a]">
          {tab === 'overview' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <StatCard label="Treasures" value={`${stats.treasures}/450`} />
                <StatCard label="Star Rank" value={`${stats.rankTitle} (${'★'.repeat(stats.rank)})`} />
                <StatCard label="Ascents" value={String(stats.ascents)} />
                <StatCard label="Time Played" value={stats.timePlayed} />
                <StatCard label="Problems Solved" value={String(stats.problemsSolved)} />
                <StatCard label="Overall Accuracy" value={`${stats.accuracy}%`} />
              </div>
              <div className="bg-[#1a1a3a] rounded p-3">
                <p className="font-ui text-xs text-gray-400">Mountain State</p>
                <p className="font-ui text-sm text-blue-300">{stats.thawState}</p>
              </div>
            </div>
          )}

          {tab === 'skills' && (
            <div className="space-y-2">
              <p className="font-ui text-xs text-gray-400 mb-2">Accuracy by math skill:</p>
              {skillBreakdown.map((skill) => (
                <div key={skill.name} className="flex items-center gap-2">
                  <span className="font-ui text-xs text-gray-300 w-24">{skill.name}</span>
                  <div className="flex-1 bg-[#1a1a3a] rounded-full h-4 overflow-hidden">
                    <div
                      className="bg-yellow-500 h-full rounded-full transition-all"
                      style={{ width: `${skill.accuracy}%` }}
                    />
                  </div>
                  <span className="font-ui text-xs text-gray-400 w-12 text-right">
                    {skill.total > 0 ? `${skill.accuracy}%` : '--'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-4">
              <div>
                <label className="font-ui text-sm text-gray-300">Daily Time Limit</label>
                <select className="mt-1 w-full bg-[#1a1a3a] border border-[#3a3a6a] rounded px-3 py-2 text-white font-ui">
                  <option value="0">No Limit</option>
                  <option value="30">30 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                  <option value="120">120 minutes</option>
                </select>
              </div>
              <div>
                <label className="font-ui text-sm text-gray-300">Difficulty Override</label>
                <select className="mt-1 w-full bg-[#1a1a3a] border border-[#3a3a6a] rounded px-3 py-2 text-white font-ui">
                  <option value="auto">Automatic (based on rank)</option>
                  <option value="1">Beginner</option>
                  <option value="2">Explorer</option>
                  <option value="3">Adventurer</option>
                  <option value="4">Mountaineer</option>
                  <option value="5">Trailblazer</option>
                </select>
              </div>
              <div>
                <p className="font-ui text-sm text-gray-300 mb-2">Enabled Problem Types</p>
                {['Counting', 'Addition', 'Subtraction', 'Telling Time', 'Money', 'Place Value', 'Multiplication', 'Division', 'Fractions', 'Word Problems'].map((type) => (
                  <label key={type} className="flex items-center gap-2 mb-1">
                    <input type="checkbox" defaultChecked className="accent-yellow-400" />
                    <span className="font-ui text-xs text-gray-300">{type}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="bg-[#1a1a3a] rounded p-3">
    <p className="font-ui text-xs text-gray-400">{label}</p>
    <p className="font-ui text-sm text-white font-bold">{value}</p>
  </div>
);
