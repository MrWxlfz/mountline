import Link from "next/link"
import { Aurora } from "@/components/surface/aurora"
import { Wordmark } from "@/components/brand/wordmark"
import "@/app/(marketing)/marketing.css"
import "@/components/surface/surface.css"
import "@/components/surface/site.css"

/** Site-wide 404, in the same welcome frame as Mountline ID. */
export default function NotFound() {
  return (
    <div className="mk-id ml-surface ml-id">
      <Aurora />
      <div className="page">
        <header className="top">
          <Link href="/" aria-label="Mountline home" className="logo sf-hit">
            <Wordmark />
          </Link>
        </header>
        <main>
          <div className="col">
            <div className="head">
              <h1>This page doesn&apos;t exist</h1>
              <p className="sub">The link may be old or mistyped. Everything else is where you left it.</p>
            </div>
            <Link href="/" className="btn notfound-btn">Back to Mountline</Link>
          </div>
        </main>
      </div>
    </div>
  )
}
