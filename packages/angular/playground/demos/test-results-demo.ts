import { Component, computed } from "@angular/core";
import { TestResults, type TestSuite } from "@/components/ui/test-results";
import { agentDemo as c } from "@/content/agent-demo";
import { useRun } from "./shared";

@Component({
  selector: "app-test-results-demo",
  imports: [TestResults],
  host: { class: "contents" },
  template: ` <section liteTestResults class="max-w-140" [suites]="suites()" [onRerun]="run().start"></section> `,
})
export class TestResultsDemo {
  protected readonly run = useRun(() => 0, 2, 1200);
  protected readonly suites = computed(() =>
    c.tests.map(
      (suite): TestSuite => ({
        name: suite.name,
        tests: suite.tests.map((test) =>
          test.status !== "failed" || (!this.run().running && this.run().step === 0)
            ? test
            : {
                id: test.id,
                name: test.name,
                time: this.run().running ? undefined : test.time,
                status: this.run().running ? "running" : "passed",
              },
        ),
      }),
    ),
  );
}
