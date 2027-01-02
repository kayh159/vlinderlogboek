0s
Run npx esbuild scripts/test_observation.mjs --bundle --platform=node --format=esm --outfile=/tmp/test.mjs
✘ [ERROR] Unterminated string literal

    scripts/test_observation.mjs:96:52:
      96 │     foto's: Array.isArray(w.photos) ? w.photos : [],
         ╵                                                     ^

1 error
Error: Process completed with exit code 1.
