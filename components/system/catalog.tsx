"use client"

import { useState } from "react"
import { Button } from "./button"
import { ChoiceList, Switch } from "./choice"
import { Banner, EmptyState, ErrorState, Skeleton, StatusDot } from "./feedback"
import { Field, Input } from "./field"
import { Page } from "./layout"

export function SystemCatalog() {
  const [on, setOn] = useState(true)
  const [picked, setPicked] = useState(["sam"])
  return (
    <Page>
      <div className="container stack gap-6" data-direction="column">
        <h1 className="t-title-1">System</h1>
        <div className="hero-actions">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button loading>Saving</Button>
        </div>
        <Field label="Name" htmlFor="sys-name" hint="A hint.">
          <Input id="sys-name" defaultValue="" />
        </Field>
        <Field label="Broken" htmlFor="sys-bad" error="That doesn't look right.">
          <Input id="sys-bad" invalid defaultValue="x" />
        </Field>
        <Switch label="Answering" checked={on} onCheckedChange={setOn} />
        <ChoiceList type="multi" label="Interests" value={picked} onChange={setPicked} options={[{ value: "sam", label: "Sam" }, { value: "website", label: "Website" }]} />
        <StatusDot state="live" label="Sam is answering" />
        <StatusDot state="off" label="Sam is off" />
        <StatusDot state="paused" label="Sam is paused" />
        <StatusDot state="unset" label="Not set up" />
        <EmptyState title="No calls yet." body="When someone calls, the summary shows up here." />
        <ErrorState title="Couldn't load calls." body="Try again." />
        <Banner tone="danger" title="Couldn't save that." />
        <Skeleton />
      </div>
    </Page>
  )
}
