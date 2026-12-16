export default function OwnerLoading() {
  return (
    <div className="app-column" aria-busy="true" aria-live="polite">
      <p className="sr">Loading</p>
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
  )
}
