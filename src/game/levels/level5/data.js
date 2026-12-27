// Fictional, simulated data for Level 5: Ghost Access.
// Final answers are stored strictly as SHA-256 digests of normalized strings.

export const LEVEL5_ID = 5;
export const MAX_ALERT_BARS = 3;

export const ANSWER_HASHES = {
  stage1: "b96a0d38366d95ea7922d9589c1c1fa1eede8d1e047a5a97170f212f9cd15d8a",
  stage2: "ef3b013874da9418b1578ec447c45ffa1e13a994d358d18e18e10a4664bbe175",
  stage3: "bb279f30e6e3c4d234e40f89f1432f8ffc5676c37e59c91a8e99c1979f2a17fb",
};

export const STAGE_META = [
  {
    id: 1,
    key: "stage1",
    title: "Forgotten Account",
    hints: [
      "A sign-in after removal is not always a breach.",
      "Check the maintenance windows and the tickets.",
      "An unsigned ticket restores nothing.",
    ],
  },
  {
    id: 2,
    key: "stage2",
    title: "Hidden Permission",
    hints: [
      "Check when each rule is alive.",
      "Remove dead and off-hours rules before counting.",
      "A near ALLOW can beat a far DENY.",
    ],
  },
  {
    id: 3,
    key: "stage3",
    title: "Clock Drift",
    hints: [
      "You cannot fix this clock, only read past it.",
      "One event was recorded twice. Measure the gap.",
      "Add the gap to 20:38, then use the Stage 1 account's token sheet.",
    ],
  },
];

export const getIntroDialogue = (heroName) => [
  {
    speaker: null,
    text: "Outside the sealed entrance to the restricted territory, an aging access panel hums behind thick glass. Arthur stops short of the threshold and refuses to step any closer.",
  },
  {
    speaker: "Arthur",
    text: "Why do you want to go in there? Do you belong there?",
  },
  {
    speaker: heroName,
    text: "I do belong there.",
  },
  {
    speaker: null,
    text: `The words leave ${heroName} too fast — sharper and more certain than expected. Arthur says nothing. ${heroName} stares at the panel's amber indicator, unsettled by having said it.`,
  },
];

export const getClosingDialogue = (heroName) => [
  {
    speaker: null,
    text: "A dull mechanical click echoes behind the frame. The panel light flips from amber to green, and the Inner Gate swings inward an inch.",
  },
  {
    speaker: heroName,
    text: "The door is open. Whatever records are kept past this threshold, we're through.",
  },
];

// Stage 1: Forgotten Account (harder version)
export const STAGE1_RULES = [
  "Removed accounts must never sign in successfully.",
  "Removal starts at 23:59 on the removal date.",
  "A sign-in from TEST-1 inside an active maintenance window is a drill.",
  "A SIGNED restore ticket restores a removed account.",
  "Leave status does not disable an account.",
];

export const STAGE1_ACCOUNTS = [
  { username: "oreed", name: "Oliver Reed", role: "Night Guard", status: "Active", detail: "Standard access" },
  { username: "eclarke", name: "Emma Clarke", role: "Records Clerk", status: "Active", detail: "Standard access" },
  { username: "dbrooks", name: "Daniel Brooks", role: "Contractor", status: "Removed", detail: "Removed 2 March (23:59)" },
  { username: "cparker", name: "Claire Parker", role: "Coordinator", status: "Removed", detail: "Removed 8 March (23:59)" },
  { username: "hwalsh", name: "Henry Walsh", role: "Technician", status: "Removed", detail: "Removed 12 March (23:59)" },
  { username: "gturner", name: "Grace Turner", role: "Supervisor", status: "Active", detail: "Works nights" },
  { username: "amorgan", name: "Alice Morgan", role: "Auditor", status: "On leave", detail: "On leave since 8 March" },
];

