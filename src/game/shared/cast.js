import ethan from "./assets/sprites/ethan.webp";
import lara from "./assets/sprites/lara.webp";
import liam from "./assets/sprites/liam.webp";
import maya from "./assets/sprites/maya.webp";
import arthur from "./assets/sprites/arthur.webp";

/* w = sprite width at 900px tall. hip/split drive the leg animation. head = centre of the face. */
export const CAST = {
  Ethan: { src: ethan, w: 254, hip: 0.53, split: 0.45, head: [0.4, 0.105], colour: "#d9a45b" },
  Lara: { src: lara, w: 297, hip: 0.55, split: 0.52, head: [0.53, 0.12], colour: "#e58a8a" },
  Liam: { src: liam, w: 264, hip: 0.57, split: 0.51, head: [0.46, 0.125], colour: "#a9c58a" },
  Maya: { src: maya, w: 234, hip: 0.55, split: 0.53, head: [0.47, 0.1], colour: "#efb366" },
  Arthur: { src: arthur, w: 291, hip: 0.56, split: 0.51, head: [0.51, 0.095], colour: "#cfd6b0" },
};
