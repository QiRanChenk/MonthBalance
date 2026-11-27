import { defineConfig } from "vitest/config";

// 端到端：需要先 npx nuxt build；见 e2e/oidc.e2e.test.ts
export default defineConfig({
  test: { include: ["e2e/**/*.e2e.test.ts"], environment: "node", testTimeout: 30_000, fileParallelism: false },
});