// Exactly 30 simulated access log lines. No extra sign-ins by removed accounts.
export const STAGE1_ACCESS_LOG = [
  { line: 1, date: "01 March", time: "07:54", account: "eclarke", source: "DESK-1", door: "Records Desk", result: "SUCCESS" },
  { line: 2, date: "01 March", time: "22:41", account: "oreed", source: "GATE-1", door: "Outer Fence", result: "SUCCESS" },
  { line: 3, date: "02 March", time: "06:12", account: "gturner", source: "BOOTH-E", door: "East Booth", result: "SUCCESS" },
  { line: 4, date: "02 March", time: "09:30", account: "amorgan", source: "DESK-1", door: "Archive Shelf", result: "SUCCESS" },
  { line: 5, date: "03 March", time: "08:02", account: "eclarke", source: "DESK-1", door: "Records Desk", result: "SUCCESS" },
  { line: 6, date: "03 March", time: "21:18", account: "oreed", source: "GATE-1", door: "South Turnstile", result: "SUCCESS" },
  { line: 7, date: "04 March", time: "01:15", account: "oreed", source: "GATE-1", door: "South Turnstile", result: "SUCCESS" },
  { line: 8, date: "04 March", time: "09:44", account: "eclarke", source: "DESK-1", door: "Main Lobby", result: "SUCCESS" },
  { line: 9, date: "04 March", time: "23:32", account: "gturner", source: "BOOTH-E", door: "Gate Panel", result: "SUCCESS" },
  { line: 10, date: "05 March", time: "08:11", account: "eclarke", source: "DESK-1", door: "Records Desk", result: "FAILED" },
  { line: 11, date: "05 March", time: "10:15", account: "dbrooks", source: "TEST-1", door: "Outer Fence", result: "SUCCESS" },
  { line: 12, date: "05 March", time: "11:27", account: "amorgan", source: "DESK-1", door: "Archive Shelf", result: "SUCCESS" },
  { line: 13, date: "06 March", time: "09:04", account: "eclarke", source: "DESK-1", door: "Main Lobby", result: "SUCCESS" },
  { line: 14, date: "06 March", time: "22:50", account: "oreed", source: "GATE-2", door: "Store Gate", result: "SUCCESS" },
  { line: 15, date: "07 March", time: "03:40", account: "oreed", source: "GATE-1", door: "Radio Shed", result: "SUCCESS" },
  { line: 16, date: "07 March", time: "10:18", account: "eclarke", source: "DESK-1", door: "Records Desk", result: "FAILED" },
  { line: 17, date: "07 March", time: "10:19", account: "eclarke", source: "DESK-1", door: "Records Desk", result: "SUCCESS" },
  { line: 18, date: "08 March", time: "02:10", account: "gturner", source: "BOOTH-E", door: "East Booth", result: "SUCCESS" },
  { line: 19, date: "09 March", time: "08:45", account: "eclarke", source: "DESK-1", door: "Records Desk", result: "SUCCESS" },
  { line: 20, date: "09 March", time: "21:47", account: "oreed", source: "GATE-1", door: "Outer Fence", result: "SUCCESS" },
  { line: 21, date: "10 March", time: "14:22", account: "cparker", source: "GATE-2", door: "Records Desk", result: "SUCCESS" },
  { line: 22, date: "10 March", time: "08:36", account: "amorgan", source: "DESK-1", door: "Archive Shelf", result: "SUCCESS" },
  { line: 23, date: "11 March", time: "04:25", account: "gturner", source: "BOOTH-E", door: "East Booth", result: "SUCCESS" },
  { line: 24, date: "11 March", time: "15:12", account: "eclarke", source: "DESK-1", door: "Main Lobby", result: "SUCCESS" },
  { line: 25, date: "12 March", time: "23:04", account: "oreed", source: "GATE-1", door: "South Turnstile", result: "SUCCESS" },
  { line: 26, date: "13 March", time: "09:42", account: "amorgan", source: "DESK-1", door: "Records Desk", result: "SUCCESS" },
  { line: 27, date: "13 March", time: "22:18", account: "gturner", source: "BOOTH-E", door: "Gate Panel", result: "SUCCESS" },
  { line: 28, date: "14 March", time: "10:40", account: "hwalsh", source: "TEST-1", door: "Gate Panel", result: "SUCCESS" },
  { line: 29, date: "14 March", time: "07:58", account: "gturner", source: "BOOTH-E", door: "East Booth", result: "SUCCESS" },
  { line: 30, date: "14 March", time: "08:15", account: "eclarke", source: "DESK-1", door: "Records Desk", result: "SUCCESS" },
];

export const STAGE1_MAINTENANCE_WINDOWS = [
  { id: "MW-11", date: "04 March", window: "02:00 – 03:00", source: "TEST-1", note: "Routine relay reset" },
  { id: "MW-12", date: "05 March", window: "10:00 – 11:00", source: "TEST-1", note: "Authorized access drill" },
  { id: "MW-13", date: "09 March", window: "06:00 – 07:00", source: "TEST-1", note: "Panel battery replacement" },
  { id: "MW-14", date: "14 March", window: "09:00 – 10:00", source: "TEST-1", note: "Morning access drill" },
];

export const STAGE1_RESTORE_TICKETS = [
  { id: "TKT-198", account: "oreed", name: "Oliver Reed", date: "03 March", status: "SIGNED", approver: "Custodian #02", note: "Badge reissue (active account)" },
  { id: "TKT-204", account: "cparker", name: "Claire Parker", date: "09 March", status: "SIGNED", approver: "Custodian #02", note: "Account restored to duty" },
  { id: "TKT-219", account: "hwalsh", name: "Henry Walsh", date: "13 March", status: "UNSIGNED", approver: "Pending", note: "Awaiting custodian signature" },
];

