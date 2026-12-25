/**
 * Every Lite web component, for the live examples on the Components / Web pages. Kept as explicit named imports (not
 * a namespace spread), so client components stay client references. Parts that need functions as props (Data Table,
 * File Upload, Calendar) get a small demo in `live.tsx` instead, and the Rich Text Editor is
 * loaded on demand in `live-inputs.tsx`, because of its library.
 */
import {
  ArchiveStrokeIcon,
  ArrowRightStrokeIcon,
  BellStrokeIcon,
  CalendarStrokeIcon,
  CancelStrokeIcon,
  ChevronLeftStrokeIcon,
  ChevronRightStrokeIcon,
  CopyStrokeIcon,
  DotsThreeHorizontalStrokeIcon,
  DownloadStrokeIcon,
  EditStrokeIcon,
  FileStrokeIcon,
  FilterStrokeIcon,
  FolderStrokeIcon,
  GearStrokeIcon,
  GridFourStrokeIcon,
  HeartSolidIcon,
  HeartStrokeIcon,
  HomeStrokeIcon,
  LinkStrokeIcon,
  ListStrokeIcon,
  MagnifyingStrokeIcon,
  PersonStrokeIcon,
  PlusStrokeIcon,
  ShareStrokeIcon,
  StarStrokeIcon,
  TextAlignCenterStrokeIcon,
  TextAlignLeftStrokeIcon,
  TextAlignRightStrokeIcon,
  TextBoldStrokeIcon,
  TextItalicStrokeIcon,
  TrashStrokeIcon,
  UsersStrokeIcon,
} from "@liteds/icons-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { Alert, AlertTitle, AlertDescription, AlertActions } from "@/components/ui/alert";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "@/components/ui/breadcrumb";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { AreaChart } from "@/components/ui/area-chart";
import { BarChart } from "@/components/ui/bar-chart";
import { DonutChart } from "@/components/ui/donut-chart";
import { Sparkline } from "@/components/ui/sparkline";
import { RadarChart } from "@/components/ui/radar-chart";
import { RadialChart } from "@/components/ui/radial-chart";
import { ScatterChart } from "@/components/ui/scatter-chart";
import { Heatmap } from "@/components/ui/heatmap";
import { FunnelChart } from "@/components/ui/funnel-chart";
import { GaugeChart } from "@/components/ui/gauge-chart";
import { Treemap } from "@/components/ui/treemap";
import { WaterfallChart } from "@/components/ui/waterfall-chart";
import { SankeyChart } from "@/components/ui/sankey-chart";
import { CandlestickChart } from "@/components/ui/candlestick-chart";
import { BulletChart } from "@/components/ui/bullet-chart";
import { BoxPlot } from "@/components/ui/box-plot";
import { Chart } from "@/components/ui/chart";
import { Checkbox } from "@/components/ui/checkbox";
import { CopyButton, CodeBlock } from "@/components/ui/code-block";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { Combobox } from "@/components/ui/combobox";
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandSeparator, CommandShortcut } from "@/components/ui/command";
import { ContextMenu, ContextMenuTrigger, ContextMenuGroup, ContextMenuContent, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut } from "@/components/ui/context-menu";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog, DialogTrigger, DialogClose, DialogPortal, DialogOverlay, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuGroup, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut } from "@/components/ui/dropdown-menu";
import { EmptyState, EmptyStateIcon, EmptyStateTitle, EmptyStateDescription } from "@/components/ui/empty-state";
import { Field, FieldLabel, FieldControl, FieldMessage } from "@/components/ui/field";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card";
import { IconButton } from "@/components/ui/icon-button";
import { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from "@/components/ui/input-otp";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { Link } from "@/components/ui/link";
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink, NavigationMenuCard } from "@/components/ui/navigation-menu";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from "@/components/ui/pagination";
import { Popover, PopoverTrigger, PopoverAnchor, PopoverClose, PopoverContent } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectItem, SelectLabel, SelectSeparator } from "@/components/ui/select";
import { Separator, SeparatorLabel } from "@/components/ui/separator";
import { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Sidebar, SidebarItem, SidebarLabel } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { Stepper, Step } from "@/components/ui/stepper";
import { Switch } from "@/components/ui/switch";
import { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToastProvider, ToastViewport, Toast, ToastBody, ToastTitle, ToastDescription, ToastAction, ToastClose } from "@/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Toggle } from "@/components/ui/toggle";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Approval } from "@/components/ui/approval";
import { Attachment } from "@/components/ui/attachment";
import { BranchSwitcher } from "@/components/ui/branch-switcher";
import { ClarifyingQuestion } from "@/components/ui/clarifying-question";
import { ContextMeter } from "@/components/ui/context-meter";
import { Conversation } from "@/components/ui/conversation";
import { ConversationList } from "@/components/ui/conversation-list";
import { AssistantMark, Message } from "@/components/ui/message";
import { MessageActions } from "@/components/ui/message-actions";
import { ModelPicker } from "@/components/ui/model-picker";
import { PromptInput } from "@/components/ui/prompt-input";
import { Reasoning } from "@/components/ui/reasoning";
import { SourceList, SourceMark, Sources } from "@/components/ui/sources";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { ToolCall } from "@/components/ui/tool-call";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { Plan } from "@/components/ui/plan";
import { TaskList } from "@/components/ui/task-list";
import { Checkpoint } from "@/components/ui/checkpoint";
import { AgentCard } from "@/components/ui/agent-card";
import { SubagentTree } from "@/components/ui/subagent-tree";
import { RunTimeline } from "@/components/ui/run-timeline";
import { ArtifactPanel } from "@/components/ui/artifact-panel";
import { DiffViewer } from "@/components/ui/diff-viewer";
import { Terminal } from "@/components/ui/terminal";
import { StackTrace } from "@/components/ui/stack-trace";
import { TestResults } from "@/components/ui/test-results";
import { WebPreview } from "@/components/ui/web-preview";
import { VoiceInput } from "@/components/ui/voice-input";
import { Transcript } from "@/components/ui/transcript";
import { ImageGeneration } from "@/components/ui/image-generation";
import { SpeedDial } from "@/components/ui/speed-dial";
import { ActionBar } from "@/components/ui/action-bar";
import { FloatingToolbar, FloatingToolbarButton, FloatingToolbarSeparator } from "@/components/ui/floating-toolbar";
import { HoldToConfirm } from "@/components/ui/hold-to-confirm";
import { SwipeToConfirm } from "@/components/ui/swipe-to-confirm";
import { SwipeRow } from "@/components/ui/swipe-row";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { FilterBuilder } from "@/components/ui/filter-builder";
import { ImageCropper } from "@/components/ui/image-cropper";
import { NotificationList, NotificationCenter } from "@/components/ui/notification-center";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { UsageMeter } from "@/components/ui/usage-meter";
import { Countdown } from "@/components/ui/countdown";
import { Lightbox } from "@/components/ui/lightbox";
import { Coachmark } from "@/components/ui/coachmark";
import { PageHeader, PageHeaderMeta, PageHeaderBack } from "@/components/ui/page-header";
import { TreeView } from "@/components/ui/tree-view";
import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";
import { Dock, DockItem, DockSeparator } from "@/components/ui/dock";
import { ScrollProgress, ScrollToTop } from "@/components/ui/scroll-progress";
import { GradientText } from "@/components/ui/gradient-text";
import { RippleButton } from "@/components/ui/ripple-button";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { SplitButton } from "@/components/ui/split-button";
import { NumberInput } from "@/components/ui/number-input";
import { PasswordInput } from "@/components/ui/password-input";
import { SearchInput } from "@/components/ui/search-input";
import { TagInput } from "@/components/ui/tag-input";
import { PhoneInput } from "@/components/ui/phone-input";
import { CurrencyInput } from "@/components/ui/currency-input";
import { MentionInput } from "@/components/ui/mention-input";
import { TimePicker } from "@/components/ui/time-picker";
import { ColorPanel, ColorPicker } from "@/components/ui/color-picker";
import { PeoplePicker } from "@/components/ui/people-picker";
import { CountryPicker } from "@/components/ui/country-picker";
import { Rating } from "@/components/ui/rating";
import { InlineEdit } from "@/components/ui/inline-edit";
import { CopyField } from "@/components/ui/copy-field";
import { SignaturePad } from "@/components/ui/signature-pad";
import { CheckboxTree } from "@/components/ui/checkbox-tree";
import { TransferList } from "@/components/ui/transfer-list";
import { FilterChip, FilterChipMenu, FilterChips } from "@/components/ui/filter-chips";
import { Poll } from "@/components/ui/poll";
import { Keypad } from "@/components/ui/keypad";

