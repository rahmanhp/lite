import { Children, isValidElement, type ReactNode } from "react";

type StepProps = { title: string; children: ReactNode };

/** One step of `Steps`; rendered by `Steps`, which numbers it. */
export function Step(props: StepProps) {
  return <>{props.children}</>;
}

/** Figma docs `Steps`: a numbered list, each step a 36px `primary-subtle` circle with the number, a title and a line of text. */
export function Steps({ children }: { children: ReactNode }) {
  const steps = Children.toArray(children).filter((child) => isValidElement<StepProps>(child) && child.type === Step) as {
    props: StepProps;
  }[];
  return (
    <ol className="mt-5 flex flex-col gap-6">
      {steps.map((step, index) => (
        <li key={step.props.title} className="flex gap-5">
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-small font-medium text-link"
          >
            {index + 1}
          </span>
          <div className="flex min-w-0 flex-col gap-1 pt-1.5">
            <p className="text-body font-medium text-fg">{step.props.title}</p>
            <div className="text-body text-fg-muted [&>p]:mt-0">{step.props.children}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
