import { OTP_STYLE } from "@/lib/browser/otp";

/** One box of the code. */
export const SLOT =
  "relative flex h-11 w-10 items-center justify-center rounded-md border border-line bg-bg text-h5 text-fg transition-colors group-has-[[aria-invalid=true]]/otp:border-danger data-[active]:border-link data-[active]:ring-1 data-[active]:ring-link";
export const FIELD = OTP_STYLE;
