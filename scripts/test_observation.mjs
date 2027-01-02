import { ObservationClient } from "observation-js";
import fs from "node:fs";

const SPECIES_FILE = "data/exact/Deilephila_elpenor.json";
const OUTPUT_FILE = "data/test_observation.json";
const PAGES_FILE = "data/test_observation_pages.ndjson";
const PROGRESS_FILE = "data/test_observation_progress.json";
const LANGUAGE = "nl";
const PAUSE_MS = 350;
const MAX_RETRIES = 5;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function readJson(file, fallback = null) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function readSavedRecords() {
  const records = new Map();

  if (!fs.existsSync(PAGES_FILE)) return records;

  const lines = fs.readFileSync(PAGES_FILE, "utf8").split(/\r?\n/);

  for (const line of lines) {
    if (!line.trim()) continue;

    try {
      const record = JSON.parse(line);

      if (record.id !== undefined && record.id !== null) {
        records.set(String(record.id), record);
      }
    } catch {
      // Een onvolledige laatste regel na een onderbroken run wordt overgeslagen.
    }
  }

  return records;
}

function normalizeObservation(w) {
  const country = w.location_detail?.country_code ?? null;
  const locationName = w.location_detail?.name ?? null;
  const speciesName = w.species_detail?.name ?? w.species?.name ?? null;

  const scientificName =
    w.species_detail?.scientific_name ??
    w.species?.scientific_name ??
    null;

  return {
    id: w.id,
    uuid: w.uuid ?? null,
    soort: speciesName,
    wetenschappelijke_naam: scientificName,
    soort_id: w.species ?? w.species_detail?.id ?? null,
    datum: w.date ?? null,
    tijd: w.time ?? null,
    land: country,
    plaats: locationName,
    gps: w.point?.coordinates ?? null,
    nauwkeurigheid: w.accuracy ?? null,
    aantal: w.number ?? null,
    geslacht: w.sex ?? null,
    fotos: Array.isArray(w.photos) ? w.photos : [],
    geluiden: Array.isArray(w.sounds) ? w.sounds : [],
    heeft_foto: w.has_photo ?? (Array.isArray(w.photos) && w.photos.length > 0),
    heeft_geluid: w.has_sound ?? (Array.isArray(w.sounds) && w.sounds.length > 0),
    waarnemer: w.user_detail?.name ?? null,
    waarnemer_id: w.user ?? null,
    locatie_id: w.location ?? null,
    nauwkeurigheid_status: w.validation_status ?? null,
    zeker: w.is_certain ?? null,
    gewijzigd: w.modified ?? null,
    embargo_tot: w.embargo_date ?? null,
    link: w.permalink ?? null,

    // Bewaar het volledige oorspronkelijke API-record.
    bron_data: w
  };
}

async function fetchPage(url) {
  let lastError;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        headers: {
          "Accept-Language": LANGUAGE,
          "Accept": "application/json"
        }
      });

      if (response.status === 429 || response.status >= 500) {
        const retryAfter = Number(response.headers.get("retry-after"));

        const wait = retryAfter > 0
          ? retryAfter * 1000
          : Math.min(30000, 1000 * (2 ** (attempt - 1)));

        throw new Error(
          `Tijdelijke API-fout ${response.status}; opnieuw proberen na ${wait} ms`
        );
      }

      if (!response.ok) {
        throw new Error(`API-fout ${response.status}: ${response.statusText}`);
      }

      return await response.json();

    } catch (error) {
      lastError = error;

      if (attempt === MAX_RETRIES) break;

      const message = String(error?.message ?? error);
      const match = message.match(/na (\d+) ms/);

      const wait = match
        ? Number(match[1])
        : Math.min(30000, 1000 * (2 ** (attempt - 1)));

      console.warn(
        `Pagina ophalen mislukt (${attempt}/${MAX_RETRIES}): ${message}`
      );

      await sleep(wait);
    }
  }

  throw lastError;
}

