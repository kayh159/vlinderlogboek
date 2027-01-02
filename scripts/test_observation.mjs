
import { ObservationClient } from "observation-js";

async function main() {
  const client = new ObservationClient({
    platform: "org",
    test: false
  });

  // Bekende dagvlinder uit onze soortenlijst.
  const soorten = [
    { id: 8, naam: "Eerste test" }
  ];

  for (const soort of soorten) {
    console.log("\nZoeken naar waarnemingen:", soort);

    try {
      const resultaat =
        await client.observations.getBySpecies(soort.id);

      console.log(
        JSON.stringify(resultaat, null, 2)
      );

    } catch (error) {
      console.log("Fout:", error.message);
    }
  }
}

main().catch(console.error);
