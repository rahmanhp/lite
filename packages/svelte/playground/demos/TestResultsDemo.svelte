<script lang="ts">
  import { useRun } from "./live-agents";
  import { TestResults, type TestSuite } from "@/components/ui/test-results";
  import { agentDemo as c } from "@/content/agent-demo";

  const run = useRun(0, 2, 1200);
  const suites = $derived(
    c.tests.map(
      (suite): TestSuite => ({
        name: suite.name,
        tests: suite.tests.map((test) =>
          test.status !== "failed" || (!run.running && run.step === 0)
            ? test
            : { id: test.id, name: test.name, time: run.running ? undefined : test.time, status: run.running ? "running" : "passed" },
        ),
      }),
    ),
  );
</script>

<TestResults class="max-w-140" {suites} onRerun={run.start} />
