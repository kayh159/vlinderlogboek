
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  const lijsten = await client.regionSpeciesLists.list();

  const vlinderlijsten = lijsten.filter(
    lijst => [4, 8].includes(lijst.species_group)
  );

  console.log("Aantal vlinderlijsten:", vlinderlijsten.length);

  const resultaten = [];

  // Test één dagvlinderlijst en één nachtvlinderlijst.
  for (const groep of [4, 8]) {
    const lijst = vlinderlijsten.find(
      item => item.species_group === groep
    );

    if (!lijst) continue;

    console.log("Ophalen lijst:", lijst.id);

    const soorten =
      await client.regionSpeciesLists.getSpecies(lijst.id);

    console.log("Groep:", groep);
    console.log("Resultaat:", JSON.stringify(soorten, null, 2));

    resultaten.push({
      lijst_id: lijst.id,
      regio_id: lijst.region,
      soortgroep: groep,
      soorten
    });
  }

  fs.mkdirSync("data", { recursive: true });

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify({
      bijgewerkt: new Date().toISOString(),
      aantal_vlinderlijsten: vlinderlijsten.length,
      resultaten
    }, null, 2)
  );

  console.log("Vlindersoorten opgeslagen!");
}

main().catch(error => {
  console.error("FOUT:", error);
  process.exitCode = 1;
});
