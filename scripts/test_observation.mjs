
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  console.log("=== TEST VLINDERWAARNEMINGEN ===");

  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  // Europees vlinderbestand openen
  console.log("Europees vlinderbestand openen...");

  const bestand = JSON.parse(
    fs.readFileSync("data/europese_vlinders.json", "utf8")
  );

  console.log("Totaal soorten:", bestand.soorten.length);

  // Eerste vlindersoort selecteren
  const soort = bestand.soorten[0];

  if (!soort) {
    throw new Error("Geen vlindersoort gevonden!");
  }

  console.log("\nGeselecteerde vlinder:");
  console.log("Naam:", soort.name);
  console.log("Wetenschappelijke naam:", soort.scientific_name);
  console.log("Soort-ID:", soort.species);

  // Waarnemingen ophalen
  console.log("\nWaarnemingen ophalen...");

  const resultaat = await client.observations.getBySpecies(
    soort.species,
    { limit: 10 }
  );

  const waarnemingen = resultaat.results || [];

  console.log("Totaal beschikbaar:", resultaat.count);
  console.log("Opgehaald:", waarnemingen.length);

  // Waarnemingen overzichtelijk verwerken
  const overzicht = waarnemingen.map(w => ({
    id: w.id,
    soort: w.species_detail?.name,
    wetenschappelijke_naam: w.species_detail?.scientific_name,
    datum: w.date,
    tijd: w.time,
    land: w.location_detail?.country_code,
    plaats: w.location_detail?.name,
    gps: w.point?.coordinates,
    nauwkeurigheid: w.accuracy,
    aantal: w.number,
    fotos: w.photos || [],
    geluiden: w.sounds || [],
    waarnemer: w.user_detail?.name,
    link: w.permalink
  }));

  // Map aanmaken indien nodig
  fs.mkdirSync("data", { recursive: true });

  // JSON opslaan
  fs.writeFileSync(
    "data/test_vlinderwaarnemingen.json",
    JSON.stringify(overzicht, null, 2),
    "utf8"
  );

  console.log("\n=== RESULTATEN ===");

  console.log(
    JSON.stringify(overzicht, null, 2)
  );

  console.log("\n=== TEST VOLTOOID ===");
  console.log("Waarnemingen opgeslagen!");
}

main().catch(error => {
  console.error("\n=== TEST MISLUKT ===");
  console.error(error);
  process.exitCode = 1;
});
