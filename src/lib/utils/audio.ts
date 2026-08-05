import sneakySnitchUrl from '$lib/assets/music/Sneaky Snitch Kevin MacLeod - Background Music HD.mp3';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  public isMuted = false;
  public bgmStarted = false;

  constructor() {
    // We cannot initialize AudioContext until user interaction
  }

  private init() {
    if (this.ctx) return;
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioContextClass();
    } catch {
      console.warn("Web Audio API not supported");
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.bgm) {
      this.bgm.muted = this.isMuted;
    }
    return this.isMuted;
  }

  startBGM(url: string = sneakySnitchUrl) {
    if (this.bgmStarted) return;
    try {
      this.bgm = new Audio(url);
      this.bgm.loop = true;
      this.bgm.volume = 0.15;
      this.bgm.muted = this.isMuted;
      this.bgm
        .play()
        .then(() => {
          this.bgmStarted = true;
        })
        .catch((e) => {
          console.warn(
            "Autoplay prevented for BGM, requires user interaction.",
            e,
          );
        });
    } catch {
      console.warn("Failed to load BGM");
    }
  }

  playHover() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);

      // Suara slide-up halus (kertas bergeser)
      osc.type = "sine";
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(
        600,
        this.ctx.currentTime + 0.05,
      );

      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.05, this.ctx.currentTime + 0.02);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.05);

      osc.start(this.ctx.currentTime);
      osc.stop(this.ctx.currentTime + 0.05);
    } catch {
      // ignore audio errors
    }
  }

  playDraw() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      // Suara white noise singkat (bunyi "srek" kertas)
      const bufferSize = this.ctx.sampleRate * 0.1;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1000;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start();
    } catch {
      // ignore audio errors
    }
  }

  playShuffle() {
    if (this.isMuted) return;
    // Bunyi kocok kartu (beberapa kali draw beruntun)
    for (let i = 0; i < 6; i++) {
      setTimeout(() => this.playDraw(), i * 60);
    }
  }

  playExplosion() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      // Suara ledakan (low freq noise)
      const bufferSize = this.ctx.sampleRate * 2.0;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(100, this.ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(800, this.ctx.currentTime + 0.3);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 1.5);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();
    } catch {
      // ignore audio errors
    }
  }
}

// Singleton instance
export const audio = new AudioEngine();
