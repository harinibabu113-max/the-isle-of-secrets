/* Developer test mode only: jump straight to a memorable moment. */
const base = { entered: true };
const lit = { ...base, power: true, fuseIn: true };
const imaged = { ...lit, imaged: true };
const carded = { ...imaged, photo: true, compared: true, card: true };
const taped = { ...carded, cardIn: true, liamSeen: true };

export const PRESETS = [
  { label: "Dark laboratory", state: { flags: base, notes: ["liam"] } },
  { label: "Disk imaging", state: { flags: lit, inv: ["drive", "kit", "uv"], notes: ["liam"] } },
  { label: "Recovery computer", state: { flags: imaged, inv: ["uv"], notes: ["liam", "image"] } },
  { label: "Then and now", state: { flags: { ...imaged, photo: true }, inv: ["uv", "photo"], notes: ["liam", "image", "photo", "log"] } },
  { label: "Camera archive", state: { flags: { ...carded }, inv: ["uv", "photo", "card"], notes: ["liam", "image", "photo", "log", "card"] } },
  { label: "Door record", state: { flags: { ...taped, synced: true, captured: true, watched: true, gotKey: true, cabinet: true, compass: true, page: true }, inv: ["uv", "photo", "compass"], notes: ["liam", "image", "log", "photo", "card", "liamTape", "frame", "watch", "page", "uv"] } },
];
