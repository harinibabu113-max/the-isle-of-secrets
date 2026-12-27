import { rng, shuffle, scramble, pick } from "../../../shared/util.js";

export const DEVICES = {
  terminal: { name: "TERMINAL", title: "Console terminal" },
  printer: { name: "PRINTER", title: "Line printer" },
  radio: { name: "RADIO", title: "Radio receiver" },
  monitors: { name: "MONITOR", title: "Monitor bank" },
};
export const DEVICE_IDS = Object.keys(DEVICES);

const NOTCH = ["#6fd3b0", "#e0c46c", "#89b4e8", "#e09090"];
export { NOTCH };

export function makeCase(seed) {
  const r = rng(seed, 5);
  const hex = () => Math.floor(r() * 256).toString(16).toUpperCase().padStart(2, "0");
  const used = new Set();
  const id = () => { let v; do v = `${hex()}:${hex()}`; while (used.has(v)); used.add(v); return v; };
  const hw = { terminal: id(), printer: id(), radio: id(), monitors: id(), rogue: id() };
  const ports = shuffle(r, [1, 2, 3, 4, 5, 6]);
  const port = Object.fromEntries(DEVICE_IDS.map((d, i) => [d, ports[i]]));
  /* Two devices were moved after the first survey: the old rows are still on the sheet. */
  const movedDevices = shuffle(r, DEVICE_IDS).slice(0, 2);
  const register = shuffle(r, [
    ...DEVICE_IDS.map((d) => ({ d, port: port[d], date: movedDevices.includes(d) ? "11 Oct" : "02 Sep" })),
    ...movedDevices.map((d, i) => ({ d, port: ports[4 + i], date: "02 Sep" })),
  ]);

  /* Print tape: each join is a three-notch code. */
  const codes = [];
  while (codes.length < 7) {
    const c = [0, 1, 2].map(() => Math.floor(r() * 4));
    if (!codes.some((o) => o.filter((v, i) => v === c[i]).length > 1)) codes.push(c);
  }
  const frags = Array.from({ length: 6 }, (_, i) => ({ key: `f${i}`, left: codes[i], right: codes[i + 1], from: hw.radio }));
  const at = 1 + Math.floor(r() * 4);
  const forged = { key: "fx", left: codes[at], right: codes[at + 1], from: hw.rogue };
  return {
    hw, port, register,
    cables: scramble(r, [...DEVICE_IDS, "rogue"]),
    frags,
    tray: shuffle(r, [...frags, forged]),
    freq: (142 + Math.floor(r() * 110) / 10).toFixed(1),
    firstSpot: pick(r, ["mast", "lab"]),
  };
}

/* Map positions in the island picture's own pixels (1672 × 941). */
export const STATIONS = {
  mast: { x: 385, y: 215, name: "Mast receiver" },
  lab: { x: 520, y: 390, name: "Laboratory dome" },
};
export const TARGET = { x: 1215, y: 392 };
export const bearing = (a, b) => (Math.atan2(b.x - a.x, a.y - b.y) * 180 / Math.PI + 360) % 360;

