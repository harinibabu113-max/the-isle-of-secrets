// Deterministic WAV generator, EOF trailing payload appender, and optional assets loader.
// If the team later places clip1.wav..clip4.wav in Level6/assets/, they are detected automatically.

import { sha256Bytes, sha256Text } from "./crypto.js";
import { STAGE1_COPY_META, STAGE2_FRAGMENT_SPECS, STAGE3_TRAILING_BASE64 } from "./data.js";

const SAMPLE_RATE = 11025; // compact, fast, crisp PCM 16-bit mono WAV

const TEAM_WAV_ASSETS = import.meta.glob("./assets/*.wav", {
  eager: true,
  query: "?url",
  import: "default",
});

export function getMissingTeamAssets() {
  const expected = ["clip1.wav", "clip2.wav", "clip3.wav", "clip4.wav"];
  const foundNames = Object.keys(TEAM_WAV_ASSETS).map((p) => p.split("/").pop());
  return expected.filter((name) => !foundNames.includes(name));
}

export function getTeamClipUrl(fileName) {
  const matchKey = Object.keys(TEAM_WAV_ASSETS).find((k) => k.endsWith(`/${fileName}`));
  return matchKey ? TEAM_WAV_ASSETS[matchKey] : null;
}

// Builds a deterministic PCM 16-bit mono RIFF/WAVE Uint8Array plus timed caption cues.
export function buildSimulatedWav(clips, seedTag = "base") {
  const pauseSec = 0.28;
  let totalSamples = 0;
  const cues = [];

  for (let i = 0; i < clips.length; i += 1) {
    const clip = clips[i];
    const startSec = totalSamples / SAMPLE_RATE;
    const clipSamples = Math.round(clip.durationSec * SAMPLE_RATE);
    cues.push({
      num: clip.num,
      start: startSec,
      end: startSec + clip.durationSec,
      text: clip.text,
    });
    totalSamples += clipSamples;
    if (i < clips.length - 1) {
      totalSamples += Math.round(pauseSec * SAMPLE_RATE);
    }
  }

  const dataByteLen = totalSamples * 2;
  const buffer = new ArrayBuffer(44 + dataByteLen);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataByteLen, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // audio format = PCM
  view.setUint16(22, 1, true); // channels = mono
  view.setUint32(24, SAMPLE_RATE, true);
  view.setUint32(28, SAMPLE_RATE * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, "data");
  view.setUint32(40, dataByteLen, true);

  // Seed hash for deterministic subtle reel hiss & voice-cadence pulse.
  let seed = 0x811c9dc5;
  for (let i = 0; i < seedTag.length; i += 1) {
    seed ^= seedTag.charCodeAt(i);
    seed = Math.imul(seed, 0x01000193) >>> 0;
  }
  const nextNoise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  let cursor = 0;
  for (let c = 0; c < clips.length; c += 1) {
    const clip = clips[c];
    const len = Math.round(clip.durationSec * SAMPLE_RATE);
    const freq = clip.baseFreq || 205;

    for (let i = 0; i < len; i += 1) {
      const t = i / SAMPLE_RATE;
      const frac = i / len;

      // Soft syllable-like amplitude envelope (fades cleanly at edges; abrupt cut on line 4).
      const fadeIn = Math.min(1, i / (SAMPLE_RATE * 0.08));
      const fadeOut = clip.cutOff
        ? frac > 0.94
          ? 0.25
          : 1
        : Math.min(1, (len - i) / (SAMPLE_RATE * 0.14));
      const cadence = 0.55 + 0.45 * Math.sin(2 * Math.PI * 3.1 * t + c * 0.9);
      const pitchGlide = freq * (1 + 0.04 * Math.sin(2 * Math.PI * 1.4 * t));
      const tone =
        0.55 * Math.sin(2 * Math.PI * pitchGlide * t) +
        0.22 * Math.sin(2 * Math.PI * pitchGlide * 1.5 * t);
      const hiss = nextNoise() * 0.035;

      const sample = (tone * cadence * 0.16 + hiss) * fadeIn * fadeOut;
      const clamped = Math.max(-1, Math.min(1, sample));
      view.setInt16(44 + (cursor + i) * 2, Math.round(clamped * 32767), true);
    }

    cursor += len;
    if (c < clips.length - 1) {
      const pauseLen = Math.round(pauseSec * SAMPLE_RATE);
      for (let i = 0; i < pauseLen; i += 1) {
        const hiss = nextNoise() * 0.014;
        view.setInt16(44 + (cursor + i) * 2, Math.round(hiss * 32767), true);
      }
      cursor += pauseLen;
    }
  }

  return {
    bytes: new Uint8Array(buffer),
    durationSec: totalSamples / SAMPLE_RATE,
    cues,
    audioEndOffset: 44 + dataByteLen,
  };
}

// Appends extra UTF-8 text past the declared RIFF end offset so audio plays cleanly
// while raw binary inspection reveals the appended string.
export function appendTrailingText(wavBytes, trailingText) {
  const trailerBytes = new TextEncoder().encode(`\n${trailingText}`);
  const combined = new Uint8Array(wavBytes.length + trailerBytes.length);
  combined.set(wavBytes, 0);
  combined.set(trailerBytes, wavBytes.length);
  return combined;
}