/** Queue, Voice Orb and Workflow Canvas are left out: their libraries load only with their demos (live-agents.tsx). */
export const UI_COMPONENTS = {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
  Alert,
  AlertTitle,
  AlertDescription,
  AlertActions,
  AspectRatio,
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  Badge,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
  ButtonGroup,
  ButtonGroupItem,
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Chart,
  AreaChart,
  BarChart,
  DonutChart,
  Sparkline,
  RadarChart,
  RadialChart,
  ScatterChart,
  Heatmap,
  FunnelChart,
  GaugeChart,
  Treemap,
  WaterfallChart,
  SankeyChart,
  CandlestickChart,
  BulletChart,
  BoxPlot,
  Checkbox,
  CopyButton,
  CodeBlock,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  Combobox,
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuGroup,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  DatePicker,
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  EmptyState,
  EmptyStateIcon,
  EmptyStateTitle,
  EmptyStateDescription,
  Field,
  FieldLabel,
  FieldControl,
  FieldMessage,
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
  IconButton,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
  Input,
  Kbd,
  Label,
  Link,
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  NavigationMenuCard,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
  Popover,
  PopoverTrigger,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  Progress,
  RadioGroup,
  RadioGroupItem,
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
  ScrollArea,
  ScrollBar,
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  Separator,
  SeparatorLabel,
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  Sidebar,
  SidebarItem,
  SidebarLabel,
  Skeleton,
  Slider,
  Spinner,
  Stepper,
  StepperStep: Step,
  Switch,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Textarea,
  ToastProvider,
  ToastViewport,
  Toast,
  ToastBody,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
  ToggleGroup,
  ToggleGroupItem,
  Toggle,
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  Approval,
  Attachment,
  BranchSwitcher,
  ClarifyingQuestion,
  ContextMeter,
  Conversation,
  ConversationList,
  AssistantMark,
  Message,
  MessageActions,
  ModelPicker,
  PromptInput,
  Reasoning,
  SourceList,
  SourceMark,
  Sources,
  Suggestion,
  Suggestions,
  ToolCall,
  TypingIndicator,
  Plan,
  TaskList,
  Checkpoint,
  AgentCard,
  SubagentTree,
  RunTimeline,
  ArtifactPanel,
  DiffViewer,
  Terminal,
  StackTrace,
  TestResults,
  WebPreview,
  VoiceInput,
  Transcript,
  ImageGeneration,
  SplitButton,
  NumberInput,
  PasswordInput,
  SearchInput,
  TagInput,
  PhoneInput,
  CurrencyInput,
  MentionInput,
  TimePicker,
  ColorPanel,
  ColorPicker,
  PeoplePicker,
  CountryPicker,
  Rating,
  InlineEdit,
  CopyField,
  SignaturePad,
  CheckboxTree,
  TransferList,
  FilterChip,
  FilterChipMenu,
  FilterChips,
  Poll,
  Keypad,
  SpeedDial,
  ActionBar,
  FloatingToolbar,
  FloatingToolbarButton,
  FloatingToolbarSeparator,
  HoldToConfirm,
  SwipeToConfirm,
  SwipeRow,
  ThemeToggle,
  FilterBuilder,
  ImageCropper,
  NotificationList,
  NotificationCenter,
  StatusIndicator,
  UsageMeter,
  Countdown,
  Lightbox,
  Coachmark,
  PageHeader,
  PageHeaderMeta,
  PageHeaderBack,
  TreeView,
  BottomTabBar,
  BottomTabBarItem,
  Dock,
  DockItem,
  DockSeparator,
  ScrollProgress,
  ScrollToTop,
  GradientText,
  RippleButton,
  ShimmerButton,
};

