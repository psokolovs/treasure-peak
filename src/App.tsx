import React, { useState, useEffect, useRef, useCallback } from 'react';
import Phaser from 'phaser';
import { createGameConfig } from './game/config';
import { MainMenu } from './ui/MainMenu';
import { Settings } from './ui/Settings';
import { ParentDashboard } from './ui/ParentDashboard';
import { ProblemOverlay } from './ui/ProblemOverlay';
import { EventBus, GameEvents } from './game/systems/EventBus';
import { SaveManager } from './game/systems/SaveManager';
import { useGameStore, resetGameStore } from './store/gameStore';
import { rankForTreasures } from './data/rank-config';
import type { SaveData } from './game/systems/SaveManager';

type Screen = 'menu' | 'game' | 'settings' | 'dashboard';

interface ProblemData {
  problem: any;
  isGoldenScroll: boolean;
  onAnswer: (correct: boolean) => void;
}

/** Snapshot the four Zustand state slices for persistence. */
function snapshotStoreData(): SaveData['data'] {
  const s = useGameStore.getState();
  return {
    resources: s.resources,
    progression: s.progression,
    session: s.session,
    profile: s.profile,
  };
}

export const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('menu');
  const [activeProblem, setActiveProblem] = useState<ProblemData | null>(null);
  const [saveManager, setSaveManager] = useState<SaveManager | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeSlotRef = useRef<number>(0);
  const saveManagerRef = useRef<SaveManager | null>(null);

  // Initialize SaveManager on mount
  useEffect(() => {
    const sm = new SaveManager();
    sm.init().then(() => {
      saveManagerRef.current = sm;
      setSaveManager(sm);
    });
  }, []);

  // Save helper (used by multiple handlers)
  const saveGame = useCallback(async () => {
    const sm = saveManagerRef.current;
    if (sm) {
      await sm.save(activeSlotRef.current, snapshotStoreData());
    }
  }, []);

  // EventBus subscriptions
  useEffect(() => {
    const eventBus = EventBus.getInstance();

    // Listen for problem overlay requests from Phaser scenes
    const unsubProblem = eventBus.on('ShowProblem', (data: ProblemData) => {
      setActiveProblem(data);
    });

    const unsubMenu = eventBus.on('ReturnToMenu', async () => {
      await saveGame();
      destroyGame();
      setScreen('menu');
    });

    const unsubSave = eventBus.on(GameEvents.REQUEST_SAVE, () => {
      saveGame();
    });

    return () => {
      unsubProblem();
      unsubMenu();
      unsubSave();
    };
  }, [saveGame]);

  // Emergency save on browser close
  useEffect(() => {
    const handleBeforeUnload = () => {
      const sm = saveManagerRef.current;
      if (sm && screen === 'game') {
        sm.saveEmergency(activeSlotRef.current, snapshotStoreData());
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [screen]);

  // Periodic auto-save every 60s while playing
  useEffect(() => {
    if (screen !== 'game') return;
    const interval = setInterval(() => { saveGame(); }, 60_000);
    return () => clearInterval(interval);
  }, [screen, saveGame]);

  // DEV: auto-start game when ?scene= URL param is present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('scene')) {
      startGame();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const startGame = () => {
    if (gameRef.current) return;

    setScreen('game');

    // Small delay to ensure DOM element exists
    setTimeout(() => {
      if (!containerRef.current) return;
      const config = createGameConfig('game-container');
      gameRef.current = new Phaser.Game(config);
    }, 50);
  };

  const destroyGame = () => {
    if (gameRef.current) {
      gameRef.current.destroy(true);
      gameRef.current = null;
    }
  };

  const handleNewGame = async (slotId: number, playerName: string) => {
    activeSlotRef.current = slotId;
    // Reset store to clean defaults, then set player name
    resetGameStore();
    useGameStore.getState().setPlayerName(playerName);

    // Persist the initial save
    const sm = saveManagerRef.current;
    if (sm) {
      await sm.save(slotId, snapshotStoreData());
    }

    startGame();
  };

  const handleLoadGame = async (slotId: number) => {
    activeSlotRef.current = slotId;
    const sm = saveManagerRef.current;
    if (!sm) { startGame(); return; }

    // Check for emergency save first, then do normal load
    const emergencyData = await sm.recoverEmergencySave(slotId);
    const data = emergencyData ?? await sm.load(slotId);

    if (data) {
      // Merge with defaults so new fields added in future versions get filled
      const defaults = useGameStore.getInitialState();
      const mergedProgression = { ...defaults.progression, ...data.progression };

      // Recalculate starRank from totalTreasuresDeposited in case rank
      // thresholds changed since the save was created.
      const correctRank = rankForTreasures(mergedProgression.totalTreasuresDeposited);
      mergedProgression.starRank = correctRank.rank;

      useGameStore.setState({
        resources: { ...defaults.resources, ...data.resources },
        progression: mergedProgression,
        session: { ...defaults.session, ...data.session },
        profile: { ...defaults.profile, ...data.profile },
      });
    }

    startGame();
  };

  return (
    <div className="w-full h-full relative">
      {screen === 'menu' && (
        <MainMenu
          saveManager={saveManager}
          onNewGame={handleNewGame}
          onLoadGame={handleLoadGame}
          onOpenSettings={() => setScreen('settings')}
          onOpenParentDashboard={() => setScreen('dashboard')}
        />
      )}

      {screen === 'settings' && (
        <Settings onClose={() => setScreen('menu')} />
      )}

      {screen === 'dashboard' && (
        <ParentDashboard onClose={() => setScreen('menu')} />
      )}

      {screen === 'game' && (
        <div
          id="game-container"
          ref={containerRef}
          className="w-full h-full"
        />
      )}

      {/* Problem overlay (sits on top of Phaser canvas) */}
      {activeProblem && (
        <ProblemOverlay
          problem={activeProblem.problem}
          isGoldenScroll={activeProblem.isGoldenScroll}
          onAnswer={activeProblem.onAnswer}
          onClose={() => setActiveProblem(null)}
        />
      )}
    </div>
  );
};
