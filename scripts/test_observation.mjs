
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  const ids = [4, 8, 100, 200];

  const resultaten = [];

  for (const id of ids) {
    try {
      const soort = await client.species.get(id);
      console.log("Soort gevonden:", soort);

      resultaten.push(soort);
    } catch (error) {
      console.log("ID", id, "niet gevonden:", error.message);
    }
  }

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify(resultaten, null, 2)
  );

  console.log("Test afgerond.");
}

main().catch(console.error);
