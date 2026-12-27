import { rng, pick, shuffle, scramble } from "../../../shared/util.js";

export const JARS = {
  star: { x: 560, y: 316, w: 62, h: 102, name: "Starfish jar" },
  coral: { x: 620, y: 320, w: 50, h: 96, name: "Coral jar" },
  shell: { x: 669, y: 340, w: 44, h: 72, name: "Shell jar" },
};

export const HIDING = {
  keyboard: { label: "Keyboard", x: 222, y: 508, w: 198, h: 72 },
  diary: { label: "Open diary", x: 1288, y: 708, w: 370, h: 165 },
  lamp: { label: "Lamp base", x: 1498, y: 646, w: 160, h: 66 },
};

export const FUSE_SPOTS = [
  { x: 640, y: 536, where: "on the low shelf under the window bench" },
  { x: 1180, y: 478, where: "on the rack beside the cabinet" },
  { x: 470, y: 872, where: "on the floor between the two front tables" },
];

const two = (n) => String(n).padStart(2, "0");

/* Everything that varies between runs, derived from the saved seed. */
export function makeCase(seed) {
  const r = rng(seed, 3);
  const moved = pick(r, ["star", "coral", "shell"]);
  const partner = pick(r, Object.keys(JARS).filter((j) => j !== moved));
  const visits = shuffle(r, ["keyboard", "diary", "lamp"]);
  const right = Math.floor(r() * 3);
  const base = 38 + Math.floor(r() * 6);                    // minute of the recording, 17:38 – 17:43
  const skew = 420 + Math.floor(r() * 180);                 // CAM 2 runs this many seconds slow
  const serial = 4100 + Math.floor(r() * 800);
  const fileNo = 300 + Math.floor(r() * 600);
  const clock = (sec) => `17:${two(base + Math.floor(sec / 60))}:${two(sec % 60)}`;
  const slow = (sec) => {
    const t = 17 * 3600 + base * 60 + sec - skew;
    return `${two(Math.floor(t / 3600))}:${two(Math.floor(t / 60) % 60)}:${two(t % 60)}`;
  };
  return {
    moved, partner,
    fuse: pick(r, FUSE_SPOTS),
    visits, right, spot: visits[right],
    visitAt: [17, 31, 45], dipAt: 8,
    clock, slow, serial,
    fileName: `IMG_${fileNo}.txt`,
    badBlock: Math.floor(r() * 48),
    eventOrder: scramble(r, ["photo", "key", "card", "erase", "watch"]),
  };
}

export const EVENTS = {
  photo: "The room was photographed",
  key: "Liam put the key down",
  card: "The camera card was pulled out",
  erase: "Files were moved to the bin",
  watch: "A live camera started watching us",
};
export const TRUE_ORDER = ["photo", "key", "card", "erase", "watch"];

export function journal(notes, c, pastImage) {
  const all = {
    liam: ["Before we came in", <p>Liam was gone before we reached this place. If he passed through here, he may have left something for us.</p>],
    camera: ["The old camera", <><p>Serial number on the base: <b>SN-{c.serial}</b>.</p><p>The card slot is open and empty. Someone took the card out.</p></>],
    image: ["Forensic working copy", <><p>The original disk went through the write blocker. We work only on the copy.</p><p>Fingerprint of copy and original: <b>matched</b>.</p></>],
    log: ["Activity log (system clock)", <ul>
      <li>Yesterday 09:12 — picture saved from camera SN-{c.serial}</li>
      <li>Yesterday {c.clock(c.dipAt)} — power dip</li>
      <li>Yesterday {c.clock(c.visitAt[c.right] + 2)} — cabinet key tag stops moving</li>
      <li>Yesterday 18:06 — camera card ejected</li>
      <li>Today 06:40 — files moved to bin, remote session</li>
    </ul>],
    photo: ["Recovered photograph", <><p>Deleted, then disguised as a text file. Taken <b>yesterday 09:12</b> on camera SN-{c.serial}.</p>{pastImage}</>],
    card: ["Hidden memory card", <p>Taped under a jar that had been moved since the photograph. Someone wanted it found by a person who was paying attention.</p>],
    liamTape: ["Liam on camera", <p>Liam was here yesterday, on <b>CAM 1</b>. He looked straight into the lens and tapped it twice — our old “pay attention” signal.</p>],
    frame: ["Captured frame", <p>Once the clocks were matched, CAM 2 shows his hand at the <b>{c.spot === "lamp" ? "base of the desk lamp" : c.spot === "diary" ? "open diary" : "keyboard"}</b> at the moment the key stopped moving.</p>],
    watch: ["CAM 3", <p>A live feed showed the three of us, tonight, from the shelf on the right. It opened when the power came back to the computer. Then someone closed it from outside.</p>],
    page: ["A page that does not fit", <><p>“Day 9. I hid the key before anyone photographed this room. — L”</p><p>Under UV the ink is still wet-bright. It was written <b>today</b>, and it disagrees with the log. Someone wants us to believe the paper.</p></>],
    uv: ["Inside the cabinet door", <p>Written in ink that only UV shows: <b>“Paper remembers what it is told. The machine remembers when.”</b></p>],
  };
  return notes.filter((n) => all[n]).map((id) => ({ id, title: all[id][0], body: all[id][1] }));
}

