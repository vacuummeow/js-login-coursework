import { defineConfig } from "vitest/config";

export default defineConfig({
  root: "src",
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
  },
  build: {
    emptyOutDir: true,
    outDir: "../dist",
  },
});
