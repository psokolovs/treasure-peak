import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { KeyboardFocusManager } from '../systems/KeyboardFocusManager';

export class PauseScene extends BaseScene {
  constructor() {
    super({ key: 'PauseScene' });
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Dim overlay
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);

    // Pause text
    this.add.text(width / 2, height * 0.3, 'PAUSED', {
      fontFamily: '"Press Start 2P"', fontSize: '28px', color: '#FFD700',
      stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5);

    // Resume button
    const resumeBtn = this.add.text(width / 2, height * 0.5, 'Resume', {
      fontFamily: '"Press Start 2P"', fontSize: '14px', color: '#000',
      backgroundColor: '#44ff44', padding: { x: 20, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    const resumeAction = () => {
      this.scene.stop();
      this.scene.resume('LevelScene');
    };

    resumeBtn.on('pointerdown', resumeAction);

    // Settings button
    const settingsBtn = this.add.text(width / 2, height * 0.6, 'Settings', {
      fontFamily: '"Press Start 2P"', fontSize: '14px', color: '#000',
      backgroundColor: '#8888ff', padding: { x: 20, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    const settingsAction = () => {
      // TODO: open settings overlay
    };

    settingsBtn.on('pointerdown', settingsAction);

    // Quit button
    const quitBtn = this.add.text(width / 2, height * 0.7, 'Quit to Menu', {
      fontFamily: '"Press Start 2P"', fontSize: '14px', color: '#ffffff',
      backgroundColor: '#cc4444', padding: { x: 20, y: 10 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    const quitAction = () => {
      this.scene.stop('LevelScene');
      this.scene.stop();
      this.scene.start('ClubhouseScene');
    };

    quitBtn.on('pointerdown', quitAction);

    // Keyboard navigation
    this.focusManager = new KeyboardFocusManager({
      scene: this,
      layout: 'vertical',
      items: [
        { id: 'resume', gameObject: resumeBtn, onActivate: resumeAction },
        { id: 'settings', gameObject: settingsBtn, onActivate: settingsAction },
        { id: 'quit', gameObject: quitBtn, onActivate: quitAction },
      ],
      onEscape: resumeAction,
    });

    // Keyboard hint
    this.add.text(width / 2, height * 0.85, '↑↓ Navigate   Enter Select   Esc Resume', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '7px',
      color: '#888888',
    }).setOrigin(0.5);
  }
}
