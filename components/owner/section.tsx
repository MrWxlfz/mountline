export function OwnerSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="own-block">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
