import { Box } from "@/components/ui/box";
import { Skeleton } from "@/components/ui/skeleton";

/** Example content: replace it with your own. */
const content = { status: "Loading your projects" } as const;

/** The shape of the page while it loads, so nothing jumps when the content arrives. Screen readers hear one line. */
export function LoadingPage() {
  return (
    <Box w="100%">
      <Box row minH={400} radius="card" border bg="bg" style={{ overflow: "hidden" }}>
        <Box flex gap={6} p={4}>
          <Box row align="center" justify="between" gap={4}>
            <Box flex gap={2}>
              <Skeleton h={24} w="40%" />
              <Skeleton h={12} w="60%" />
            </Box>
            <Skeleton h={36} w={96} radius="md" />
          </Box>
          <Box cols={2} gap={3}>
            <Skeleton h={96} radius="card" />
            <Skeleton h={96} radius="card" />
          </Box>
          <Box gap={4}>
            {["w-1/2", "w-2/3", "w-2/5"].map((width) => (
              <Box key={width} row align="center" gap={3}>
                <Skeleton size={32} radius="full" />
                <Box flex gap={2}>
                  <Skeleton h={12} /* TODO(port): width */ />
                  <Skeleton h={12} w="25%" />
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
