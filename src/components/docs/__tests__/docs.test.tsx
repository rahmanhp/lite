// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { isValidElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Callout } from "@/components/docs/callout";
import { DocCard } from "@/components/docs/cards";
import { DocCode, DocInstallCommand } from "@/components/docs/code";
import { Do, DoDont, Dont, Preview } from "@/components/docs/demo";
import { IconGrid, MaterialStage, Specimen } from "@/components/docs/foundations";
import { Step, Steps } from "@/components/docs/steps";

afterEach(cleanup);

describe("docs blocks", () => {
  it("numbers steps in an ordered list", () => {
    render(
      <Steps>
        <Step title="Install">Add the packages.</Step>
        <Step title="Build">Add components.</Step>
      </Steps>,
    );
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveTextContent("2Build");
  });

  it("reads a callout as a note, not a live message", () => {
    render(<Callout title="Use roles">Pick color/primary.</Callout>);
    expect(screen.getByRole("note")).toHaveTextContent("Use roles");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("names a code block after its language and highlights it at build time", async () => {
    // DocCode is an async Server Component: await it, then render what it returns.
    const { container } = render(await DocCode({ children: <code className="language-bash">{"npm run build\n"}</code> }));
    expect(screen.getByText("Terminal")).toBeInTheDocument();
    expect(container.querySelector("pre code")).toHaveTextContent("npm run build");
    expect(container.querySelector('pre code span[style*="--liteds-code-"]')).not.toBeNull();
    expect(screen.getByRole("button", { name: "Copy code" })).toBeInTheDocument();
  });

  it("shows an install fence per package manager, colored at build time", async () => {
    const element = await DocCode({ children: <code className="language-bash">{"npx @liteds/cli init\n"}</code> });
    expect(isValidElement(element) && element.type).toBe(DocInstallCommand);
    const { container } = render(await DocInstallCommand({ command: "npx @liteds/cli init" }));
    expect(screen.getByRole("tablist", { name: "Package manager" })).toBeInTheDocument();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("npx @liteds/cli init");
    expect(container.querySelector('pre code span[style*="--liteds-code-"]')).not.toBeNull();
  });

  it("shows an example in each framework that has it, only on that component's page", async () => {
    const fence = <code className="language-tsx">{"<Button>Save</Button>\n"}</code>;
    const { unmount } = render(await DocCode({ children: fence, page: "components/web/button" }));
    expect(screen.getByRole("tablist", { name: "Framework" })).toBeInTheDocument();
    expect(screen.getByRole("tabpanel", { name: "React" })).toHaveTextContent("<Button>Save</Button>");
    expect(screen.getByRole("tab", { name: "Vue" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Svelte" })).toBeInTheDocument();
    unmount();
    render(await DocCode({ children: fence, page: "resources/license" }));
    expect(screen.queryByRole("tablist")).toBeNull();
  });

  it("labels preview stages and keeps their components usable", () => {
    render(
      <Preview label="Two buttons.">
        <button type="button">Save</button>
      </Preview>,
    );
    expect(screen.getByRole("figure", { name: "Two buttons." })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("captions Do and Don't examples", () => {
    render(
      <DoDont>
        <Do caption="One primary action.">x</Do>
        <Dont caption="Every action primary.">y</Dont>
      </DoDont>,
    );
    expect(screen.getByText("Do")).toBeInTheDocument();
    expect(screen.getByText("Don't")).toBeInTheDocument();
    expect(screen.getByText("Every action primary.")).toBeInTheDocument();
  });

  it("shows a card link only when its target exists", () => {
    render(
      <>
        <DocCard icon="bell" title="Changelog" to="resources/not-a-page" link="Read the changelog">
          Every change.
        </DocCard>
        <DocCard icon="star" title="Community" href={null} link="Follow">
          Follow.
        </DocCard>
        <DocCard icon="code" title="Develop" to="get-started/develop" link="Start developing">
          Build.
        </DocCard>
      </>,
    );
    expect(screen.queryByRole("link", { name: "Read the changelog" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Follow/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Start developing" })).toHaveAttribute("href", "/get-started/develop");
  });
  it("keeps foundation samples valid and decorative where they only illustrate", () => {
    const { container } = render(
      <>
        <Specimen family="Lite Sans" weights="Regular">
          <p>Sample text</p>
        </Specimen>
        <IconGrid label="Lite Icons on a 24px grid" />
        <MaterialStage brand="Lite" nav={["Docs"]} title="Getting started" text="Body" menu={["Copy link"]} />
      </>,
    );
    expect(container.querySelector("p p")).toBeNull();
    expect(screen.getByRole("img", { name: "Lite Icons on a 24px grid" })).toBeInTheDocument();
    expect(screen.getByText("Getting started").closest("[aria-hidden='true']")).not.toBeNull();
  });
});