async function main() {
  console.log("=== OBSERVATION.ORG TECHNISCHE TEST ===");
  console.log("Soort: Groot avondrood (Deilephila elpenor)");

  if (!fs.existsSync(SPECIES_FILE)) {
    throw new Error(`Soortenbestand niet gevonden: ${SPECIES_FILE}`);
  }

  const speciesData = readJson(SPECIES_FILE);
  const scientificName = speciesData.species || "Deilephila elpenor";

  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage(LANGUAGE);

  console.log("Soort opzoeken...");

  const searchResult = await client.species.search({
    q: scientificName
  });

  const speciesList = Array.isArray(searchResult)
    ? searchResult
    : (searchResult?.results ?? searchResult?.data ?? []);

  const species = speciesList.find(item =>
    String(item.scientific_name ?? item.scientificName ?? "")
      .toLowerCase() === scientificName.toLowerCase()
  );

  if (!species) {
    throw new Error(
      `Soort niet gevonden in Observation.org: ${scientificName}`
    );
  }

  console.log(`Soort-ID: ${species.id}; naam: ${species.name ?? "onbekend"}`);

  const savedRecords = readSavedRecords();
  const progress = readJson(PROGRESS_FILE, {});

  let nextUrl = progress.nextUrl ?? null;
  const hasProgress = fs.existsSync(PROGRESS_FILE);

  let pageCount = Number(progress.pageCount ?? 0);
  let expectedTotal = Number(progress.expectedTotal ?? 0);

  const visited = new Set(progress.visitedUrls ?? []);

  if (!hasProgress) {
    const firstPage = await client.species.getObservations(species.id);

    expectedTotal = Number(firstPage.count ?? 0);

    nextUrl = firstPage.next
      ? new URL(firstPage.next, "https://observation.org").toString()
      : null;

    pageCount += 1;

    for (const observation of firstPage.results ?? []) {
      const normalized = normalizeObservation(observation);

      if (normalized.id !== undefined && normalized.id !== null) {
        savedRecords.set(String(normalized.id), normalized);
      }
    }

    fs.writeFileSync(
      PAGES_FILE,
      [...savedRecords.values()]
        .map(item => JSON.stringify(item))
        .join("\n") + "\n",
      "utf8"
    );

    visited.add("FIRST_PAGE");

    fs.writeFileSync(
      PROGRESS_FILE,
      JSON.stringify({
        speciesId: species.id,
        scientificName,
        pageCount,
        expectedTotal,
        nextUrl,
        visitedUrls: [...visited],
        savedAt: new Date().toISOString()
      }, null, 2)
    );

    console.log(
      `Pagina ${pageCount}: ${firstPage.results?.length ?? 0} records; totaal volgens API: ${expectedTotal}`
    );

  } else {
    console.log(
      `Hervatten vanaf eerder opgeslagen voortgang; ${savedRecords.size} unieke waarnemingen bewaard.`
    );
  }

  while (nextUrl) {
    if (visited.has(nextUrl)) {
      throw new Error(
        "Paginering lijkt vast te lopen: dezelfde volgende pagina kwam opnieuw terug."
      );
    }

    const page = await fetchPage(nextUrl);
    const currentUrl = nextUrl;

    visited.add(currentUrl);

    let added = 0;

    for (const observation of page.results ?? []) {
      const normalized = normalizeObservation(observation);

      if (normalized.id === undefined || normalized.id === null) {
        continue;
      }

      const key = String(normalized.id);

      if (!savedRecords.has(key)) {
        added++;
      }

      savedRecords.set(key, normalized);
    }

    fs.appendFileSync(
      PAGES_FILE,
      (page.results ?? [])
        .map(item => JSON.stringify(normalizeObservation(item)))
        .join("\n") + "\n",
      "utf8"
    );

    pageCount += 1;

    nextUrl = page.next
      ? new URL(page.next, "https://observation.org").toString()
      : null;

    fs.writeFileSync(
      PROGRESS_FILE,
      JSON.stringify({
        speciesId: species.id,
        scientificName,
        pageCount,
        expectedTotal,
        nextUrl,
        visitedUrls: [...visited],
        savedAt: new Date().toISOString()
      }, null, 2)
    );

    console.log(
      `Pagina ${pageCount}: ${page.results?.length ?? 0} records; ${added} nieuw; totaal uniek ${savedRecords.size}/${expectedTotal || "onbekend"}`
    );

    await sleep(PAUSE_MS);
  }

  const allRecords = [...savedRecords.values()].sort(
    (a, b) => Number(a.id) - Number(b.id)
  );

  fs.writeFileSync(
    OUTPUT_FILE,
    JSON.stringify(allRecords, null, 2),
    "utf8"
  );

  const withPhotos = allRecords.filter(
    item => item.fotos.length > 0
  ).length;

  const withSounds = allRecords.filter(
    item => item.geluiden.length > 0
  ).length;

  const withGps = allRecords.filter(
    item => Array.isArray(item.gps) && item.gps.length === 2
  ).length;

  const countries = [
    ...new Set(allRecords.map(item => item.land).filter(Boolean))
  ].sort();

  console.log("\n=== EINDRESULTAAT ===");
  console.log(`Soort-ID: ${species.id}`);
  console.log(`Totaal volgens API: ${expectedTotal || "onbekend"}`);
  console.log(`Pagina's verwerkt: ${pageCount}`);
  console.log(`Unieke waarnemingen opgeslagen: ${allRecords.length}`);
  console.log(`Met foto's (URL's): ${withPhotos}`);
  console.log(`Met geluiden (URL's): ${withSounds}`);
  console.log(`Met GPS: ${withGps}`);
  console.log(`Landen gevonden: ${countries.join(", ") || "geen landcodes"}`);
  console.log(`Uitvoer: ${OUTPUT_FILE}`);

  console.log(
    "Let op: foto's en geluiden worden als URL's geregistreerd; de mediabestanden zelf worden niet gedownload."
  );

  if (expectedTotal && allRecords.length < expectedTotal) {
    throw new Error(
      `Onvolledige download: ${allRecords.length} unieke records opgeslagen, API meldde ${expectedTotal}. Voortgang is bewaard; voer de workflow opnieuw uit.`
    );
  }

  fs.rmSync(PAGES_FILE, { force: true });
  fs.rmSync(PROGRESS_FILE, { force: true });

  console.log(
    "TEST VOLTOOID: alle door de API aangeboden pagina's zijn verwerkt."
  );
}

main().catch(error => {
  console.error("\n=== TEST NIET VOLTOOID ===");
  console.error(error?.stack ?? error);
  process.exitCode = 1;
});
