import Phaser from 'phaser';
import { EventBus, GameEvents } from '../systems/EventBus';

// ---- Types ----------------------------------------------------------------

export type PlayerState =
  | 'idle'
  | 'walking'
  | 'speedSkating'
  | 'climbing'
  | 'throwing'
  | 'parachuting'
  | 'celebrating';

export interface PlayerConfig {
  scene: Phaser.Scene;
  x: number;
  y: number;
  /** If true the Player will NOT create its own keyboard listeners. */
  disableKeyboard?: boolean;
}

/** Touch-control interface exposed for on-screen buttons / joystick. */
export interface PlayerControls {
  moveLeft(): void;
  moveRight(): void;
  moveUp(): void;
  moveDown(): void;
  stopHorizontal(): void;
  stopVertical(): void;
  speedSkate(direction: -1 | 1): void;
  stopSpeedSkate(): void;
  throwNet(): void;
  interact(): void;
  jump(): void;
}

// ---- Constants -------------------------------------------------------------

const WALK_SPEED = 160;
const SKATE_SPEED = 280;
const CLIMB_SPEED = 120;
const JUMP_VELOCITY = -320;

const BODY_WIDTH = 20;
const BODY_HEIGHT = 32;
const SKATE_BODY_HEIGHT = 18; // lower hitbox while skating

const ANIM_MAP: Record<PlayerState, string> = {
  idle: 'player-idle',
  walking: 'player-walk',
  speedSkating: 'player-skate',
  climbing: 'player-climb',
  throwing: 'player-throw',
  parachuting: 'player-idle',
  celebrating: 'player-celebrate',
};

const NET_SPEED = 350;
const NET_LIFETIME_MS = 600;

// ---- Player Entity ---------------------------------------------------------

export class Player extends Phaser.Physics.Arcade.Sprite implements PlayerControls {
  // -- State --
  private currentState: PlayerState = 'idle';
  private facingRight = true;
  private onLadder = false;

  // -- Resources (local cache, authoritative data lives in ResourceManager) --
  private coins = 0;
  private nets = 10;

  // -- Input --
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  private spaceKey?: Phaser.Input.Keyboard.Key;
  private interactKey?: Phaser.Input.Keyboard.Key;
  private throwKey?: Phaser.Input.Keyboard.Key;
  private shiftKey?: Phaser.Input.Keyboard.Key;
  private keyboardDisabled: boolean;

  // -- Touch-control overrides --
  private touchMoveX = 0; // -1 | 0 | 1
  private touchMoveY = 0;
  private touchSkating = false;
  private touchSkateDir: -1 | 1 = 1;

  // -- Visual sprite --
  private visualSprite: Phaser.GameObjects.Sprite;

  // -- Projectile group for nets --
  netProjectiles!: Phaser.Physics.Arcade.Group;

  // -- Invulnerability --
  private invulnerable = false;
  private invulnerabilityTimer?: Phaser.Time.TimerEvent;

  // -- Event bus --
  private eventBus: EventBus;

  constructor(config: PlayerConfig) {
    // Create with a 1x1 transparent texture; we draw a rectangle instead.
    super(config.scene, config.x, config.y, '__DEFAULT');
    this.setVisible(false);

    this.eventBus = EventBus.getInstance();
    this.keyboardDisabled = config.disableKeyboard ?? false;

    // Add to scene + enable physics
    config.scene.add.existing(this as any);
    config.scene.physics.add.existing(this as any);

    // Physics body
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(BODY_WIDTH, BODY_HEIGHT);
    body.setCollideWorldBounds(true);
    body.setGravityY(600);

    // Visual sprite using the spritesheet
    this.visualSprite = config.scene.add.sprite(config.x, config.y, 'player-sheet', 0);
    this.visualSprite.setDepth(10);

    // Net projectiles group
    this.netProjectiles = config.scene.physics.add.group({
      defaultKey: '__DEFAULT',
      maxSize: 20,
      runChildUpdate: true,
    });

    // Keyboard input
    if (!this.keyboardDisabled && config.scene.input.keyboard) {
      this.cursors = config.scene.input.keyboard.createCursorKeys();
      this.wasd = {
        W: config.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: config.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: config.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: config.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };
      this.spaceKey = config.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.interactKey = config.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
      this.throwKey = config.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F);
      this.shiftKey = config.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    }