// Stage 2: Hidden Permission (harder version)
export const STAGE2_POLICY =
  "Ignore rules not in force; then the rule closest to the account wins. At equal distance, DENY wins.";

export const STAGE2_REQUEST = {
  doorName: "Inner Gate",
  doorCode: "G-07",
  date: "14 March",
  time: "21:30",
};

export const STAGE2_DOORS = [
  { name: "Inner Gate", code: "G-07", note: "Requested entry point" },
  { name: "Store Gate", code: "G-70", note: "Supply storage gate" },
];

export const STAGE2_RULES = [
  { group: "Maintenance", effect: "ALLOW", doorCode: "G-07", active: "06:00–18:00" },
  { group: "Night Response", effect: "ALLOW", doorCode: "G-07", active: "Expired 1 March" },
  { group: "Archive Support", effect: "ALLOW", doorCode: "G-70", active: "Always" },
  { group: "Legacy Backup", effect: "DENY", doorCode: "G-07", active: "Expired 10 March" },
  { group: "Facility Staff", effect: "DENY", doorCode: "G-07", active: "18:00–20:00" },
  { group: "Emergency Team", effect: "DENY", doorCode: "G-07", active: "22:00–06:00" },
  { group: "Old Systems", effect: "ALLOW", doorCode: "G-07", active: "Always" },
  { group: "All Staff", effect: "DENY", doorCode: "G-07", active: "Always" },
];

// Stage 3: Clock Drift
export const STAGE3_PANEL_FROZEN_TIME = "20:38";
export const STAGE3_CLOCK_LABEL = "Panel reading when locked: 20:38 (cannot be changed)";
export const STAGE3_INSTRUCTION =
  "The gate checks server time. What was the server time at this moment?";

export const STAGE3_SYNC_LOG = [
  { id: "EVT-401", source: "TIME-SRV", time: "20:54", event: "Scheduled archive sync complete" },
  { id: "EVT-404", source: "PANEL-05", time: "20:48", event: "Latch cover sensor quiet" },
  { id: "EVT-407", source: "TIME-SRV", time: "20:56", event: "Power rail reading nominal" },
  { id: "EVT-411", source: "PANEL-05", time: "20:50", event: "Display backlight dimmed" },
  { id: "EVT-415", source: "PANEL-05", time: "20:53", event: "Outer relay status poll — Gate Panel" },
  { id: "EVT-418", source: "TIME-SRV", time: "20:58", event: "Directory cache check ok" },
  { id: "EVT-420", source: "PANEL-05", time: "20:54", event: "Key buffer cleared" },
  { id: "EVT-415", source: "TIME-SRV", time: "21:00", event: "Outer relay status poll — Gate Panel" },
  { id: "EVT-422", source: "TIME-SRV", time: "21:02", event: "Telemetry packet acknowledged" },
  { id: "EVT-425", source: "PANEL-05", time: "20:56", event: "Idle watchdog ping" },
];

export const STAGE3_TOKEN_SHEETS = [
  {
    account: "oreed",
    label: "Oliver Reed",
    role: "Night Guard",
    rows: [
      { window: "20:30", range: "20:30 – 20:34", code: "B8WN-14" },
      { window: "20:35", range: "20:35 – 20:39", code: "F6KP-52" },
      { window: "20:40", range: "20:40 – 20:44", code: "J2YM-79" },
      { window: "20:45", range: "20:45 – 20:49", code: "R5DZ-31" },
      { window: "20:50", range: "20:50 – 20:54", code: "W9CH-64" },
    ],
  },
  {
    account: "hwalsh",
    label: "Henry Walsh",
    role: "Technician",
    rows: [
      { window: "20:30", range: "20:30 – 20:34", code: "H4NC-27" },
      { window: "20:35", range: "20:35 – 20:39", code: "M3RT-18" },
      { window: "20:40", range: "20:40 – 20:44", code: "P9LD-63" },
      { window: "20:45", range: "20:45 – 20:49", code: "K7QX-42" },
      { window: "20:50", range: "20:50 – 20:54", code: "T2VB-95" },
    ],
  },
  {
    account: "gturner",
    label: "Grace Turner",
    role: "Supervisor",
    rows: [
      { window: "20:30", range: "20:30 – 20:34", code: "D3LV-86" },
      { window: "20:35", range: "20:35 – 20:39", code: "N7SG-45" },
      { window: "20:40", range: "20:40 – 20:44", code: "Q1XB-29" },
      { window: "20:45", range: "20:45 – 20:49", code: "V4JM-73" },
      { window: "20:50", range: "20:50 – 20:54", code: "Z8RT-16" },
    ],
  },
];
