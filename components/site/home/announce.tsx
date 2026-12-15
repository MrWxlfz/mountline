"use client"

import { CloseIcon } from "@/components/site/icons"
import { site } from "@/content/site"

/** The full-bleed bar above the nav. Dismissed for the rest of the session. */
export function Announce() {
  const dismiss = () => {
    document.documentElement.setAttribute("data-ann", "off")
    try {
      window.sessionStorage.setItem("ml-ann", "0")
    } catch {}
  }
  return (
    <div className="announce" id="announce">
      <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("ml-ann")==="0")document.documentElement.setAttribute("data-ann","off")}catch{}` }} />
      <span className="pdot" aria-hidden="true" />
      <span>{site.announce.text}</span>
      <a className="hit" href={site.sam.tel} aria-describedby="sam-note">{site.sam.hear}</a>
      <button className="announce-x hit" type="button" aria-label={site.announce.dismiss} onClick={dismiss}>
        <CloseIcon />
      </button>
    </div>
  )
}
