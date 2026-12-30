type PCNote = [midi: number, start: number, end: number, midi_end?: number];

export type PCSoundModule = [
  wave: OscillatorType | number[],
  length: number,
  gain: number,
  attack: number,
  decay: number,
  notes: PCNote[],
];

const SAMPLE_RATE = 48000;
const audio_ctx = new AudioContext({ sampleRate: SAMPLE_RATE, latencyHint: "interactive" });

export async function PC_SoundBank<T extends Record<string, PCSoundModule>>(sounds: T) {
  const entries = await Promise.all(
    Object.entries(sounds).map(
      async ([name, mod]) => [name, await generate_offline_sound(mod)] as const,
    ),
  );
  const buffers = new Map<string, AudioBuffer>(entries);

  return {
    play(name: keyof T & string, loop = false) {
      const buffer = buffers.get(name);
      if (!buffer) return null;

      const source = new AudioBufferSourceNode(audio_ctx, { loop, buffer });
      source.connect(audio_ctx.destination);
      source.start();
      return { source, duration: buffer.duration };
    },
  };
}

function generate_offline_sound([wave, length, gain, attack, decay, notes]: PCSoundModule) {
  const offline_audio_ctx = new OfflineAudioContext(1, (length + decay) * SAMPLE_RATE, SAMPLE_RATE);
  const offline_gain = new GainNode(offline_audio_ctx, { gain });
  offline_gain.connect(offline_audio_ctx.destination);

  const custom_wave =
    typeof wave === "object"
      ? offline_audio_ctx.createPeriodicWave(new Float32Array(wave.length), wave)
      : undefined;

  for (const [note_start, start, end, note_end] of notes) {
    const true_attack = Math.min(attack, (end - start + decay) / 2);
    const actual_start = start + true_attack;
    const actual_end = end + decay;
    const start_frequency = 440 * 2 ** ((note_start - 69.0) / 12.0);

    const osc = new OscillatorNode(offline_audio_ctx, {
      type: typeof wave === "string" ? wave : undefined,
      periodicWave: custom_wave,
      frequency: start_frequency,
    });

    if (note_end !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        note_end ? 440 * 2 ** ((note_end - 69.0) / 12.0) : start_frequency,
        actual_end,
      );
    }

    const note_gain = new GainNode(offline_audio_ctx);
    note_gain.gain
      .setValueAtTime(0.0001, start)
      .linearRampToValueAtTime(1, actual_start)
      .exponentialRampToValueAtTime(0.001, actual_end);

    osc.connect(note_gain).connect(offline_gain);
    osc.start(start);
    osc.stop(actual_end);
  }

  return offline_audio_ctx.startRendering();
}
