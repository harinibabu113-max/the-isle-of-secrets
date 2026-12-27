// Fictional, simulated data for Level 5: Ghost Access.
// Final answers are stored strictly as SHA-256 digests of normalized strings.

export const LEVEL5_ID = 5;
export const MAX_ALERT_BARS = 3;

export const ANSWER_HASHES = {
  stage1: "b96a0d38366d95ea7922d9589c1c1fa1eede8d1e047a5a97170f212f9cd15d8a",
  stage2: "8404c5b3db57c25c6fbbde1067fe0acb717b5f235e05df2931e139cd1e55da7f",
  stage3: "bb279f30e6e3c4d234e40f89f1432f8ffc5676c37e59c91a8e99c1979f2a17fb",
};

export const STAGE_META = [
  {
    id: 1,
    key: "stage1",
    title: "Forgotten Account",
    shortTitle: "Account Log",
    hints: [
      "Not everyone who left is gone.",
      "A blocked attempt is not a breach.",
      "Compare removal dates with successful sign-ins.",
    ],
  },
  {
    id: 2,
    key: "stage2",
    title: "Hidden Permission",
    shortTitle: "Group Rules",
    hints: [
      "Read the door's number, not its name.",
      "Count the steps from the account to each rule.",
      "A forgotten group sits very close.",
    ],
  },
  {
    id: 3,
    key: "stage3",
    title: "Clock Drift",
    shortTitle: "Time & Token",
    hints: [
      "Which clock do you trust?",
      "One event was recorded twice.",
      "Correct the panel's time before choosing a code.",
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
    text: "A dull mechanical click echoes behind the frame. The panel light flips from amber to pale green, and the Inner Gate swings inward an inch.",
  },
  {
    speaker: heroName,
    text: "The door is open. Whatever records are kept past this threshold, we're through.",
  },
];

// Stage 1: Forgotten Account
export const STAGE1_POLICY = "Removed accounts must never sign in successfully.";
export const STAGE1_POLICY_NOTE = "Leave status does not disable an account.";

export const STAGE1_ACCOUNTS = [
  { username: "oreed", name: "Oliver Reed", role: "Night Guard", status: "Active", detail: "Standard access" },
  { username: "eclarke", name: "Emma Clarke", role: "Records Clerk", status: "Active", detail: "Standard access" },
  { username: "hwalsh", name: "Henry Walsh", role: "Technician", status: "Removed", detail: "Removed 12 March" },
  { username: "gturner", name: "Grace Turner", role: "Supervisor", status: "Active", detail: "Works nights" },
  { username: "dbrooks", name: "Daniel Brooks", role: "Contractor", status: "Removed", detail: "Removed 2 March" },
  { username: "amorgan", name: "Alice Morgan", role: "Auditor", status: "On leave", detail: "On leave since 8 March" },
];

// Exactly 30 simulated access log lines.
export const STAGE1_ACCESS_LOG = [
  { line: 1, date: "01 March", time: "07:54", account: "eclarke", door: "Records Desk", result: "SUCCESS" },
  { line: 2, date: "01 March", time: "08:19", account: "dbrooks", door: "Yard Terminal", result: "SUCCESS" },
  { line: 3, date: "01 March", time: "14:05", account: "hwalsh", door: "Tool Locker", result: "SUCCESS" },
  { line: 4, date: "01 March", time: "22:41", account: "oreed", door: "Outer Fence", result: "SUCCESS" },
  { line: 5, date: "02 March", time: "06:12", account: "gturner", door: "East Booth", result: "SUCCESS" },
  { line: 6, date: "02 March", time: "09:30", account: "amorgan", door: "Archive Shelf", result: "SUCCESS" },
  { line: 7, date: "03 March", time: "08:02", account: "eclarke", door: "Records Desk", result: "SUCCESS" },
  { line: 8, date: "03 March", time: "16:48", account: "hwalsh", door: "Service Door", result: "SUCCESS" },
  { line: 9, date: "04 March", time: "01:15", account: "oreed", door: "South Turnstile", result: "SUCCESS" },
  { line: 10, date: "04 March", time: "23:32", account: "gturner", door: "Gate Panel", result: "SUCCESS" },
  { line: 11, date: "05 March", time: "08:11", account: "dbrooks", door: "Outer Fence", result: "FAILED" },
  { line: 12, date: "05 March", time: "11:27", account: "amorgan", door: "Archive Shelf", result: "SUCCESS" },
  { line: 13, date: "06 March", time: "09:04", account: "eclarke", door: "Main Lobby", result: "SUCCESS" },
  { line: 14, date: "06 March", time: "15:50", account: "hwalsh", door: "Store Gate", result: "SUCCESS" },
  { line: 15, date: "07 March", time: "03:40", account: "oreed", door: "Radio Shed", result: "SUCCESS" },
  { line: 16, date: "07 March", time: "10:18", account: "eclarke", door: "Records Desk", result: "FAILED" },
  { line: 17, date: "07 March", time: "10:19", account: "eclarke", door: "Records Desk", result: "SUCCESS" },
  { line: 18, date: "08 March", time: "02:10", account: "gturner", door: "East Booth", result: "SUCCESS" },
  { line: 19, date: "08 March", time: "17:22", account: "hwalsh", door: "Tool Locker", result: "SUCCESS" },
  { line: 20, date: "09 March", time: "12:05", account: "dbrooks", door: "Service Door", result: "FAILED" },
  { line: 21, date: "09 March", time: "21:47", account: "oreed", door: "Outer Fence", result: "SUCCESS" },
  { line: 22, date: "10 March", time: "08:36", account: "amorgan", door: "Archive Shelf", result: "SUCCESS" },
  { line: 23, date: "10 March", time: "14:58", account: "eclarke", door: "Main Lobby", result: "SUCCESS" },
  { line: 24, date: "11 March", time: "04:25", account: "gturner", door: "East Booth", result: "SUCCESS" },
  { line: 25, date: "11 March", time: "18:10", account: "hwalsh", door: "Service Door", result: "SUCCESS" },
  { line: 26, date: "12 March", time: "23:04", account: "oreed", door: "South Turnstile", result: "SUCCESS" },
  { line: 27, date: "13 March", time: "09:42", account: "amorgan", door: "Records Desk", result: "SUCCESS" },
  { line: 28, date: "14 March", time: "03:17", account: "hwalsh", door: "Gate Panel", result: "SUCCESS" },
  { line: 29, date: "14 March", time: "07:58", account: "gturner", door: "East Booth", result: "SUCCESS" },
  { line: 30, date: "14 March", time: "08:15", account: "eclarke", door: "Records Desk", result: "SUCCESS" },
];

// Stage 2: Hidden Permission
export const STAGE2_POLICY = "The rule closest to the account wins. At equal distance, DENY wins.";

export const STAGE2_TARGET_DOOR = "Inner Gate";

export const STAGE2_DOORS = [
  { name: "Inner Gate", code: "G-07", note: "Entry you are attempting to open" },
  { name: "Store Gate", code: "G-70", note: "Supply storage gate" },
];

export const STAGE2_GROUPS = [
  { name: "Maintenance", membership: "Direct member", parent: "Facility Staff" },
  { name: "Night Response", membership: "Direct member", parent: "Emergency Team" },
  { name: "Legacy Backup", membership: "Direct member", parent: null },
  { name: "Facility Staff", membership: "Parent of Maintenance", parent: null },
  { name: "Emergency Team", membership: "Parent of Night Response", parent: null },
];

export const STAGE2_RULES = [
  { group: "Facility Staff", effect: "DENY", doorCode: "G-07" },
  { group: "Emergency Team", effect: "ALLOW", doorCode: "G-07" },
  { group: "Legacy Backup", effect: "ALLOW", doorCode: "G-07" },
  { group: "Maintenance", effect: "ALLOW", doorCode: "G-70" },
];

// Stage 3: Clock Drift
export const STAGE3_PANEL_FROZEN_TIME = "20:38";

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
