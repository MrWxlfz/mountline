import { ActivityPage, type ActivityProps } from "../activity-page"

export default function Page(props: ActivityProps) {
  return <ActivityPage {...props} kind="requests" />
}
