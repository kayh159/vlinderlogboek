
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  const lijsten = await client.regionSpeciesLists.list();
  const regioes = await client.regions.list();

  const vlinderlijsten = lijsten.filter(
    lijst => [4, 8].includes(lijst.species_group)
  );

  const gebruikteRegios = [
    ...new Set(vlinderlijsten.map(l => l.region))
  ];

  console.log("=== EUROPESE REGIOCONTROLE ===");
  console.log("Aantal gebruikte regio's:", gebruikteRegios.length);

  const overzicht = gebruikteRegios.map(id => ({
    region_id: id,
    gegevens: regioes.find(r => r.id === id) || null
  }));

  console.log(
    JSON.stringify(overzicht, null, 2)
  );

  fs.writeFileSync(
    "data/regio_overzicht.json",
    JSON.stringify(overzicht, null, 2)
  );

  console.log("Regio-overzicht opgeslagen!");
}

main().catch(error => {
  console.error("FOUT:", error);
  process.exitCode = 1;
});
