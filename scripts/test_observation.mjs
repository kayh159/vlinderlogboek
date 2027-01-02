
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  console.log("=== TEST VLINDERWAARNEMINGEN ===");

  const bestandPad = "data/exact/Deilephila_elpenor.json";

  if (!fs.existsSync(bestandPad)) {
    throw new Error(
      "Vlinderbestand niet gevonden: " + bestandPad
    );
  }

  const inhoud = JSON.parse(
    fs.readFileSync(bestandPad, "utf8")
  );

  console.log("Vlinderbestand geopend!");

  console.log(
    "Structuur:",
    Array.isArray(inhoud) ? "Array" : "Object"
  );

  const wetenschappelijkeNaam =
    typeof inhoud.species === "string"
      ? inhoud.species
      : inhoud.scientific_name ||
        inhoud.species?.scientific_name;

  if (!wetenschappelijkeNaam) {
    throw new Error(
      "Wetenschappelijke soortnaam ontbreekt."
    );
  }

  console.log(
    "Wetenschappelijke naam:",
    wetenschappelijkeNaam
  );

  // Observation.org verbinden
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  // 1. Soort zoeken
  console.log("\nSoort zoeken bij Observation.org...");

  const zoekResultaat = await client.request(
    "species/",
    {
      params: {
        search: wetenschappelijkeNaam,
        limit: 100
      }
    }
  );

  const soorten = zoekResultaat.results || [];

  const soort = soorten.find(item =>
    item.scientific_name?.toLowerCase() ===
    wetenschappelijkeNaam.toLowerCase()
  );

  if (!soort) {
    console.log("Gevonden soorten:", soorten);

    throw new Error(
      "Soort niet gevonden bij Observation.org: " +
      wetenschappelijkeNaam
    );
  }

  const soortId = soort.id;

  console.log("Soort gevonden!");
  console.log("Observation.org ID:", soortId);
  console.log("Wetenschappelijke naam:", soort.scientific_name);

  // 2. Waarnemingen ophalen
  console.log("\nWaarnemingen ophalen...");

  const resultaat =
    await client.observations.getBySpecies(
      soortId,
      { limit: 10 }
    );

  const waarnemingen = resultaat.results || [];

  console.log(
    "Totaal beschikbaar:",
    resultaat.count
  );

  console.log(
    "Opgehaald:",
    waarnemingen.length
  );

  // 3. Waarnemingen verwerken
  const overzicht = waarnemingen.map(w => ({
    id: w.id,

    soort: w.species_detail?.name || null,

    wetenschappelijke_naam:
      w.species_detail?.scientific_name || null,

    datum: w.date || null,

    tijd: w.time || null,

    land:
      w.location_detail?.country_code || null,

    plaats:
      w.location_detail?.name || null,

    gps:
      w.point?.coordinates || null,

    nauwkeurigheid:
      w.accuracy ?? null,

    aantal:
      w.number ?? null,

    fotos:
      Array.isArray(w.photos)
        ? w.photos
        : [],

    geluiden:
      Array.isArray(w.sounds)
        ? w.sounds
        : [],

    waarnemer:
      w.user_detail?.name || null,

    link:
      w.permalink || null
  }));

  // 4. Resultaten opslaan
  fs.mkdirSync("data", {
    recursive: true
  });

  fs.writeFileSync(
    "data/test_vlinderwaarnemingen.json",
    JSON.stringify(overzicht, null, 2),
    "utf8"
  );

  // 5. Resultaten tonen
  console.log("\n=== RESULTATEN ===");

  console.log(
    JSON.stringify(overzicht, null, 2)
  );

  console.log("\nBestand opgeslagen:");
  console.log("data/test_vlinderwaarnemingen.json");

  console.log("\n=== TEST VOLTOOID ===");
}

main().catch(error => {
  console.error("\n=== TEST MISLUKT ===");
  console.error(error);
  process.exitCode = 1;
});
