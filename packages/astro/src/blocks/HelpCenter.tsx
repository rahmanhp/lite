/** @jsxImportSource preact */
import { creditCardStrokeIcon, lifebuoyStrokeIcon, magnifyingStrokeIcon, plugStrokeIcon, rocketStrokeIcon, shieldCheckStrokeIcon, usersStrokeIcon } from "@liteds/icons";
import { useState } from "preact/compat";
import { Button } from "@/components/ui/button/preact";
import { Input } from "@/components/ui/input/preact";
import { Link } from "@/components/ui/link/preact";
import { createIcon } from "@/lib/icon";

const RocketStrokeIcon = createIcon(rocketStrokeIcon);
const UsersStrokeIcon = createIcon(usersStrokeIcon);
const CreditCardStrokeIcon = createIcon(creditCardStrokeIcon);
const ShieldCheckStrokeIcon = createIcon(shieldCheckStrokeIcon);
const PlugStrokeIcon = createIcon(plugStrokeIcon);
const LifebuoyStrokeIcon = createIcon(lifebuoyStrokeIcon);
const MagnifyingStrokeIcon = createIcon(magnifyingStrokeIcon);

/** Example content: replace it with your own. */
const content = {
  title: "How can we help?",
  search: "Search the help center",
  topics: [
    { title: "Getting started", text: "Set up your workspace and first project." },
    { title: "Your team", text: "Invite people and choose what they can do." },
    { title: "Billing", text: "Plans, invoices and payment methods." },
    { title: "Security", text: "Passkeys, sessions and two-step sign-in." },
    { title: "Connections", text: "Link the tools you already use." },
    { title: "Something is wrong", text: "Fix the most common problems." },
  ],
  popular: "Popular articles",
  articles: ["Invite people to your workspace", "Change your plan", "Sign in with a passkey", "Export your data", "Cancel a subscription"],
  results: (count: number, text: string) => (count ? `${count} for “${text}”` : `Nothing for “${text}”. Try another word, or ask us.`),
  contact: "Still stuck?",
  contactText: "A person answers within one working day.",
  ask: "Contact support",
} as const;
const ICONS = [RocketStrokeIcon, UsersStrokeIcon, CreditCardStrokeIcon, ShieldCheckStrokeIcon, PlugStrokeIcon, LifebuoyStrokeIcon];
/** Search first, then topics, popular articles and a way to reach a person. Results follow what people type. */
export function HelpCenter() {
  const [text, setText] = useState("");
  const query = text.trim().toLowerCase();
  const articles = content.articles.filter((article) => article.toLowerCase().includes(query));
  return (
    <div className="flex w-full max-w-200 flex-col gap-8 @container">
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className="text-h2 font-semibold">{content.title}</h2>
        <div className="relative w-full max-w-120">
          <MagnifyingStrokeIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted" />
          <Input type="search" aria-label={content.search} placeholder={content.search} value={text} onChange={(event) => setText(event.currentTarget.value)} className="pl-9" />
        </div>
      </div>
      {!query && (
        <ul className="grid gap-3 @min-[30rem]:grid-cols-2 @sm:grid-cols-3">
          {content.topics.map((topic, i) => {
            const Icon = ICONS[i];
            return (
              <li key={topic.title}>
                <a href="#" className="flex h-full flex-col gap-1 rounded-lg border border-line bg-bg p-4 transition-colors hover:bg-muted">
                  <Icon aria-hidden="true" className="mb-2 size-5 text-link" />
                  <span className="text-small font-semibold">{topic.title}</span>
                  <span className="text-caption text-fg-muted">{topic.text}</span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
      <section aria-labelledby="help-popular">
        <h3 id="help-popular" className={query ? "sr-only" : "text-body font-semibold"}>
          {content.popular}
        </h3>
        <p role="status" className="text-small text-fg-muted empty:hidden">
          {query ? content.results(articles.length, text.trim()) : null}
        </p>
        <ul className="mt-2 divide-y divide-line">
          {articles.map((article) => (
            <li key={article} className="py-3 text-small">
              <Link href="#">{article}</Link>
            </li>
          ))}
        </ul>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-muted p-5">
        <div>
          <h3 className="text-body font-semibold">{content.contact}</h3>
          <p className="text-small text-fg-muted">{content.contactText}</p>
        </div>
        <Button variant="secondary">{content.ask}</Button>
      </div>
    </div>
  );
}
