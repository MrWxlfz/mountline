// Entirely fictional. The previews never receive owner records or callable numbers.
export const business = "North Texas Air"
export const examples = [
  {
    name: "Maya Rivera", time: "10:42 AM", duration: "1m 24s", color: "lilac",
    reason: "AC stopped cooling", area: "Keller", best: "Before noon",
    summary: "The AC is running but blowing warm air. Maya is home this morning and would like a repair visit today.",
    question: "My AC is running, but the house keeps getting warmer. Can someone come by today?",
    answer: "I can pass that along. What’s the best time for the team to call you back?",
    reply: "Before noon, if possible. I’m in Keller.", callback: true,
  },
  {
    name: "Daniel Brooks", time: "9:36 AM", duration: "58s", color: "peach",
    reason: "Spring tune-up", area: "Southlake", best: "After 3 PM",
    summary: "Daniel wants to schedule maintenance for two units. He’s available weekday afternoons after three.",
    question: "Could I get both of my units checked before summer?",
    answer: "I can have the team call about a maintenance visit. When can they reach you?",
    reply: "Any weekday after three works for me.", callback: true,
  },
  {
    name: "Olivia Reed", time: "9:04 AM", duration: "42s", color: "sage",
    reason: "Asked about service area", area: "Roanoke", best: "",
    summary: "Olivia wanted to check if Roanoke is in the service area. Sam confirmed it is.",
    question: "Do you service homes in Roanoke?",
    answer: "Yes, Roanoke is in our service area.",
    reply: "Great, that’s all I needed. Thanks!", callback: false,
  },
  {
    name: "James Wilson", time: "8:51 AM", duration: "1m 12s", color: "sky",
    reason: "Filter replacement", area: "Keller", best: "",
    summary: "James asked about replacing a filter. Sam transferred him to the office for help with the size.",
    question: "I need a new filter. Is there someone who can help me find the size?",
    answer: "I can transfer you to the office. Would that help?",
    reply: "Yes, thank you.", callback: false, transferred: true,
  },
  {
    name: "Elena Soto", time: "8:12 AM", duration: "36s", color: "rose",
    reason: "Checked weekend hours", area: "Colleyville", best: "",
    summary: "Elena asked if the office opens on Saturdays. Sam shared the hours saved by the business.",
    question: "Are you open on Saturdays?",
    answer: "The office is closed on weekends. We reopen Monday at eight.",
    reply: "I’ll call back Monday, thanks.", callback: false,
  },
  {
    name: "Theo Clark", time: "Yesterday", duration: "51s", color: "sand",
    reason: "Asked about duct cleaning", area: "Keller", best: "",
    summary: "Theo asked whether the team cleans ducts. Sam checked the service list and answered his question.",
    question: "Does your team clean ducts too?",
    answer: "We handle AC repair and maintenance. We don’t offer duct cleaning.",
    reply: "Okay, thanks for checking.", callback: false,
  },
]

export type Example = (typeof examples)[number]
export const firstCall = examples[0]
export const greeting = "Thanks for calling North Texas Air. I’m Sam, the AI receptionist. This is a demo line and calls are recorded. How can I help?"
