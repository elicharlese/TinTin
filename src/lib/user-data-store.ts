export type StoredUserData = {
  themePreference?: {
    selectedTheme: string
    customTheme?: any | null
  }
  [key: string]: any
}

const userDataStore = new Map<string, StoredUserData>()

export function getUserDataEntry(key: string): StoredUserData {
  return userDataStore.get(key) ?? {}
}

export function setUserDataEntry(key: string, data: StoredUserData) {
  userDataStore.set(key, data)
}

export function mergeUserDataEntry(key: string, data: StoredUserData) {
  const existing = userDataStore.get(key) ?? {}
  const next = { ...existing, ...data }
  userDataStore.set(key, next)
  return next
}

export function deleteUserDataEntry(key: string) {
  userDataStore.delete(key)
}