export function inspectWavFile(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const readStr = (offset, len) =>
    Array.from(bytes.slice(offset, offset + len))
      .map((b) => String.fromCharCode(b))
      .join("");

  const riff = readStr(0, 4);
  const riffSize = view.getUint32(4, true);
  const format = readStr(8, 4);
  const channels = view.getUint16(22, true);
  const sampleRate = view.getUint32(24, true);
  const bitsPerSample = view.getUint16(34, true);
  const dataSize = view.getUint32(40, true);
  const declaredEnd = Math.min(bytes.length, 8 + riffSize);
  const extraBytes = bytes.slice(declaredEnd);
  const trailingText = new TextDecoder().decode(extraBytes).trim();

  return {
    formatLabel: `${riff} / ${format} (PCM ${bitsPerSample}-bit, ${channels === 1 ? "mono" : "stereo"}, ${sampleRate} Hz)`,
    sampleRate,
    channels,
    bitsPerSample,
    audioBytes: dataSize,
    declaredEndOffset: declaredEnd,
    totalBytes: bytes.length,
    extraByteCount: extraBytes.length,
    trailingText,
    trailingHexPreview: Array.from(extraBytes.slice(0, 28))
      .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
      .join(" "),
  };
}

export async function buildStage1Copies() {
  const copies = [];
  for (const meta of STAGE1_COPY_META) {
    const built = buildSimulatedWav(meta.clips, `stage1-${meta.id}`);
    const { hex, engine } = await sha256Bytes(built.bytes);
    const url = URL.createObjectURL(new Blob([built.bytes], { type: "audio/wav" }));
    copies.push({
      ...meta,
      bytes: built.bytes,
      url,
      cues: built.cues,
      durationSec: built.durationSec,
      hash: hex,
      hashEngine: engine,
    });
  }
  return copies;
}

export async function buildStage2Fragments() {
  // Compute real hash chain links strictly in true chain order (1 -> 2 -> 3 -> 4).
  const byOrder = [...STAGE2_FRAGMENT_SPECS]
    .filter((f) => f.chainIndex <= 4)
    .sort((a, b) => a.chainIndex - b.chainIndex);

  const shortHash = (hex) => hex.slice(0, 6);
  const chainMap = new Map();
  let prev = "000000";

  for (const spec of byOrder) {
    const input = `${prev}|${spec.payloadTag}`;
    const { hex } = await sha256Text(input);
    const short = shortHash(hex);
    chainMap.set(spec.id, {
      prevHash: prev,
      declaredHash: short,
      hashInput: input,
      fullExpectedHex: hex,
    });
    prev = short;
  }

  // Forged fragment points to the same previous hash as fragment 3 (which is hash of fragment 2).
  const frag3Link = chainMap.get(byOrder[2].id);
  const forgedSpec = STAGE2_FRAGMENT_SPECS.find((f) => f.chainIndex === 5);
  const forgedPrev = frag3Link.prevHash;
  const { hex: fakeDeclaredHex } = await sha256Text(
    `${forgedPrev}|${forgedSpec.declaredTagOverride}`
  );
  chainMap.set(forgedSpec.id, {
    prevHash: forgedPrev,
    declaredHash: shortHash(fakeDeclaredHex),
    hashInput: `${forgedPrev}|${forgedSpec.payloadTag}`, // actual bytes differ from declared!
    fullExpectedHex: fakeDeclaredHex,
  });

  // Preserve the shuffled display order from STAGE2_FRAGMENT_SPECS.
  return STAGE2_FRAGMENT_SPECS.map((spec) => {
    const link = chainMap.get(spec.id);
    const wav = buildSimulatedWav([spec.clip], `stage2-${spec.id}`);
    const url = URL.createObjectURL(new Blob([wav.bytes], { type: "audio/wav" }));
    return {
      id: spec.id,
      displayLabel: spec.displayLabel,
      wrongTimestamp: spec.wrongTimestamp,
      clip: spec.clip,
      url,
      cues: wav.cues,
      durationSec: wav.durationSec,
      prevHash: link.prevHash,
      declaredHash: link.declaredHash,
      hashInput: link.hashInput,
    };
  });
}

export function buildStage3StegoWav() {
  const genuineMeta = STAGE1_COPY_META.find((c) => c.id === "B");
  const baseWav = buildSimulatedWav(genuineMeta.clips, "stage3-genuine");
  const stegoBytes = appendTrailingText(baseWav.bytes, STAGE3_TRAILING_BASE64);
  const url = URL.createObjectURL(new Blob([stegoBytes], { type: "audio/wav" }));
  return {
    fileName: "log_copy_B_master.wav",
    bytes: stegoBytes,
    url,
    cues: baseWav.cues,
    durationSec: baseWav.durationSec,
    inspection: inspectWavFile(stegoBytes),
  };
}
