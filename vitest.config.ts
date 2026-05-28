// vitest.config.ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.ts",
    coverage: {
      thresholds: {
        branches: 8,
        functions: 10,
        lines: 10,
        statements: 10,
      },
      provider: "istanbul",
      reporter: ["text", "json", "html"],
      include: [
        "src/**/*.{js,jsx,ts,tsx}", // Include all app logic and components
        "!src/**/*.test.{js,ts,jsx,tsx}", // Exclude test files
        "!src/index.{js,ts,tsx}", // Exclude entry point
        "!src/**/*.d.ts", // Exclude TypeScript declaration files
        "!src/**/*.config.{js,ts}", // Exclude config files
        "!src/**/node_modules/**", // Exclude third-party modules
        "!src/assets/**", // Exclude assets like images and styles
        "!src/utils/constants.ts",
        "!src/routers",
        "!src/App.tsx",
      ],
      exclude: [
        "**/main.tsx", // Exclude main.tsx
        "**/postcss.config.js", // PostCSS configuration file
        "**/tailwind.config.js", // Tailwind CSS configuration file
        "**/node_modules/**", // Node modules should be excluded
        "**/*.d.ts", // TypeScript declaration files
        "**/types/**", // TypeScript types directory
        "**/store/**", // Redux store (if you don't want to test store configurations)
        "**/*.config.ts", // Exclude other configuration files if applicable
        "**/*.config.js", // Exclude other configuration files if applicable
      ],
    },
  },
});
