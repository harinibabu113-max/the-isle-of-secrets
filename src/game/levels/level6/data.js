// Fictional, simulated data for Level 6: The Voice Beneath.
// Final answers are stored strictly as SHA-256 digests of normalized inputs.

export const LEVEL6_ID = 6;

export const ANSWER_HASHES = {
  stage1: "3e23e8160039594a33894f6564e1b1348bbd7a0088d42c4acb73eeaed59c009d",
  stage2: "e233d000c49d657ce1e2279a6716b60ec3779e6c595b93c82136e82712868374",
  stage3: "c58ff20d7b5b5ebf6bb501675124aa5d0dc1fb5e90cace2f07511735a61d911b",
  stage4: "0427287ea1f7b141215c55786c91bc8cd52a9b60c88ec547ccd7ef718911aaaa",
};

export const STAGE_META = [
  {
    id: 1,
    key: "stage1",
    title: "File Integrity",
    hints: [
      "Ears can be fooled.",
      "Compare fingerprints, not sounds.",
      "Not every register deserves trust.",
    ],
  },
  {
    id: 2,
    key: "stage2",
    title: "Hash Chain",
    hints: [
      "Time can lie.",
      "Every link remembers the one before.",
      "Verify before you trust a link.",
    ],
  },
  {
    id: 3,
    key: "stage3",
    title: "Hidden Message",
    hints: [
      "The recording is bigger than its sound.",
      "Decoded once is not decoded fully.",
      "The speaker told you how far to move.",
    ],
  },
  {
    id: 4,
    key: "stage4",
    title: "Archive",
    hints: [
      "Pictures carry notes.",
      "You have met that account before.",
      "Join the name and the number with no space.",
    ],
  },
];

export const getIntroDialogue = (heroName) => [
  {
    speaker: null,
    text: `${heroName} steps into the quiet recording room alone. Dust drifts across the console, and a single reel deck sits beside a stack of aged photographs.`,
  },
  {
    speaker: heroName,
    text: "Everyone else stayed back. There's a log left on the desk... and three copies of the same recording.",
  },
  {
    speaker: null,
    text: "Something about the voice on the tape feels strangely familiar — like a middle-aged person met earlier — though the thought slips away before it can take shape.",
  },
];

export const getClosingDialogue = (heroName) => [
  {
    speaker: null,
    text: `Beneath the lining of the photo sleeve lies a jagged, torn fragment of a map. ${heroName} pauses for a beat — that familiar voice still echoing faintly in memory — but chooses not to pursue it.`,
  },
  {
    speaker: heroName,
    text: "This tear matches an older chart... this fragment leads somewhere unmarked.",
  },
  {
    speaker: null,
    text: "The map fragment takes over every thought. Nothing else in the room matters now.",
  },
];

// Genuine spoken transcript (lines 1-4)
export const GENUINE_CLIPS = [
  {
    num: 1,
    file: "clip1.wav",
    text: "Expedition log. If you hear this, we did not all make it back.",
    durationSec: 2.6,
    baseFreq: 210,
  },
  {
    num: 2,
    file: "clip2.wav",
    text: "The map is in pieces. No one person should hold it all.",
    durationSec: 2.5,
    baseFreq: 232,
  },
  {
    num: 3,
    file: "clip3.wav",
    text: "Everything I leave behind, I move three places on.",
    durationSec: 2.4,
    baseFreq: 196,
  },
  {
    num: 4,
    file: "clip4.wav",
    text: "The rest of the route is... (cuts off)",
    durationSec: 1.5,
    baseFreq: 182,
    cutOff: true,
  },
];

// Copy A: one sentence altered
export const COPY_A_CLIPS = [
  GENUINE_CLIPS[0],
  {
    num: 2,
    file: "clip2_alt.wav",
    text: "The map is complete. One person should hold it all.",
    durationSec: 2.5,
    baseFreq: 244,
  },
  GENUINE_CLIPS[2],
  GENUINE_CLIPS[3],
];

// Copy C: shortened (missing the final cut-off line)
export const COPY_C_CLIPS = [
  GENUINE_CLIPS[0],
  GENUINE_CLIPS[1],
  GENUINE_CLIPS[2],
];

export const STAGE1_COPY_META = [
  {
    id: "A",
    label: "Copy A",
    fileName: "log_copy_A.wav",
    note: "Recovered from the side drawer",
    clips: COPY_A_CLIPS,
  },
  {
    id: "B",
    label: "Copy B",
    fileName: "log_copy_B.wav",
    note: "Stored inside the locked tape tin",
    clips: GENUINE_CLIPS,
  },
  {
    id: "C",
    label: "Copy C",
    fileName: "log_copy_C.wav",
    note: "Found unlabelled beside the door",
    clips: COPY_C_CLIPS,
  },
];

