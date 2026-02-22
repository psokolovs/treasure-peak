import Phaser from 'phaser';

// ---- Types ------------------------------------------------------------------

export interface SnowballPileConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
  id: string;
  targetNumber: number;
  currentSnowballs: number;
}

// ---- Constants --------------------------------------------------------------

const PILE_WIDTH = 36;
const PILE_HEIGHT = 24;
const PILE_COLOR_DEFAULT = 0xcccccc;
const PILE_COLOR_ACTIVATED = 0xffcc00;
const SNOWBALL_RADIUS = 6;
const SNOWBALL_COLOR = 0xffffff;

// ---- SnowballPile Entity ----------------------------------------------------

export class SnowballPile extends Phaser.GameObjects.Container {
  private pileId: string;
  private targetNumber: number;
  private currentSnowballs: number;
  private isActivated = false;
  private isHintRevealed = false;

  // Visual elements
  private baseRect: Phaser.GameObjects.Rectangle;
  private snowball1: Phaser.GameObjects.Arc;
  private snowball2: Phaser.GameObjects.Arc;
  private snowball3: Phaser.GameObjects.Arc;
  private countLabel: Phaser.GameObjects.Text;
  private targetLabel: Phaser.GameObjects.Text;
  private treasureIcon: Phaser.GameObjects.Rectangle;
  private interactPrompt: Phaser.GameObjects.Text;

  // Physics body (added via scene.physics as static)
  declare body: Phaser.Physics.Arcade.StaticBody;

  constructor(config: SnowballPileConfig) {
    super(config.scene, config.x, config.y);

    this.pileId = config.id;
    this.targetNumber = config.targetNumber;
    this.currentSnowballs = config.currentSnowballs;

    // Base mound
    this.baseRect = config.scene.add.rectangle(0, 0, PILE_WIDTH, PILE_HEIGHT, PILE_COLOR_DEFAULT);
    this.baseRect.setOrigin(0.5);
    this.add(this.baseRect);

    // Three decorative snowballs sitting on top
    this.snowball1 = config.scene.add.circle(-8, -PILE_HEIGHT / 2 - 2, SNOWBALL_RADIUS, SNOWBALL_COLOR);
    this.snowball2 = config.scene.add.circle(4, -PILE_HEIGHT / 2 - 4, SNOWBALL_RADIUS + 1, SNOWBALL_COLOR);
    this.snowball3 = config.scene.add.circle(12, -PILE_HEIGHT / 2, SNOWBALL_RADIUS - 1, SNOWBALL_COLOR);
    this.add(this.snowball1);
    this.add(this.snowball2);
    this.add(this.snowball3);

    // Count label showing current snowball count (always visible)
    this.countLabel = config.scene.add.text(0, -PILE_HEIGHT / 2 - 20, String(this.currentSnowballs), {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      backgroundColor: '#336699',
      padding: { x: 4, y: 2 },
    });
    this.countLabel.setOrigin(0.5);
    this.add(this.countLabel);

    // Target label (hidden until hint is revealed)
    this.targetLabel = config.scene.add.text(0, -PILE_HEIGHT / 2 - 38, '', {
      fontSize: '10px',
      color: '#44ff44',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      backgroundColor: '#224422',
      padding: { x: 3, y: 1 },
    });
    this.targetLabel.setOrigin(0.5);
    this.targetLabel.setVisible(false);
    this.add(this.targetLabel);

    // Treasure icon (hidden until activated)
    this.treasureIcon = config.scene.add.rectangle(0, -PILE_HEIGHT / 2 - 14, 16, 12, PILE_COLOR_ACTIVATED);
    this.treasureIcon.setVisible(false);
    this.add(this.treasureIcon);

    // Interact prompt (shown when player is nearby)
    this.interactPrompt = config.scene.add.text(0, PILE_HEIGHT / 2 + 8, '', {
      fontSize: '9px',
      color: '#ffffff',
      fontFamily: 'monospace',
      backgroundColor: '#333333',
      padding: { x: 3, y: 1 },
    });
    this.interactPrompt.setOrigin(0.5);
    this.interactPrompt.setVisible(false);
    this.add(this.interactPrompt);

    // Floating animation for the count label
    config.scene.tweens.add({
      targets: this.countLabel,
      y: this.countLabel.y - 3,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.setDepth(5);
    this.updateSnowballVisuals();

    // Add to scene
    config.scene.add.existing(this);

    // Enable physics on the container
    config.scene.physics.add.existing(this, true); // static body
    const body = this.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(PILE_WIDTH + 16, PILE_HEIGHT + 16);
    body.setOffset(-(PILE_WIDTH + 16) / 2, -(PILE_HEIGHT + 16) / 2);
  }

  // ---------- Public API -----------------------------------------------------

  getId(): string {
    return this.pileId;
  }

  getTargetNumber(): number {
    return this.targetNumber;
  }

  getCurrentSnowballs(): number {
    return this.currentSnowballs;
  }

  getIsActivated(): boolean {
    return this.isActivated;
  }

  /**
   * Add one snowball to the pile (player places it).
   */
  addSnowball(): void {
    this.currentSnowballs++;
    this.countLabel.setText(String(this.currentSnowballs));
    this.updateSnowballVisuals();

    // +1 floating text
    this.showFloatingText('+1', '#88ff88');

    // Brief scale-up animation on count label
    this.scene.tweens.add({
      targets: this.countLabel,
      scaleX: { from: 1.3, to: 1 },
      scaleY: { from: 1.3, to: 1 },
      duration: 200,
      ease: 'Back.easeOut',
    });
  }

  /**
   * Remove one snowball from the pile (player picks it up).
   * Returns false if pile is empty.
   */
  removeSnowball(): boolean {
    if (this.currentSnowballs <= 0) return false;
    this.currentSnowballs--;
    this.countLabel.setText(String(this.currentSnowballs));
    this.updateSnowballVisuals();

    // -1 floating text
    this.showFloatingText('-1', '#ff8888');

    // Brief scale animation on count label
    this.scene.tweens.add({
      targets: this.countLabel,
      scaleX: { from: 0.7, to: 1 },
      scaleY: { from: 0.7, to: 1 },
      duration: 200,
      ease: 'Back.easeOut',
    });

    return true;
  }

  /**
   * Activate the pile — play success animation.
   */
  activate(): void {
    this.isActivated = true;

    // Hide count and target labels, show treasure
    this.countLabel.setVisible(false);
    this.targetLabel.setVisible(false);
    this.treasureIcon.setVisible(true);
    this.interactPrompt.setVisible(false);

    // Change base color
    this.baseRect.setFillStyle(PILE_COLOR_ACTIVATED);

    // Treasure pop-in animation
    this.scene.tweens.add({
      targets: this.treasureIcon,
      scaleX: { from: 0, to: 1.2 },
      scaleY: { from: 0, to: 1.2 },
      duration: 400,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: this.treasureIcon,
          scaleX: 1,
          scaleY: 1,
          duration: 200,
        });
      },
    });

