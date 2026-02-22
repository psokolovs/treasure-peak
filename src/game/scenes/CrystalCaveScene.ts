import Phaser from 'phaser';
import { BaseScene } from './BaseScene';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CrystalCaveInitData {
  roomType: string;
  rank: number;
  tier: number;
  onComplete: (correct: boolean) => void;
}

interface CrystalFormation {
  x: number;
  y: number;
  type: 'small' | 'medium' | 'large';
  value: number; // 1, 10, or 100
  sprite: Phaser.GameObjects.Container;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const W = 800;
const H = 600;
const BG_COLOR = 0x0d0a2a;
const CAVE_FLOOR_Y = 500;

const CRYSTAL_COLORS: Record<string, number> = {
  small: 0x44ddff,   // cyan
  medium: 0xaa44ff,  // purple
  large: 0xff4488,   // pink-red
};

const CRYSTAL_GLOW: Record<string, number> = {
  small: 0x22aacc,
  medium: 0x7722cc,
  large: 0xcc2266,
};

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

export class CrystalCaveScene extends BaseScene {
  private initData!: CrystalCaveInitData;

  // Puzzle state
  private crystals: CrystalFormation[] = [];
  private correctAnswer = 0;
  private completed = false;

  // Input
  private inputText = '';
  private inputDisplay!: Phaser.GameObjects.Text;
  private inputCursor!: Phaser.GameObjects.Text;
  private cursorVisible = true;
  private cursorTimer!: Phaser.Time.TimerEvent;

  // Graphics
  private feedbackText!: Phaser.GameObjects.Text;
  private legendTexts: Phaser.GameObjects.Text[] = [];

  constructor() {
    super({ key: 'CrystalCaveScene' });
  }

  // ------------------------------------------------------------------
  // Lifecycle
  // ------------------------------------------------------------------

