export type Turn = { id: number; from: "user" | "assistant"; text: string; status?: "waiting" | "writing" };
