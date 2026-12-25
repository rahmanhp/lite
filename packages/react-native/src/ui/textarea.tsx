import { TYPE } from "@/lib/theme";
import { Input, type InputProps } from "./input";

export type TextareaProps = InputProps & {
  /** The height in lines. It grows with the text up to `maxRows`. */
  rows?: number;
  maxRows?: number;
};

export function Textarea({ rows = 3, maxRows = 8, style, inputStyle, ...props }: TextareaProps) {
  const line = TYPE.body.lineHeight;
  return (
    <Input
      multiline
      textAlignVertical="top"
      style={[{ alignItems: "flex-start", paddingVertical: 10 }, style]}
      inputStyle={[{ minHeight: rows * line, maxHeight: Math.max(rows, maxRows) * line, lineHeight: line }, inputStyle]}
      {...props}
    />
  );
}
