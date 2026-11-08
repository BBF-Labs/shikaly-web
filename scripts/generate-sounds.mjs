// Writes the till's sound effects (public/sounds/*.wav): short, soft, synthesized tones.
// Run by hand after changing a sound: `node scripts/generate-sounds.mjs [out-dir]`.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SAMPLE_RATE = 22050;
const PEAK = 0.5;
const ATTACK_SECONDS = 0.004;

function bell(frequency, start, length, decay, level = 1) {
  return { frequency, start, length, decay, level };
}

function render(notes, { overtone = 0.25, odd = 0 } = {}) {
  const total = Math.max(...notes.map((note) => note.start + note.length));
  const samples = new Float32Array(Math.ceil(total * SAMPLE_RATE));
  for (const note of notes) {
    const first = Math.floor(note.start * SAMPLE_RATE);
    const count = Math.floor(note.length * SAMPLE_RATE);
    for (let i = 0; i < count && first + i < samples.length; i += 1) {
      const t = i / SAMPLE_RATE;
      const attack = Math.min(1, t / ATTACK_SECONDS);
      const release = Math.min(1, (note.length - t) / 0.012);
      const envelope = attack * release * Math.exp(-t / note.decay) * note.level;
      const phase = 2 * Math.PI * note.frequency * t;
      let value = Math.sin(phase) + overtone * Math.sin(2 * phase) * Math.exp(-t / (note.decay / 2));
      if (odd > 0) value += odd * (Math.sin(3 * phase) / 3 + Math.sin(5 * phase) / 5);
      samples[first + i] += value * envelope;
    }
  }
  const max = samples.reduce((peak, value) => Math.max(peak, Math.abs(value)), 0) || 1;
  return samples.map((value) => (value / max) * PEAK);
}

function wav(samples) {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((value, index) => buffer.writeInt16LE(Math.round(value * 32767), 44 + index * 2));
  return buffer;
}

const SOUNDS = {
  keypad: render([bell(1150, 0, 0.04, 0.012)], { overtone: 0.1 }),
  "item-added": render([bell(784, 0, 0.09, 0.05), bell(1175, 0.055, 0.14, 0.06)]),
  "scan-ok": render([bell(1568, 0, 0.12, 0.06)], { overtone: 0.15 }),
  "scan-unknown": render([bell(466, 0, 0.14, 0.09), bell(349, 0.13, 0.2, 0.1)], { overtone: 0.1, odd: 0.3 }),
  "payment-success": render([
    bell(1047, 0, 0.3, 0.12, 0.8),
    bell(1319, 0.09, 0.3, 0.12, 0.8),
    bell(1568, 0.18, 0.42, 0.16),
  ]),
  error: render([bell(311, 0, 0.16, 0.1), bell(233, 0.16, 0.22, 0.12)], { overtone: 0.1, odd: 0.45 }),
  "sync-complete": render([bell(784, 0, 0.22, 0.1, 0.8), bell(1175, 0.12, 0.32, 0.14)]),
  offline: render([bell(880, 0, 0.18, 0.09), bell(587, 0.14, 0.26, 0.12)], { overtone: 0.12 }),
  online: render([bell(587, 0, 0.18, 0.09), bell(880, 0.14, 0.26, 0.12)], { overtone: 0.12 }),
};

const outDir = process.argv[2] ?? join(import.meta.dirname, "..", "public", "sounds");
mkdirSync(outDir, { recursive: true });
for (const [name, samples] of Object.entries(SOUNDS)) {
  writeFileSync(join(outDir, `${name}.wav`), wav(samples));
}
