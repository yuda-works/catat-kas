import { bindings, defineConfig, defineWorker } from "cf/config"

export default defineConfig({
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  worker: defineWorker({
    name: "catat-kas",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-20",
    workersDev: true,
    assets: {
      notFoundHandling: "none",
    },
    env: {
      ASSETS: bindings.assets(),
      VINEXT_KV_CACHE: bindings.kv(),
    },
  }),
})
