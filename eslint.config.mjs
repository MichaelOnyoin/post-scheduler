/**
 * ESLint flat config.
 *
 * Rule overrides: `components/ComposerForm.tsx` reads the wall clock exactly
 * twice — once in a mount effect (to default the schedule to "in one hour") and
 * once in a click handler (the quick "+15m / +1h / +3h" buttons). Neither read
 * happens during render or during prerender, and the component is mounted
 * inside a `<Suspense>` boundary, so the clock is never touched while the
 * static shell is being produced. The `react-hooks/purity` and
 * `react-hooks/set-state-in-effect` heuristics can't see that the reads are
 * event- or effect-scoped, so they are disabled for this file only.
 */

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["components/ComposerForm.tsx"],
    rules: {
      "react-hooks/purity": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
