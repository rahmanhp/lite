import {
  ArchiveStrokeIcon,
  BellStrokeIcon,
  CalendarStrokeIcon,
  FileTextStrokeIcon,
  FolderOpenStrokeIcon,
  FolderStrokeIcon,
  HouseSolidIcon,
  HouseStrokeIcon,
  ImageStrokeIcon,
  MagnifyingStrokeIcon,
  MicrophoneStrokeIcon,
  ShoppingBagStrokeIcon,
  TrashStrokeIcon,
  PersonStrokeIcon,
} from "@liteds/icons-react-native";
import { useRef, useState, type ComponentRef } from "react";
import { Image, ScrollView } from "react-native";
import { ActionBar } from "@/components/ui/action-bar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Coachmark } from "@/components/ui/coachmark";
import { Countdown } from "@/components/ui/countdown";
import { FilterBuilder, type FilterGroup } from "@/components/ui/filter-builder";
import { HoldToConfirm } from "@/components/ui/hold-to-confirm";
import { ImageCropper } from "@/components/ui/image-cropper";
import { Lightbox } from "@/components/ui/lightbox";
import { MorphingDialog, MorphingDialogBody, MorphingDialogContent, MorphingDialogTitle, MorphingDialogTrigger } from "@/components/ui/morphing-dialog";
import { NotificationCenter, NotificationList, type NotificationEntry } from "@/components/ui/notification-center";
import { PageHeader, PageHeaderBack, PageHeaderMeta } from "@/components/ui/page-header";
import { Pressable } from "@/components/ui/pressable";
import { ScrollProgress, ScrollToTop, useScrollProgress } from "@/components/ui/scroll-progress";
import { SpeedDial } from "@/components/ui/speed-dial";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { SwipeRow } from "@/components/ui/swipe-row";
import { SwipeToConfirm } from "@/components/ui/swipe-to-confirm";
import { Text } from "@/components/ui/text";
import { ThemeToggle, type ThemeChoice } from "@/components/ui/theme-toggle";
import { TreeView } from "@/components/ui/tree-view";
import { UsageMeter } from "@/components/ui/usage-meter";
import { PICTURE } from "./agents";

const folder = (open: boolean) => (open ? <FolderOpenStrokeIcon /> : <FolderStrokeIcon />);
const file = <FileTextStrokeIcon />;
const FILES = [
  { id: "src", label: "src", icon: folder, children: [{ id: "components", label: "components", icon: folder, children: [{ id: "button", label: "button.tsx", icon: file }, { id: "dialog", label: "dialog.tsx", icon: file }] }] },
  { id: "public", label: "public", icon: folder, detail: "12", children: [{ id: "logo", label: "logo.svg", icon: file }] },
  { id: "readme", label: "README.md", icon: file },
];
const PICTURES = ["The first light of the day.", "Clear sky, just after lunch.", "The last sun behind the hills."].map((caption, i) => ({ src: PICTURE, alt: `Hills ${i + 1}`, caption }));
const FILTERS: FilterGroup = {
  id: "root",
  match: "all",
  rules: [
    { id: "r1", field: "status", operator: "is", value: "open" },
    { id: "g1", match: "any", rules: [{ id: "r3", field: "name", operator: "contains", value: "Studio" }, { id: "r4", field: "due", operator: "before", value: "2027-01-31" }] },
  ],
};

function TabsDemo() {
  const [open, setOpen] = useState("Home");
  const tab = (label: string, icon: React.ReactNode, more = {}) => <BottomTabBarItem label={label} icon={icon} active={open === label} onPress={() => setOpen(label)} {...more} />;
  return (
    <BottomTabBar aria-label="Main">
      {tab("Home", <HouseStrokeIcon />, { activeIcon: <HouseSolidIcon /> })}
      {tab("Search", <MagnifyingStrokeIcon />)}
      {tab("Orders", <ShoppingBagStrokeIcon />, { badge: 2, badgeLabel: "2 new orders" })}
      {tab("Profile", <PersonStrokeIcon />, { badge: true, badgeLabel: "New" })}
    </BottomTabBar>
  );
}

function LightboxDemo() {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <Box row gap={2}>
      {PICTURES.map((picture, i) => (
        <Pressable key={picture.alt} aria-label={`Open ${picture.alt}`} onPress={() => setIndex(i)}>
          <Image source={{ uri: picture.src }} alt="" style={{ width: 100, height: 72, borderRadius: 8 }} />
        </Pressable>
      ))}
      <Lightbox images={PICTURES} index={index} onIndexChange={setIndex} />
    </Box>
  );
}

