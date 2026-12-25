import { defineRouting } from "next-intl/routing"

import { locales } from "./constants"

export const routing = defineRouting({
  locales,
  defaultLocale: "id",
  localePrefix: "always",
  pathnames: {
    "/": { en: "/dashboard", id: "/dasbor" },
    "/login": { id: "/masuk" },
    "/records": { id: "/catatan" },
    "/records/[id]": { id: "/catatan/[id]" },
    "/people": { id: "/pihak" },
    "/profile": { id: "/profil" },
  },
})
