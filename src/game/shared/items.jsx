/* eslint-disable react-refresh/only-export-components -- data file holding small icons */
/* Inventory items: name and a small hand-drawn icon. */
const I = (children) => <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#e9dfc6" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">{children}</svg>;

export const ITEMS = {
  torch: { name: "Flashlight", icon: I(<><path d="M8 30l18-18 10 10-18 18z" /><path d="M26 12l4-6 12 12-6 4" fill="#d8b15a" /></>) },
  fuse: { name: "Fuse", icon: I(<><rect x="16" y="10" width="16" height="28" rx="3" /><path d="M16 17h16M16 31h16M24 17c-7 5 7 9 0 14" stroke="#d8b15a" /></>) },
  drive: { name: "Damaged hard disk", icon: I(<><rect x="9" y="7" width="30" height="34" rx="3" /><circle cx="24" cy="21" r="9" /><circle cx="24" cy="21" r="2" /><path d="M16 36l12-9" stroke="#d8b15a" /></>) },
  kit: { name: "Forensic kit", icon: I(<><rect x="6" y="15" width="36" height="25" rx="3" /><path d="M17 15v-5h14v5M6 25h36" /><path d="M21 22h6v7h-6z" fill="#d8b15a" /></>) },
  uv: { name: "UV lamp", icon: I(<><path d="M12 34l18-18 6 6-18 18z" fill="#6c4bb8" /><path d="M32 10l2-5M40 14l5-3M41 23h5" stroke="#b79cff" /></>) },
  photo: { name: "Recovered photograph", icon: I(<><rect x="7" y="10" width="34" height="28" /><path d="M11 33l9-10 7 7 5-5 6 8" stroke="#d8b15a" /><circle cx="32" cy="17" r="3" /></>) },
  card: { name: "Memory card", icon: I(<><path d="M14 6h16l8 8v28H14z" fill="#24303a" /><path d="M20 8v8M25 8v8M30 10v8" stroke="#d8b15a" /></>) },
  key: { name: "Small brass key", icon: I(<g stroke="#e2bd62"><circle cx="15" cy="24" r="8" /><path d="M23 24h19M35 24v8M42 24v6" /></g>) },
  compass: { name: "Liam's compass", icon: I(<><circle cx="24" cy="25" r="17" stroke="#d8b15a" /><path d="M24 25l8-10-3 11zM24 25l-8 10 3-11z" fill="#b8432f" /><path d="M20 6h8" /></>) },
  cap: { name: "Maya's bracelet", icon: I(<><ellipse cx="24" cy="22" rx="18" ry="13" stroke="#48c6bc" strokeWidth="5" /><ellipse cx="24" cy="22" rx="18" ry="13" strokeDasharray="2 5" /><path d="M24 31l5 6-5 6-5-6z" fill="#e6b35e" /></>) },
  register: { name: "Port register", icon: I(<><rect x="11" y="8" width="26" height="34" rx="2" /><path d="M19 5h10v7H19zM17 20h14M17 27h14M17 34h8" /></>) },
  prints: { name: "The two photographs", icon: I(<><rect x="8" y="12" width="22" height="28" transform="rotate(-8 19 26)" /><rect x="20" y="9" width="22" height="28" fill="#1a1f1d" transform="rotate(7 31 23)" /><circle cx="31" cy="19" r="4" stroke="#d8b15a" /></>) },
};