function CoachmarkDemo() {
  const [open, setOpen] = useState(false);
  const search = useRef(null);
  const create = useRef(null);
  return (
    <Box row gap={2}>
      <Button ref={search} variant="secondary">
        Search
      </Button>
      <Button ref={create} variant="secondary">
        New project
      </Button>
      <Button onPress={() => setOpen(true)}>Start the tour</Button>
      <Coachmark
        open={open}
        onOpenChange={setOpen}
        steps={[
          { target: search, title: "Find anything", description: "Search looks through projects, files and people." },
          { target: create, title: "Start here", description: "A project holds your files, tasks and notes in one place." },
        ]}
      />
    </Box>
  );
}

const face = (initials: string) => (
  <Avatar>
    <AvatarFallback>{initials}</AvatarFallback>
  </Avatar>
);
function NotificationsDemo() {
  const [items, setItems] = useState<NotificationEntry[]>([
    { id: "1", media: face("AP"), title: "Ayu Pratama left a comment", description: "The new header looks great on phones. Can we make the logo a little smaller?", time: "5 min ago", unread: true },
    {
      id: "2",
      media: face("BS"),
      title: "Budi Santoso invited you to Mobile app",
      time: "1 hour ago",
      unread: true,
      actions: (
        <>
          <Button size="sm">Accept</Button>
          <Button size="sm" variant="secondary">
            Decline
          </Button>
        </>
      ),
    },
    { id: "3", media: face("CL"), title: "Citra Lestari finished Pricing page", time: "Yesterday" },
  ]);
  const read = (id?: string) => setItems(items.map((item) => (id === undefined || item.id === id ? { ...item, unread: false } : item)));
  const list = { items, onSelect: read, onMarkAllRead: () => read() };
  return (
    <Box gap={3}>
      <NotificationCenter {...list} />
      <NotificationList {...list} radius="card" border />
    </Box>
  );
}

function ActionBarDemo() {
  const [picked, setPicked] = useState(["Invoice 1042"]);
  return (
    <Box gap={3}>
      {["Invoice 1042", "Invoice 1043"].map((title) => (
        <Checkbox key={title} checked={picked.includes(title)} onCheckedChange={(on) => setPicked(on ? [...picked, title] : picked.filter((other) => other !== title))}>
          {title}
        </Checkbox>
      ))}
      <ActionBar position="static" count={picked.length} onClear={() => setPicked([])}>
        <Button size="sm" variant="ghost">
          <ArchiveStrokeIcon />
          Archive
        </Button>
        <Button size="sm" variant="ghost">
          Download
        </Button>
      </ActionBar>
    </Box>
  );
}

function ScrollDemo() {
  const { progress, scrollProps } = useScrollProgress();
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  return (
    <Box radius="card" border style={{ overflow: "hidden" }}>
      <ScrollProgress progress={progress} />
      <ScrollView ref={list} nestedScrollEnabled style={{ height: 160 }} contentContainerStyle={{ padding: 16, gap: 12 }} {...scrollProps}>
        {Array.from({ length: 8 }, (_, i) => (
          <Text key={i}>A project holds your files, tasks and notes in one place. Invite people by email.</Text>
        ))}
      </ScrollView>
      <ScrollToTop progress={progress} onPress={() => list.current?.scrollTo({ y: 0 })} style={{ position: "absolute", right: 12, bottom: 12 }} />
    </Box>
  );
}

function FilterDemo() {
  const [value, setValue] = useState(FILTERS);
  return (
    <FilterBuilder
      value={value}
      onValueChange={setValue}
      fields={[
        { id: "name", label: "Name", type: "text" },
        { id: "status", label: "Status", type: "select", options: [{ value: "open", label: "Open" }, { value: "done", label: "Done" }] },
        { id: "due", label: "Due date", type: "date" },
      ]}
    />
  );
}

function ThemeDemo() {
  const [theme, setTheme] = useState<ThemeChoice>("system");
  return (
    <Box row wrap align="center" gap={3}>
      <ThemeToggle value={theme} onValueChange={setTheme} />
      <ThemeToggle variant="segmented" value={theme} onValueChange={setTheme} />
      <ThemeToggle variant="segmented" size="sm" showLabels value={theme} onValueChange={setTheme} />
    </Box>
  );
}

