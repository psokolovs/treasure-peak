import Phaser from 'phaser';

// ---- Types ------------------------------------------------------------------

export interface MasterOfMischiefConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
  speed?: number;
}

// ---- Constants --------------------------------------------------------------

const MASTER_WIDTH = 22;
const MASTER_HEIGHT = 30;
const DEFAULT_SPEED = 90;
const POKE_RANGE = 40;
const POKE_FORCE = 180;
const POKE_COOLDOWN_MS = 2500;

// ---- MasterOfMischief Entity ------------------------------------------------

export class MasterOfMischief extends Phaser.Physics.Arcade.Sprite {
  private speed: number;

  // Patrol (up and down ladders in the castle maze)
  private patrolPoints: Array<{ x: number; y: number }> = [];
  private patrolIndex = 0;
  private patrolDirection = 1;

  // Poke attack
  private pokeOnCooldown = false;
  private targetPlayer: Phaser.Physics.Arcade.Sprite | null = null;

  // Visual sprites (composite)
  private cloakSprite: Phaser.GameObjects.Sprite;
  private bodySprite: Phaser.GameObjects.Sprite;
  private crownSprite: Phaser.GameObjects.Sprite;
  private indicator: Phaser.GameObjects.Text;

  constructor(config: MasterOfMischiefConfig) {
    super(config.scene, config.x, config.y, '__DEFAULT');
    this.setVisible(false);

    this.speed = config.speed ?? DEFAULT_SPEED;

    // Add to scene + physics
    config.scene.add.existing(this);
    config.scene.physics.add.existing(this);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(MASTER_WIDTH, MASTER_HEIGHT);
    body.setAllowGravity(false);
    body.setImmovable(true);

    // --- Visual sprites ---

    // Cloak (slightly larger, behind the body)
    this.cloakSprite = config.scene.add.sprite(config.x, config.y + 2, 'villain-cloak');
    this.cloakSprite.setDepth(7);

    // Main body
    this.bodySprite = config.scene.add.sprite(config.x, config.y, 'villain-body');
    this.bodySprite.setDepth(8);

    // Crown
    this.crownSprite = config.scene.add.sprite(
      config.x,
      config.y - MASTER_HEIGHT / 2 - 4,
      'villain-crown',
    );
    this.crownSprite.setDepth(9);

    // "!" indicator
    this.indicator = config.scene.add.text(
      config.x,
      config.y - MASTER_HEIGHT / 2 - 16,
      '!',
      {
        fontSize: '12px',
        color: '#ff0000',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      },
    );
    this.indicator.setOrigin(0.5);
    this.indicator.setDepth(10);
    this.indicator.setVisible(false);

    // Cloak billowing animation
    config.scene.tweens.add({
      targets: this.cloakSprite,
      scaleX: { from: 1, to: 1.05 },
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  // ---------- Phaser lifecycle -----------------------------------------------

  preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);

    this.updatePatrol();
    this.checkForPoke();
    this.syncPlaceholder();
  }

  destroy(fromScene?: boolean): void {
    this.cloakSprite?.destroy();
    this.bodySprite?.destroy();
    this.crownSprite?.destroy();
    this.indicator?.destroy();
    super.destroy(fromScene);
  }

  // ---------- Public API -----------------------------------------------------

  /**
   * Set the patrol path through the castle maze.
   * Points should follow ladder positions vertically.
   */
  setPatrolPath(points: Array<{ x: number; y: number }>): void {
    if (points.length < 2) return;
    this.patrolPoints = points;
    this.patrolIndex = 0;
    this.patrolDirection = 1;
  }

  /**
   * Set speed (increases with rank).
   */
  setSpeed(speed: number): void {
    this.speed = speed;
  }

  /**
   * Assign a target player to try to push off ladders.
   */
  setTarget(player: Phaser.Physics.Arcade.Sprite): void {
    this.targetPlayer = player;
  }

  /**
   * Execute a poke attack. Pushes the target player away from the Master.
   * Called automatically when in range, but can also be triggered externally.
   */
  poke(): void {
    if (this.pokeOnCooldown || !this.targetPlayer) return;

    const dx = this.targetPlayer.x - this.x;
    const dy = this.targetPlayer.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > POKE_RANGE || dist < 1) return;

    this.pokeOnCooldown = true;

    // Show indicator
    this.indicator.setVisible(true);

    // Poke animation: lunge forward
    const angle = Math.atan2(dy, dx);
    const lungeX = Math.cos(angle) * 8;
    const lungeY = Math.sin(angle) * 8;

    this.scene.tweens.add({
      targets: [this.bodySprite, this.cloakSprite, this.crownSprite],
      x: `+=${lungeX}`,
      y: `+=${lungeY}`,
      duration: 100,
      yoyo: true,
      ease: 'Power2',
    });

    // Apply force to player
    const playerBody = this.targetPlayer.body as Phaser.Physics.Arcade.Body;
    if (playerBody) {
      const pushX = (dx / dist) * POKE_FORCE;
      const pushY = -Math.abs(POKE_FORCE * 0.5); // slight upward push
      playerBody.setVelocity(pushX, pushY);
    }

    // Emit poke event
    this.scene.events.emit('master-poke', this);

    // Body flash
    this.scene.tweens.add({
      targets: this.bodySprite,
      alpha: 0.5,
      duration: 80,
      yoyo: true,
    });

    // Cooldown
    this.scene.time.delayedCall(POKE_COOLDOWN_MS, () => {
      this.pokeOnCooldown = false;
      this.indicator.setVisible(false);
    });
  }

  // ---------- Private: patrol ------------------------------------------------

  private updatePatrol(): void {
    if (this.patrolPoints.length < 2) return;

    const target = this.patrolPoints[this.patrolIndex];
    const dx = target.x - this.x;
    const dy = target.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 6) {
      // Reached waypoint
      this.patrolIndex += this.patrolDirection;
      if (this.patrolIndex >= this.patrolPoints.length) {
        this.patrolDirection = -1;
        this.patrolIndex = this.patrolPoints.length - 2;
      } else if (this.patrolIndex < 0) {
        this.patrolDirection = 1;
        this.patrolIndex = 1;
      }
      return;
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    const angle = Math.atan2(dy, dx);
    body.setVelocity(
      Math.cos(angle) * this.speed,
      Math.sin(angle) * this.speed,
    );
  }

  // ---------- Private: auto-poke check ---------------------------------------

  private checkForPoke(): void {
    if (!this.targetPlayer || this.pokeOnCooldown) return;

    const dx = this.targetPlayer.x - this.x;
    const dy = this.targetPlayer.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist <= POKE_RANGE) {
      this.poke();
    }
  }

  // ---------- Private: sync placeholder --------------------------------------

  private syncPlaceholder(): void {
    this.bodySprite.setPosition(this.x, this.y);
    this.cloakSprite.setPosition(this.x, this.y + 2);
    this.crownSprite.setPosition(this.x, this.y - MASTER_HEIGHT / 2 - 4);
    this.indicator.setPosition(this.x, this.y - MASTER_HEIGHT / 2 - 16);
  }
}