export function stageOf(f, inv) {
  if (f.done) return "done";
  if (!f.power) return inv.includes("fuse") || f.fuseIn ? "breaker" : "dark";
  if (!f.imaged) return inv.includes("drive") && inv.includes("kit") ? "image" : "gather";
  if (!f.photo) return "recover";
  if (!f.card) return "compare";
  if (!f.cardIn) return "insert";
  if (!f.synced) return "sync";
  if (!f.captured) return "capture";
  if (!f.gotKey) return "key";
  if (!f.cabinet) return "cabinet";
  if (!(f.compass && f.page)) return "inside";
  return "timeline";
}

export const OBJECTIVES = {
  dark: "Get the lights working.",
  breaker: "Restore power to the laboratory.",
  gather: "The computer has no storage. Find a way to read the damaged disk safely.",
  image: "Make a working copy of the disk without changing the original.",
  recover: "Search the copy for whatever someone tried to remove.",
  compare: "Compare the room with the way it used to be.",
  insert: "Find out what is on the hidden card.",
  sync: "Two cameras, two clocks. Make them agree.",
  capture: "Find the moment the key stopped moving.",
  key: "Follow what you saw on the tape.",
  cabinet: "Open what Liam wanted you to open.",
  inside: "Look closely at everything inside the cabinet.",
  timeline: "The door wants to know what really happened.",
  done: "Go through.",
};

export const HINTS = {
  dark: ["Arthur: “Old places keep spares close to where they were needed.”", "Look low down and at the backs of shelves. Something glassy will catch your light.", "Sweep the torch slowly over the window bench, the rack by the cabinet and the floor at the front."],
  breaker: ["Maya: “That box high on the wall, left of the door. It has its mouth open.”", "The fuse box is missing exactly what you just picked up.", "Open the box, put the fuse in the empty clip, then pull the lever."],
  gather: ["Maya: “The computer isn't broken. It's empty.”", "You need the disk on the table, and something that lets you read it without writing to it. Check beneath the window bench.", "Pick up the hard disk and the case on the low shelf, then use the computer."],
  image: ["Arthur: “Whatever you do, don't let that machine write on the only copy we have.”", "The blocker sits between the original and the computer. The blank disk receives the copy.", "Original → blocker → computer → blank disk. Then fingerprint both and compare the sector maps block by block."],
  recover: ["Maya: “A file can call itself anything. What it is inside doesn't change.”", "Open the bin. Restore what's there and look at each file's first bytes. The sticker on the monitor lists what they mean.", "One .txt file starts FF D8 FF. Rename it to the matching extension, open it, and print it."],
  compare: ["Arthur: “Somebody has been rearranging the specimens.”", "Select the printed photograph and hold its frame over the window bench. Compare the jars.", "Two jars have swapped places. Close the photo and lift them."],
  insert: ["Maya: “A camera card. So where are the recordings?”", "The computer's camera archive said its card was missing.", "Open the computer, then Camera Archive, and insert the card."],
  sync: ["Arthur: “Those two clocks don't agree. One of them is lying about the time.”", "Both cameras saw the lights stutter. The activity log recorded it too.", "Scrub CAM 2 until the picture dips dark, then mark that frame as the power dip."],
  capture: ["Maya: “The log knows the second the key stopped moving.”", "Find the gold diamond on the log track and take CAM 2 to the same position.", "Drag the timeline under the diamond and capture the frame where his hand is down."],
  key: ["Maya: “You saw where his hand went.”", "Your captured frame shows a surface you can find in this room.", "Go to that place in the laboratory and search it."],
  cabinet: ["Arthur: “A small brass key. There's only one lock that size in here.”", "The tall cabinet on the right is padlocked.", "Select the key and use it on the cabinet."],
  inside: ["Maya: “Not everything in here was left by the same person.”", "Take what belongs to Liam. Test the paper and the inside of the door with the UV lamp.", "Pick up the compass, then choose the UV lamp and sweep the page and the door."],
  timeline: ["Arthur: “Don't trust a memory when there's a record.”", "Your journal holds the activity log and the photo's date. The wet page is not a record.", "Morning photo first. Then use yesterday's log times in order, then this morning's deletion, then tonight."],
  done: ["The door is open.", "Walk through.", "Select the open door."],
};
