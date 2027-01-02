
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
      species_group: groep
    });

    console.log("Aantal:", data.count);

    resultaten[groep] = data.results;

    console.log("Eerste soorten:", data.results.slice(0, 5));
  }

  fs.mkdirSync("data", { recursive: true });

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify({
      bijgewerkt: new Date().toISOString(),
      dagvlinders: resultaten[4],
      nachtvlinders: resultaten[8]
    }, null, 2)
  );

  console.log("Vlinders opgeslagen!");
}

main().catch(error => {
  console.error("FOUT:", error);
  process.exitCode = 1;
});
