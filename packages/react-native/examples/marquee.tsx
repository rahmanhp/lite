import { Marquee } from "@/components/ui/marquee";

<Marquee aria-label="Companies that use it" duration={30} gap={12}>
  {logos.map((logo) => (
    <Logo key={logo.name} {...logo} />
  ))}
</Marquee>
