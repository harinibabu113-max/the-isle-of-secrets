/* Developer test mode only. */
const inRoom = { entered: true, vanished: true, capTaken: true };
const net = { ...inRoom, registerRead: true, patched: true };
const plates = ["terminal", "printer", "radio", "monitors"];
const notes = ["arthur", "plates", "register"];

export const PRESETS = [
  { label: "Maya disappears", state: { flags: { entered: true } } },
  { label: "Patch bay", state: { flags: { ...inRoom, registerRead: true }, data: { plates }, inv: ["cap"], notes } },
  { label: "Traffic analysis", state: { flags: net, data: { plates }, inv: ["cap"], notes: [...notes, "network"] } },
  { label: "Photograph reveal", state: { flags: { ...net, contained: true, assembled: true }, data: { plates }, inv: ["cap"], notes: [...notes, "network", "contain", "tape"] } },
  { label: "Tracing the signal", state: { flags: { ...net, contained: true, assembled: true, printed: true, towers: true, compass: true, map: true }, data: { plates }, inv: ["cap", "prints"], notes: [...notes, "network", "contain", "tape", "photos", "towers", "compass", "map"] } },
];
