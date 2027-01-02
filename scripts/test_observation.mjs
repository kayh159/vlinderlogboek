
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  console.log("=== TEST VLINDERWAARNEMINGEN ===");

  const bestandPad = "data/exact/Deilephila_elpenor.json";

  if (!fs.existsSync(bestandPad)) {
    throw new Error("Vlinderbestand niet gevonden: " + bestandPad);
  }

  const inhoud = JSON.parse(
    fs.readFileSync(bestandPad, "utf8")
  );

  const wetenschappelijkeNaam =
    inhoud.species || "Deilephila elpenor";

  console.log("Vlindersoort:", wetenschappelijkeNaam);

  // Observation.org verbinden
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  console.log("\nSoort zoeken...");

  // Soort zoeken
  const zoekResultaat = await client.species.search({
    name: wetenschappelijkeNaam
  });

  console.log("\n=== DEBUG SOORTENZOEKEN ===");
  console.log(JSON.stringify(zoekResultaat, null, 2));

  // Verschillende mogelijke antwoordstructuren ondersteunen
  const soorten = Array.isArray(zoekResultaat)
    ? zoekResultaat
    : Array.isArray(zoekResultaat?.results)
      ? zoekResultaat.results
      : Array.isArray(zoekResultaat?.data)
        ? zoekResultaat.data
        : [];

  console.log("Aantal gevonden soorten:", soorten.length);

  // Wetenschappelijke naam vergelijken
  const soort = soorten.find(s =>
    (
      s.scientific_name ||
      s.scientificName ||
      ""
    ).toLowerCase() === wetenschappelijkeNaam.toLowerCase()
  );

  if (!soort) {
    console.log("\nGevonden resultaten:");
    console.log(JSON.stringify(soorten, null, 2));

    throw new Error(
      "Vlindersoort niet gevonden. Controleer de debug-uitvoer."
    );
  }

  console.log("\nSoort gevonden!");
  console.log("Wetenschappelijke naam:", soort.scientific_name);
  console.log("Soort-ID:", soort.id);

  console.log("\nWaarnemingen ophalen...");

  // Openbare waarnemingen ophalen
  const resultaat = await client.species.getObservations(
    soort.id
  );

  console.log("\n=== API-RESULTAAT ===");
  console.log("Totaal beschikbaar:", resultaat.count);

  const waarnemingen = resultaat.results || [];

  console.log("Opgehaald:", waarnemingen.length);

  // Resultaten verwerken
  const overzicht = waarnemingen.map(w => ({
    id: w.id,
    soort: w.species_detail?.name,
    wetenschappelijke_naam:
      w.species_detail?.scientific_name,
    datum: w.date,
    tijd: w.time,
    land: w.location_detail?.country_code,
    plaats: w.location_detail?.name,
    gps: w.point?.coordinates,
    nauwkeurigheid: w.accuracy,
    aantal: w.number,
    fotos: Array.isArray(w.photos) ? w.photos : [],
    geluiden: Array.isArray(w.sounds) ? w.sounds : [],
    waarnemer: w.user_detail?.name,
    link: w.permalink
  }));

  // Resultaten opslaan
  fs.mkdirSync("data", { recursive: true });

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify(overzicht, null, 2),
    "utf8"
  );

  console.log("\n=== RESULTATEN ===");
  console.log(JSON.stringify(overzicht, null, 2));

  console.log("\n=== TEST VOLTOOID ===");
}

main().catch(error => {
  console.error("\n=== TEST MISLUKT ===");
  console.error(error);
  process.exitCode = 1;
});
