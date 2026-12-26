import { Confetti, ConfettiButton } from "@/components/ui/confetti";

<ConfettiButton onPress={finish}>Finish the project</ConfettiButton>

{/* From the center of the screen, each time the number goes up */}
<Confetti fire={paid} count={120} spread={90} />
