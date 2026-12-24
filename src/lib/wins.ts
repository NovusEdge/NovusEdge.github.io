type ToastState = {
  /** Today as YYYY-MM-DD. */
  today: string
  /** Last day the toast may appear, as YYYY-MM-DD. */
  toastUntil: string
  onPostPage: boolean
  seen: boolean
}

/** Whether the one-time win toast should open for this visitor on this page. */
export function winToastDue({ today, toastUntil, onPostPage, seen }: ToastState): boolean {
  return !seen && !onPostPage && today <= toastUntil
}

/** The post's path if it is published. A draft exists only in dev, so linking to it would 404 in production. */
export function publishedPostPath(postPath: string, publishedSlugs: string[]): string | undefined {
  const slug = postPath.replace(/\/$/, '').split('/').pop()
  return slug && publishedSlugs.includes(slug) ? postPath : undefined
}