    // Register placeholder animations (frame-based approach when real sprites exist)
    this.createPlaceholderAnimations();
  }

  // ---------- Phaser lifecycle -----------------------------------------------

  preUpdate(time: number, delta: number): void {
    super.preUpdate(time, delta);
    this.handleKeyboardInput();
    this.applyMovement();
    this.syncPlaceholder();
  }

  destroy(fromScene?: boolean): void {
    this.visualSprite?.destroy();
    this.invulnerabilityTimer?.destroy();
    super.destroy(fromScene);
  }

  // ---------- State ----------------------------------------------------------

  getState(): PlayerState {
    return this.currentState;
  }

  private setPlayerState(state: PlayerState): void {
    if (this.currentState === state) return;
    this.currentState = state;
    this.updateVisual();
  }

  isFacingRight(): boolean {
    return this.facingRight;
  }

  // ---------- Movement helpers (public API / touch) --------------------------

  walk(direction: -1 | 0 | 1): void {
    if (direction === 0) {
      this.stopHorizontal();
      return;
    }
    this.touchMoveX = direction;
    this.facingRight = direction > 0;
  }

  speedSkate(direction: -1 | 1): void {
    this.touchSkating = true;
    this.touchSkateDir = direction;
    this.facingRight = direction > 0;
  }

  stopSpeedSkate(): void {
    this.touchSkating = false;
  }

  moveLeft(): void {
    this.touchMoveX = -1;
    this.facingRight = false;
  }

  moveRight(): void {
    this.touchMoveX = 1;
    this.facingRight = true;
  }

  moveUp(): void {
    this.touchMoveY = -1;
  }

  moveDown(): void {
    this.touchMoveY = 1;
  }

  stopHorizontal(): void {
    this.touchMoveX = 0;
  }

  stopVertical(): void {
    this.touchMoveY = 0;
  }

  jump(): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (body.blocked.down || body.touching.down) {
      body.setVelocityY(JUMP_VELOCITY);
    }
  }

  // ---------- Climbing -------------------------------------------------------

  setOnLadder(value = true): void {
    this.onLadder = value;
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (value) {
      body.setAllowGravity(false);
      this.setPlayerState('climbing');
    } else {
      body.setAllowGravity(true);
      if (this.currentState === 'climbing') {
        this.setPlayerState('idle');
      }
    }
  }

  climb(direction: -1 | 0 | 1): void {
    if (!this.onLadder) return;
    this.touchMoveY = direction;
  }

  // ---------- Net throwing ---------------------------------------------------

  throwNet(): void {
    if (this.nets <= 0) return;
    if (this.currentState === 'throwing') return;

    this.nets--;
    this.eventBus.emit(GameEvents.NETS_CHANGED, this.nets);

    this.setPlayerState('throwing');

    // Create projectile
    const dir = this.facingRight ? 1 : -1;
    const offsetX = dir * 16;
    const netSprite = this.scene.add.rectangle(
      this.x + offsetX,
      this.y,
      12,
      12,
      0xffffff,
    );
    this.scene.physics.add.existing(netSprite);
    const netBody = (netSprite as any).body as Phaser.Physics.Arcade.Body;
    netBody.setVelocityX(dir * NET_SPEED);
    netBody.setAllowGravity(false);

    // Store reference so collision systems can access it
    (netSprite as any).isNet = true;
    this.netProjectiles.add(netSprite);

    // Auto-destroy after lifetime
    this.scene.time.delayedCall(NET_LIFETIME_MS, () => {
      netSprite?.destroy();
    });

    // Return to previous state after short throw animation
    this.scene.time.delayedCall(200, () => {
      if (this.currentState === 'throwing') {
        this.setPlayerState('idle');
      }
    });
  }

  // ---------- Interact -------------------------------------------------------

  interact(): void {
    this.scene.events.emit('player-interact', this);
  }

  // ---------- Parachuting ----------------------------------------------------

  setParachuting(active: boolean): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (active) {
      this.setPlayerState('parachuting');
      body.setGravityY(100); // slow fall
      body.setMaxVelocity(WALK_SPEED, 80);
    } else {
      body.setGravityY(600);
      body.setMaxVelocity(WALK_SPEED, 600);
      if (this.currentState === 'parachuting') {
        this.setPlayerState('idle');
      }
    }
  }

  // ---------- Celebrating ----------------------------------------------------

  celebrate(): void {
    this.setPlayerState('celebrating');
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
  }

  // ---------- Damage / invulnerability ---------------------------------------

  isInvulnerable(): boolean {
    return this.invulnerable;
  }

  hitByEnemy(coinLoss: number, knockbackX: number): void {
    if (this.invulnerable) return;

    this.coins = Math.max(0, this.coins - coinLoss);
    this.eventBus.emit(GameEvents.COINS_CHANGED, this.coins);

    // Knockback
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(knockbackX, -150);

    // Temporary invulnerability
    this.invulnerable = true;
    this.visualSprite.setAlpha(0.5);

    this.invulnerabilityTimer = this.scene.time.delayedCall(1500, () => {
      this.invulnerable = false;
      this.visualSprite.setAlpha(1);
    });
  }

  // ---------- Resource accessors (for HUD / external systems) ----------------

  getCoins(): number {
    return this.coins;
  }

  setCoins(value: number): void {
    this.coins = value;
    this.eventBus.emit(GameEvents.COINS_CHANGED, this.coins);
  }

  addCoins(amount: number): void {
    if (amount <= 0) return;
    this.coins += amount;
    this.eventBus.emit(GameEvents.COINS_CHANGED, this.coins);
  }

  removeCoins(amount: number): void {
    this.coins = Math.max(0, this.coins - amount);
    this.eventBus.emit(GameEvents.COINS_CHANGED, this.coins);
  }

  getNets(): number {
    return this.nets;
  }

  setNets(value: number): void {
    this.nets = Math.max(0, value);
    this.eventBus.emit(GameEvents.NETS_CHANGED, this.nets);
  }

  addNets(amount: number): void {
    if (amount <= 0) return;
    this.nets += amount;
    this.eventBus.emit(GameEvents.NETS_CHANGED, this.nets);
  }

  // ---------- Private: keyboard input ----------------------------------------

  private handleKeyboardInput(): void {
    if (this.keyboardDisabled) return;
    if (this.currentState === 'celebrating') return;

    const left =
      this.cursors?.left.isDown ||
      this.wasd?.A.isDown ||
      false;
    const right =
      this.cursors?.right.isDown ||
      this.wasd?.D.isDown ||
      false;
    const up =
      this.cursors?.up.isDown ||
      this.wasd?.W.isDown ||
      false;
    const down =
      this.cursors?.down.isDown ||
      this.wasd?.S.isDown ||
      false;
    const shift = this.shiftKey?.isDown || false;

    // Horizontal
    if (left && !right) {
      this.touchMoveX = -1;
      this.facingRight = false;
    } else if (right && !left) {
      this.touchMoveX = 1;
      this.facingRight = true;
    } else if (!left && !right && this.touchMoveX !== 0) {
      // Only reset if no touch override
      this.touchMoveX = 0;
    }

    // Vertical (ladders)
    if (up && !down) {
      this.touchMoveY = -1;
    } else if (down && !up) {
      this.touchMoveY = 1;
    } else {
      this.touchMoveY = 0;
    }

    // Speed skating
    if (shift && (left || right)) {
      this.touchSkating = true;
      this.touchSkateDir = right ? 1 : -1;
    } else if (!shift) {
      this.touchSkating = false;
    }

    // Jump
    if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      this.jump();
    }

    // Throw net
    if (this.throwKey && Phaser.Input.Keyboard.JustDown(this.throwKey)) {
      this.throwNet();
    }

    // Interact
    if (this.interactKey && Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.interact();
    }
  }

  // ---------- Private: apply movement ----------------------------------------

  private applyMovement(): void {
    if (this.currentState === 'celebrating') return;

    const body = this.body as Phaser.Physics.Arcade.Body;

    // Climbing on ladder
    if (this.onLadder) {
      body.setVelocityY(this.touchMoveY * CLIMB_SPEED);
      body.setVelocityX(this.touchMoveX * (CLIMB_SPEED * 0.5));
      if (this.touchMoveY !== 0 || this.touchMoveX !== 0) {
        this.setPlayerState('climbing');
      }
      return;
    }

    // Speed skating
    if (this.touchSkating && this.currentState !== 'throwing') {
      body.setVelocityX(this.touchSkateDir * SKATE_SPEED);
      this.setPlayerState('speedSkating');
      // Lower hitbox while skating
      body.setSize(BODY_WIDTH, SKATE_BODY_HEIGHT);
      body.setOffset(
        (BODY_WIDTH - BODY_WIDTH) / 2,
        BODY_HEIGHT - SKATE_BODY_HEIGHT,
      );
      return;
    }

    // Restore normal hitbox when not skating
    if (this.currentState === 'speedSkating') {
      body.setSize(BODY_WIDTH, BODY_HEIGHT);
      body.setOffset(0, 0);
    }

    // Normal walking
    if (this.touchMoveX !== 0 && this.currentState !== 'throwing') {
      body.setVelocityX(this.touchMoveX * WALK_SPEED);
      if (body.blocked.down || body.touching.down) {
        this.setPlayerState('walking');
      }
    } else if (this.currentState !== 'throwing' && this.currentState !== 'parachuting') {
      body.setVelocityX(0);
      if (body.blocked.down || body.touching.down) {
        this.setPlayerState('idle');
      }
    }
  }

  // ---------- Private: sync placeholder rectangle ----------------------------

  private syncPlaceholder(): void {
    this.visualSprite.setPosition(this.x, this.y);
    this.visualSprite.setFlipX(!this.facingRight);
  }

  // ---------- Private: visual updates ----------------------------------------

  private updateVisual(): void {
    const animKey = ANIM_MAP[this.currentState];
    if (this.visualSprite.anims.currentAnim?.key !== animKey) {
      this.visualSprite.play(animKey, true);
    }
  }

  // ---------- Placeholder animations (no-op until real sprites) --------------

  private createPlaceholderAnimations(): void {
    // Animations are registered globally by TextureFactory.createAnimations().
    // Start with idle animation.
    this.visualSprite.play('player-idle', true);
  }
}