    // Snowballs scatter animation
    this.scene.tweens.add({
      targets: [this.snowball1, this.snowball2, this.snowball3],
      y: '-=20',
      alpha: 0,
      duration: 500,
      ease: 'Power2',
    });

    // Emit event for external systems
    this.scene.events.emit('snowball-pile-collected', this.pileId);
  }

  /**
   * Shake the pile for a wrong activation attempt.
   */
  shakeWrong(hint: string): void {
    // Shake animation
    this.scene.tweens.add({
      targets: this,
      x: this.x - 4,
      duration: 50,
      yoyo: true,
      repeat: 3,
    });

    // Show hint text ("Too many!" / "Too few!")
    this.showFloatingText(hint, '#ff6644');
  }

  /**
   * Reveal the target number hint on this pile.
   */
  revealHint(target: number): void {
    if (this.isActivated) return;
    this.isHintRevealed = true;
    this.targetLabel.setText(`Target: ${target}`);
    this.targetLabel.setVisible(true);

    // Reveal animation
    this.scene.tweens.add({
      targets: this.targetLabel,
      scaleX: { from: 0, to: 1 },
      scaleY: { from: 0, to: 1 },
      duration: 300,
      ease: 'Back.easeOut',
    });
  }

  /**
   * Show or hide the interaction prompt when player is nearby.
   */
  showPrompt(show: boolean): void {
    if (this.isActivated) {
      this.interactPrompt.setVisible(false);
      return;
    }
    if (show) {
      const parts: string[] = [];
      if (this.currentSnowballs > 0) parts.push('[UP]take');
      parts.push('[DOWN]place');
      parts.push('[E]check');
      this.interactPrompt.setText(parts.join(' '));
    }
    this.interactPrompt.setVisible(show);
  }

  // ---------- Private --------------------------------------------------------

  private updateSnowballVisuals(): void {
    // Scale decorative snowballs based on count
    const count = this.currentSnowballs;
    this.snowball1.setVisible(count >= 1);
    this.snowball2.setVisible(count >= 3);
    this.snowball3.setVisible(count >= 6);

    // Slight alpha variation for low counts
    if (count === 0) {
      this.baseRect.setAlpha(0.6);
    } else {
      this.baseRect.setAlpha(1);
    }
  }

  private showFloatingText(text: string, color: string): void {
    const floater = this.scene.add.text(this.x, this.y - 30, text, {
      fontSize: '12px',
      color,
      fontFamily: 'monospace',
      fontStyle: 'bold',
    });
    floater.setOrigin(0.5);
    floater.setDepth(100);

    this.scene.tweens.add({
      targets: floater,
      y: floater.y - 25,
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => floater.destroy(),
    });
  }
}
