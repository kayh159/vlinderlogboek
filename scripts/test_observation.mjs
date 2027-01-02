
import * as observation from "observation-js";

for (const naam of [
  "ObservationClient",
  "Species",
  "Observations",
  "Locations",
  "Countries",
  "Regions"
]) {
  const onderdeel = observation[naam];

  console.log("\n--- " + naam + " ---");
  console.log(
    onderdeel
      ? Object.getOwnPropertyNames(onderdeel.prototype || onderdeel)
      : "Niet beschikbaar"
  );
}