  init(data: CrystalCaveInitData): void {
    this.initData = data;
    this.completed = false;
    this.crystals = [];
    this.inputText = '';
    this.correctAnswer = 0;
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // -- Background --
    this.drawCaveBackground(width, height);

    // -- Generate crystal formations --
    this.generateCrystals();

    // -- Draw crystals --
    this.drawCrystals();

    // -- Legend --
    this.drawLegend();

    // -- Instruction --
    this.add.text(width / 2, 25, 'Count all the crystals!', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '13px',
      color: '#44ddff',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5).setDepth(10);

    // -- Number input area --
    this.drawInputArea();

    // -- Keyboard capture --
    this.input.keyboard!.on('keydown', this.onKeyDown, this);

    // -- Cursor blink --
    this.cursorTimer = this.addManagedTimer({
      delay: 500,
      loop: true,
      callback: () => {
        this.cursorVisible = !this.cursorVisible;
        if (this.inputCursor) {
          this.inputCursor.setAlpha(this.cursorVisible ? 1 : 0);
        }
      },
    });

    // -- Buttons --
    this.createButton(width / 2 + 60, H - 45, 'Submit', '#44bb44', () => this.checkAnswer(), '[Enter]');
    this.createButton(80, H - 45, 'Back', '#aa4444', () => this.exitScene(false), '[Esc]');

    // -- Feedback --
    this.feedbackText = this.add.text(width / 2, H - 100, '', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(20).setAlpha(0);
  }

  // ------------------------------------------------------------------
  // Crystal generation
  // ------------------------------------------------------------------

  private generateCrystals(): void {
    const tier = this.initData.tier;
    let smallCount = 0;
    let mediumCount = 0;
    let largeCount = 0;

    if (tier <= 1) {
      // Small only, 1-10
      smallCount = Phaser.Math.Between(1, 10);
    } else if (tier === 2) {
      // Small + medium, total 1-50
      mediumCount = Phaser.Math.Between(0, 4);
      smallCount = Phaser.Math.Between(1, 9);
    } else if (tier === 3) {
      // All three, total 1-200
      largeCount = Phaser.Math.Between(0, 1);
      mediumCount = Phaser.Math.Between(1, 9);
      smallCount = Phaser.Math.Between(1, 9);
    } else if (tier === 4) {
      // Cluttered, 1-500
      largeCount = Phaser.Math.Between(1, 4);
      mediumCount = Phaser.Math.Between(1, 9);
      smallCount = Phaser.Math.Between(1, 9);
    } else {
      // Dense, 1-999
      largeCount = Phaser.Math.Between(1, 9);
      mediumCount = Phaser.Math.Between(1, 9);
      smallCount = Phaser.Math.Between(1, 9);
    }

    this.correctAnswer = (largeCount * 100) + (mediumCount * 10) + smallCount;

    // Create crystal data -- determine positions
    const usedPositions: Array<{ x: number; y: number; r: number }> = [];

    const placeFormation = (type: 'small' | 'medium' | 'large', count: number) => {
      for (let i = 0; i < count; i++) {
        let placed = false;
        let attempts = 0;
        while (!placed && attempts < 50) {
          const margin = type === 'large' ? 70 : type === 'medium' ? 50 : 30;
          const x = Phaser.Math.Between(80, W - 80);
          const y = Phaser.Math.Between(100, CAVE_FLOOR_Y - 80);
          const r = margin;

          // Check for overlap
          const overlap = usedPositions.some(
            (p) => Phaser.Math.Distance.Between(x, y, p.x, p.y) < (r + p.r) * 0.7,
          );

          if (!overlap) {
            usedPositions.push({ x, y, r });
            this.crystals.push({
              x,
              y,
              type,
              value: type === 'large' ? 100 : type === 'medium' ? 10 : 1,
              sprite: this.add.container(x, y),
            });
            placed = true;
          }
          attempts++;
        }

        // Fallback: just place it with slight random offset
        if (!placed) {
          const x = Phaser.Math.Between(60, W - 60);
          const y = Phaser.Math.Between(90, CAVE_FLOOR_Y - 70);
          usedPositions.push({ x, y, r: 20 });
          this.crystals.push({
            x,
            y,
            type,
            value: type === 'large' ? 100 : type === 'medium' ? 10 : 1,
            sprite: this.add.container(x, y),
          });
        }
      }
    };

    // Place large first, then medium, then small (so large don't overlap small)
    placeFormation('large', largeCount);
    placeFormation('medium', mediumCount);
    placeFormation('small', smallCount);
  }

  // ------------------------------------------------------------------
  // Drawing
  // ------------------------------------------------------------------

  private drawCaveBackground(w: number, h: number): void {
    const bg = this.add.graphics();

    // Deep cave color
    bg.fillStyle(BG_COLOR, 1);
    bg.fillRect(0, 0, w, h);

    // Stalactites from ceiling
    bg.fillStyle(0x1a1540, 0.8);
    for (let i = 0; i < 12; i++) {
      const sx = Phaser.Math.Between(20, w - 20);
      const sWidth = Phaser.Math.Between(15, 40);
      const sHeight = Phaser.Math.Between(30, 80);
      bg.fillTriangle(sx - sWidth / 2, 0, sx + sWidth / 2, 0, sx, sHeight);
    }

    // Cave floor
    bg.fillStyle(0x221a44, 0.8);
    bg.fillRect(0, CAVE_FLOOR_Y, w, h - CAVE_FLOOR_Y);

    // Glittering spots
    const glitter = this.add.graphics();
    for (let i = 0; i < 60; i++) {
      const gx = Phaser.Math.Between(0, w);
      const gy = Phaser.Math.Between(0, h);
      const color = Phaser.Math.RND.pick([0x44ddff, 0xaa44ff, 0xffffff, 0xff4488]);
      glitter.fillStyle(color, Phaser.Math.FloatBetween(0.05, 0.2));
      glitter.fillCircle(gx, gy, Phaser.Math.Between(1, 2));
    }

    // Ambient glow tween on the glitter
    this.tweens.add({
      targets: glitter,
      alpha: 0.5,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private drawCrystals(): void {
    for (const crystal of this.crystals) {
      const g = this.add.graphics();
      crystal.sprite.add(g);

      const color = CRYSTAL_COLORS[crystal.type];
      const glowColor = CRYSTAL_GLOW[crystal.type];

      if (crystal.type === 'small') {
        // Small crystal: single small triangle
        g.fillStyle(glowColor, 0.3);
        g.fillCircle(0, 0, 12);
        g.fillStyle(color, 0.9);
        g.fillTriangle(-6, 8, 6, 8, 0, -12);
        g.lineStyle(1, 0xffffff, 0.4);
        g.strokeTriangle(-6, 8, 6, 8, 0, -12);
      } else if (crystal.type === 'medium') {
        // Medium cluster: group of 3 triangles
        g.fillStyle(glowColor, 0.25);
        g.fillCircle(0, 0, 25);

        // Main crystal
        g.fillStyle(color, 0.9);
        g.fillTriangle(-8, 12, 8, 12, 0, -20);
        g.lineStyle(1, 0xffffff, 0.3);
        g.strokeTriangle(-8, 12, 8, 12, 0, -20);

        // Left crystal
        g.fillStyle(color, 0.7);
        g.fillTriangle(-18, 12, -8, 12, -13, -10);

        // Right crystal
        g.fillStyle(color, 0.7);
        g.fillTriangle(8, 12, 18, 12, 13, -8);

        // Label "10"
        const label = this.add.text(0, 18, '10', {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '7px',
          color: '#ddbbff',
        }).setOrigin(0.5);
        crystal.sprite.add(label);
      } else {
        // Large formation: big triangle cluster
        g.fillStyle(glowColor, 0.2);
        g.fillCircle(0, 0, 40);

        // Large main crystal
        g.fillStyle(color, 0.9);
        g.fillTriangle(-15, 25, 15, 25, 0, -35);
        g.lineStyle(1, 0xffffff, 0.3);
        g.strokeTriangle(-15, 25, 15, 25, 0, -35);

        // Flanking crystals
        g.fillStyle(color, 0.7);
        g.fillTriangle(-28, 25, -15, 25, -22, -15);
        g.fillTriangle(15, 25, 28, 25, 22, -12);

        // Small accent crystals
        g.fillStyle(color, 0.5);
        g.fillTriangle(-35, 25, -28, 25, -32, -5);
        g.fillTriangle(28, 25, 35, 25, 32, -3);

        // Label "100"
        const label = this.add.text(0, 32, '100', {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '7px',
          color: '#ffaacc',
        }).setOrigin(0.5);
        crystal.sprite.add(label);
      }

      crystal.sprite.setDepth(5);
    }
  }

  private drawLegend(): void {
    const lx = W - 140;
    const ly = 60;
    const bg = this.add.graphics().setDepth(8);
    bg.fillStyle(0x000000, 0.5);
    bg.fillRoundedRect(lx - 10, ly - 10, 150, 90, 6);

    const styles = {
      fontFamily: '"Press Start 2P", monospace' as const,
      fontSize: '8px',
      color: '#ffffff',
    };

    // Small crystal legend
    const sg = this.add.graphics().setDepth(9);
    sg.fillStyle(CRYSTAL_COLORS.small, 0.9);
    sg.fillTriangle(lx, ly + 10, lx + 8, ly + 10, lx + 4, ly);
    this.legendTexts.push(
      this.add.text(lx + 16, ly + 2, '= 1 each', styles).setDepth(9),
    );

    // Medium
    const mg = this.add.graphics().setDepth(9);
    mg.fillStyle(CRYSTAL_COLORS.medium, 0.9);
    mg.fillTriangle(lx - 3, ly + 40, lx + 11, ly + 40, lx + 4, ly + 25);
    this.legendTexts.push(
      this.add.text(lx + 16, ly + 28, '= 10 each', styles).setDepth(9),
    );

    // Large
    const lgfx = this.add.graphics().setDepth(9);
    lgfx.fillStyle(CRYSTAL_COLORS.large, 0.9);
    lgfx.fillTriangle(lx - 3, ly + 70, lx + 11, ly + 70, lx + 4, ly + 50);
    this.legendTexts.push(
      this.add.text(lx + 16, ly + 55, '= 100 each', styles).setDepth(9),
    );
  }

  private drawInputArea(): void {
    const ix = W / 2;
    const iy = CAVE_FLOOR_Y + 30;

    // Input background
    const bg = this.add.graphics().setDepth(10);
    bg.fillStyle(0x111133, 0.9);
    bg.fillRoundedRect(ix - 80, iy - 18, 160, 36, 6);
    bg.lineStyle(2, 0x44ddff, 0.6);
    bg.strokeRoundedRect(ix - 80, iy - 18, 160, 36, 6);

    this.add.text(ix, iy - 28, 'Your answer:', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#88ccff',
    }).setOrigin(0.5).setDepth(10);

    this.inputDisplay = this.add.text(ix, iy, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '18px',
      color: '#44ffaa',
    }).setOrigin(0.5).setDepth(11);

    this.inputCursor = this.add.text(ix + 5, iy, '|', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '18px',
      color: '#44ffaa',
    }).setOrigin(0, 0.5).setDepth(11);
  }

  // ------------------------------------------------------------------
  // Keyboard handling
  // ------------------------------------------------------------------

  private onKeyDown(event: KeyboardEvent): void {
    if (this.completed) return;

    if (event.key === 'Enter') {
      this.checkAnswer();
      return;
    }

    if (event.key === 'Escape') {
      this.exitScene(false);
      return;
    }

    if (event.key === 'Backspace') {
      this.inputText = this.inputText.slice(0, -1);
      this.updateInputDisplay();
      return;
    }

    // Only accept digits 0-9
    if (/^[0-9]$/.test(event.key) && this.inputText.length < 4) {
      this.inputText += event.key;
      this.updateInputDisplay();
    }
  }

  private updateInputDisplay(): void {
    this.inputDisplay.setText(this.inputText);
    // Move cursor to end of text
    const textWidth = this.inputDisplay.width;
    this.inputCursor.x = this.inputDisplay.x + textWidth / 2 + 3;
  }

  // ------------------------------------------------------------------
  // Answer checking
  // ------------------------------------------------------------------

  private checkAnswer(): void {
    if (this.completed) return;

    if (this.inputText.length === 0) {
      this.showFeedback('Type a number first!', '#ffaa44');
      return;
    }

    const answer = parseInt(this.inputText, 10);
    const correct = answer === this.correctAnswer;

    if (correct) {
      this.completed = true;
      this.showFeedback(`Correct! ${this.correctAnswer} crystals! +5 coins`, '#44ff44');
      this.playCrystalShimmer();
      this.playCorrectAnimation();
      this.addManagedTimer({
        delay: 2000,
        callback: () => this.exitScene(true),
      });
    } else {
      this.showFeedback('Try again! Count each type carefully.', '#ff6644');
      this.playCrystalShake();
      this.inputText = '';
      this.updateInputDisplay();
    }
  }

  // ------------------------------------------------------------------
  // Feedback & animations
  // ------------------------------------------------------------------

  private showFeedback(msg: string, color: string): void {
    this.feedbackText.setText(msg).setColor(color).setAlpha(1);
    this.tweens.add({
      targets: this.feedbackText,
      alpha: 0,
      delay: 2500,
      duration: 500,
    });
  }

  private playCrystalShimmer(): void {
    // All crystals pulse brighter
    for (const crystal of this.crystals) {
      this.tweens.add({
        targets: crystal.sprite,
        scaleX: 1.2,
        scaleY: 1.2,
        duration: 300,
        yoyo: true,
        repeat: 2,
        delay: Phaser.Math.Between(0, 200),
        ease: 'Sine.easeInOut',
      });
    }
  }

  private playCrystalShake(): void {
    // Crystals shake on wrong answer
    for (const crystal of this.crystals) {
      this.tweens.add({
        targets: crystal.sprite,
        x: crystal.x - 3,
        duration: 40,
        yoyo: true,
        repeat: 4,
        delay: Phaser.Math.Between(0, 100),
      });
    }
  }

  private playCorrectAnimation(): void {
    // Sparkle particles
    for (let i = 0; i < 30; i++) {
      const sx = Phaser.Math.Between(50, W - 50);
      const sy = Phaser.Math.Between(50, CAVE_FLOOR_Y);

      const sparkle = this.add.text(sx, sy, '*', {
        fontSize: `${Phaser.Math.Between(12, 26)}px`,
        color: Phaser.Math.RND.pick(['#44ddff', '#aa44ff', '#ff4488', '#ffffff', '#FFD700']),
      }).setOrigin(0.5).setDepth(30);

      this.tweens.add({
        targets: sparkle,
        y: sy - Phaser.Math.Between(30, 70),
        alpha: 0,
        scale: 0.3,
        rotation: Phaser.Math.DegToRad(Phaser.Math.Between(-90, 90)),
        duration: Phaser.Math.Between(700, 1400),
        delay: Phaser.Math.Between(0, 600),
        onComplete: () => sparkle.destroy(),
      });
    }

    // Color flash overlay
    const flash = this.add.graphics().setDepth(25);
    flash.fillStyle(0x44ddff, 0.2);
    flash.fillRect(0, 0, W, H);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 1000,
      onComplete: () => flash.destroy(),
    });
  }