/** Lite Icons used inside the live examples, named as in the MDX (`<PlusIcon />`). */
export const DOC_ICONS = {
  PlusIcon: PlusStrokeIcon,
  StarIcon: StarStrokeIcon,
  HeartIcon: HeartStrokeIcon,
  HeartSolidIcon,
  ArrowRightIcon: ArrowRightStrokeIcon,
  SearchIcon: MagnifyingStrokeIcon,
  BoldIcon: TextBoldStrokeIcon,
  ItalicIcon: TextItalicStrokeIcon,
  AlignLeftIcon: TextAlignLeftStrokeIcon,
  AlignCenterIcon: TextAlignCenterStrokeIcon,
  AlignRightIcon: TextAlignRightStrokeIcon,
  MoreIcon: DotsThreeHorizontalStrokeIcon,
  EditIcon: EditStrokeIcon,
  CopyIcon: CopyStrokeIcon,
  ShareIcon: ShareStrokeIcon,
  TrashIcon: TrashStrokeIcon,
  ArchiveIcon: ArchiveStrokeIcon,
  LinkIcon: LinkStrokeIcon,
  CloseIcon: CancelStrokeIcon,
  FileIcon: FileStrokeIcon,
  FolderIcon: FolderStrokeIcon,
  HomeIcon: HomeStrokeIcon,
  UsersIcon: UsersStrokeIcon,
  SettingsIcon: GearStrokeIcon,
  PersonIcon: PersonStrokeIcon,
  DownloadIcon: DownloadStrokeIcon,
  BellIcon: BellStrokeIcon,
  FilterIcon: FilterStrokeIcon,
  ListIcon: ListStrokeIcon,
  GridIcon: GridFourStrokeIcon,
  CalendarIcon: CalendarStrokeIcon,
  ChevronLeftIcon: ChevronLeftStrokeIcon,
  ChevronRightIcon: ChevronRightStrokeIcon,
};
