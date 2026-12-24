import { hasLocale } from "next-intl"
import { getRequestConfig } from "next-intl/server"

import { routing } from "./routing"

export default getRequestConfig(async ({ locale: override, requestLocale }) => {
  const requested = override ?? (await requestLocale)
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale

  const messages = {
    id: () => import("../messages/id.json"),
    en: () => import("../messages/en.json"),
  }

  return { locale, messages: (await messages[locale]()).default }
})
