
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

  const wetenschappelijkeNaam =
    typeof inhoud.species === "string"
      ? inhoud.species
      : inhoud.scientific_name ||
        inhoud.species?.scientific_name;

  if (!wetenschappelijkeNaam) {
    throw new Error("Wetenschappelijke soortnaam ontbreekt.");
  }

  console.log("Wetenschappelijke naam:", wetenschappelijkeNaam);

  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  // 1. Soort opzoeken bij Observation.org
  console.log("\nSoort zoeken bij Observation.org...");

  const zoekResultaat = await client.request("species/", {
    params: {
      search: wetenschappelijkeNaam,
      limit: 100
    }
  });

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
  console.log("Naam:", soort.scientific_name);

  // 2. Waarnemingen ophalen
  console.log("\nWaarnemingen ophalen...");

  const resultaat = await client.observations.getBySpecies(
    soortId,
    { limit: 10 }
  );

  const waarnemingen = resultaat.results || [];

  console.log("Totaal beschikbaar:", resultaat.count);
  console.log("Opgehaald:", waarnemingen.length);

  // 3. Resultaten verwerken
  const overzicht = waarnemingen.map(w => ({
    id: w.id,
    soort: w.species_detail?.name,
    wetenschappelijke_naam:
      w.species_detail?.scientific_name,
    datum: w.date,
    tijd: w.time,
    land: w.location_detail?.country_code,
    plaats: w.location_detail?.name,
    gps: w.point?.coordinates || null,
    nauwkeurigheid: w.accuracy,
    aantal: w.number,
    foto's: Array.isArray(w.photos) ? w.photos : [],
    geluiden: Array.isArray(w.sounds) ? w.sounds : [],
    waarnemer: w.user_detail?.name,
    link: w.permalink
  }));

  // 4. JSON opslaan
  fs.mkdirSync("data", { recursive: true });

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

  console.log("\n=== TEST VOLTOOID ===");
}

main().catch(error => {
  console.error("\n=== TEST MISLUKT ===");
  console.error(error);
  process.exitCode = 1;
});
