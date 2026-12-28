import { useState } from "react";

const STEPS = {
  1: ["Drag the scans and papers around the table.", "Tap every one to read it. Flip a scan to see its file details.", "Find the correct scan for each half of the map.", "Put both in the tray, choose the supporting ticket and press Join the halves."],
  2: ["Open every record.", "Use the Cipher tool to read the coded room plates.", "Work out the open route from the entrance hall to the room with the newest lock.", "Type every room on the route, in order, then press Submit."],
  3: ["Wait for the messages to arrive.", "Open each one and check its sender details, links and attachments.", "Decide which message can be trusted.", "Tap the rooms in walking order, choose that message and press Open the route."],
};

export default function Note({ stage }) {
  const [open, setOpen] = useState(false);
  return <>
    <button className="l7-note" onClick={() => setOpen(true)}><span>Field note</span></button>
    {open && <div className="l7-noteback" role="dialog" aria-label="Field note" onClick={() => setOpen(false)}>
      <div className="l7-sheet" onClick={(e) => e.stopPropagation()}>
        <button className="l7-notex" aria-label="Close note" onClick={() => setOpen(false)}>✕</button>
        <h3>What you must do</h3>
        <ol>{STEPS[stage].map((s) => <li key={s}>{s}</li>)}</ol>
      </div>
    </div>}
  </>;
}
