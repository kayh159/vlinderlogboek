
import { ObservationClient } from "observation-js";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  console.log("=== WAARNEMINGEN ===");

  const functies = [
    "search",
    "get",
    "getBySpecies",
    "getByLocation",
    "getAroundPoint"
  ];

  for (const naam of functies) {
    console.log(`\n--- ${naam} ---`);
    console.log(client.observations[naam].toString());
  }

  console.log("\n=== LOCATIES ===");

  for (const naam of [
    "search",
    "get",
    "getSpeciesSeen",
    "getSpeciesSeenAroundPoint",
    "getGeoJSON"
  ]) {
    console.log(`\n--- ${naam} ---`);
    console.log(client.locations[naam].toString());
  }
}

main().catch(console.error);
