export function Loading() {
  return <p className="status" aria-live="polite">Loading…</p>
}

export function ErrorMessage({ error }: { error: Error }) {
  return <p className="status error" role="alert">Sorry, something went wrong: {error.message}</p>
}
