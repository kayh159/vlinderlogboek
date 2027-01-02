
import * as observation from "observation-js";

console.log("Beschikbare onderdelen:");

for (const [naam, onderdeel] of Object.entries(observation)) {
  console.log(naam, typeof onderdeel);

  if (typeof onderdeel === "object" && onderdeel !== null) {
    console.log("Functies:", Object.keys(onderdeel));
  }
}