export const navigation = {
  "tree-view": () => <TreeView aria-label="Project files" items={FILES} defaultExpanded={["src", "components"]} defaultValue="button" />,
  "bottom-tab-bar": TabsDemo,
  "page-header": () => (
    <PageHeader
      nav={<PageHeaderBack>All projects</PageHeaderBack>}
      title="Website redesign"
      status={
        <Badge variant="success" dot>
          On track
        </Badge>
      }
      description="New pages for the launch in March, with one design for phones and computers."
      meta={
        <>
          <PageHeaderMeta>
            <CalendarStrokeIcon />
            Due 14 March
          </PageHeaderMeta>
          <PageHeaderMeta>
            <PersonStrokeIcon />5 people
          </PageHeaderMeta>
        </>
      }
      actions={
        <>
          <Button size="sm" variant="secondary">
            Share
          </Button>
          <Button size="sm">New task</Button>
        </>
      }
    />
  ),
  lightbox: LightboxDemo,
  coachmark: CoachmarkDemo,
  "notification-center": NotificationsDemo,
  "speed-dial": () => (
    <Box h={72}>
      <SpeedDial
        aria-label="Create"
        actions={[
          { label: "New note", icon: <FileTextStrokeIcon /> },
          { label: "Upload a photo", icon: <ImageStrokeIcon /> },
          { label: "Record audio", icon: <MicrophoneStrokeIcon /> },
        ]}
      />
    </Box>
  ),
  "action-bar": ActionBarDemo,
  "morphing-dialog": () => (
    <MorphingDialog>
      <MorphingDialogTrigger w={180}>
        <Image source={{ uri: PICTURE }} alt="" style={{ height: 100 }} />
        <Box p={3}>
          <Text weight="medium">Hills at dawn</Text>
          <Text variant="caption" color="fgMuted">
            Dieng, Central Java
          </Text>
        </Box>
      </MorphingDialogTrigger>
      <MorphingDialogContent>
        <Image source={{ uri: PICTURE }} alt="" style={{ height: 220 }} />
        <Box p={5} gap={3}>
          <MorphingDialogTitle>Hills at dawn</MorphingDialogTitle>
          <MorphingDialogBody gap={4}>
            <Text color="fgMuted">Leave before four in the morning to be up there for the first light. It is cold, so bring a jacket.</Text>
            <Button>Save this place</Button>
          </MorphingDialogBody>
        </Box>
      </MorphingDialogContent>
    </MorphingDialog>
  ),
  "hold-to-confirm": () => (
    <Box row gap={3}>
      <HoldToConfirm icon={<TrashStrokeIcon />} onConfirm={() => {}}>
        Hold to delete
      </HoldToConfirm>
      <HoldToConfirm tone="primary" onConfirm={() => {}}>
        Hold to publish
      </HoldToConfirm>
    </Box>
  ),
  "swipe-to-confirm": () => (
    <Box gap={3}>
      <SwipeToConfirm label="Swipe to pay $24.00" onConfirm={() => new Promise<void>((resolve) => setTimeout(() => resolve(), 1000))} />
      <SwipeToConfirm label="Add a card first" disabled onConfirm={() => {}} />
    </Box>
  ),
  "swipe-row": () => (
    <Box radius="card" border style={{ overflow: "hidden" }}>
      <SwipeRow leading={[{ label: "Read", icon: <BellStrokeIcon />, tone: "primary", onSelect: () => {} }]} trailing={[{ label: "Archive", icon: <ArchiveStrokeIcon />, onSelect: () => {} }, { label: "Delete", icon: <TrashStrokeIcon />, tone: "danger", onSelect: () => {} }]}>
        <Box p={4} gap={0.5} accessible>
          <Text weight="medium">Ayu Pratama</Text>
          <Text variant="small" color="fgMuted">
            The new header is ready to check
          </Text>
        </Box>
      </SwipeRow>
    </Box>
  ),
  "usage-meter": () => (
    <Box gap={5}>
      <UsageMeter label="Storage" used={48} limit={100} format={(n) => `${n} GB`} parts={[{ label: "Photos", value: 28 }, { label: "Files", value: 14 }, { label: "Mail", value: 6 }]} />
      <UsageMeter label="Messages" used={920} limit={1000} note="Starts again on 1 January" action={<Button size="sm">Upgrade</Button>} />
      <UsageMeter label="Seats" used={12} limit={10} />
    </Box>
  ),
  countdown: () => {
    const [to] = useState(() => Date.now() + 200_000_000);
    return (
      <Box gap={3}>
        <Countdown to={to} />
        <Countdown to={to} units={["minutes", "seconds"]} variant="inline" />
      </Box>
    );
  },
  "status-indicator": () => (
    <Box row wrap gap={4}>
      <StatusIndicator tone="success" pulse>
        Online
      </StatusIndicator>
      <StatusIndicator tone="warning">Slow</StatusIndicator>
      <StatusIndicator tone="danger">Down</StatusIndicator>
      <StatusIndicator>Offline</StatusIndicator>
    </Box>
  ),
  "scroll-progress": ScrollDemo,
  "filter-builder": FilterDemo,
  "theme-toggle": ThemeDemo,
  "image-cropper": () => (
    <Box gap={3}>
      <ImageCropper src={PICTURE} aspect={16 / 9} />
      <Box w={200}>
        <ImageCropper src={PICTURE} round />
      </Box>
    </Box>
  ),
};
