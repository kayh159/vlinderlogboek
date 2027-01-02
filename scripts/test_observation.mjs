
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  const groepen = [4, 8];
  const resultaten = {};

  for (const groep of groepen) {
    console.log("Zoeken in groep:", groep);

    const data = await client.species.search({
      group: groep
    });

    console.log("Resultaat:", data);

    resultaten[groep] = data;
  }

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify({
      bijgewerkt: new Date().toISOString(),
      groepen: resultaten
    }, null, 2)
  );

  console.log("Resultaten opgeslagen!");
}

main().catch(error => {
  console.error("FOUT:", error);
  process.exitCode = 1;
});
