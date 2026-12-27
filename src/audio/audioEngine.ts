const MIN_DBA = 20;
const MAX_DBA = 120;
const FAST_ATTACK_ALPHA = 0.35;
const SLOW_RELEASE_ALPHA = 0.1;

export interface AudioSample {
  smoothedDba: number;
  rawDba: number;
}

export class AudioEngine {
  private context: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timeBuffer: Float32Array<ArrayBuffer> | null = null;
  private freqBuffer: Uint8Array<ArrayBuffer> | null = null;
  private smoothedDba: number | null = null;
  private running = false;

  async start(): Promise<void> {
    if (this.running) return;

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('MIC_UNAVAILABLE');
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
      video: false,
    });

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const context = new AudioCtx();
    if (context.state === 'suspended') {
      await context.resume();
    }

    const source = context.createMediaStreamSource(stream);

    // Lightweight IEC A-weighting filter cascade
    const hp1 = context.createBiquadFilter();
    hp1.type = 'highpass';
    hp1.frequency.value = 20.6;
    hp1.Q.value = 0.707;

    const hp2 = context.createBiquadFilter();
    hp2.type = 'highpass';
    hp2.frequency.value = 107.7;
    hp2.Q.value = 0.707;

    const lp = context.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 12194;
    lp.Q.value = 0.707;

    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.5;

    source.connect(hp1);
    hp1.connect(hp2);
    hp2.connect(lp);
    lp.connect(analyser);

    this.stream = stream;
    this.context = context;
    this.source = source;
    this.analyser = analyser;
    this.timeBuffer = new Float32Array(new ArrayBuffer(analyser.fftSize * Float32Array.BYTES_PER_ELEMENT));
    this.freqBuffer = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    this.running = true;
  }

  sample(calibrationOffset: number): AudioSample | null {
    if (!this.running || !this.analyser || !this.timeBuffer) return null;

    this.analyser.getFloatTimeDomainData(this.timeBuffer);

    let sumSquares = 0;
    const len = this.timeBuffer.length;
    for (let i = 0; i < len; i++) {
      const x = this.timeBuffer[i];
      sumSquares += x * x;
    }

    const rms = Math.sqrt(sumSquares / len);
    const dbfs = 20 * Math.log10(Math.max(rms, 1e-6));
    const rawDba = Math.min(MAX_DBA, Math.max(MIN_DBA, dbfs + 94 + calibrationOffset));

    if (this.smoothedDba === null) {
      this.smoothedDba = rawDba;
    } else {
      const alpha = rawDba > this.smoothedDba ? FAST_ATTACK_ALPHA : SLOW_RELEASE_ALPHA;
      this.smoothedDba = this.smoothedDba + alpha * (rawDba - this.smoothedDba);
    }

    return {
      smoothedDba: Math.min(MAX_DBA, Math.max(MIN_DBA, this.smoothedDba)),
      rawDba,
    };
  }

  getFrequencyData(): Uint8Array<ArrayBuffer> | null {
    if (!this.running || !this.analyser || !this.freqBuffer) return null;
    this.analyser.getByteFrequencyData(this.freqBuffer);
    return this.freqBuffer;
  }

  resetSmoothing(): void {
    this.smoothedDba = null;
  }

  stop(): void {
    this.running = false;
    this.smoothedDba = null;

    if (this.source) {
      try {
        this.source.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      this.source = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    if (this.context) {
      const ctx = this.context;
      this.context = null;
      ctx.close().catch(() => {
        // Ignore close errors
      });
    }

    this.analyser = null;
    this.timeBuffer = null;
    this.freqBuffer = null;
  }
}
