import { defineConfig } from "vitest/config";
import path from "node:path";

const rootDir = import.meta.dirname;

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(rootDir, "./src"),
      // `server-only` just throws unless resolved under React's "react-server"
      // condition, which only the Next.js RSC bundler sets. Vitest runs plain
      // Node, so point it at a no-op stub instead of flipping React's own
      // module resolution (which breaks `next/navigation`).
      "server-only": path.resolve(rootDir, "./vitest.server-only-stub.ts"),
    },
  },
});