export function journal(notes, data, c, photos) {
  const plates = data.plates || [];
  const all = {
    arthur: ["Maya is gone", <p>The lights failed for a few seconds. No door, no shout. Only her braided bracelet on the floor.</p>],
    plates: ["Device plates", <><p>Hardware numbers read from the machines themselves:</p><ul>{plates.map((d) => <li key={d}><b>{DEVICES[d].name}</b> — {c.hw[d]}</li>)}</ul></>],
    register: ["Port register", <><p>Copied from the clipboard. Later entries replace earlier ones.</p>
      <table><thead><tr><th>Device</th><th>Port</th><th>Entered</th></tr></thead><tbody>{c.register.map((e) => <tr key={e.d + e.port}><td>{DEVICES[e.d].name}</td><td>{e.port}</td><td>{e.date}</td></tr>)}</tbody></table></>],
    network: ["Network restored", <p>Four known machines are back on their own ports. One cable carried a number that belongs to nothing in this room, so it stays unplugged.</p>],
    contain: ["The intruder", <p>A hidden machine calling itself MONITOR, hardware <b>{c.hw.rogue}</b>, was deleting the incoming picture. Blocked by hardware number, not by name.</p>],
    tape: ["The print job", <p>Six genuine pieces, all from the receiver ({c.hw.radio}). One forged piece carried the intruder's number.</p>],
    photos: ["The photographs", <><p>Carrier printed in the margin: <b>{c.freq} MHz</b>.</p><div className="two-prints">{photos.map((p) => <img key={p} src={p} alt="" />)}</div></>],
    towers: ["Liam: the window", <p>Two watchtowers and a walled yard outside. The same buildings stand in the restricted territory on the island map.</p>],
    compass: ["Maya: the compass", <p>Maya has Liam's compass. We only found it in the cabinet today. This picture was made tonight.</p>],
    map: ["Maya: the wall", <p>Behind her is an island map like ours, with one white pin over the walled compound. Ours has no pin there.</p>],
    signal: ["Signal traced", <p>Two bearings cross inside the restricted territory.</p>],
  };
  return notes.filter((n) => all[n]).map((n) => ({ id: n, title: all[n][0], body: all[n][1] }));
}

export function stageOf(f, data) {
  if (f.done) return "done";
  if (!f.vanished) return "enter";
  if (!f.patched) return (data.plates || []).length < 4 || !f.registerRead ? "survey" : "patch";
  if (!f.contained) return "traffic";
  if (!f.assembled) return "tape";
  if (!f.printed) return "print";
  if (!(f.towers && f.compass && f.map)) return "inspect";
  return "trace";
}

export const OBJECTIVES = {
  enter: "Stay together.",
  survey: "The network is down. Find out what is here before you connect anything.",
  patch: "Put each machine back on its own port.",
  traffic: "Something is arriving. Something else is destroying it.",
  tape: "Rebuild the print job from the pieces that survived.",
  print: "The printer is ready.",
  inspect: "Look at the photographs. Really look.",
  trace: "Find where the pictures were sent from.",
  done: "Go after them.",
};

export const HINTS = {
  enter: ["Arthur: “Stay close. Mind the cables.”", "Watch the room.", "Wait for the lights."],
  survey: ["Arthur: “We can't plug things in blind. Every machine has a plate on it.”", "Read the plate on all four machines and take the sheet from the clipboard beside the map.", "Select the terminal, printer, radio, monitors and the clipboard, then open the patch rack."],
  patch: ["Arthur: “Two machines are listed twice. Which line is newer?”", "A cable tag gives a number. The plates tell you whose number it is. The register gives that machine's latest port.", "Match tag → plate → newest register entry. Leave the cable that matches no plate unplugged."],
  traffic: ["Arthur: “Two things on this network call themselves MONITOR.”", "Pause and open a delete message. Compare its hardware number with the plate on the real monitor bank.", "Block by hardware number, using the number that sends the deletes."],
  tape: ["Arthur: “Two pieces want the same place. They can't both be real.”", "Match the notches edge to edge, starting from START. Check the number stamped on each piece.", "Never use the piece stamped with the intruder's number."],
  print: ["Arthur: “Let the printer finish. I’m right here.”", "The printer on the right.", "Select the printer."],
  inspect: ["Arthur: “Look past Liam. Then check what Maya’s holding.”", "Use the glass on the window in one picture, and on the hands and the wall in the other.", "Open each photograph and select: the window, the object in Maya's hand, and the white pin."],
  trace: ["Arthur: “The margin has a number like a radio station.”", "Tune the receiver to the carrier printed on the photographs, then turn each antenna until its signal is strongest.", "Lock both bearings and put your pin where the two lines cross."],
  done: ["The door is open.", "Go.", "Select the restricted door."],
};
