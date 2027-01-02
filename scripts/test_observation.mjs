
import { ObservationClient } from "observation-js";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  console.log("=== GET SPECIES ===");

  console.log(
    client.regionSpeciesLists.getSpecies.toString()
  );

  console.log("\n=== LIST ===");

  console.log(
    client.regionSpeciesLists.list.toString()
  );
}

main().catch(console.error);