  // ------------------------------------------------------------------
  // UI helpers
  // ------------------------------------------------------------------

  private createButton(x: number, y: number, label: string, bgColor: string, callback: () => void, keyHint?: string): void {
    const bg = this.add.graphics().setDepth(10);
    const bw = Math.max(110, label.length * 11);
    const bh = 34;
    bg.fillStyle(Phaser.Display.Color.HexStringToColor(bgColor).color, 1);
    bg.fillRoundedRect(x - bw / 2, y - bh / 2, bw, bh, 6);
    bg.lineStyle(2, 0xffffff, 0.5);
    bg.strokeRoundedRect(x - bw / 2, y - bh / 2, bw, bh, 6);

    const text = this.add.text(x, y, label, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '11px',
      color: '#ffffff',
    }).setOrigin(0.5).setDepth(11);

    const zone = this.add.zone(x, y, bw, bh).setDepth(12).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', callback);
    zone.on('pointerover', () => text.setColor('#FFD700'));
    zone.on('pointerout', () => text.setColor('#ffffff'));

    if (keyHint) {
      this.add.text(x, y + bh / 2 + 8, keyHint, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#aaaaaa',
      }).setOrigin(0.5).setDepth(10);
    }
  }

  // ------------------------------------------------------------------
  // Exit
  // ------------------------------------------------------------------

  private exitScene(correct: boolean): void {
    this.initData.onComplete(correct);
    this.scene.stop();
  }

  shutdown(): void {
    this.input.keyboard?.off('keydown', this.onKeyDown, this);
    super.shutdown();
  }
}
