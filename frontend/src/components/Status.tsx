export function Loading() {
  return (
    <div className="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" /> Loading…
    </div>
  )
}

export function ErrorMessage({ error }: { error: Error }) {
  return <p className="status error" role="alert">Sorry, something went wrong: {error.message}</p>
}
