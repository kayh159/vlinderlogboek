
import { ObservationClient } from "observation-js";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  const tests = [
    ["groep", { group: 4 }],
    ["group_id", { group_id: 4 }],
    ["groupId", { groupId: 4 }],
    ["naam", { query: "Aglais" }],
    ["wetenschappelijke naam", { scientific_name: "Aglais io" }]
  ];

  for (const [naam, parameters] of tests) {
    try {
      const resultaat = await client.species.search(parameters);

      console.log("\nTEST:", naam);
      console.log(JSON.stringify(resultaat, null, 2));
    } catch (error) {
      console.log("\nFOUT:", naam, error.message);
    }
  }
}

main().catch(console.error);
