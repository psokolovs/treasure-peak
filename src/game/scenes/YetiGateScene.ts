import Phaser from 'phaser';
import { BaseScene } from './BaseScene';
import { CastleManager, PatternPuzzle } from '../systems/CastleManager';

interface YetiGateData {
  rank: number;
  treasures: string[];
}

export class YetiGateScene extends BaseScene {
  private castleManager!: CastleManager;
  private sceneData!: YetiGateData;
  private puzzle!: PatternPuzzle;
  private inputText = '';
  private inputDisplay!: Phaser.GameObjects.Text;
  private messageText!: Phaser.GameObjects.Text;
  private yeti!: Phaser.GameObjects.Sprite;
  private attempts = 0;

  constructor() {
    super({ key: 'YetiGateScene' });
  }

  init(data: YetiGateData): void {
    this.sceneData = data;
    this.castleManager = new CastleManager();
    this.castleManager.setRank(data.rank);
    this.puzzle = this.castleManager.generateYetiPuzzle();
    this.inputText = '';
    this.attempts = 0;
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Background - castle gate
    const bg = this.add.graphics();
    bg.fillStyle(0x1a1a3a, 1);
    bg.fillRect(0, 0, width, height);

    // Stone wall
    bg.fillStyle(0x555566, 1);
    bg.fillRect(0, height * 0.4, width, height * 0.6);

    // Gate door
    bg.fillStyle(0x3a2a1a, 1);
    bg.fillRoundedRect(width / 2 - 60, height * 0.35, 120, height * 0.55, { tl: 40, tr: 40, bl: 0, br: 0 });

    // Yeti
    this.yeti = this.add.sprite(width / 2, height * 0.5, 'yeti').setScale(1.5);

    // Title
    this.add.text(width / 2, 30, 'Yeti Gatekeeper', {
      fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#88bbff',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5);

    // Yeti speech
    this.add.text(width / 2, 100, '"What comes next in this sequence?"', {
      fontFamily: 'Nunito', fontSize: '16px', color: '#ffffff', fontStyle: 'italic',
    }).setOrigin(0.5);

    // Sequence display
    const seqText = this.puzzle.sequence.join(', ') + ', ___';
    this.add.text(width / 2, 150, seqText, {
      fontFamily: '"Press Start 2P"', fontSize: '20px', color: '#FFD700',
      stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5);

    // Input area
    const inputBg = this.add.graphics();
    inputBg.fillStyle(0x333355, 1);
    inputBg.fillRoundedRect(width / 2 - 80, 190, 160, 40, 8);
    inputBg.lineStyle(2, 0x6666aa);
    inputBg.strokeRoundedRect(width / 2 - 80, 190, 160, 40, 8);

    this.inputDisplay = this.add.text(width / 2, 210, '|', {
      fontFamily: '"Press Start 2P"', fontSize: '18px', color: '#ffffff',
    }).setOrigin(0.5);

    // Number buttons (0-9)
    for (let i = 0; i <= 9; i++) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      const btnX = width / 2 - 100 + col * 50;
      const btnY = 260 + row * 45;

      const btn = this.add.text(btnX, btnY, String(i), {
        fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#000',
        backgroundColor: '#aabbcc', padding: { x: 12, y: 8 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });

      btn.on('pointerdown', () => {
        if (this.inputText.length < 5) {
          this.inputText += String(i);
          this.inputDisplay.setText(this.inputText + '|');
        }
      });
    }

    // Clear button
    const clearBtn = this.add.text(width / 2 + 100, 260, '←', {
      fontFamily: '"Press Start 2P"', fontSize: '16px', color: '#fff',
      backgroundColor: '#cc4444', padding: { x: 10, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    clearBtn.on('pointerdown', () => {
      this.inputText = this.inputText.slice(0, -1);
      this.inputDisplay.setText((this.inputText || '') + '|');
    });

    this.add.text(width / 2 + 100, 290, '[Bksp]', {
      fontFamily: '"Press Start 2P"', fontSize: '7px', color: '#aaaaaa',
    }).setOrigin(0.5);

    // Submit button
    const submitBtn = this.add.text(width / 2, 360, 'SUBMIT', {
      fontFamily: '"Press Start 2P"', fontSize: '14px', color: '#000',
      backgroundColor: '#44ff44', padding: { x: 16, y: 8 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    submitBtn.on('pointerdown', () => this.checkAnswer());

    this.add.text(width / 2, 390, '[Enter]', {
      fontFamily: '"Press Start 2P"', fontSize: '7px', color: '#aaaaaa',
    }).setOrigin(0.5);

    // Message
    this.messageText = this.add.text(width / 2, 410, '', {
      fontFamily: 'Nunito', fontSize: '14px', color: '#ffffff',
    }).setOrigin(0.5);

    // Keyboard input
    this.input.keyboard!.on('keydown', (event: KeyboardEvent) => {
      if (event.key >= '0' && event.key <= '9' && this.inputText.length < 5) {
        this.inputText += event.key;
        this.inputDisplay.setText(this.inputText + '|');
      } else if (event.key === 'Backspace') {
        this.inputText = this.inputText.slice(0, -1);
        this.inputDisplay.setText((this.inputText || '') + '|');
      } else if (event.key === 'Enter') {
        this.checkAnswer();
      }
    });
  }

  private checkAnswer(): void {
    const answer = parseInt(this.inputText, 10);
    if (isNaN(answer)) {
      this.messageText.setText('Enter a number!').setColor('#ff8844');
      return;
    }

    this.attempts++;

    if (answer === this.puzzle.answer) {
      this.messageText.setText('Correct! The Yeti honks his nose and steps aside!').setColor('#44ff44');

      // Yeti animation
      this.tweens.add({
        targets: this.yeti,
        scaleX: 1.7,
        scaleY: 1.3,
        yoyo: true,
        duration: 200,
        repeat: 2,
        onComplete: () => {
          this.tweens.add({
            targets: this.yeti,
            x: -100,
            duration: 800,
            ease: 'Power2',
            onComplete: () => {
              this.time.delayedCall(500, () => {
                this.scene.start('CastleMazeScene', {
                  rank: this.sceneData.rank,
                  treasures: this.sceneData.treasures,
                });
              });
            },
          });
        },
      });
    } else {
      this.messageText.setText('Try again!').setColor('#ff8844');
      if (this.attempts >= 2) {
        this.messageText.setText(`Hint: ${this.puzzle.hint}`).setColor('#88bbff');
      }
      if (this.attempts >= 3) {
        this.messageText.setText(`The answer is ${this.puzzle.answer}. Rule: ${this.puzzle.rule}`).setColor('#ffcc44');
        this.time.delayedCall(2000, () => {
          this.scene.start('CastleMazeScene', {
            rank: this.sceneData.rank,
            treasures: this.sceneData.treasures,
          });
        });
      }
      this.inputText = '';
      this.inputDisplay.setText('|');

      // Yeti shake
      this.tweens.add({
        targets: this.yeti,
        x: this.yeti.x + 10,
        yoyo: true,
        duration: 50,
        repeat: 4,
      });
    }
  }
}
