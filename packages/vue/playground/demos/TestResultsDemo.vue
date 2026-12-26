<script setup lang="ts">
import { computed } from "vue";
import { TestResults, type TestSuite } from "@/components/ui/test-results";
import { agentDemo as c } from "@/content/agent-demo";
import { useRun } from "./live-agents";

const run = useRun(0, 2, 1200);
const suites = computed(() =>
  c.tests.map(
    (suite): TestSuite => ({
      name: suite.name,
      tests: suite.tests.map((test) =>
        test.status !== "failed" || (!run.value.running && run.value.step === 0)
          ? test
          : {
              id: test.id,
              name: test.name,
              time: run.value.running ? undefined : test.time,
              status: run.value.running ? "running" : "passed",
            },
      ),
    }),
  ),
);
</script>

<template>
  <TestResults class="max-w-140" :suites="suites" @rerun="run.start" />
</template>
