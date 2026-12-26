export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="wordmark" href="#top" translate="no">
          <span className="wordmark__name">sense</span>
          <span className="wordmark__by">By Mountline</span>
        </a>
        <nav className="nav" aria-label="Primary">
          <a href="#demo">Demo</a>
          <a href="#how">How it works</a>
          <a href="#privacy">Privacy</a>
        </nav>
      </div>
    </header>
  )
}
