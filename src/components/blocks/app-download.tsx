import { CheckCircleSolidIcon } from "@liteds/icons-react";
import { Button } from "@/components/ui/button";
import { DeviceMock } from "@/components/ui/device-mock";
import { Progress } from "@/components/ui/progress";
import { Rating } from "@/components/ui/rating";

/** Example content: replace it with your own. Both stores have a badge of their own that you may use with your link. */
const content = {
  title: "Your day, in your pocket",
  lead: "Tick things off on the train. It works without a connection and catches up later.",
  stores: [
    { small: "Download on the", name: "App Store", href: "#" },
    { small: "Get it on", name: "Google Play", href: "#" },
  ],
  rating: 4.8,
  reviews: "4.8 from 2,300 reviews",
  needs: "Free. For iOS 17 and Android 10 or later.",
  phone: {
    day: "Wednesday",
    title: "Today",
    progress: "2 of 4 done",
    tasks: [
      { text: "Water the plants", done: true },
      { text: "Send the invoice", done: true },
      { text: "Call Harbor Labs", done: false },
      { text: "Book the train", done: false },
    ],
  },
};

/** Two stores to choose from, the score, and the app itself in a phone. */
export function AppDownload() {
  const { phone } = content;
  return (
    <section className="w-full overflow-hidden rounded-xl bg-primary-subtle @container">
      <div className="mx-auto grid max-w-240 items-center gap-10 px-6 pt-12 @min-[32rem]:grid-cols-[1fr_auto] @min-[32rem]:px-10">
        <div className="flex flex-col items-start gap-5 @min-[32rem]:pb-12">
          <h2 className="text-h2 font-semibold text-balance">{content.title}</h2>
          <p className="text-body text-fg-muted">{content.lead}</p>
          <div className="flex flex-wrap gap-3">
            {content.stores.map(({ small, name, href }) => (
              <Button key={name} asChild variant="secondary" className="h-14 px-4">
                <a href={href}>
                  <span className="flex flex-col text-left">
                    <span className="text-caption font-regular text-fg-muted">{small} </span>
                    <span className="text-body font-semibold">{name}</span>
                  </span>
                </a>
              </Button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-small">
            <Rating readOnly value={content.rating} aria-label={content.reviews} />
            <span aria-hidden="true">{content.reviews}</span>
          </div>
          <p className="text-caption text-fg-muted">{content.needs}</p>
        </div>
        {/* The phone runs out of the panel at the bottom. */}
        <div className="-mb-24 w-56 justify-self-center">
          <DeviceMock>
            <div className="flex h-full flex-col gap-4 px-4 pt-12">
              <div>
                <p className="text-caption text-fg-muted">{phone.day}</p>
                <p className="text-h5 font-semibold">{phone.title}</p>
              </div>
              <div className="flex flex-col gap-2">
                <Progress value={50} aria-label={phone.progress} />
                <p className="text-caption text-fg-muted">{phone.progress}</p>
              </div>
              <ul className="flex flex-col gap-2">
                {phone.tasks.map((task) => (
                  <li key={task.text} className="flex items-center gap-2 rounded-md border border-line p-2.5 text-caption">
                    {task.done ? (
                      <CheckCircleSolidIcon aria-hidden="true" className="size-4 shrink-0 text-link" />
                    ) : (
                      <span aria-hidden="true" className="size-4 shrink-0 rounded-full border border-line-strong" />
                    )}
                    <span className={task.done ? "text-fg-muted line-through" : undefined}>{task.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </DeviceMock>
        </div>
      </div>
    </section>
  );
}
