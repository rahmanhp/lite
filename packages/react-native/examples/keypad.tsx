import { Keypad } from "@/components/ui/keypad";

<Keypad aria-label="PIN" length={4} value={pin} onValueChange={setPin} onComplete={check} invalid={wrong} />
