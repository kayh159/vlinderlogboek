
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

  console.log("Vlinderbestand geopend!");

  console.log(
    "Structuur:",
    Array.isArray(inhoud) ? "Array" : "Object"
  );

  console.log("Inhoud:", JSON.stringify(inhoud).slice(0, 1000));

  // Soort-ID bepalen
  const soortId =
    inhoud.species ||
    inhoud.species_id ||
    inhoud.id ||
    inhoud.soort?.id;

  if (!soortId) {
    throw new Error(
      "Geen soort-ID gevonden. Controleer de JSON-structuur."
    );
  }

  console.log("Soort-ID:", soortId);

  // Observation.org verbinden
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  console.log("\nWaarnemingen ophalen...");

  const resultaat = await client.observations.getBySpecies(
    soortId,
    { limit: 10 }
  );

  const waarnemingen = resultaat.results || [];

  console.log("Totaal beschikbaar:", resultaat.count);
  console.log("Opgehaald:", waarnemingen.length);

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
    fotos: w.photos || [],
    geluiden: w.sounds || [],
    waarnemer: w.user_detail?.name,
    link: w.permalink
  }));

  fs.mkdirSync("data", { recursive: true });

  fs.writeFileSync(
    "data/test_vlinderwaarnemingen.json",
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
