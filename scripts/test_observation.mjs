
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  console.log("Regionale soortenlijsten ophalen...");

  const [lijsten, regioes, landen] = await Promise.all([
    client.regionSpeciesLists.list(),
    client.regions.list(),
    client.countries.list()
  ]);

  const vlinderlijsten = lijsten.filter(
    lijst => [4, 8].includes(lijst.species_group)
  );

  console.log("Totaal soortenlijsten:", lijsten.length);
  console.log("Vlinderlijsten:", vlinderlijsten.length);
  console.log("Regio's:", regioes.length);
  console.log("Landen:", landen.results.length);

  const resultaat = {
    bijgewerkt: new Date().toISOString(),
    totaal_soortenlijsten: lijsten.length,
    vlinderlijsten,
    regioes,
    landen: landen.results
  };

  fs.mkdirSync("data", { recursive: true });

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify(resultaat, null, 2)
  );

  console.log("Regionale gegevens opgeslagen!");
}

main().catch(error => {
  console.error("FOUT:", error);
  process.exitCode = 1;
});
