export type PCNote = {
  midi: number;
  start: number;
  end: number;
  midi_end?: number;
};

// This one is to fight the tediousnes of writing notes.
// I think I'll rethink the note writing approach and go for something subdivision based instead
export function PC_Note(midi: number, start: number, end: number, midi_end?: number): PCNote {
  return { midi, start, end, midi_end };
}

export type PCSoundModule = {
  wave: OscillatorType | number[];
  length: number;
  gain?: number;
  attack?: number;
  decay?: number;
  notes: PCNote[];
};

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

function generate_offline_sound(m: PCSoundModule) {
  const gain = m.gain ?? 1;
  const attack_setting = m.attack ?? 0;
  const decay = m.decay ?? 0;

  const offline_audio_ctx = new OfflineAudioContext(
    1,
    Math.max(1, Math.ceil((m.length + decay) * SAMPLE_RATE)),
    SAMPLE_RATE,
  );

  const offline_gain = new GainNode(offline_audio_ctx, { gain });
  offline_gain.connect(offline_audio_ctx.destination);

  const custom_wave = Array.isArray(m.wave)
    ? offline_audio_ctx.createPeriodicWave(new Float32Array(m.wave.length), m.wave)
    : undefined;

  for (const n of m.notes) {
    const attack = Math.min(attack_setting, (n.end - n.start + decay) / 2);
    const actual_start = Math.max(n.start + attack, n.start + 0.0001);
    const actual_end = Math.max(n.end + decay, actual_start + 0.0001);
    const start_frequency = 440 * 2 ** ((n.midi - 69.0) / 12.0);

    const osc = new OscillatorNode(offline_audio_ctx, {
      type: typeof m.wave === "string" ? m.wave : undefined,
      periodicWave: custom_wave,
      frequency: start_frequency,
    });

    if (n.midi_end !== undefined) {
      const end_frequency = 440 * 2 ** ((n.midi_end - 69.0) / 12.0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(0.001, end_frequency), actual_end);
    }

    const note_gain = new GainNode(offline_audio_ctx);
    note_gain.gain
      .setValueAtTime(0.0001, n.start)
      .linearRampToValueAtTime(1, actual_start)
      .exponentialRampToValueAtTime(0.001, actual_end);

    osc.connect(note_gain).connect(offline_gain);
    osc.start(n.start);
    osc.stop(actual_end);
  }

  return offline_audio_ctx.startRendering();
}
