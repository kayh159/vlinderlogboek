
import { ObservationClient } from "observation-js";
import fs from "node:fs";

const client = new ObservationClient();
client.setLanguage("nl");

async function main() {
  console.log("Vlindergegevens ophalen...");

  const soorten = await client.species.search({
    query: "vlinder"
  });

  console.log("Gevonden soorten:", soorten.count);

  const resultaat = {
    bijgewerkt: new Date().toISOString(),
    platform: "observation.org",
    aantal_soorten: soorten.count,
    soorten: soorten.results,
    waarnemingen: []
  };

  fs.mkdirSync("data", { recursive: true });

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify(resultaat, null, 2)
  );

  console.log("Resultaat opgeslagen!");
}

main().catch(error => {
  console.error("Fout:", error);
  process.exitCode = 1;
});

