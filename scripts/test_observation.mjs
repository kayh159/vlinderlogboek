javascript
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  console.log("=== TEST VLINDERWAARNEMINGEN ===");

  // ==========================================
  // 1. CONFIGURATIE
  // ==========================================

  const bestandPad = "data/exact/Deilephila_elpenor.json";
  const uitvoerPad = "data/test_observation.json";

  if (!fs.existsSync(bestandPad)) {
    throw new Error(
      "Vlinderbestand niet gevonden: " + bestandPad
    );
  }

  const inhoud = JSON.parse(
    fs.readFileSync(bestandPad, "utf8")
  );

  const wetenschappelijkeNaam =
    inhoud.species || "Deilephila elpenor";

  console.log("Vlindersoort:", wetenschappelijkeNaam);

  // ==========================================
  // 2. OBSERVATION.ORG VERBINDEN
  // ==========================================

  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  console.log("\nVerbinding met Observation.org ingesteld.");

  // ==========================================
  // 3. SOORT ZOEKEN
  // ==========================================

  console.log("\nSoort zoeken...");

  // Juiste zoekparameter: q (niet name)
  const zoekResultaat = await client.species.search({
    q: wetenschappelijkeNaam
  });

  console.log("\n=== DEBUG SOORTENZOEKEN ===");
  console.log(JSON.stringify(zoekResultaat, null, 2));

  // Verschillende antwoordstructuren ondersteunen
  const soorten = Array.isArray(zoekResultaat)
    ? zoekResultaat
    : Array.isArray(zoekResultaat?.results)
      ? zoekResultaat.results
      : Array.isArray(zoekResultaat?.data)
        ? zoekResultaat.data
        : [];

  console.log("\nAantal gevonden soorten:", soorten.length);

  // ==========================================
  // 4. JUISTE SOORT SELECTEREN
  // ==========================================

  const soort = soorten.find(s => {
    const naam =
      s.scientific_name ||
      s.scientificName ||
      "";

    return naam.toLowerCase() ===
      wetenschappelijkeNaam.toLowerCase();
  });

  if (!soort) {
    console.log("\nGevonden resultaten:");
    console.log(JSON.stringify(soorten, null, 2));

    throw new Error(
      `Vlindersoort '${wetenschappelijkeNaam}' niet gevonden.`
    );
  }

  console.log("\n=== SOORT GEVONDEN ===");

  console.log(
    "Wetenschappelijke naam:",
    soort.scientific_name || soort.scientificName
  );

  console.log("Soort-ID:", soort.id);
  console.log("Nederlandse naam:", soort.name || "Onbekend");

  // ==========================================
  // 5. WAARNEMINGEN OPHALEN
  // ==========================================

  console.log("\nWaarnemingen ophalen...");

  const resultaat =
    await client.species.getObservations(soort.id);

  console.log("\n=== DEBUG API-RESULTAAT ===");

  console.log(
    "Totaal beschikbaar:",
    resultaat?.count
  );

  console.log(
    "Volgende pagina:",
    resultaat?.next || "Geen"
  );

  const waarnemingen = Array.isArray(resultaat?.results)
    ? resultaat.results
    : Array.isArray(resultaat)
      ? resultaat
      : [];

  console.log("Opgehaald:", waarnemingen.length);

  // ==========================================
  // 6. WAARNEMINGEN VERWERKEN
  // ==========================================

  const overzicht = waarnemingen.map(w => ({
    id: w.id,

    soort:
      w.species_detail?.name ||
      w.species?.name ||
      null,

    wetenschappelijke_naam:
      w.species_detail?.scientific_name ||
      w.species?.scientific_name ||
      null,

    datum: w.date || null,

    tijd: w.time || null,

    land:
      w.location_detail?.country_code ||
      null,

    plaats:
      w.location_detail?.name ||
      null,

    gps:
      w.point?.coordinates ||
      null,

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
      w.user_detail?.name ||
      null,

    link:
      w.permalink ||
      null
  }));

  // ==========================================
  // 7. RESULTATEN OPSLAAN
  // ==========================================

  fs.mkdirSync("data", {
    recursive: true
  });

  fs.writeFileSync(
    uitvoerPad,
    JSON.stringify(overzicht, null, 2),
    "utf8"
  );

  console.log("\nResultaten opgeslagen in:");
  console.log(uitvoerPad);

  // ==========================================
  // 8. SAMENVATTING
  // ==========================================

  console.log("\n=== RESULTATEN ===");

  console.log(
    "Vlindersoort:",
    wetenschappelijkeNaam
  );

  console.log("Soort-ID:", soort.id);

  console.log(
    "Totaal beschikbaar:",
    resultaat?.count ?? "Onbekend"
  );

  console.log(
    "Aantal opgehaald:",
    overzicht.length
  );

  console.log(
    "Met foto's:",
    overzicht.filter(w => w.fotos.length > 0).length
  );

  console.log(
    "Met GPS:",
    overzicht.filter(w => w.gps !== null).length
  );

  console.log("\n=== TEST VOLTOOID ===");
}

// ==========================================
// 9. FOUTAFHANDELING
// ==========================================

main().catch(error => {
  console.error("\n=== TEST MISLUKT ===");
  console.error(error.stack || error);
  process.exitCode = 1;
});
