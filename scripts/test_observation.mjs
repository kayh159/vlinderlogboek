
import { ObservationClient } from "observation-js";
import fs from "node:fs";
import path from "node:path";

async function main() {
  console.log("=== TEST VLINDERWAARNEMINGEN ===");

  const root = process.cwd();

  console.log("Werkmap:", root);

  // Mogelijke locaties van het soortenbestand
  const mogelijkeBestanden = [
    "data/europese_vlinders.json",
    "europese_vlinders.json",
    "data/vlinders.json",
    "vlinders.json",
    "data/europese_vlinders_data.json"
  ];

  let bestandPad = null;

  for (const bestand of mogelijkeBestanden) {
    const volledigPad = path.join(root, bestand);

    if (fs.existsSync(volledigPad)) {
      bestandPad = volledigPad;
      break;
    }
  }

  if (!bestandPad) {
    console.log("\nGeen Europees vlinderbestand gevonden.");

    console.log("\nBeschikbare JSON-bestanden:");

    function zoekJson(map, diepte = 0) {
      if (diepte > 4) return;

      if (!fs.existsSync(map)) return;

      for (const item of fs.readdirSync(map, {
        withFileTypes: true
      })) {
        if (item.name === "node_modules" || item.name === ".git") {
          continue;
        }

        const locatie = path.join(map, item.name);

        if (item.isDirectory()) {
          zoekJson(locatie, diepte + 1);
        } else if (item.name.endsWith(".json")) {
          console.log(locatie);
        }
      }
    }

    zoekJson(root);

    throw new Error(
      "Europees vlinderbestand ontbreekt. Controleer de bestandsnaam."
    );
  }

  console.log("Bestand gevonden:", bestandPad);

  const inhoud = JSON.parse(
    fs.readFileSync(bestandPad, "utf8")
  );

  // Ondersteun verschillende JSON-structuren
  const soorten = Array.isArray(inhoud)
    ? inhoud
    : inhoud.soorten || inhoud.results || [];

  if (soorten.length === 0) {
    throw new Error("Geen soorten gevonden in het JSON-bestand.");
  }

  console.log("Totaal soorten:", soorten.length);

  const soort = soorten[0];

  console.log("\nGeselecteerde soort:");
  console.log(soort);

  const soortId = soort.species || soort.id;

  if (!soortId) {
    throw new Error("Soort-ID ontbreekt.");
  }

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
