import "server-only"

import { getTranslations } from "next-intl/server"

import source from "@/messages/id.json"

function findKey(messages: Record<string, string>, value: string) {
  return Object.entries(messages).find(([, text]) => text === value)?.[0]
}

export async function localizeActionState<
  T extends {
    error?: string
    message?: string
    errors?: Record<string, string[]>
  },
>(state: T): Promise<T> {
  const [actions, validation] = await Promise.all([
    getTranslations("actions"),
    getTranslations("validation"),
  ])

  function translateMessage(value: string) {
    const key = findKey(source.actions, value)
    return key ? actions(key) : actions("terjadiKesalahanSilakanCobaKembali")
  }

  return {
    ...state,
    ...(state.error && { error: translateMessage(state.error) }),
    ...(state.message && { message: translateMessage(state.message) }),
    ...(state.errors && {
      errors: Object.fromEntries(
        Object.entries(state.errors).map(([field, messages]) => [
          field,
          messages.map((message) => {
            const key = findKey(source.validation, message)
            return key ? validation(key) : translateMessage(message)
          }),
        ])
      ),
    }),
  }
}
