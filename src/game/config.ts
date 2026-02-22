import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { LevelScene } from './scenes/LevelScene';
import { TimeIglooScene } from './scenes/TimeIglooScene';
import { GoldRoomScene } from './scenes/GoldRoomScene';
import { CrystalCaveScene } from './scenes/CrystalCaveScene';
import { ShopScene } from './scenes/ShopScene';
import { YetiGateScene } from './scenes/YetiGateScene';
import { CastleMazeScene } from './scenes/CastleMazeScene';
import { TreasureRevealScene } from './scenes/TreasureRevealScene';
import { ParachuteScene } from './scenes/ParachuteScene';
import { ClubhouseScene } from './scenes/ClubhouseScene';
import { PrizeRoomScene } from './scenes/PrizeRoomScene';
import { PauseScene } from './scenes/PauseScene';

export const GAME_WIDTH = 800;
export const GAME_HEIGHT = 600;

export function createGameConfig(parent: string): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent,
    backgroundColor: '#1a1a2e',
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 800 },
        debug: false,
      },
    },
    scene: [
      BootScene,
      LevelScene,
      TimeIglooScene,
      GoldRoomScene,
      CrystalCaveScene,
      ShopScene,
      YetiGateScene,
      CastleMazeScene,
      TreasureRevealScene,
      ParachuteScene,
      ClubhouseScene,
      PrizeRoomScene,
      PauseScene,
    ],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      pixelArt: true,
      antialias: false,
    },
  };
}
