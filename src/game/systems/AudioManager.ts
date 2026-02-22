export type SfxName =
  | 'coinCollect'
  | 'netThrow'
  | 'correctAnswer'
  | 'wrongAnswer'
  | 'treasureFound'
  | 'snowbullyWhoosh'
  | 'elfDustPoof'
  | 'scaleBalance'
  | 'clockTick'
  | 'crystalShimmer'
  | 'parachuteWhoosh'
  | 'yetiHonk'
  | 'doorOpen'
  | 'levelUp'
  | 'purchase'
  | 'buttonClick';

export type MusicTrack = 'menu' | 'foothill' | 'cliffs' | 'summit' | 'clubhouse' | 'castle' | 'victory';

export class AudioManager {
  private musicVolume = 0.5;
  private sfxVolume = 0.7;
  private voiceVolume = 0.8;
  private muted = false;
  private audioAvailable = false;
  private ttsAvailable = false;
  private currentMusic: string | null = null;

  // We'll use the Web Audio API with HTML Audio elements as a lightweight approach
  // Howler.js would be integrated when actual audio files exist
  private audioElements = new Map<string, HTMLAudioElement>();
  private musicElement: HTMLAudioElement | null = null;

  async init(): Promise<boolean> {
    try {
      // Test audio context availability
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      await ctx.resume();
      ctx.close();
      this.audioAvailable = true;
    } catch {
      console.warn('AudioManager: Web Audio not available');
      this.audioAvailable = false;
    }

    // Test TTS
    this.ttsAvailable = 'speechSynthesis' in window;

    return this.audioAvailable;
  }

  isAudioAvailable(): boolean {
    return this.audioAvailable;
  }

  isTTSAvailable(): boolean {
    return this.ttsAvailable;
  }

  // --- Music ---
  playMusic(track: MusicTrack): void {
    if (!this.audioAvailable || this.muted) return;
    if (this.currentMusic === track) return;

    this.stopMusic();
    this.currentMusic = track;

    // In production, load actual audio file:
    // this.musicElement = new Audio(`/assets/audio/music/${track}.mp3`);
    // this.musicElement.loop = true;
    // this.musicElement.volume = this.musicVolume;
    // this.musicElement.play().catch(() => {});
  }

  stopMusic(): void {
    if (this.musicElement) {
      this.musicElement.pause();
      this.musicElement.currentTime = 0;
      this.musicElement = null;
    }
    this.currentMusic = null;
  }

  // --- SFX ---
  playSfx(name: SfxName): void {
    if (!this.audioAvailable || this.muted) return;

    // In production, play actual sound:
    // const audio = new Audio(`/assets/audio/sfx/${name}.mp3`);
    // audio.volume = this.sfxVolume;
    // audio.play().catch(() => {});
  }

  // --- Voice / TTS ---
  speak(text: string): void {
    if (!this.ttsAvailable || this.muted) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 1.1;
    utterance.volume = this.voiceVolume;
    window.speechSynthesis.speak(utterance);
  }

  stopSpeaking(): void {
    if (this.ttsAvailable) {
      window.speechSynthesis.cancel();
    }
  }

  // --- Volume Controls ---
  setMusicVolume(vol: number): void {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    if (this.musicElement) {
      this.musicElement.volume = this.musicVolume;
    }
  }

  setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
  }

  setVoiceVolume(vol: number): void {
    this.voiceVolume = Math.max(0, Math.min(1, vol));
  }

  getMusicVolume(): number {
    return this.musicVolume;
  }

  getSfxVolume(): number {
    return this.sfxVolume;
  }

  getVoiceVolume(): number {
    return this.voiceVolume;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopMusic();
      this.stopSpeaking();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  // --- Cleanup ---
  destroy(): void {
    this.stopMusic();
    this.stopSpeaking();
    this.audioElements.clear();
  }

  serialize(): object {
    return {
      musicVolume: this.musicVolume,
      sfxVolume: this.sfxVolume,
      voiceVolume: this.voiceVolume,
      muted: this.muted,
    };
  }

  deserialize(data: any): void {
    if (!data) return;
    if (data.musicVolume != null) this.musicVolume = data.musicVolume;
    if (data.sfxVolume != null) this.sfxVolume = data.sfxVolume;
    if (data.voiceVolume != null) this.voiceVolume = data.voiceVolume;
    if (data.muted != null) this.muted = data.muted;
  }
}
