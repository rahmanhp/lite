import { useState } from "react";
import { type ThemeChoice, ThemeToggle } from "@/components/ui/theme-toggle";
import { LiteProvider } from "@/lib/theme";

const [theme, setTheme] = useState<ThemeChoice>("system");

<LiteProvider theme={theme}>
  <ThemeToggle value={theme} onValueChange={setTheme} />
</LiteProvider>
