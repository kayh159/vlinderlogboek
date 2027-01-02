
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  const [lijsten, regioes] = await Promise.all([
    client.regionSpeciesLists.list(),
    client.regions.list()
  ]);

  // Europa en regio's die bij Europa horen.
  const europeseRegios = regioes.filter(
    r => r.id === 1 || r.continent === 1
  );

  const regioIds = new Set(
    europeseRegios.map(r => r.id)
  );

  const europeseLijsten = lijsten.filter(
    l => regioIds.has(l.region) &&
         [4, 8].includes(l.species_group)
  );

  console.log("Europese regio's:", europeseRegios.length);
  console.log("Europese vlinderlijsten:", europeseLijsten.length);

  const alleSoorten = new Map();

  for (let i = 0; i < europeseLijsten.length; i++) {
    const lijst = europeseLijsten[i];

    try {
      console.log(
        `Lijst ${i + 1}/${europeseLijsten.length}: ${lijst.id}`
      );

      const data =
        await client.regionSpeciesLists.getSpecies(lijst.id);

      const soorten = Array.isArray(data)
        ? data
        : data.results || [];

      for (const soort of soorten) {
        const sleutel = `${soort.group}:${soort.species}`;

        if (!alleSoorten.has(sleutel)) {
          alleSoorten.set(sleutel, {
            ...soort,
            regioIds: []
          });
        }

        alleSoorten.get(sleutel).regioIds.push(lijst.region);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.log("Fout:", lijst.id, error.message);
    }
  }

  const soorten = [...alleSoorten.values()];

  const resultaat = {
    bijgewerkt: new Date().toISOString(),
    gebied: "Europa",
    aantal_regios: europeseRegios.length,
    aantal_lijsten: europeseLijsten.length,
    aantal_soorten: soorten.length,
    dagvlinders: soorten.filter(s => s.group === 4).length,
    nachtvlinders: soorten.filter(s => s.group === 8).length,
    soorten
  };

  fs.mkdirSync("data", { recursive: true });

  fs.writeFileSync(
    "data/europese_vlinders.json",
    JSON.stringify(resultaat, null, 2)
  );

  console.log("\n=== EUROPA KLAAR ===");
  console.log("Totaal:", soorten.length);
  console.log("Dagvlinders:", resultaat.dagvlinders);
  console.log("Nachtvlinders:", resultaat.nachtvlinders);
}

main().catch(error => {
  console.error("FOUT:", error);
  process.exitCode = 1;
});
