import { StarSolidIcon } from "@liteds/icons-react-native";
import type { ReactNode } from "react";
import { fill } from "@/lib/fill";
import { Box, type BoxProps } from "./box";
import { Icon } from "./icon";
import { Text } from "./text";

const LABELS = { rating: "{count} of 5 stars" };

export type TestimonialCardProps = Omit<BoxProps, "children" | "role" | "size"> & {
  /** What the person said, in their own words. */
  children: string;
  name: string;
  /** Their job and company. */
  role?: string;
  /** An Avatar. */
  avatar?: ReactNode;
  /** The logo of the company. */
  logo?: ReactNode;
  /** Stars, from 1 to 5. */
  rating?: 1 | 2 | 3 | 4 | 5;
  /** Large words without a box, for one quote on its own. */
  size?: "md" | "lg";
  labels?: Partial<typeof LABELS>;
};

/** What somebody said about a product, with their name, picture and job. */
export function TestimonialCard({ children, name, role, avatar, logo, rating, size = "md", labels, ...props }: TestimonialCardProps) {
  const large = size === "lg";
  return (
    <Box {...(large ? { gap: 8, align: "center" } : { gap: 5, p: 5, radius: "card", border: true, bg: "bg" })} {...props}>
      {logo}
      {rating && (
        <Box row gap={0.5} accessible role="img" aria-label={fill(labels?.rating ?? LABELS.rating, { count: rating })}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Icon key={star} as={StarSolidIcon} size={16} color={star > rating ? "lineStrong" : "warning"} />
          ))}
        </Box>
      )}
      <Text variant={large ? "h3" : "body"} role="presentation" weight={large ? "medium" : "regular"} align={large ? "center" : "left"}>
        {children}
      </Text>
      <Box row align="center" gap={3} style={!large && { marginTop: "auto" }}>
        {avatar}
        <Box shrink>
          <Text variant="small" weight="medium">
            {name}
          </Text>
          {role && (
            <Text variant="caption" color="fgMuted">
              {role}
            </Text>
          )}
        </Box>
      </Box>
    </Box>
  );
}
