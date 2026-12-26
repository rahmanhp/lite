import { Image } from "react-native";
import { Box } from "@/components/ui/box";
import { MorphingDialog, MorphingDialogBody, MorphingDialogContent, MorphingDialogTitle, MorphingDialogTrigger } from "@/components/ui/morphing-dialog";
import { Text } from "@/components/ui/text";

<MorphingDialog>
  <MorphingDialogTrigger>
    <Image source={{ uri: src }} alt="" style={{ height: 100 }} />
    <Box p={3}>
      <Text>Hills at dawn</Text>
    </Box>
  </MorphingDialogTrigger>
  <MorphingDialogContent>
    <Image source={{ uri: src }} alt="" style={{ height: 220 }} />
    <Box p={4} gap={2}>
      <MorphingDialogTitle>Hills at dawn</MorphingDialogTitle>
      <MorphingDialogBody>
        <Text>Dieng, Central Java</Text>
      </MorphingDialogBody>
    </Box>
  </MorphingDialogContent>
</MorphingDialog>
