import { cloudflare } from "@cloudflare/vite-plugin"
import { responseStoreAdapter } from "@vinext/cloudflare/cache/response-store-adapter"
import vinext from "vinext"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    vinext({
      cache: responseStoreAdapter({ mode: "self-contained" }),
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
})
