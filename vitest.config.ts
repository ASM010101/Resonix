import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: [
      "node_modules/**",
      ".next/**",
      "model-server/**",
      "chatterbox-server/**",
      "pocket-tts-server/**",
      "resonix-scroll-animated-landing-page/**",
      "sdk/**",
    ],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
