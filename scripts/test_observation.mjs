
import { ObservationClient } from "observation-js";
import fs from "node:fs";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  const groepen = await client.species.listGroups();

  const resultaat = {
    bijgewerkt: new Date().toISOString(),
    dagvlinders: groepen.find(g => g.id === 4),
    nachtvlinders: groepen.find(g => g.id === 8),
    groepen
  };

  console.log("Dagvlinders:", resultaat.dagvlinders);
  console.log("Nachtvlinders:", resultaat.nachtvlinders);

  fs.writeFileSync(
    "data/test_observation.json",
    JSON.stringify(resultaat, null, 2)
  );

  console.log("Groepen opgeslagen!");
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