// Stage 2: Shuffled fragments (display order is intentionally scrambled with wrong timestamps).
// chainRole describes the cryptographic link construction; never render chainRole to the user.
export const STAGE2_FRAGMENT_SPECS = [
  {
    id: "frag-a",
    displayLabel: "Fragment A",
    wrongTimestamp: "18:05",
    clip: GENUINE_CLIPS[1],
    chainIndex: 2,
    payloadTag: "segment-beta-v1",
  },
  {
    id: "frag-d",
    displayLabel: "Fragment D",
    wrongTimestamp: "18:55",
    clip: {
      num: 9,
      file: "frag_alt.wav",
      text: "The record is closed. There is nothing further to follow.",
      durationSec: 2.3,
      baseFreq: 168,
    },
    chainIndex: 5, // shares previous hash with chainIndex 3, declared hash deliberately forged
    payloadTag: "segment-gamma-override",
    declaredTagOverride: "segment-gamma-original-unmodified",
  },
  {
    id: "frag-b",
    displayLabel: "Fragment B",
    wrongTimestamp: "18:27",
    clip: GENUINE_CLIPS[3],
    chainIndex: 4,
    payloadTag: "segment-delta-v1",
  },
  {
    id: "frag-c",
    displayLabel: "Fragment C",
    wrongTimestamp: "19:42",
    clip: GENUINE_CLIPS[0],
    chainIndex: 1,
    payloadTag: "segment-alpha-v1",
  },
  {
    id: "frag-e",
    displayLabel: "Fragment E",
    wrongTimestamp: "19:18",
    clip: GENUINE_CLIPS[2],
    chainIndex: 3,
    payloadTag: "segment-gamma-v1",
  },
];

// Stage 3: Base64 of Caesar-shift-3 message "FKHFN SKRWR WZHOYH"
export const STAGE3_TRAILING_BASE64 = "RktIRk4gU0tSV1IgV1pIT1lI";

// Stage 4: 15 archive photographs (simple SVG placeholder plates)
export const STAGE4_PHOTOS = [
  { id: 1, title: "Grey Shoreline", date: "02 March", stock: "B&W 400", scene: "shore", meta: "Overcast glare at low tide. No markings on reverse." },
  { id: 2, title: "Supply Crate", date: "03 March", stock: "B&W 400", scene: "crate", meta: "Stamped 'SECTOR 2' in faded stencil ink." },
  { id: 3, title: "Outer Fence", date: "04 March", stock: "B&W 100", scene: "fence", meta: "Corner post leans north. Edge slightly water-stained." },
  { id: 4, title: "Gate Latch", date: "05 March", stock: "B&W 400", scene: "latch", meta: "Close-up of rusted steel clasp. No frame note." },
  { id: 5, title: "Desk Lamp", date: "06 March", stock: "B&W 100", scene: "lamp", meta: "Brass shade photographed from doorway." },
  { id: 6, title: "Tape Reel", date: "07 March", stock: "B&W 400", scene: "reel", meta: "Label reads 'DRAFT'. Spool half-wound." },
  { id: 7, title: "Stone Stair", date: "08 March", stock: "B&W 100", scene: "stair", meta: "Seven damp steps descending out of frame." },
  { id: 8, title: "Brass Bell", date: "09 March", stock: "B&W 400", scene: "bell", meta: "Tarnished wall bell. Rope frayed at the knot." },
  { id: 9, title: "Lantern Post", date: "10 March", stock: "B&W 400", scene: "lantern", meta: "Taken at dusk. Slight motion blur." },
  { id: 10, title: "Radio Mast", date: "11 March", stock: "B&W 100", scene: "mast", meta: "Upper cable slack against fog." },
  { id: 11, title: "Ledger Stack", date: "11 March", stock: "B&W 100", scene: "ledgers", meta: "Three bound binders tied with brown twine." },
  {
    id: 12,
    title: "Inner Threshold",
    date: "12 March",
    stock: "B&W 400",
    scene: "doorway",
    meta: "Key: the account that never left, then this frame.",
  },
  { id: 13, title: "Shutter Frame", date: "13 March", stock: "B&W 100", scene: "window", meta: "Latched from inside. Pencil mark 'W-3' on mount." },
  { id: 14, title: "Brass Compass", date: "13 March", stock: "B&W 400", scene: "compass", meta: "Glass cracked diagonally. Needle still settles north." },
  { id: 15, title: "Empty Mooring", date: "14 March", stock: "B&W 100", scene: "mooring", meta: "Single timber piling at slack water. Reverse blank." },
];
