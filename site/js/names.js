// What each causal role is called on the site, matching the game's characters,
// so a block in the Sandbox and a character in the game share a name.
import { Role } from "./causal.js";

export const CHARACTER = {
  [Role.TREATMENT]: "Treatment",
  [Role.OUTCOME]: "Outcome",
  [Role.CONFOUNDER]: "Confounder",
  [Role.MEDIATOR]: "Mediator",
  [Role.COLLIDER]: "Collider",
  [Role.INSTRUMENT]: "Instrument",
  [Role.PRECISION]: "Noise",
  [Role.UNRELATED]: "Bystander",
};
