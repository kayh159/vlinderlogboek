
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  console.log("Verbonden met Observation.org");

  const groepen = await client.species.listGroups();
  console.log("Soortgroepen:", groepen);

  const soorten = await client.species.search({});

  console.log("Aantal gevonden soorten:", soorten.count);
  console.log("Eerste soorten:", soorten.results.slice(0, 10));

  const resultaat = {
    bijgewerkt: new Date().toISOString(),
    platform: "observation.org",
    aantal_soorten: soorten.count,
    soortgroepen: groepen,
    soorten: soorten.results
  };

  fs.mkdirSync("data", { recursive: true });

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify(resultaat, null, 2)
  );

  console.log("Gegevens opgeslagen!");
}

main().catch(error => {
  console.error("FOUT:", error);
  process.exitCode = 1;
});
