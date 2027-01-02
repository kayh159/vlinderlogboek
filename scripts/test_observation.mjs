
import { ObservationClient } from "observation-js";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  console.log("=== API-ADRES ===");
  console.log(client.getApiBaseUrl());

  console.log("\n=== SPECIES SEARCH CODE ===");
  console.log(client.species.search.toString());

  console.log("\n=== SPECIES GET CODE ===");
  console.log(client.species.get.toString());

  console.log("\n=== URL BUILDER ===");
  console.log(client.buildUrl.toString());
}

main().catch(console.error);
