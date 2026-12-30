import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";
import js from "@eslint/js";
import globals from "globals";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// eslint-config-next 15 ne publie pas encore de config "flat" : on passe par FlatCompat.
const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
});

const eslintConfig = [
  // Ignorés globaux. Le dossier de build est "build" (distDir dans next.config.mjs).
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "build/**",
      "out/**",
      "dist/**",
      "coverage/**",
      ".vercel/**",
      // Worktrees locaux des sessions Claude Code (non versionnés).
      ".claude/**",
      "next-env.d.ts",
    ],
  },

  // eslint:recommended en premier : next/typescript (typescript-eslint) désactive ensuite
  // pour les fichiers TS les règles que le compilateur couvre déjà (no-undef, no-redeclare...).
  js.configs.recommended,
  ...compat.extends("next/core-web-vitals", "next/typescript"),

  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      // Hygiène, pas un bug : un console.log oublié ne doit pas bloquer la CI.
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },

  // Fichiers de configuration JS exécutés par Node (next.config.mjs, postcss.config.mjs...).
  {
    files: ["**/*.js", "**/*.jsx", "**/*.mjs", "**/*.cjs"],
    languageOptions: {
      globals: { ...globals.node },
    },
    rules: {
      "no-unused-vars": "warn",
      "no-console": "warn",
      "react/no-unescaped-entities": "off",
    },
  },
];

export default eslintConfig;
