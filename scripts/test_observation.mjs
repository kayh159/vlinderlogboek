
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  const lijsten = await client.regionSpeciesLists.list();

  console.log("Totaal:", lijsten.length);
  console.log("Eerste vijf lijsten:");

  console.log(
    JSON.stringify(lijsten.slice(0, 5), null, 2)
  );

  console.log("Beschikbare functies:");

  console.log(
    Object.getOwnPropertyNames(
      Object.getPrototypeOf(client.regionSpeciesLists)
    )
  );

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify(lijsten.slice(0, 10), null, 2)
  );
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
