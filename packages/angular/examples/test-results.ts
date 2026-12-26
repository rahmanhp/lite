import { Component } from "@angular/core";
import { TestResults } from "@/components/ui/test-results";

@Component({
  selector: "app-example",
  imports: [TestResults],
  template: `
    <section
      liteTestResults
      [suites]="[
        { name: 'src/header.test.tsx', tests: [{ id: '1', name: 'changes the theme', status: 'failed', time: 240, error: error }] },
      ]"
      [onRerun]="rerun"
    ></section>
  `,
})
export class Example {}
