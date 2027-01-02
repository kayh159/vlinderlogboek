
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  // Europees vlinderbestand openen
  const bestand = JSON.parse(
    fs.readFileSync("data/europese_vlinders.json", "utf8")
  );

  // Eerste echte vlindersoort selecteren
  const soort = bestand.soorten.find(
    s => [4, 8].includes(s.group)
  );

  if (!soort) {
    throw new Error("Geen vlindersoort gevonden");
  }

  console.log("Geteste vlinder:", soort.name);
  console.log("Wetenschappelijke naam:", soort.scientific_name);
  console.log("Soort-ID:", soort.species);

  // Maximaal 10 waarnemingen ophalen
  const resultaat =
    await client.observations.getBySpecies(
      soort.species,
      { limit: 10 }
    );

  const waarnemingen = resultaat.results || [];

  console.log("\nTotaal beschikbaar:", resultaat.count);
  console.log("Opgehaald:", waarnemingen.length);

  const overzicht = waarnemingen.map(w => ({
    id: w.id,
    soort: w.species_detail?.name,
    datum: w.date,
    tijd: w.time,
    land: w.location_detail?.country_code,
    plaats: w.location_detail?.name,
    gps: w.point?.coordinates,
    aantal: w.number,
    foto's: w.photos,
    link: w.permalink
  }));

  fs.mkdirSync("data", { recursive: true });

  fs.writeFileSync(
    "data/test_vlinderwaarnemingen.json",
    JSON.stringify(overzicht, null, 2)
  );

  console.log("\n=== TEST VOLTOOID ===");
  console.log(JSON.stringify(overzicht, null, 2));
}

main().catch(error => {
  console.error("FOUT:", error);
  process.exitCode = 1;
});
