import { PasswordInput } from "@/components/ui/password-input";

<PasswordInput value={password} onValueChange={setPassword} rules={[{ label: "At least 8 characters", pattern: ".{8,}" }]} />
