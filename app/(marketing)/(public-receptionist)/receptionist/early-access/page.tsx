import type { Metadata } from "next"
import { Footer } from "@/components/site/footer"
import { PlusIcon } from "@/components/site/icons"
import { Nav } from "@/components/site/nav"
import { EarlyAccessForm } from "./early-access-form"
import styles from "./page.module.css"

const title = "AI Receptionist (Early Access) | Mountline"
const description = "An AI receptionist that answers your business's calls after hours or while you're on a job."
const path = "/receptionist/early-access"
const images = ["/opengraph-image"]

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: "Mountline", type: "website", images },
  twitter: { title, description, card: "summary_large_image", images },
}

const steps = [
  { title: "Answers in your name", body: "When you're after hours or on a job, it picks up as your business." },
  { title: "Asks the right questions", body: "It finds out what's wrong, where they are, and how to reach them." },
  { title: "Sends you the details", body: "You get a clear summary so you can call back." },
]

const faq = [
  { q: "Does it sound like a robot?", a: "Call the demo line and decide for yourself." },
  { q: "Does it book jobs?", a: "Right now it takes down the request and sends it to you." },
  { q: "What does it cost?", a: "We'll talk pricing on a quick call." },
]

const links = [
  { href: "#how", label: "How it works" },
  { href: "#contact", label: "Early access" },
  { href: "#faq", label: "FAQ" },
]

export default function ReceptionistEarlyAccessPage() {
  return (
    <div className={`mk-home ${styles.landing}`}>
      <a href="#main-content" className="mk-skip">Skip to content</a>
      <Nav links={links} homeHref="/" />
      <main className="wrap" id="main-content" tabIndex={-1}>
        <section className="hero" aria-labelledby="receptionist-title">
          <span className="pill-soon"><i aria-hidden="true" />Early access</span>
          <h1 className={styles.title} id="receptionist-title">Calls after hours, or while you&apos;re on a job? Someone picks up.</h1>
          <p className="lead">An AI receptionist that answers in your business&apos;s name when you can&apos;t, finds out what the caller needs, and sends you the details.</p>
          <div className={`btns ${styles.heroActions}`}>
            <a className="btn btn-dark btn-lg" href="tel:+18174820677" aria-describedby="demo-note">
              Call the demo line <span>(817) 482-0677</span>
            </a>
            <p className={`small ${styles.demoNote}`} id="demo-note">You&apos;ll reach Sam at North Texas Air, a pretend heating and air company. Try it like a real customer would. Calls to the demo line are recorded.</p>
            <a className={`btn btn-light btn-lg ${styles.bookingLink}`} href="https://calendar.app.google/Aa9caRNH9KRNx9BRA">Learn how we can tailor our services to your businesses needs</a>
          </div>
        </section>

        <section className="how" id="how" aria-labelledby="how-title">
          <h2 id="how-title">How it works</h2>
          <ol className={`price-grid ${styles.steps}`}>
            {steps.map((step) => (
              <li className="plan" key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="small">This is still in early access. I&apos;ll tell you exactly what works today and what I&apos;m still testing.</p>
        </section>

        <section className="soon-wrap" id="contact" aria-labelledby="early-access-title">
          <div className={`soon-card ${styles.accessForm}`}>
            <h2 id="early-access-title">Want early access?</h2>
            <EarlyAccessForm />
          </div>
        </section>

        <section className="faq" id="faq" aria-labelledby="faq-title">
          <h2 id="faq-title">FAQ</h2>
          <div className="qs">
            {faq.map((item, index) => (
              <details key={item.q} open={index === 0}>
                <summary>{item.q}<PlusIcon /></summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <div className="wrap">
        <Footer base="/" note="" />
      </div>
    </div>
  )
}
