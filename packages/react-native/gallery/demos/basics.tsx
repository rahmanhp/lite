import { BellStrokeIcon, FolderStrokeIcon, PlusStrokeIcon, MagnifyingStrokeIcon, TrashStrokeIcon, UsersStrokeIcon } from "@liteds/icons-react-native";
import { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Box } from "@/components/ui/box";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/button-group";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { CodeBlock } from "@/components/ui/code-block";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Combobox } from "@/components/ui/combobox";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "@/components/ui/context-menu";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EmptyState, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@/components/ui/empty-state";
import { Field, FieldLabel, FieldMessage } from "@/components/ui/field";
import { FileUpload, FileUploadItem } from "@/components/ui/file-upload";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp";
import { Link } from "@/components/ui/link";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SeparatorLabel } from "@/components/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";
import { Step, Stepper } from "@/components/ui/stepper";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";
import { Toast, ToastAction, ToastBody, ToastDescription, ToastTitle } from "@/components/ui/toast";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

function ToastDemo() {
  const [open, setOpen] = useState(false);
  return (
    <Box align="start">
      <Button variant="secondary" onPress={() => setOpen(true)}>Archive project</Button>
      <Toast open={open} onOpenChange={setOpen} tone="success">
        <ToastBody>
          <ToastTitle>Project archived</ToastTitle>
          <ToastDescription>You can restore it for 30 days.</ToastDescription>
        </ToastBody>
        <ToastAction>Undo</ToastAction>
      </Toast>
    </Box>
  );
}

const CITIES = ["Bandung", "Denpasar", "Jakarta", "Medan", "Semarang", "Surabaya", "Yogyakarta"].map((label) => ({ value: label.toLowerCase(), label }));

