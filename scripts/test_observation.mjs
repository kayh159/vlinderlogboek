
import { ObservationClient } from "observation-js";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  client.setLanguage("nl");

  console.log("=== DAGVLINDERS ===");
  console.log(
    await client.species.search({ group_id: 4 })
  );

  console.log("=== NACHTVLINDERS ===");
  console.log(
    await client.species.search({ group_id: 8 })
  );

  console.log("=== SOORTGROEPEN ===");
  console.log(
    await client.species.listGroups()
  );
}

main().catch(console.error);
