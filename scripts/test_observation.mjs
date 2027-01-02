
import { ObservationClient } from "observation-js";
import fs from "node:fs";

const wacht = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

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

  const alleSoorten = new Map();
  const fouten = [];

  console.log("Vlinderlijsten gevonden:", vlinderlijsten.length);

  for (let i = 0; i < vlinderlijsten.length; i++) {
    const lijst = vlinderlijsten[i];

    try {
      console.log(
        `Lijst ${i + 1}/${vlinderlijsten.length}:`,
        lijst.id
      );

      const data =
        await client.regionSpeciesLists.getSpecies(lijst.id);

      const soorten = Array.isArray(data)
        ? data
        : data.results || [];

      for (const soort of soorten) {
        const id = soort.species;

        if (!alleSoorten.has(id)) {
          alleSoorten.set(id, {
            ...soort,
            regio_lijsten: []
          });
        }

        alleSoorten.get(id).regio_lijsten.push({
          lijst_id: lijst.id,
          regio_id: lijst.region,
          groep: lijst.species_group
        });
      }

      console.log("Soorten in deze lijst:", soorten.length);

      await wacht(500);

    } catch (error) {
      console.log("Fout bij lijst:", lijst.id, error.message);
      fouten.push({
        lijst_id: lijst.id,
        fout: error.message
      });
    }
  }

  const soorten = [...alleSoorten.values()];

  const resultaat = {
    bijgewerkt: new Date().toISOString(),
    aantal_lijsten: vlinderlijsten.length,
    aantal_unieke_soorten: soorten.length,
    aantal_dagvlinders: soorten.filter(s => s.group === 4).length,
    aantal_nachtvlinders: soorten.filter(s => s.group === 8).length,
    aantal_fouten: fouten.length,
    fouten,
    soorten
  };

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify(resultaat, null, 2)
  );

  console.log("\n=== KLAAR ===");
  console.log("Unieke soorten:", soorten.length);
  console.log("Dagvlinders:", resultaat.aantal_dagvlinders);
  console.log("Nachtvlinders:", resultaat.aantal_nachtvlinders);
  console.log("Fouten:", fouten.length);
}

main().catch(error => {
  console.error("FOUT:", error);
  process.exitCode = 1;
});