export const basics = {
  accordion: () => (
    <Accordion defaultValue="a">
      <AccordionItem value="a">
        <AccordionTrigger>Can I change my plan later?</AccordionTrigger>
        <AccordionContent>Yes. The new price starts with your next invoice.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>Do you offer refunds?</AccordionTrigger>
        <AccordionContent>Within 14 days of your first payment.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  alert: () => (
    <Box gap={3}>
      <Alert>
        <AlertTitle>New version</AlertTitle>
        <AlertDescription>Restart the app to get it.</AlertDescription>
      </Alert>
      <Alert tone="success"><AlertTitle>Changes saved</AlertTitle></Alert>
      <Alert tone="warning"><AlertTitle>Your trial ends in 3 days</AlertTitle></Alert>
      <Alert tone="danger">
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>Check your card and try again.</AlertDescription>
      </Alert>
    </Box>
  ),
  "alert-dialog": () => (
    <AlertDialog>
      <AlertDialogTrigger asChild><Button variant="danger">Delete project</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Delete this project?</AlertDialogTitle>
        <AlertDialogDescription>Its files and history are deleted for everyone. You can’t undo this.</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep project</AlertDialogCancel>
          <AlertDialogAction tone="destructive">Delete project</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  avatar: () => (
    <Box gap={4}>
      <Box row align="center" gap={3}>
        {([24, 32, 40, 56] as const).map((size) => (
          <Avatar key={size} size={size}><AvatarFallback>RH</AvatarFallback></Avatar>
        ))}
        <Avatar size={40}><AvatarFallback><UsersStrokeIcon /></AvatarFallback></Avatar>
      </Box>
      <AvatarGroup>
        <Avatar><AvatarFallback>RH</AvatarFallback></Avatar>
        <Avatar><AvatarFallback>MK</AvatarFallback></Avatar>
        <AvatarGroupCount>+3</AvatarGroupCount>
      </AvatarGroup>
    </Box>
  ),
  badge: () => (
    <Box row wrap gap={2}>
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="success" dot>Active</Badge>
      <Badge variant="warning">Pending</Badge>
      <Badge variant="danger" size="md">Overdue</Badge>
    </Box>
  ),
  button: () => (
    <Box gap={3} align="start">
      <Box row wrap gap={2}>
        <Button>Save changes</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="ghost">Skip</Button>
        <Button variant="danger">Delete</Button>
      </Box>
      <Box row wrap align="center" gap={2}>
        <Button size="sm"><PlusStrokeIcon />New project</Button>
        <Button size="lg">Continue</Button>
        <Button loading>Saving</Button>
        <Button disabled>Save</Button>
      </Box>
    </Box>
  ),
  "button-group": () => (
    <ButtonGroup aria-label="Period">
      <ButtonGroupItem active>Day</ButtonGroupItem>
      <ButtonGroupItem>Week</ButtonGroupItem>
      <ButtonGroupItem>Month</ButtonGroupItem>
    </ButtonGroup>
  ),
  calendar: () => <Calendar mode="range" defaultMonth={new Date(2026, 11, 1)} selected={{ from: new Date(2026, 11, 9), to: new Date(2026, 11, 16) }} />,
  card: () => (
    <Card>
      <CardHeader>
        <CardTitle>Team plan</CardTitle>
        <CardDescription>For up to 10 people</CardDescription>
      </CardHeader>
      <CardContent><Text>$24 a month, billed yearly.</Text></CardContent>
      <CardFooter>
        <Button size="sm">Upgrade</Button>
        <Button size="sm" variant="ghost">Compare plans</Button>
      </CardFooter>
    </Card>
  ),
  checkbox: () => (
    <Box gap={4}>
      <Checkbox defaultChecked>Email me about new comments</Checkbox>
      <Checkbox>Send a weekly summary</Checkbox>
      <Checkbox defaultChecked="indeterminate">All projects</Checkbox>
      <Checkbox disabled>Text messages</Checkbox>
    </Box>
  ),
  "code-block": () => <CodeBlock title="terminal" code="npx expo install @liteds/react-native react-native-svg" copyLabel="Copy code" copiedLabel="Copied" />,
  collapsible: () => (
    <Collapsible defaultOpen>
      <CollapsibleTrigger>Shipping details</CollapsibleTrigger>
      <CollapsibleContent><Text variant="small" color="fgMuted">Arrives between 28 and 30 December.</Text></CollapsibleContent>
    </Collapsible>
  ),
  combobox: () => (
    <Field>
      <FieldLabel>City</FieldLabel>
      <Combobox options={CITIES} placeholder="Search cities" emptyText="No city found." />
    </Field>
  ),
  "context-menu": () => (
    <ContextMenu>
      <ContextMenuTrigger align="center" justify="center" h={120} radius="card" border="lineStrong"><Text variant="small" color="fgMuted">Press and hold</Text></ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>Rename</ContextMenuItem>
        <ContextMenuItem>Duplicate</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem tone="danger">Delete</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
  "date-picker": () => (
    <Field>
      <FieldLabel>Due date</FieldLabel>
      <DatePicker placeholder="Pick a date" defaultValue={new Date(2026, 11, 25)} />
    </Field>
  ),
  dialog: () => (
    <Dialog>
      <DialogTrigger asChild><Button>Rename project</Button></DialogTrigger>
      <DialogContent closeLabel="Close">
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>Everyone in the team sees the new name.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input defaultValue="Website redesign" />
        </Field>
        <DialogFooter>
          <DialogClose asChild><Button variant="secondary" size="sm">Cancel</Button></DialogClose>
          <DialogClose asChild><Button size="sm">Rename</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  "dropdown-menu": () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button variant="secondary">Actions</Button></DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Project</DropdownMenuLabel>
        <DropdownMenuItem><FolderStrokeIcon />Move to folder</DropdownMenuItem>
        <DropdownMenuItem><BellStrokeIcon />Notifications</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger"><TrashStrokeIcon />Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  "empty-state": () => (
    <EmptyState>
      <EmptyStateIcon><FolderStrokeIcon /></EmptyStateIcon>
      <EmptyStateTitle>No projects yet</EmptyStateTitle>
      <EmptyStateDescription>Create your first project to start adding files.</EmptyStateDescription>
      <Button size="sm">New project</Button>
    </EmptyState>
  ),
  field: () => (
    <Field invalid>
      <FieldLabel required>Email</FieldLabel>
      <Input defaultValue="rina@" keyboardType="email-address" />
      <FieldMessage>Enter a full email address.</FieldMessage>
    </Field>
  ),
  "file-upload": () => (
    <FileUpload title="Choose files" hint="PNG, JPG or PDF, up to 10 MB" onPick={() => {}}>
      <FileUploadItem name="contract.pdf" detail="2.4 MB" progress={64} onRemove={() => {}} />
      <FileUploadItem name="logo.png" detail="120 KB" onRemove={() => {}} />
    </FileUpload>
  ),
  "icon-button": () => (
    <Box row gap={2}>
      <IconButton aria-label="Notifications"><BellStrokeIcon /></IconButton>
      <IconButton aria-label="Search" variant="secondary"><MagnifyingStrokeIcon /></IconButton>
      <IconButton aria-label="Add" variant="primary"><PlusStrokeIcon /></IconButton>
    </Box>
  ),
  input: () => (
    <Box gap={3}>
      <Input aria-label="Search" placeholder="Search projects" leadingIcon={<MagnifyingStrokeIcon />} />
      <Input aria-label="Weight" defaultValue="2.5" trailing="kg" keyboardType="decimal-pad" />
      <Input aria-label="Team" defaultValue="Design" disabled />
    </Box>
  ),
  "input-otp": () => (
    <InputOTP maxLength={6} defaultValue="4821" aria-label="Code">
      <InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /></InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup><InputOTPSlot index={3} /><InputOTPSlot index={4} /><InputOTPSlot index={5} /></InputOTPGroup>
    </InputOTP>
  ),
  link: () => (
    <Box gap={3} align="start">
      <Link href="https://litedesignsystem.vercel.app">Read the guide</Link>
      <Text>By signing up you agree to the <Link>terms</Link> and the <Link tone="muted">privacy policy</Link>.</Text>
    </Box>
  ),
  pagination: () => (
    <Pagination aria-label="Pages">
      <PaginationContent>
        <PaginationPrevious aria-label="Previous page" />
        <PaginationLink>1</PaginationLink>
        <PaginationLink isActive>2</PaginationLink>
        <PaginationLink>3</PaginationLink>
        <PaginationEllipsis />
        <PaginationNext aria-label="Next page" />
      </PaginationContent>
    </Pagination>
  ),
  popover: () => (
    <Popover>
      <PopoverTrigger asChild><Button variant="secondary">Share</Button></PopoverTrigger>
      <PopoverContent>
        <Text variant="small" weight="semibold">Share this page</Text>
        <Input aria-label="Email" placeholder="Email" />
        <Button size="sm">Send invite</Button>
      </PopoverContent>
    </Popover>
  ),
  progress: () => (
    <Box gap={5}>
      <Progress label="Uploading 3 files" value={64} />
      <Progress label="Backup" value={100} />
    </Box>
  ),
  "radio-group": () => (
    <RadioGroup defaultValue="all" aria-label="Notify me about">
      <RadioGroupItem value="all">All comments</RadioGroupItem>
      <RadioGroupItem value="mentions">Mentions only</RadioGroupItem>
      <RadioGroupItem value="none">Nothing</RadioGroupItem>
    </RadioGroup>
  ),
  select: () => (
    <Field>
      <FieldLabel>Role</FieldLabel>
      <Select defaultValue="editor">
        <SelectTrigger><SelectValue placeholder="Choose a role" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="viewer">Viewer</SelectItem>
          <SelectItem value="editor">Editor</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  ),
  separator: () => <SeparatorLabel>or</SeparatorLabel>,
  sheet: () => (
    <Sheet>
      <SheetTrigger asChild><Button>Filter</Button></SheetTrigger>
      <SheetContent closeLabel="Close">
        <SheetHeader>
          <SheetTitle>Filter projects</SheetTitle>
          <SheetDescription>Show only the ones you need.</SheetDescription>
        </SheetHeader>
        <Checkbox defaultChecked>Active</Checkbox>
        <Checkbox>Archived</Checkbox>
        <SheetFooter><SheetClose asChild><Button>Show results</Button></SheetClose></SheetFooter>
      </SheetContent>
    </Sheet>
  ),
  skeleton: () => (
    <Box row align="center" gap={3}>
      <Skeleton size={40} radius="full" />
      <Box flex gap={2}><Skeleton h={14} w="60%" /><Skeleton h={14} w="90%" /></Box>
    </Box>
  ),
  slider: () => (
    <Box gap={2}>
      <Slider defaultValue={[40]} thumbLabels={["Volume"]} />
      <Slider defaultValue={[20, 70]} thumbLabels={["Lowest price", "Highest price"]} />
    </Box>
  ),
  spinner: () => <Box row gap={4}><Spinner label="Loading" /><Spinner size={32} color="fgMuted" /></Box>,
  stepper: () => (
    <Stepper>
      <Step index={1} status="done" statusLabel="completed">Cart</Step>
      <Step index={2} status="current">Address</Step>
      <Step index={3} status="upcoming">Payment</Step>
    </Stepper>
  ),
  switch: () => (
    <Box gap={4}>
      <Switch defaultChecked>Push notifications</Switch>
      <Switch>Share usage data</Switch>
      <Switch aria-label="Wi-Fi" defaultChecked />
    </Box>
  ),
  table: () => (
    <Table>
      <TableHeader><TableRow><TableHead flex={2}>Invoice</TableHead><TableHead>Status</TableHead><TableHead textAlign="end">Amount</TableHead></TableRow></TableHeader>
      <TableBody>
        <TableRow><TableCell flex={2}>INV-0042</TableCell><TableCell>Paid</TableCell><TableCell textAlign="end">$240.00</TableCell></TableRow>
        <TableRow><TableCell flex={2}>INV-0043</TableCell><TableCell>Open</TableCell><TableCell textAlign="end">$96.00</TableCell></TableRow>
      </TableBody>
    </Table>
  ),
  tabs: () => (
    <Box gap={6}>
      <Tabs defaultValue="overview">
        <TabsList><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="files">Files</TabsTrigger><TabsTrigger value="people">People</TabsTrigger></TabsList>
        <TabsContent value="overview"><Text variant="small">3 tasks are due this week.</Text></TabsContent>
        <TabsContent value="files"><Text variant="small">12 files.</Text></TabsContent>
      </Tabs>
      <Tabs defaultValue="month">
        <TabsList variant="pill"><TabsTrigger value="month">Monthly</TabsTrigger><TabsTrigger value="year">Yearly</TabsTrigger></TabsList>
      </Tabs>
    </Box>
  ),
  text: () => (
    <Box gap={2}>
      <Text variant="display">Display</Text>
      <Text variant="h1">Heading 1</Text>
      <Text variant="h2">Heading 2</Text>
      <Text variant="h3">Heading 3</Text>
      <Text>Body with <Text weight="semibold">bold</Text> and <Text mono>code</Text>.</Text>
      <Text variant="small" color="fgMuted">Small</Text>
      <Text variant="caption" color="fgMuted">Caption</Text>
    </Box>
  ),
  textarea: () => (
    <Field>
      <FieldLabel>Message</FieldLabel>
      <Textarea placeholder="Tell us what happened" />
      <FieldMessage>We answer within a day.</FieldMessage>
    </Field>
  ),
  toast: ToastDemo,
  toggle: () => <Box row gap={2}><Toggle defaultPressed>Bold</Toggle><Toggle>Italic</Toggle></Box>,
  "toggle-group": () => (
    <ToggleGroup defaultValue="list" aria-label="View">
      <ToggleGroupItem value="list">List</ToggleGroupItem>
      <ToggleGroupItem value="board">Board</ToggleGroupItem>
      <ToggleGroupItem value="calendar">Calendar</ToggleGroupItem>
    </ToggleGroup>
  ),
};
