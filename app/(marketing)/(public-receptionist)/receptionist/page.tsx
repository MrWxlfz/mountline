import { Marketing } from "@/components/mountline/marketing"
import { pageMetadata } from "@/components/site/public-page"
import { site } from "@/content/site"

export const metadata = pageMetadata("/receptionist", site.sam.pageTitle, site.sam.pageLead)

export default function ReceptionistPage() {
  return <Marketing sam />
}
