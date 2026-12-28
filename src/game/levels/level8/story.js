// Ending script. Every name and pronoun follows the character the player chose.
const PRONOUNS = {
  Ethan: { he: "he", him: "him", his: "his" },
  Lara: { he: "she", him: "her", his: "her" },
};

// who: null marks a stage direction.
export function reunion(hero) {
  const { him } = PRONOUNS[hero] || PRONOUNS.Ethan;
  const scene = (title, lines) => lines.map(([who, text, extra]) => ({ title, who, text, ...extra }));
  return [
    ...scene("THE REUNION", [
      [null, `The secured door opens slowly. Inside, Maya and Arthur are waiting. Liam steps inside and joins them. ${hero} looks at all three, confused.`],
      ["Maya", "We wanted to help you recover from the emotional weight of your past and guide you toward remembering who you really are."],
      [hero, "Liam... you're my best friend. How could you do this to me?"],
      ["Liam", `I am your doctor, ${hero}. I never wanted to hurt you. I wanted to help you find your way back to yourself.`],
      ["Liam", "This is Maya, our psychiatrist. And this is Arthur, our senior doctor and hospital consultant."],
    ]),
    ...scene("THE TRUTH BEGINS TO SURFACE", [
      [hero, "I'm a traveller. I don't belong here. Just leave me alone!"],
      ["Arthur", `${hero}, you have been one of the most challenging patients in our care. No matter how many times we explained your situation, you continued to believe you were a traveller.`],
      ["Maya", "You have been holding on to a version of your past that feels easier to accept than the memories you are struggling with."],
      [hero, "Then why did all of you pretend? Why did you let me believe that story?"],
      ["Arthur", "We tried several ways to help you understand your situation, but every attempt left you more distressed."],
      ["Liam", "You trusted the journey you had created in your mind. So, as a last resort, we decided to follow that journey with you."],
      ["Maya", "We hoped that, by walking through the story you believed in, you might gradually begin to reconnect with the memories you had been avoiding."],
      [null, `${hero} refuses to believe the truth and lunges at Arthur, but Maya steps between them and stops ${him}.`, { attack: true }],
    ]),
  ];
}

export function archiveStory(hero) {
  const { he, him, his } = PRONOUNS[hero] || PRONOUNS.Ethan;
  return [
    `${hero} was never a traveller. Before arriving at Ravenbrook Hospital, ${he} had been a successful businessperson living in London.`,
    `Everything changed after a trip with close friends. During that trip, ${his} friends were found dead, leaving ${him} deeply disturbed by the events.`,
    `When ${he} first arrived at Ravenbrook Hospital, ${he} was struggling to cope with the emotional impact of the incident. The doctors found it difficult to communicate with ${him}, as ${he} repeatedly insisted on being a traveller.`,
    `For days, ${he} rejected the doctors' explanations and became distressed whenever treatment was suggested.`,
    `The medical team tried their best to help ${him} reconnect with reality, but every attempt seemed to push ${him} further away.`,
    `As a last hope, the doctors decided to enter the world ${he} believed in.`,
    "They played along with the expedition, the island, the missing companions, and the treasure.",
    "What appeared to be an adventure was actually an attempt to help " + him + " reconnect with the past.",
    "Every location, every recording, every photograph, and every disappearance had been part of a carefully planned journey within Ravenbrook Hospital.",
    "And the final door had been waiting for one identity all along.",
  ];
}

export const FINAL_LINE = "The greatest secret was never hidden beneath the island. It was hidden within the person who believed they had discovered it.";
