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

  // LET OP: de juiste zoekparameter is q, NIET name.
  const zoekResultaat = await client.species.search({
    q: wetenschappelijkeNaam
  });

  console.log("\n=== DEBUG SOORTENZOEKEN ===");
  console.log(
    JSON.stringify(zoekResultaat, null, 2)
  );

  // Verschillende antwoordstructuren ondersteunen.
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

  // Eventueel eerste resultaat gebruiken wanneer
  // de API een afwijkende naamstructuur retourneert.
  if (!soort && soorten.length > 0) {
    console.log(
      "\nGeen exacte overeenkomst gevonden."
    );

    console.log(
      "Beschikbare soorten:",
      JSON.stringify(soorten, null, 2)
    );
  }

  if (!soort) {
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
  console.log("Totaal beschikbaar:", resultaat?.count);
  console.log(
    "Volgende pagina:",
    resultaat?.next || "
