import Phaser from 'phaser';
import { KeyboardFocusManager } from '../systems/KeyboardFocusManager';

type Unsubscribe = () => void;

export class BaseScene extends Phaser.Scene {
  protected storeUnsubscribes: Unsubscribe[] = [];
  protected managedTimers: Phaser.Time.TimerEvent[] = [];
  protected managedListeners: Array<{ emitter: any; event: string; callback: Function }> = [];
  protected focusManager?: KeyboardFocusManager;

  subscribeToStore<T>(
    selector: (state: any) => T,
    callback: (value: T) => void,
    store?: any
  ): void {
    if (store) {
      const unsub = store.subscribe(
        selector,
        callback
      );
      this.storeUnsubscribes.push(unsub);
    }
  }

  addManagedTimer(config: Phaser.Types.Time.TimerEventConfig): Phaser.Time.TimerEvent {
    const timer = this.time.addEvent(config);
    this.managedTimers.push(timer);
    return timer;
  }

  addManagedListener(emitter: any, event: string, callback: Function): void {
    if (emitter?.on) {
      emitter.on(event, callback);
      this.managedListeners.push({ emitter, event, callback });
    }
  }

  shutdown(): void {
    // Unsubscribe all store subscriptions
    for (const unsub of this.storeUnsubscribes) {
      try {
        unsub();
      } catch {}
    }
    this.storeUnsubscribes = [];

    // Destroy all managed timers
    for (const timer of this.managedTimers) {
      try {
        timer.destroy();
      } catch {}
    }
    this.managedTimers = [];

    // Remove all managed listeners
    for (const { emitter, event, callback } of this.managedListeners) {
      try {
        emitter.off(event, callback);
      } catch {}
    }
    this.managedListeners = [];

    // Destroy focus manager
    if (this.focusManager) {
      this.focusManager.destroy();
      this.focusManager = undefined;
    }
  }
}
