// Keep this file erasable-syntax TypeScript with explicit extensions: CI imports it with plain Node type stripping.
// The sender (scripts/notify-subscribers.mjs) imports this file too, so a row that
// reached D1 some other way still can't point the CI runner at an arbitrary host.
const HOSTS = ['fcm.googleapis.com']
// Apple asks servers to allow every subdomain of push.apple.com.
const SUFFIXES = ['.push.services.mozilla.com', '.notify.windows.com', '.push.apple.com']
const MAX_LENGTH = 1024

export function isPushEndpoint(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > MAX_LENGTH) return false
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.protocol !== 'https:' || url.port || url.username || url.password) return false
  return HOSTS.includes(url.hostname) || SUFFIXES.some((suffix) => url.hostname.endsWith(suffix))
}
