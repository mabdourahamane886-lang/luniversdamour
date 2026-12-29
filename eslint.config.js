import js from "@eslint/js";
import globals from "globals";
import hooks from "eslint-plugin-react-hooks";

export default [
  { ignores: ["dist/", ".ssr/", "ancien-site/", "supabase/", "node_modules/"] },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx,mjs}"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node }
    },
    rules: {
      // « _ » en tête signale une valeur volontairement ignorée.
      "no-unused-vars": ["error", { argsIgnorePattern: "^_", caughtErrorsIgnorePattern: "^_" }],
      "preserve-caught-error": "off",
      // Espaces insécables voulues dans les textes français.
      "no-irregular-whitespace": ["error", { skipStrings: true, skipTemplates: true, skipJSXText: true }]
    }
  },
  {
    files: ["web/**/*.{js,jsx}"],
    plugins: { "react-hooks": hooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      // ESLint ne voit pas l'usage des composants en JSX : on ignore les noms en majuscule.
      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z]", caughtErrorsIgnorePattern: "^_" }]
    }
  }
];
