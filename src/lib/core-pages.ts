// Shared copy and helpers for the core pages built in T30 (16 Dec 2026). Product facts come from facts.json.
import { facts } from "./facts";
import { SITE } from "../config/site";

// The four steps every use case ends with ("How to do it").
// Names and texts feed both the page and its HowTo structured data.
export const useCaseSteps = (firstPrompt: string) => [
  { title: "Sign up free", text: `Create an account at ${SITE.appUrl.replace("https://", "")}. ${facts.access.price}.` },
  {
    title: "Log in with Kite for live data, if you want it",
    text: `Without a login, slash.markets reads ${list(facts.data.exchanges)} data delayed by ${facts.data.delayMinutes} minutes. With ${facts.kite.account} and a Kite login, the data is live and it reads ${facts.kite.data}. It ${facts.kite.access}.`,
  },
  { title: "Ask in plain words", text: `Type your question as you would ask a person, for example: "${clip(firstPrompt)}"` },
  {
    title: "Read the answer",
    text: `Each answer shows its ${list(facts.agent.answerTabs)} tabs and the time of its data. Check any figure you act on against the exchange's own page.`,
  },
];

export const list = (v: readonly string[]) => (v.length < 2 ? v.join("") : `${v.slice(0, -1).join(", ")} and ${v.at(-1)}`);
const clip = (s: string, n = 160) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n))} …`);

// A two-part H1: the part after the colon is set in the muted colour.
export const accentOf = (h1: string) => (h1.includes(": ") ? h1.slice(h1.indexOf(": ") + 1) : undefined);
