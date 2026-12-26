import { CheckStrokeIcon, HeartStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Image } from "react-native";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { IconButton } from "@/components/ui/icon-button";
import { KeyValueList } from "@/components/ui/key-value-list";
import { NumberInput } from "@/components/ui/number-input";
import { Rating } from "@/components/ui/rating";
import { Text } from "@/components/ui/text";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Stand-ins for your own pictures. */
const picture = (name: string) => `https://litedesignsystem.vercel.app/demo/${name}.png`;

/** Example content: replace it with your own. */
const content = {
  photos: "Photos of the desk lamp",
  name: "Desk lamp",
  price: "$48.00",
  rating: "4.6 of 5",
  reviews: "128 reviews",
  text: "A warm light that turns to where you need it. The shade is made of recycled steel.",
  color: "Color",
  colors: {
    blue: {
      label: "Blue",
      images: [picture("lamp-blue-1"), picture("lamp-blue-2"), picture("lamp-blue-3")],
    },
    sand: {
      label: "Sand",
      images: [picture("lamp-sand-1"), picture("lamp-sand-2"), picture("lamp-sand-3")],
    },
    green: {
      label: "Green",
      images: [picture("lamp-green-1"), picture("lamp-green-2"), picture("lamp-green-3")],
    },
  } as Record<string, { label: string; images: string[] }>,
  views: ["from the front", "turned to the left", "turned to the right"],
  count: "How many",
  stock: "In stock",
  add: "Add to cart",
  added: "In your cart",
  save: "Save for later",
  delivery: "Free delivery in 2 to 4 days. Send it back within 30 days.",
  facts: "Size and material",
  sizes: [
    { label: "Height", value: "42 cm" },
    { label: "Weight", value: "1.8 kg" },
    { label: "Material", value: "Recycled steel" },
    { label: "Bulb", value: "E27, 8 W, included" },
  ],
  care: "Care",
  careText: "Wipe it with a dry cloth. Unplug it first.",
};

/** One product to buy: photos that follow the color, the price, how many, and one button. */
export function ProductDetail() {
  const [color, setColor] = useState("blue");
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState(false);
  const { label, images } = content.colors[color];
  return (
    <Box w="100%" maxW={960}>
      <Box gap={6}>
        <Carousel key={color} aria-label={content.photos}>
          {images.map((src, i) => (
            <Image
              key={src}
              source={{ uri: src }}
              alt={`${content.name}, ${label.toLowerCase()}, ${content.views[i]}`}
              style={{ width: "100%", aspectRatio: 1, borderRadius: 16 }}
            />
          ))}
        </Carousel>
        <Box shrink gap={4}>
          <Box>
            <Text variant="h4">{content.name}</Text>
            <Box row mt={1} wrap align="center" gap={2}>
              <Rating readOnly value={4.6} size="sm" aria-label={content.rating} />
              <Text variant="caption" color="fgMuted">
                {content.reviews}
              </Text>
            </Box>
          </Box>
          <Box row align="center" gap={3}>
            <Text variant="h5" weight="semibold">
              {content.price}
            </Text>
            <Badge variant="success" self="center">
              {content.stock}
            </Badge>
          </Box>
          <Text variant="small" color="fgMuted">
            {content.text}
          </Text>
          <Box gap={1.5}>
            <Text variant="small" weight="medium">
              {content.color}
            </Text>
            <ToggleGroup
              self="start"
              aria-label={content.color}
              value={color}
              onValueChange={(value) => {
                if (!value) return;
                setColor(value);
                setAdded(false);
              }}
            >
              {Object.entries(content.colors).map(([id, one]) => (
                <ToggleGroupItem key={id} value={id}>
                  {one.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </Box>
          <Box row wrap gap={2}>
            <Box w={112}>
              <NumberInput aria-label={content.count} defaultValue={1} min={1} max={10} />
            </Box>
            <Button flex onPress={() => setAdded(true)}>
              {added && <CheckStrokeIcon />}
              {added ? content.added : content.add}
            </Button>
            <IconButton variant="secondary" aria-label={content.save} aria-pressed={saved} onPress={() => setSaved(!saved)}>
              <HeartStrokeIcon />
            </IconButton>
          </Box>
          <Text variant="caption" color="fgMuted">
            {content.delivery}
          </Text>
          <Accordion collapsible>
            <AccordionItem value="facts">
              <AccordionTrigger>{content.facts}</AccordionTrigger>
              <AccordionContent>
                <KeyValueList items={content.sizes} />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="care">
              <AccordionTrigger>{content.care}</AccordionTrigger>
              <AccordionContent>
                <Text>{content.careText}</Text>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Box>
      </Box>
    </Box>
  );
}
