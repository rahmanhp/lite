import type { PlatformId } from "@/lib/platforms";
import type { DocPage } from "./nav";

/**
 * The pages of the components of each platform, in sidebar order inside their category (`categories.ts` says which one).
 * Each has an MDX file, `components/<platform>/<slug>.mdx`. React Native has no list of its own: it takes the names and
 * descriptions of the Web components it has.
 */
export const COMPONENTS: Record<Exclude<PlatformId, "react-native">, Omit<DocPage, "ready" | "pages">[]> = {
  web: [
    {
      slug: "button",
      figma: "236:21290",
      label: "Button",
      description: "Buttons start an action: save, send, open or delete. Use one primary button per view and keep the rest quieter.",
    },
    {
      slug: "icon-button",
      label: "Icon button",
      description: "An icon button runs an action with an icon alone, in toolbars and dense rows. It always has an accessible name.",
    },
    {
      slug: "toggle",
      label: "Toggle",
      description: "A toggle is a button that stays on or off, such as Bold or Favorite. It shows its state with a filled look.",
    },
    {
      slug: "toggle-group",
      label: "Toggle group",
      description: "A toggle group is a set of toggles where one or more can be on, such as a view switcher or text alignment.",
    },
    {
      slug: "button-group",
      label: "Button group",
      description: "A button group joins related buttons into one control, such as Day, Week and Month, so they read as a set.",
    },
    {
      slug: "split-button",
      label: "Split button",
      description: "A split button runs the usual action in one press and keeps other ways to do it in a menu next to it.",
    },
    {
      slug: "link",
      label: "Link",
      description: "Links take people to another page or place. Use them for navigation, and buttons for actions.",
    },
    {
      slug: "speed-dial",
      label: "Speed dial",
      description: "A speed dial is one round button that opens a few ways to start something, such as a note, a photo or a recording.",
    },
    {
      slug: "action-bar",
      label: "Action bar",
      description: "An action bar shows what people can do with the rows or files they selected, and goes away with the selection.",
    },
    {
      slug: "floating-toolbar",
      label: "Floating toolbar",
      description: "A floating toolbar brings tools to the text people select, such as Bold, a link or a comment.",
    },
    {
      slug: "hold-to-confirm",
      label: "Hold to confirm",
      description: "Hold to confirm is a button that needs a long press, for something that can't be undone.",
    },
    {
      slug: "swipe-to-confirm",
      label: "Swipe to confirm",
      description: "Swipe to confirm is a handle that people pull across to say yes, such as to a payment on a phone.",
    },
    {
      slug: "swipe-row",
      label: "Swipe row",
      description: "A swipe row is a list row with actions behind it, such as Archive and Delete, that show when people swipe.",
    },
    {
      slug: "theme-toggle",
      label: "Theme toggle",
      description: "A theme toggle switches a site between Light and Dark, or lets it follow the device.",
    },
    {
      slug: "input",
      label: "Input",
      description: "An input takes one line of text: a name, an email, a search. Pair it with a visible label.",
    },
    {
      slug: "textarea",
      label: "Textarea",
      description: "A textarea takes longer text over several lines, such as a message, a bio or a note.",
    },
    {
      slug: "select",
      label: "Select",
      description: "A select lets people pick one option from a short list that they open from a field.",
    },
    {
      slug: "combobox",
      label: "Combobox",
      description: "A combobox is a select with a search field, for long lists such as countries or people.",
    },
    {
      slug: "checkbox",
      label: "Checkbox",
      description: "A checkbox turns one option on or off, or picks several options from a list.",
    },
    {
      slug: "radio-group",
      label: "Radio group",
      description: "A radio group lets people pick exactly one option from a small set they can see at once.",
    },
    {
      slug: "switch",
      label: "Switch",
      description: "A switch turns a setting on or off right away, without a save button.",
    },
    {
      slug: "slider",
      label: "Slider",
      description: "A slider picks a value or a range from a scale by dragging, such as volume or a price range.",
    },
    {
      slug: "date-picker",
      label: "Date picker",
      description: "A date picker picks a day or a range of days from a calendar that opens from a field.",
    },
    {
      slug: "input-otp",
      label: "Input OTP",
      description: "An OTP input takes a short one-time code, one digit per box, for sign-in and verification.",
    },
    {
      slug: "file-upload",
      label: "File upload",
      description: "A file upload takes files by drag and drop or from a file picker, and lists them with progress.",
    },
    {
      slug: "label",
      label: "Label",
      description: "A label names a form control. Clicking it focuses the control, and it can mark the field as required.",
    },
    {
      slug: "field",
      label: "Field",
      description: "A field puts a label, a control and a help or error message together, with the right links between them.",
    },
    {
      slug: "number-input",
      label: "Number input",
      description: "A number input takes an amount that people often change by one, such as a quantity or a number of guests.",
    },
    {
      slug: "password-input",
      label: "Password input",
      description: "A password input hides what people type, lets them check it, and says what a new password needs.",
    },
    {
      slug: "search-input",
      label: "Search input",
      description: "A search input finds things on a page or a site. It empties with one press and can be reached with a key.",
    },
    {
      slug: "tag-input",
      label: "Tag input",
      description: "A tag input takes several short values in one field, such as labels, skills or email addresses.",
    },
    {
      slug: "phone-input",
      label: "Phone input",
      description: "A phone input takes a number with its country, groups the digits, and always gives you the full number.",
    },
    {
      slug: "currency-input",
      label: "Currency input",
      description: "A currency input takes an amount of money and writes it the way people in that country do.",
    },
    {
      slug: "mention-input",
      label: "Mention input",
      description: "A mention input is a text box where an @ brings up people, so a comment reaches the right one.",
    },
    {
      slug: "rich-text-editor",
      label: "Rich text editor",
      description: "A rich text editor takes text with headings, lists, links and emphasis, for posts, notes and descriptions.",
    },
    {
      slug: "time-picker",
      label: "Time picker",
      description: "A time picker takes a time of day. People type it, change it with the arrow keys, or choose it from columns.",
    },
    {
      slug: "color-picker",
      label: "Color picker",
      description: "A color picker lets people choose a color by eye, by code, or from the colors you offer.",
    },
    {
      slug: "emoji-picker",
      label: "Emoji picker",
      description: "An emoji picker finds an emoji by name or by group, for reactions, messages and icons.",
    },
    {
      slug: "people-picker",
      label: "People picker",
      description: "A people picker chooses the people to assign, invite or share with, each with a picture and a name.",
    },
    {
      slug: "country-picker",
      label: "Country picker",
      description: "A country picker chooses a country or region from the full list, with its flag and a search.",
    },
    {
      slug: "rating",
      label: "Rating",
      description: "A rating asks for a score from one to five, or shows the average of many.",
    },
    {
      slug: "inline-edit",
      label: "Inline edit",
      description: "Inline edit is text that turns into a field when people press it, so a name can change where it stands.",
    },
    {
      slug: "copy-field",
      label: "Copy field",
      description: "A copy field shows text people take somewhere else, such as a link or an API key, with a button to copy it.",
    },
    {
      slug: "signature-pad",
      label: "Signature pad",
      description: "A signature pad takes a signature, drawn with a finger, a pen or a mouse, or typed as a name.",
    },
    {
      slug: "keypad",
      label: "Keypad",
      description: "A keypad is a set of big number keys for a PIN or an amount, on a phone, a kiosk or a till.",
    },
    {
      slug: "checkbox-tree",
      label: "Checkbox tree",
      description: "A checkbox tree chooses from options in groups, such as folders, permissions or categories.",
    },
    {
      slug: "transfer-list",
      label: "Transfer list",
      description: "A transfer list moves items between two lists, so people see what is chosen and what is left.",
    },
    {
      slug: "filter-chips",
      label: "Filter chips",
      description: "Filter chips narrow a list with one press each, and always show which filters are on.",
    },
    {
      slug: "poll",
      label: "Poll",
      description: "A poll asks a group one question and shows how everyone voted.",
    },
    {
      slug: "filter-builder",
      label: "Filter builder",
      description: "A filter builder lets people put together their own conditions, joined by all or any, to narrow a long list.",
    },
    {
      slug: "image-cropper",
      label: "Image cropper",
      description: "An image cropper chooses the part of a picture to use, for a profile photo or a cover.",
    },
    {
      slug: "alert",
      label: "Alert",
      description: "An alert shows a message inside the page: information, success, a warning or an error.",
    },
    {
      slug: "toast",
      label: "Toast",
      description: "A toast confirms an action for a few seconds in a corner of the screen, with an optional undo.",
    },
    {
      slug: "progress",
      label: "Progress",
      description: "A progress bar shows how much of a task is done, such as an upload or a setup.",
    },
    {
      slug: "spinner",
      label: "Spinner",
      description: "A spinner shows that something is loading when the time it takes is short or unknown.",
    },
    {
      slug: "skeleton",
      label: "Skeleton",
      description: "A skeleton holds the shape of content while it loads, so the page does not jump when it arrives.",
    },
    {
      slug: "badge",
      label: "Badge",
      description: "A badge is a short label for a status, a count or a category, such as Paid or New.",
    },
    {
      slug: "empty-state",
      label: "Empty state",
      description: "An empty state explains why a view has nothing to show yet and gives the next step.",
    },
    {
      slug: "notification-center",
      label: "Notification center",
      description: "A notification center is a bell that counts what is new and opens the list of messages.",
    },
    {
      slug: "status-indicator",
      label: "Status indicator",
      description: "A status indicator is a dot with a word that says how something is right now, such as Online or Down.",
    },
    {
      slug: "usage-meter",
      label: "Usage meter",
      description: "A usage meter shows how much of a limit is used, such as storage, seats or messages, and warns near the end.",
    },
    {
      slug: "countdown",
      label: "Countdown",
      description: "A countdown shows the time left until a moment, such as a launch, the end of a sale or a code that runs out.",
    },
    {
      slug: "dialog",
      label: "Dialog",
      description: "A dialog opens on top of the page for a short task, such as renaming a project. The page waits behind it.",
    },
    {
      slug: "alert-dialog",
      label: "Alert dialog",
      description: "An alert dialog asks people to confirm an important or destructive action before it happens.",
    },
    {
      slug: "sheet",
      label: "Sheet",
      description: "A sheet slides in from the edge of the screen with filters, details or settings, and keeps the page in view.",
    },
    {
      slug: "popover",
      label: "Popover",
      description: "A popover shows a small panel next to its trigger, with extra controls or details.",
    },
    {
      slug: "tooltip",
      label: "Tooltip",
      description: "A tooltip names or explains a control in a short line, on hover and on keyboard focus.",
    },
    {
      slug: "dropdown-menu",
      label: "Dropdown menu",
      description: "A dropdown menu lists actions for a button, such as Edit, Duplicate and Delete.",
    },
    {
      slug: "context-menu",
      label: "Context menu",
      description: "A context menu lists actions for an area or an item, opened with a right-click or a long press.",
    },
    {
      slug: "hover-card",
      label: "Hover card",
      description: "A hover card previews a person, a page or a link when people point at it, without leaving the page.",
    },
    {
      slug: "command",
      label: "Command",
      description: "A command menu searches and runs actions from the keyboard, such as going to a page or changing a setting.",
    },
    {
      slug: "lightbox",
      label: "Lightbox",
      description: "A lightbox shows pictures over the whole window, with a way to turn, zoom and go back.",
    },
    {
      slug: "morphing-dialog",
      label: "Morphing dialog",
      description: "A morphing dialog is a card that grows into a dialog, so people see where the details come from.",
    },
    {
      slug: "coachmark",
      label: "Coachmark",
      description: "A coachmark points at one part of a page at a time and says what it is for, as a short tour.",
    },
    {
      slug: "tabs",
      label: "Tabs",
      description: "Tabs switch between views of the same content, such as Overview, Activity and Settings.",
    },
    {
      slug: "breadcrumb",
      label: "Breadcrumb",
      description: "A breadcrumb shows where a page sits in the site and links back to the pages above it.",
    },
    {
      slug: "pagination",
      label: "Pagination",
      description: "Pagination splits a long list into pages and moves between them.",
    },
    {
      slug: "navigation-menu",
      label: "Navigation menu",
      description: "A navigation menu is a site's main links, with panels that open for groups of pages.",
    },
    {
      slug: "sidebar",
      label: "Sidebar",
      description: "A sidebar holds an app's main navigation on the side, and can collapse to icons.",
    },
    {
      slug: "stepper",
      label: "Stepper",
      description: "A stepper shows the steps of a flow, such as checkout, and where people are in it.",
    },
    {
      slug: "page-header",
      label: "Page header",
      description: "A page header is the top of a page in an app: where you are, what this page is and what you can do here.",
    },
    {
      slug: "tree-view",
      label: "Tree view",
      description: "A tree view shows things inside other things, such as folders and files, and opens one level at a time.",
    },
    {
      slug: "bottom-tab-bar",
      label: "Bottom tab bar",
      description: "A bottom tab bar holds the three to five main places of an app on a phone, within reach of the thumb.",
    },
    {
      slug: "dock",
      label: "Dock",
      description: "A dock is a short row of large icons for the apps or tools people use most. The icon under the mouse grows.",
    },
    {
      slug: "scroll-progress",
      label: "Scroll progress",
      description: "A scroll progress bar shows how far people are in a long page, with a button to go back to the top.",
    },
    {
      slug: "card",
      label: "Card",
      description: "A card groups content and actions about one thing, such as a plan, a project or a person.",
    },
    {
      slug: "table",
      label: "Table",
      description: "A table shows data in rows and columns, so people can compare values.",
    },
    {
      slug: "data-table",
      label: "Data table",
      description: "A data table is a table with search, sorting, row selection and pages, for large sets of data.",
    },
    {
      slug: "avatar",
      label: "Avatar",
      description: "An avatar shows a person or a team with a photo, initials or an icon, alone or in a group.",
    },
    {
      slug: "accordion",
      label: "Accordion",
      description: "An accordion stacks sections that open one at a time, such as answers in an FAQ.",
    },
    {
      slug: "collapsible",
      label: "Collapsible",
      description: "A collapsible shows and hides one block of content, such as extra details or a list of files.",
    },
    {
      slug: "separator",
      label: "Separator",
      description: "A separator divides content into groups with a thin line, across or down.",
    },
    {
      slug: "kbd",
      label: "Kbd",
      description: "Kbd shows a keyboard key or shortcut, such as ⌘ K, in text, menus and tooltips.",
    },
    {
      slug: "code-block",
      label: "Code block",
      description: "A code block shows code in a monospaced box with a copy button and an optional file name.",
    },
    {
      slug: "timeline",
      label: "Timeline",
      description: "A timeline shows what happened in order along one line, such as the steps of an order or the story of a company.",
    },
    {
      slug: "carousel",
      label: "Carousel",
      description: "A carousel holds slides in one row that people swipe, scroll or step through, such as photos or offers.",
    },
    {
      slug: "sortable-list",
      label: "Sortable list",
      description: "A sortable list lets people put things in their own order by dragging, with the keyboard or with buttons.",
    },
    {
      slug: "rolling-number",
      label: "Rolling number",
      description: "A rolling number turns its digits to the new value when it changes, so people notice it.",
    },
    {
      slug: "image-compare",
      label: "Image compare",
      description: "Image compare puts two versions of one picture on top of each other, with a line to drag between them.",
    },
    {
      slug: "key-value-list",
      label: "Key value list",
      description: "A key value list shows the facts about one thing, each name with its value.",
    },
    {
      slug: "comparison-table",
      label: "Comparison table",
      description: "A comparison table puts plans or products next to each other, one feature in each row.",
    },
    {
      slug: "json-viewer",
      label: "JSON viewer",
      description: "A JSON viewer shows data as a tree that opens and closes, for logs, webhooks and API answers.",
    },
    {
      slug: "audio-player",
      label: "Audio player",
      description: "An audio player plays a sound file, such as an episode, a song or a voice message.",
    },
    {
      slug: "video-player",
      label: "Video player",
      description: "A video player plays a video with its own controls: position, sound, captions, speed and full screen.",
    },
    {
      slug: "event-calendar",
      label: "Event calendar",
      description: "An event calendar shows what is planned by month, by week or as a list.",
    },
    {
      slug: "gantt",
      label: "Gantt",
      description: "A Gantt chart shows tasks as bars on a line of days, and which task waits for which.",
    },
    {
      slug: "kanban",
      label: "Kanban",
      description: "A Kanban board shows work in columns from start to done, and people move the cards along.",
    },
    {
      slug: "org-chart",
      label: "Org chart",
      description: "An org chart shows who works with whom, from the top down. Each team opens and closes.",
    },
    {
      slug: "leaderboard",
      label: "Leaderboard",
      description: "A leaderboard ranks people or teams by score, with their place and how it changed.",
    },
    {
      slug: "file-manager",
      label: "File manager",
      description: "A file manager shows files and folders that people open, rename, move and delete, as a list or a grid.",
    },
    {
      slug: "editable-grid",
      label: "Editable grid",
      description: "An editable grid is a table people type in, like a small spreadsheet.",
    },
    {
      slug: "swipe-deck",
      label: "Swipe deck",
      description: "A swipe deck shows one card at a time, and people throw it left or right to decide.",
    },
    {
      slug: "chart",
      label: "Chart",
      description: "A chart shows numbers over time or across groups as bars or a line, with an accessible summary.",
    },
    {
      slug: "area-chart",
      label: "Area chart",
      description: "An area chart shows a trend over time as a line over a light fill, with one series or a few, side by side or stacked.",
    },
    {
      slug: "bar-chart",
      label: "Bar chart",
      description: "A bar chart compares series across months or groups, with bars side by side or stacked on top of each other.",
    },
    {
      slug: "donut-chart",
      label: "Donut chart",
      description: "A donut chart shows the parts of one whole, with the total in the middle and every part named beside it.",
    },
    {
      slug: "sparkline",
      label: "Sparkline",
      description: "A sparkline is a word-sized trend without axes, for a table row, a stat card or a sentence.",
    },
    {
      slug: "radar-chart",
      label: "Radar chart",
      description: "A radar chart compares the shape of two or three things scored on the same measures.",
    },
    {
      slug: "radial-chart",
      label: "Radial chart",
      description: "A radial chart shows a few values against the same whole, each as its own ring.",
    },
    {
      slug: "scatter-chart",
      label: "Scatter chart",
      description: "A scatter chart places items on two measures, to see if they move together and which ones stand out.",
    },
    {
      slug: "heatmap",
      label: "Heatmap",
      description: "A heatmap is a grid where a darker cell is a higher number, for busy hours or how groups come back over time.",
    },
    {
      slug: "funnel-chart",
      label: "Funnel chart",
      description: "A funnel chart shows how many people are left at every step, and where most of them stop.",
    },
    {
      slug: "gauge-chart",
      label: "Gauge chart",
      description: "A gauge chart shows one value between its lowest and highest, with zones that say if it is good.",
    },
    {
      slug: "treemap",
      label: "Treemap",
      description: "A treemap shows many parts of one whole as tiles, with the largest first.",
    },
    {
      slug: "waterfall-chart",
      label: "Waterfall chart",
      description: "A waterfall chart shows how a number got from its start to its end, one gain or loss at a time.",
    },
    {
      slug: "sankey-chart",
      label: "Sankey chart",
      description: "A Sankey chart shows how an amount splits and joins on its way, such as from traffic source to page to result.",
    },
    {
      slug: "candlestick-chart",
      label: "Candlestick chart",
      description: "A candlestick chart shows the open, high, low and close of a price for each day.",
    },
    {
      slug: "bullet-chart",
      label: "Bullet chart",
      description: "A bullet chart shows a value against its target in one thin row, for a list of goals.",
    },
    {
      slug: "box-plot",
      label: "Box plot",
      description: "A box plot shows how values are spread in each group: the middle half, the median and the outliers.",
    },
    {
      slug: "aspect-ratio",
      label: "Aspect ratio",
      description: "Aspect ratio keeps an image, a video or a map at a fixed shape, such as 16:9, at any width.",
    },
    {
      slug: "scroll-area",
      label: "Scroll area",
      description: "A scroll area scrolls its own content with a thin, styled scrollbar, across or down.",
    },
    {
      slug: "resizable",
      label: "Resizable",
      description: "Resizable panels split a view into parts that people can resize by dragging the handle between them.",
    },
    {
      slug: "comment-thread",
      label: "Comment thread",
      description: "A comment thread is a talk about one thing on the page, with replies and a way to close it.",
    },
    {
      slug: "activity-feed",
      label: "Activity feed",
      description: "An activity feed shows what people did, newest first and by day.",
    },
    {
      slug: "reaction-bar",
      label: "Reaction bar",
      description: "A reaction bar holds the emoji people put under a message or a post.",
    },
    {
      slug: "presence-bar",
      label: "Presence bar",
      description: "A presence bar shows who has the same page open right now.",
    },
    {
      slug: "live-cursors",
      label: "Live cursors",
      description: "Live cursors show where the others point on the page you share.",
    },
    {
      slug: "version-history",
      label: "Version history",
      description: "Version history lists the earlier versions of a document: who changed it, when, and a way back.",
    },
    {
      slug: "prompt-input",
      figma: "573:46194",
      label: "Prompt input",
      description: "A prompt input is where people write to an assistant, add files and send. It grows with the text and turns Send into Stop.",
    },
    {
      slug: "message",
      figma: "573:44816",
      label: "Message",
      description: "A message is one turn in a conversation: a bubble for people, and the full width for the assistant.",
    },
    {
      slug: "conversation",
      figma: "573:47708",
      label: "Conversation",
      description: "A conversation is the scrolling list of messages. It follows new text and never loses the place of the reader.",
    },
    {
      slug: "conversation-list",
      figma: "572:83841",
      label: "Conversation list",
      description: "A conversation list shows earlier conversations, grouped by date, with a button to start a new one.",
    },
    {
      slug: "message-actions",
      figma: "570:45122",
      label: "Message actions",
      description: "Message actions sit under a reply: copy it, rate it, or ask for a new one.",
    },
    {
      slug: "branch-switcher",
      figma: "570:51560",
      label: "Branch switcher",
      description: "A branch switcher moves between versions of the same message after a retry or an edit.",
    },
    {
      slug: "typing-indicator",
      figma: "570:38870",
      label: "Typing indicator",
      description: "A typing indicator shows that the assistant has started on a reply but has no text to show yet.",
    },
    {
      slug: "suggestions",
      figma: "571:45249",
      label: "Suggestions",
      description: "Suggestions are short prompts people can press to start a conversation or to go on with it.",
    },
    {
      slug: "reasoning",
      figma: "572:67706",
      label: "Reasoning",
      description: "Reasoning shows that the assistant is thinking, and keeps the steps for people who want to read them.",
    },
    {
      slug: "tool-call",
      figma: "572:70258",
      label: "Tool call",
      description: "A tool call shows one thing the assistant does with a tool, such as a search or a change in a file.",
    },
    {
      slug: "approval",
      figma: "572:72922",
      label: "Approval",
      description: "An approval asks for a yes before the assistant does something that matters.",
    },
    {
      slug: "clarifying-question",
      figma: "572:75572",
      label: "Clarifying question",
      description: "A clarifying question offers ready answers when a request can mean more than one thing.",
    },
    {
      slug: "sources",
      figma: "572:41069",
      label: "Sources",
      description: "Sources are the pages and files a reply is based on, so people can check it.",
    },
    {
      slug: "attachment",
      figma: "571:40027",
      label: "Attachment",
      description: "An attachment is a file or an image that goes with a message, before and after it is sent.",
    },
    {
      slug: "model-picker",
      figma: "572:43686",
      label: "Model picker",
      description: "A model picker shows which model answers and lets people change it.",
    },
    {
      slug: "context-meter",
      figma: "571:50194",
      label: "Context meter",
      description: "A context meter shows how much of the memory of a conversation is used.",
    },
    {
      slug: "plan",
      label: "Plan",
      description: "A plan shows what the assistant wants to do, step by step, before it starts.",
    },
    {
      slug: "task-list",
      label: "Task list",
      description: "A task list shows the work of an agent as a checklist that updates while it runs.",
    },
    {
      slug: "checkpoint",
      label: "Checkpoint",
      description: "A checkpoint marks a saved point in a conversation that people can go back to.",
    },
    {
      slug: "queue",
      label: "Queue",
      description: "A queue holds messages people write while the assistant is busy, in the order they will be sent.",
    },
    {
      slug: "agent-card",
      label: "Agent card",
      description: "An agent card shows who an agent is, what it is for and what it does right now.",
    },
    {
      slug: "subagent-tree",
      label: "Subagent tree",
      description: "A subagent tree shows an agent and the agents it started, with the state of each.",
    },
    {
      slug: "run-timeline",
      label: "Run timeline",
      description: "A run timeline puts every step of a run on one time axis, so slow and failed steps stand out.",
    },
    {
      slug: "artifact-panel",
      label: "Artifact panel",
      description: "An artifact panel holds work that is too big for a message, such as a page or a document, next to the conversation.",
    },
    {
      slug: "diff-viewer",
      label: "Diff viewer",
      description: "A diff viewer shows what changed in a file, line by line, with Accept and Reject.",
    },
    {
      slug: "terminal",
      label: "Terminal",
      description: "A terminal shows the commands an agent runs and what they print.",
    },
    {
      slug: "stack-trace",
      label: "Stack trace",
      description: "A stack trace turns the text of an error into its message, the code that failed and the calls that led to it.",
    },
    {
      slug: "test-results",
      label: "Test results",
      description: "Test results show how a test run went, with the failed tests and their errors first in view.",
    },
    {
      slug: "web-preview",
      label: "Web preview",
      description: "A web preview runs a page the assistant built in a small browser, at the width of a desktop, a tablet or a phone.",
    },
    {
      slug: "voice-input",
      label: "Voice input",
      description: "A voice input lets people talk instead of type, with bars that follow the voice.",
    },
    {
      slug: "voice-orb",
      label: "Voice orb",
      description: "A voice orb is the face of a voice conversation: it shows when the assistant listens, thinks or speaks.",
    },
    {
      slug: "transcript",
      label: "Transcript",
      description: "A transcript shows what was said, by whom and when, and follows the recording.",
    },
    {
      slug: "image-generation",
      label: "Image generation",
      description: "Image generation shows images while they are made, then lets people choose, download or try again.",
    },
    {
      slug: "workflow-canvas",
      label: "Workflow canvas",
      description: "A workflow canvas shows the steps of an automation, how they connect and which one runs now.",
    },
    {
      slug: "marquee",
      label: "Marquee",
      description: "A marquee is a row of logos or quotes that runs past without an end.",
    },
    {
      slug: "bento-grid",
      label: "Bento grid",
      description: "A bento grid shows what a product does in cards of different sizes that fit together.",
    },
    {
      slug: "text-reveal",
      label: "Text reveal",
      description: "Text reveal brings a heading or a paragraph in word by word, on its own or while people scroll.",
    },
    {
      slug: "text-shimmer",
      label: "Text shimmer",
      description: "Text shimmer lets a band of light pass over words while something is being worked on.",
    },
    {
      slug: "text-scramble",
      label: "Text scramble",
      description: "Text scramble rolls letters through random signs until the right text is there.",
    },
    {
      slug: "text-morph",
      label: "Text morph",
      description: "Text morph turns one short text into the next, and moves the letters they share.",
    },
    {
      slug: "typewriter",
      label: "Typewriter",
      description: "A typewriter types words and erases them again, one after the other.",
    },
    {
      slug: "gradient-text",
      label: "Gradient text",
      description: "Gradient text gives one word or line of a large heading two colors.",
    },
    {
      slug: "blur-fade",
      label: "Blur fade",
      description: "Blur fade brings content in once it is on the screen, from soft to sharp.",
    },
    {
      slug: "animated-list",
      label: "Animated list",
      description: "An animated list lets its items come in one after the other and push the rest away.",
    },
    {
      slug: "animated-beam",
      label: "Animated beam",
      description: "An animated beam is a line between two things, with light that runs along it.",
    },
    {
      slug: "border-beam",
      label: "Border beam",
      description: "A border beam is a light that runs around the border of a card.",
    },
    {
      slug: "spotlight-card",
      label: "Spotlight card",
      description: "A spotlight card has a soft light under the mouse, on its face and its border.",
    },
    {
      slug: "tilt-card",
      label: "Tilt card",
      description: "A tilt card leans towards the mouse, as if it had a depth.",
    },
    {
      slug: "magnetic-button",
      label: "Magnetic button",
      description: "A magnetic button leans towards the mouse when it comes near.",
    },
    {
      slug: "ripple-button",
      label: "Ripple button",
      description: "A ripple button shows a wave that spreads from where it is pressed.",
    },
    {
      slug: "shimmer-button",
      label: "Shimmer button",
      description: "A shimmer button has a light that passes over it now and then, for the main action of a landing page.",
    },
    {
      slug: "dot-pattern",
      label: "Dot pattern",
      description: "A dot pattern is a quiet background of small dots that fades out at the edges.",
    },
    {
      slug: "grid-pattern",
      label: "Grid pattern",
      description: "A grid pattern is a quiet background of thin lines, with squares you can fill.",
    },
    {
      slug: "particles",
      label: "Particles",
      description: "Particles are small dots that drift behind something and make way for the mouse.",
    },
    {
      slug: "confetti",
      label: "Confetti",
      description: "Confetti celebrates a moment people worked for, once, over the whole window.",
    },
    {
      slug: "globe",
      label: "Globe",
      description: "A globe shows places around the world and the lines between them. People can turn it.",
    },
    {
      slug: "device-mock",
      label: "Device mock",
      description: "A device mock is a drawn phone, tablet, laptop or browser around a picture of a product.",
    },
    {
      slug: "progressive-blur",
      label: "Progressive blur",
      description: "A progressive blur grows towards one edge of a picture or a list.",
    },
    {
      slug: "testimonial-card",
      label: "Testimonial card",
      description: "A testimonial card shows what somebody said about a product, with their name and picture.",
    },
    {
      slug: "orbiting-circles",
      label: "Orbiting circles",
      description: "Orbiting circles turn icons around one thing in the middle.",
    },
  ],
  ios: [
    {
      slug: "button",
      label: "Button",
      description: "Buttons start an action in an iPhone or iPad app. Use one filled button per screen for the main action.",
    },
    {
      slug: "icon-button",
      label: "Icon button",
      description: "An icon button runs an action with an SF Symbol alone, in navigation bars and toolbars.",
    },
    {
      slug: "segmented-control",
      label: "Segmented control",
      description: "A segmented control switches between two to five views of the same content, such as Day and Week.",
    },
    {
      slug: "toggle",
      label: "Toggle",
      description: "A toggle turns a setting on or off right away, such as notifications or dark mode.",
    },
    {
      slug: "stepper",
      label: "Stepper",
      description: "A stepper adds or removes one step at a time from a small number, such as guests or copies.",
    },
    {
      slug: "slider",
      label: "Slider",
      description: "A slider picks a value from a continuous range by dragging, such as volume or brightness.",
    },
    {
      slug: "text-field",
      label: "Text field",
      description: "A text field takes a line of text, such as a name or an email, with the right keyboard for it.",
    },
    {
      slug: "search-field",
      label: "Search field",
      description: "A search field finds content on the screen, with a search keyboard and a clear button.",
    },
    {
      slug: "picker",
      label: "Picker",
      description: "A picker chooses one option from a list, shown as a menu or a wheel.",
    },
    {
      slug: "date-picker",
      label: "Date picker",
      description: "A date picker chooses a date, a time or both, compact in a row or as a full calendar.",
    },
    {
      slug: "progress-view",
      label: "Progress view",
      description: "A progress view shows how much of a task is done, such as an upload.",
    },
    {
      slug: "activity-indicator",
      label: "Activity indicator",
      description: "An activity indicator shows that something is loading when the time it takes is unknown.",
    },
    {
      slug: "badge",
      label: "Badge",
      description: "A badge shows a count on a tab or a list row, such as unread messages.",
    },
    {
      slug: "page-control",
      label: "Page control",
      description: "A page control shows the pages of a horizontal flow, such as onboarding, and which one is open.",
    },
    {
      slug: "alert",
      label: "Alert",
      description: "An alert tells people about a problem or asks them to confirm an important action.",
    },
    {
      slug: "action-sheet",
      label: "Action sheet",
      description: "An action sheet offers a few actions for the current item, such as share, duplicate or delete.",
    },
    {
      slug: "sheet",
      label: "Sheet",
      description: "A sheet slides up over the screen for a focused task, such as writing a new note.",
    },
    {
      slug: "context-menu",
      label: "Context menu",
      description: "A context menu shows actions for an item when people touch and hold it.",
    },
    {
      slug: "navigation-bar",
      label: "Navigation bar",
      description: "A navigation bar shows the title of a screen, a back button and a few actions.",
    },
    {
      slug: "tab-bar",
      label: "Tab bar",
      description: "A tab bar switches between the top-level sections of an app, such as Home, Search and Profile.",
    },
    {
      slug: "list-row",
      label: "List row",
      description: "A list row shows one item or setting in a list, with an optional icon, value and chevron.",
    },
    {
      slug: "inset-grouped-list",
      label: "Inset grouped list",
      description: "An inset grouped list puts rows in rounded groups with headers and footers, as in Settings.",
    },
    {
      slug: "prompt-input",
      label: "Prompt input",
      description: "A prompt input is where people write to an assistant, add files and send. It grows with the text and turns Send into Stop.",
    },
    {
      slug: "message",
      label: "Message",
      description: "A message is one turn in a conversation: a bubble for people, and the full width for the assistant.",
    },
    {
      slug: "conversation",
      label: "Conversation",
      description: "A conversation is the scrolling list of messages. It follows new text and keeps the place of people who scrolled up.",
    },
    {
      slug: "conversation-list",
      label: "Conversation list",
      description: "A conversation list shows earlier chats grouped by date, with a button to start a new one.",
    },
    {
      slug: "message-actions",
      label: "Message actions",
      description: "Message actions let people copy a reply, rate it or ask for a new one.",
    },
    {
      slug: "branch-switcher",
      label: "Branch switcher",
      description: "A branch switcher moves between versions of the same message after a retry or an edit.",
    },
    {
      slug: "typing-indicator",
      label: "Typing indicator",
      description: "A typing indicator shows that the assistant has started on a reply but has no text to show yet.",
    },
    {
      slug: "suggestions",
      label: "Suggestions",
      description: "Suggestions are short prompts people can send as they are, to start a conversation or to go on with it.",
    },
    {
      slug: "reasoning",
      label: "Reasoning",
      description: "Reasoning shows that the assistant is thinking, and keeps the steps for people who want to read them.",
    },
    {
      slug: "tool-call",
      label: "Tool call",
      description: "A tool call shows one thing the assistant does with a tool, such as a search or a change in a file.",
    },
    {
      slug: "approval",
      label: "Approval",
      description: "An approval asks for a yes before the assistant does something that matters, such as sending an email.",
    },
    {
      slug: "clarifying-question",
      label: "Clarifying question",
      description: "A clarifying question lets the assistant ask what people mean, with ready answers.",
    },
    {
      slug: "sources",
      label: "Sources",
      description: "Sources show the pages and files a reply is based on, so people can check it.",
    },
    {
      slug: "attachment",
      label: "Attachment",
      description: "An attachment is a file or an image that goes with a message, before and after it is sent.",
    },
    {
      slug: "model-picker",
      label: "Model picker",
      description: "A model picker shows which model answers and lets people change it.",
    },
    {
      slug: "context-meter",
      label: "Context meter",
      description: "A context meter shows how much of the memory of a conversation is used.",
    },
    {
      slug: "plan",
      label: "Plan",
      description: "A plan shows what the assistant wants to do, step by step, before it starts.",
    },
    {
      slug: "task-list",
      label: "Task list",
      description: "A task list shows the work of an agent as a checklist that updates while it runs.",
    },
    {
      slug: "checkpoint",
      label: "Checkpoint",
      description: "A checkpoint marks a saved point in a conversation that people can go back to.",
    },
    {
      slug: "queue",
      label: "Queue",
      description: "A queue holds messages people write while the assistant is busy, in the order they will be sent.",
    },
    {
      slug: "agent-card",
      label: "Agent card",
      description: "An agent card shows who an agent is, what it is for and what it does right now.",
    },
    {
      slug: "subagent-tree",
      label: "Subagent tree",
      description: "A subagent tree shows an agent and the agents it started, with the state of each.",
    },
    {
      slug: "run-timeline",
      label: "Run timeline",
      description: "A run timeline puts every step of a run on one time axis, so slow and failed steps stand out.",
    },
    {
      slug: "artifact-panel",
      label: "Artifact panel",
      description: "An artifact panel holds work that is too big for a message, such as a page or a document, next to the conversation.",
    },
    {
      slug: "diff-viewer",
      label: "Diff viewer",
      description: "A diff viewer shows what changed in a file, line by line, with Accept and Reject.",
    },
    {
      slug: "terminal",
      label: "Terminal",
      description: "A terminal shows the commands an agent runs and what they print.",
    },
    {
      slug: "stack-trace",
      label: "Stack trace",
      description: "A stack trace turns the text of an error into its message, the code that failed and the calls that led to it.",
    },
    {
      slug: "test-results",
      label: "Test results",
      description: "Test results show how a test run went, with the failed tests and their errors first in view.",
    },
    {
      slug: "web-preview",
      label: "Web preview",
      description: "A web preview runs a page the assistant built in a small browser, at the width of a desktop, a tablet or a phone.",
    },
    {
      slug: "voice-input",
      label: "Voice input",
      description: "A voice input lets people talk instead of type, with bars that follow the voice.",
    },
    {
      slug: "voice-orb",
      label: "Voice orb",
      description: "A voice orb is the face of a voice conversation: it shows when the assistant listens, thinks or speaks.",
    },
    {
      slug: "transcript",
      label: "Transcript",
      description: "A transcript shows what was said, by whom and when, and follows the recording.",
    },
    {
      slug: "image-generation",
      label: "Image generation",
      description: "Image generation shows images while they are made, then lets people choose, download or try again.",
    },
    {
      slug: "workflow-canvas",
      label: "Workflow canvas",
      description: "A workflow canvas shows the steps of an automation, how they connect and which one runs now.",
    },
    {
      slug: "timeline",
      label: "Timeline",
      description: "A timeline shows what happened in order along one line, such as the steps of an order or the story of a company.",
    },
    {
      slug: "carousel",
      label: "Carousel",
      description: "A carousel holds slides in one row that people swipe, scroll or step through, such as photos or offers.",
    },
    {
      slug: "sortable-list",
      label: "Sortable list",
      description: "A sortable list lets people put things in their own order by dragging, with the keyboard or with buttons.",
    },
    {
      slug: "rolling-number",
      label: "Rolling number",
      description: "A rolling number turns its digits to the new value when it changes, so people notice it.",
    },
    {
      slug: "image-compare",
      label: "Image compare",
      description: "Image compare puts two versions of one picture on top of each other, with a line to drag between them.",
    },
    {
      slug: "key-value-list",
      label: "Key value list",
      description: "A key value list shows the facts about one thing, each name with its value.",
    },
    {
      slug: "comparison-table",
      label: "Comparison table",
      description: "A comparison table puts plans or products next to each other, one feature in each row.",
    },
    {
      slug: "json-viewer",
      label: "JSON viewer",
      description: "A JSON viewer shows data as a tree that opens and closes, for logs, webhooks and API answers.",
    },
    {
      slug: "audio-player",
      label: "Audio player",
      description: "An audio player plays a sound file, such as an episode, a song or a voice message.",
    },
    {
      slug: "video-player",
      label: "Video player",
      description: "A video player plays a video with its own controls: position, sound, captions, speed and full screen.",
    },
    {
      slug: "event-calendar",
      label: "Event calendar",
      description: "An event calendar shows what is planned by month, by week or as a list.",
    },
    {
      slug: "gantt",
      label: "Gantt",
      description: "A Gantt chart shows tasks as bars on a line of days, and which task waits for which.",
    },
    {
      slug: "kanban",
      label: "Kanban",
      description: "A Kanban board shows work in columns from start to done, and people move the cards along.",
    },
    {
      slug: "org-chart",
      label: "Org chart",
      description: "An org chart shows who works with whom, from the top down. Each team opens and closes.",
    },
    {
      slug: "leaderboard",
      label: "Leaderboard",
      description: "A leaderboard ranks people or teams by score, with their place and how it changed.",
    },
    {
      slug: "file-manager",
      label: "File manager",
      description: "A file manager shows files and folders that people open, rename, move and delete, as a list or a grid.",
    },
    {
      slug: "editable-grid",
      label: "Editable grid",
      description: "An editable grid is a table people type in, like a small spreadsheet.",
    },
    {
      slug: "swipe-deck",
      label: "Swipe deck",
      description: "A swipe deck shows one card at a time, and people throw it left or right to decide.",
    },
    {
      slug: "area-chart",
      label: "Area chart",
      description: "An area chart shows a trend over time as a line over a light fill, with one series or a few, side by side or stacked.",
    },
    {
      slug: "bar-chart",
      label: "Bar chart",
      description: "A bar chart compares series across months or groups, with bars side by side or stacked on top of each other.",
    },
    {
      slug: "donut-chart",
      label: "Donut chart",
      description: "A donut chart shows the parts of one whole, with the total in the middle and every part named beside it.",
    },
    {
      slug: "sparkline",
      label: "Sparkline",
      description: "A sparkline is a word-sized trend without axes, for a table row, a stat card or a sentence.",
    },
    {
      slug: "radar-chart",
      label: "Radar chart",
      description: "A radar chart compares the shape of two or three things scored on the same measures.",
    },
    {
      slug: "radial-chart",
      label: "Radial chart",
      description: "A radial chart shows a few values against the same whole, each as its own ring.",
    },
    {
      slug: "scatter-chart",
      label: "Scatter chart",
      description: "A scatter chart places items on two measures, to see if they move together and which ones stand out.",
    },
    {
      slug: "heatmap",
      label: "Heatmap",
      description: "A heatmap is a grid where a darker cell is a higher number, for busy hours or how groups come back over time.",
    },
    {
      slug: "funnel-chart",
      label: "Funnel chart",
      description: "A funnel chart shows how many people are left at every step, and where most of them stop.",
    },
    {
      slug: "gauge-chart",
      label: "Gauge chart",
      description: "A gauge chart shows one value between its lowest and highest, with zones that say if it is good.",
    },
    {
      slug: "treemap",
      label: "Treemap",
      description: "A treemap shows many parts of one whole as tiles, with the largest first.",
    },
    {
      slug: "waterfall-chart",
      label: "Waterfall chart",
      description: "A waterfall chart shows how a number got from its start to its end, one gain or loss at a time.",
    },
    {
      slug: "sankey-chart",
      label: "Sankey chart",
      description: "A Sankey chart shows how an amount splits and joins on its way, such as from traffic source to page to result.",
    },
    {
      slug: "candlestick-chart",
      label: "Candlestick chart",
      description: "A candlestick chart shows the open, high, low and close of a price for each day.",
    },
    {
      slug: "bullet-chart",
      label: "Bullet chart",
      description: "A bullet chart shows a value against its target in one thin row, for a list of goals.",
    },
    {
      slug: "box-plot",
      label: "Box plot",
      description: "A box plot shows how values are spread in each group: the middle half, the median and the outliers.",
    },
    {
      slug: "comment-thread",
      label: "Comment thread",
      description: "A comment thread is a talk about one thing on the page, with replies and a way to close it.",
    },
    {
      slug: "activity-feed",
      label: "Activity feed",
      description: "An activity feed shows what people did, newest first and by day.",
    },
    {
      slug: "reaction-bar",
      label: "Reaction bar",
      description: "A reaction bar holds the emoji people put under a message or a post.",
    },
    {
      slug: "presence-bar",
      label: "Presence bar",
      description: "A presence bar shows who has the same page open right now.",
    },
    {
      slug: "live-cursors",
      label: "Live cursors",
      description: "Live cursors show where the others point on the page you share.",
    },
    {
      slug: "version-history",
      label: "Version history",
      description: "Version history lists the earlier versions of a document: who changed it, when, and a way back.",
    },
    {
      slug: "number-input",
      label: "Number input",
      description: "A number input takes an amount that people often change by one, such as a quantity or a number of guests.",
    },
    {
      slug: "password-input",
      label: "Password input",
      description: "A password input hides what people type, lets them check it, and says what a new password needs.",
    },
    {
      slug: "tag-input",
      label: "Tag input",
      description: "A tag input takes several short values in one field, such as labels, skills or email addresses.",
    },
    {
      slug: "phone-input",
      label: "Phone input",
      description: "A phone input takes a number with its country, groups the digits, and always gives you the full number.",
    },
    {
      slug: "currency-input",
      label: "Currency input",
      description: "A currency input takes an amount of money and writes it the way people in that country do.",
    },
    {
      slug: "mention-input",
      label: "Mention input",
      description: "A mention input is a text box where an @ brings up people, so a comment reaches the right one.",
    },
    {
      slug: "time-picker",
      label: "Time picker",
      description: "A time picker takes a time of day. People type it, change it with the arrow keys, or choose it from columns.",
    },
    {
      slug: "color-picker",
      label: "Color picker",
      description: "A color picker lets people choose a color by eye, by code, or from the colors you offer.",
    },
    {
      slug: "emoji-picker",
      label: "Emoji picker",
      description: "An emoji picker finds an emoji by name or by group, for reactions, messages and icons.",
    },
    {
      slug: "people-picker",
      label: "People picker",
      description: "A people picker chooses the people to assign, invite or share with, each with a picture and a name.",
    },
    {
      slug: "country-picker",
      label: "Country picker",
      description: "A country picker chooses a country or region from the full list, with its flag and a search.",
    },
    {
      slug: "rating",
      label: "Rating",
      description: "A rating asks for a score from one to five, or shows the average of many.",
    },
    {
      slug: "inline-edit",
      label: "Inline edit",
      description: "Inline edit is text that turns into a field when people press it, so a name can change where it stands.",
    },
    {
      slug: "copy-field",
      label: "Copy field",
      description: "A copy field shows text people take somewhere else, such as a link or an API key, with a button to copy it.",
    },
    {
      slug: "rich-text-editor",
      label: "Rich text editor",
      description: "A rich text editor takes text with headings, lists, links and emphasis, for posts, notes and descriptions.",
    },
    {
      slug: "signature-pad",
      label: "Signature pad",
      description: "A signature pad takes a signature, drawn with a finger, a pen or a mouse, or typed as a name.",
    },
    {
      slug: "keypad",
      label: "Keypad",
      description: "A keypad is a set of big number keys for a PIN or an amount, on a phone, a kiosk or a till.",
    },
    {
      slug: "checkbox-tree",
      label: "Checkbox tree",
      description: "A checkbox tree chooses from options in groups, such as folders, permissions or categories.",
    },
    {
      slug: "transfer-list",
      label: "Transfer list",
      description: "A transfer list moves items between two lists, so people see what is chosen and what is left.",
    },
    {
      slug: "filter-chips",
      label: "Filter chips",
      description: "Filter chips narrow a list with one press each, and always show which filters are on.",
    },
    {
      slug: "poll",
      label: "Poll",
      description: "A poll asks a group one question and shows how everyone voted.",
    },
    {
      slug: "split-button",
      label: "Split button",
      description: "A split button runs the usual action in one press and keeps other ways to do it in a menu next to it.",
    },
    {
      slug: "marquee",
      label: "Marquee",
      description: "A marquee is a row of logos or quotes that runs past without an end.",
    },
    {
      slug: "bento-grid",
      label: "Bento grid",
      description: "A bento grid shows what a product does in cards of different sizes that fit together.",
    },
    {
      slug: "text-reveal",
      label: "Text reveal",
      description: "Text reveal brings a heading or a paragraph in word by word, on its own or while people scroll.",
    },
    {
      slug: "text-shimmer",
      label: "Text shimmer",
      description: "Text shimmer lets a band of light pass over words while something is being worked on.",
    },
    {
      slug: "text-scramble",
      label: "Text scramble",
      description: "Text scramble rolls letters through random signs until the right text is there.",
    },
    {
      slug: "text-morph",
      label: "Text morph",
      description: "Text morph turns one short text into the next, and moves the letters they share.",
    },
    {
      slug: "typewriter",
      label: "Typewriter",
      description: "A typewriter types words and erases them again, one after the other.",
    },
    {
      slug: "gradient-text",
      label: "Gradient text",
      description: "Gradient text gives one word or line of a large heading two colors.",
    },
    {
      slug: "blur-fade",
      label: "Blur fade",
      description: "Blur fade brings content in once it is on the screen, from soft to sharp.",
    },
    {
      slug: "animated-list",
      label: "Animated list",
      description: "An animated list lets its items come in one after the other and push the rest away.",
    },
    {
      slug: "animated-beam",
      label: "Animated beam",
      description: "An animated beam is a line between two things, with light that runs along it.",
    },
    {
      slug: "border-beam",
      label: "Border beam",
      description: "A border beam is a light that runs around the border of a card.",
    },
    {
      slug: "shimmer-button",
      label: "Shimmer button",
      description: "A shimmer button has a light that passes over it now and then, for the main action of a landing page.",
    },
    {
      slug: "dot-pattern",
      label: "Dot pattern",
      description: "A dot pattern is a quiet background of small dots that fades out at the edges.",
    },
    {
      slug: "grid-pattern",
      label: "Grid pattern",
      description: "A grid pattern is a quiet background of thin lines, with squares you can fill.",
    },
    {
      slug: "particles",
      label: "Particles",
      description: "Particles are small dots that drift behind something and make way for the mouse.",
    },
    {
      slug: "confetti",
      label: "Confetti",
      description: "Confetti celebrates a moment people worked for, once, over the whole window.",
    },
    {
      slug: "globe",
      label: "Globe",
      description: "A globe shows places around the world and the lines between them. People can turn it.",
    },
    {
      slug: "progressive-blur",
      label: "Progressive blur",
      description: "A progressive blur grows towards one edge of a picture or a list.",
    },
    {
      slug: "testimonial-card",
      label: "Testimonial card",
      description: "A testimonial card shows what somebody said about a product, with their name and picture.",
    },
    {
      slug: "orbiting-circles",
      label: "Orbiting circles",
      description: "Orbiting circles turn icons around one thing in the middle.",
    },
    {
      slug: "tree-view",
      label: "Tree view",
      description: "A tree view shows things inside other things, such as folders and files, and opens one level at a time.",
    },
    {
      slug: "dock",
      label: "Dock",
      description: "A dock is a short row of large icons for the apps or tools people use most. The icon under the mouse grows.",
    },
    {
      slug: "page-header",
      label: "Page header",
      description: "A page header is the top of a page in an app: where you are, what this page is and what you can do here.",
    },
    {
      slug: "lightbox",
      label: "Lightbox",
      description: "A lightbox shows pictures over the whole window, with a way to turn, zoom and go back.",
    },
    {
      slug: "coachmark",
      label: "Coachmark",
      description: "A coachmark points at one part of a page at a time and says what it is for, as a short tour.",
    },
    {
      slug: "notification-center",
      label: "Notification center",
      description: "A notification center is a bell that counts what is new and opens the list of messages.",
    },
    {
      slug: "speed-dial",
      label: "Speed dial",
      description: "A speed dial is one round button that opens a few ways to start something, such as a note, a photo or a recording.",
    },
    {
      slug: "action-bar",
      label: "Action bar",
      description: "An action bar shows what people can do with the rows or files they selected, and goes away with the selection.",
    },
    {
      slug: "floating-toolbar",
      label: "Floating toolbar",
      description: "A floating toolbar brings tools to the text people select, such as Bold, a link or a comment.",
    },
    {
      slug: "morphing-dialog",
      label: "Morphing dialog",
      description: "A morphing dialog is a card that grows into a dialog, so people see where the details come from.",
    },
    {
      slug: "image-cropper",
      label: "Image cropper",
      description: "An image cropper chooses the part of a picture to use, for a profile photo or a cover.",
    },
    {
      slug: "hold-to-confirm",
      label: "Hold to confirm",
      description: "Hold to confirm is a button that needs a long press, for something that can't be undone.",
    },
    {
      slug: "swipe-to-confirm",
      label: "Swipe to confirm",
      description: "Swipe to confirm is a handle that people pull across to say yes, such as to a payment on a phone.",
    },
    {
      slug: "swipe-row",
      label: "Swipe row",
      description: "A swipe row is a list row with actions behind it, such as Archive and Delete, that show when people swipe.",
    },
    {
      slug: "usage-meter",
      label: "Usage meter",
      description: "A usage meter shows how much of a limit is used, such as storage, seats or messages, and warns near the end.",
    },
    {
      slug: "countdown",
      label: "Countdown",
      description: "A countdown shows the time left until a moment, such as a launch, the end of a sale or a code that runs out.",
    },
    {
      slug: "status-indicator",
      label: "Status indicator",
      description: "A status indicator is a dot with a word that says how something is right now, such as Online or Down.",
    },
    {
      slug: "scroll-progress",
      label: "Scroll progress",
      description: "A scroll progress bar shows how far people are in a long page, with a button to go back to the top.",
    },
    {
      slug: "filter-builder",
      label: "Filter builder",
      description: "A filter builder lets people put together their own conditions, joined by all or any, to narrow a long list.",
    },
    {
      slug: "theme-toggle",
      label: "Theme toggle",
      description: "A theme toggle switches a site between Light and Dark, or lets it follow the device.",
    },
  ],
  macos: [
    {
      slug: "button",
      label: "Button",
      description: "A push button runs an action in a Mac window or dialog. The default button responds to Return.",
    },
    {
      slug: "icon-button",
      label: "Icon button",
      description: "An icon button shows only a symbol, in toolbars and next to fields, with a tooltip for its name.",
    },
    {
      slug: "pop-up-button",
      label: "Pop-up button",
      description: "A pop-up button picks one option from a menu and shows the current choice.",
    },
    {
      slug: "pull-down-button",
      label: "Pull-down button",
      description: "A pull-down button opens a menu of actions, such as the actions for a selection.",
    },
    {
      slug: "segmented-control",
      label: "Segmented control",
      description: "A segmented control switches between views or picks one of a few options.",
    },
    {
      slug: "text-field",
      label: "Text field",
      description: "A text field takes a line of text in a form, a dialog or a toolbar.",
    },
    {
      slug: "search-field",
      label: "Search field",
      description: "A search field filters or finds content, often in the toolbar of a window.",
    },
    {
      slug: "checkbox",
      label: "Checkbox",
      description: "A checkbox turns one option on or off, or picks several options from a group.",
    },
    {
      slug: "radio-button",
      label: "Radio button",
      description: "Radio buttons pick one option from a small group that is always visible.",
    },
    {
      slug: "switch",
      label: "Switch",
      description: "A switch turns a whole feature on or off, such as a service in Settings.",
    },
    {
      slug: "slider",
      label: "Slider",
      description: "A slider picks a value from a range by dragging, with optional tick marks.",
    },
    {
      slug: "stepper",
      label: "Stepper",
      description: "A stepper adds or removes one step from a number, next to a field that shows it.",
    },
    {
      slug: "date-picker",
      label: "Date picker",
      description: "A date picker enters a date or a time in a field, or picks one on a calendar.",
    },
    {
      slug: "progress-indicator",
      label: "Progress indicator",
      description: "A progress indicator shows a task with a known length as a bar, or an unknown one as a spinner.",
    },
    {
      slug: "badge",
      label: "Badge",
      description: "A badge shows a count next to a sidebar row or on the app icon in the Dock.",
    },
    {
      slug: "alert",
      label: "Alert",
      description: "An alert tells people about a problem or asks them to confirm an action, attached to a window.",
    },
    {
      slug: "sheet",
      label: "Sheet",
      description: "A sheet is a dialog attached to a window, for a task people finish before going on.",
    },
    {
      slug: "popover",
      label: "Popover",
      description: "A popover shows more controls or details next to the control that opened it.",
    },
    {
      slug: "menu",
      label: "Menu",
      description: "A menu lists commands, in the menu bar, a context menu or a pull-down button.",
    },
    {
      slug: "toolbar",
      label: "Toolbar",
      description: "A toolbar holds the most used commands and the search field of a window.",
    },
    {
      slug: "sidebar",
      label: "Sidebar",
      description: "A sidebar lists the top-level places of a window, such as folders or mailboxes.",
    },
    {
      slug: "tab-view",
      label: "Tab view",
      description: "A tab view switches between panes of related controls, as in a settings window.",
    },
    {
      slug: "table",
      label: "Table",
      description: "A table shows rows of data in sortable columns, such as files or messages.",
    },
    {
      slug: "disclosure-group",
      label: "Disclosure group",
      description: "A disclosure group shows or hides a set of controls or rows under a label.",
    },
    {
      slug: "prompt-input",
      label: "Prompt input",
      description: "A prompt input is where people write to an assistant, add files and send. It grows with the text and turns Send into Stop.",
    },
    {
      slug: "message",
      label: "Message",
      description: "A message is one turn in a conversation: a bubble for people, and the full width for the assistant.",
    },
    {
      slug: "conversation",
      label: "Conversation",
      description: "A conversation is the scrolling list of messages. It follows new text and keeps the place of people who scrolled up.",
    },
    {
      slug: "conversation-list",
      label: "Conversation list",
      description: "A conversation list shows earlier chats grouped by date, with a button to start a new one.",
    },
    {
      slug: "message-actions",
      label: "Message actions",
      description: "Message actions let people copy a reply, rate it or ask for a new one.",
    },
    {
      slug: "branch-switcher",
      label: "Branch switcher",
      description: "A branch switcher moves between versions of the same message after a retry or an edit.",
    },
    {
      slug: "typing-indicator",
      label: "Typing indicator",
      description: "A typing indicator shows that the assistant has started on a reply but has no text to show yet.",
    },
    {
      slug: "suggestions",
      label: "Suggestions",
      description: "Suggestions are short prompts people can send as they are, to start a conversation or to go on with it.",
    },
    {
      slug: "reasoning",
      label: "Reasoning",
      description: "Reasoning shows that the assistant is thinking, and keeps the steps for people who want to read them.",
    },
    {
      slug: "tool-call",
      label: "Tool call",
      description: "A tool call shows one thing the assistant does with a tool, such as a search or a change in a file.",
    },
    {
      slug: "approval",
      label: "Approval",
      description: "An approval asks for a yes before the assistant does something that matters, such as sending an email.",
    },
    {
      slug: "clarifying-question",
      label: "Clarifying question",
      description: "A clarifying question lets the assistant ask what people mean, with ready answers.",
    },
    {
      slug: "sources",
      label: "Sources",
      description: "Sources show the pages and files a reply is based on, so people can check it.",
    },
    {
      slug: "attachment",
      label: "Attachment",
      description: "An attachment is a file or an image that goes with a message, before and after it is sent.",
    },
    {
      slug: "model-picker",
      label: "Model picker",
      description: "A model picker shows which model answers and lets people change it.",
    },
    {
      slug: "context-meter",
      label: "Context meter",
      description: "A context meter shows how much of the memory of a conversation is used.",
    },
    {
      slug: "plan",
      label: "Plan",
      description: "A plan shows what the assistant wants to do, step by step, before it starts.",
    },
    {
      slug: "task-list",
      label: "Task list",
      description: "A task list shows the work of an agent as a checklist that updates while it runs.",
    },
    {
      slug: "checkpoint",
      label: "Checkpoint",
      description: "A checkpoint marks a saved point in a conversation that people can go back to.",
    },
    {
      slug: "queue",
      label: "Queue",
      description: "A queue holds messages people write while the assistant is busy, in the order they will be sent.",
    },
    {
      slug: "agent-card",
      label: "Agent card",
      description: "An agent card shows who an agent is, what it is for and what it does right now.",
    },
    {
      slug: "subagent-tree",
      label: "Subagent tree",
      description: "A subagent tree shows an agent and the agents it started, with the state of each.",
    },
    {
      slug: "run-timeline",
      label: "Run timeline",
      description: "A run timeline puts every step of a run on one time axis, so slow and failed steps stand out.",
    },
    {
      slug: "artifact-panel",
      label: "Artifact panel",
      description: "An artifact panel holds work that is too big for a message, such as a page or a document, next to the conversation.",
    },
    {
      slug: "diff-viewer",
      label: "Diff viewer",
      description: "A diff viewer shows what changed in a file, line by line, with Accept and Reject.",
    },
    {
      slug: "terminal",
      label: "Terminal",
      description: "A terminal shows the commands an agent runs and what they print.",
    },
    {
      slug: "stack-trace",
      label: "Stack trace",
      description: "A stack trace turns the text of an error into its message, the code that failed and the calls that led to it.",
    },
    {
      slug: "test-results",
      label: "Test results",
      description: "Test results show how a test run went, with the failed tests and their errors first in view.",
    },
    {
      slug: "web-preview",
      label: "Web preview",
      description: "A web preview runs a page the assistant built in a small browser, at the width of a desktop, a tablet or a phone.",
    },
    {
      slug: "voice-input",
      label: "Voice input",
      description: "A voice input lets people talk instead of type, with bars that follow the voice.",
    },
    {
      slug: "voice-orb",
      label: "Voice orb",
      description: "A voice orb is the face of a voice conversation: it shows when the assistant listens, thinks or speaks.",
    },
    {
      slug: "transcript",
      label: "Transcript",
      description: "A transcript shows what was said, by whom and when, and follows the recording.",
    },
    {
      slug: "image-generation",
      label: "Image generation",
      description: "Image generation shows images while they are made, then lets people choose, download or try again.",
    },
    {
      slug: "workflow-canvas",
      label: "Workflow canvas",
      description: "A workflow canvas shows the steps of an automation, how they connect and which one runs now.",
    },
    {
      slug: "timeline",
      label: "Timeline",
      description: "A timeline shows what happened in order along one line, such as the steps of an order or the story of a company.",
    },
    {
      slug: "carousel",
      label: "Carousel",
      description: "A carousel holds slides in one row that people swipe, scroll or step through, such as photos or offers.",
    },
    {
      slug: "sortable-list",
      label: "Sortable list",
      description: "A sortable list lets people put things in their own order by dragging, with the keyboard or with buttons.",
    },
    {
      slug: "rolling-number",
      label: "Rolling number",
      description: "A rolling number turns its digits to the new value when it changes, so people notice it.",
    },
    {
      slug: "image-compare",
      label: "Image compare",
      description: "Image compare puts two versions of one picture on top of each other, with a line to drag between them.",
    },
    {
      slug: "key-value-list",
      label: "Key value list",
      description: "A key value list shows the facts about one thing, each name with its value.",
    },
    {
      slug: "comparison-table",
      label: "Comparison table",
      description: "A comparison table puts plans or products next to each other, one feature in each row.",
    },
    {
      slug: "json-viewer",
      label: "JSON viewer",
      description: "A JSON viewer shows data as a tree that opens and closes, for logs, webhooks and API answers.",
    },
    {
      slug: "audio-player",
      label: "Audio player",
      description: "An audio player plays a sound file, such as an episode, a song or a voice message.",
    },
    {
      slug: "video-player",
      label: "Video player",
      description: "A video player plays a video with its own controls: position, sound, captions, speed and full screen.",
    },
    {
      slug: "event-calendar",
      label: "Event calendar",
      description: "An event calendar shows what is planned by month, by week or as a list.",
    },
    {
      slug: "gantt",
      label: "Gantt",
      description: "A Gantt chart shows tasks as bars on a line of days, and which task waits for which.",
    },
    {
      slug: "kanban",
      label: "Kanban",
      description: "A Kanban board shows work in columns from start to done, and people move the cards along.",
    },
    {
      slug: "org-chart",
      label: "Org chart",
      description: "An org chart shows who works with whom, from the top down. Each team opens and closes.",
    },
    {
      slug: "leaderboard",
      label: "Leaderboard",
      description: "A leaderboard ranks people or teams by score, with their place and how it changed.",
    },
    {
      slug: "file-manager",
      label: "File manager",
      description: "A file manager shows files and folders that people open, rename, move and delete, as a list or a grid.",
    },
    {
      slug: "editable-grid",
      label: "Editable grid",
      description: "An editable grid is a table people type in, like a small spreadsheet.",
    },
    {
      slug: "swipe-deck",
      label: "Swipe deck",
      description: "A swipe deck shows one card at a time, and people throw it left or right to decide.",
    },
    {
      slug: "area-chart",
      label: "Area chart",
      description: "An area chart shows a trend over time as a line over a light fill, with one series or a few, side by side or stacked.",
    },
    {
      slug: "bar-chart",
      label: "Bar chart",
      description: "A bar chart compares series across months or groups, with bars side by side or stacked on top of each other.",
    },
    {
      slug: "donut-chart",
      label: "Donut chart",
      description: "A donut chart shows the parts of one whole, with the total in the middle and every part named beside it.",
    },
    {
      slug: "sparkline",
      label: "Sparkline",
      description: "A sparkline is a word-sized trend without axes, for a table row, a stat card or a sentence.",
    },
    {
      slug: "radar-chart",
      label: "Radar chart",
      description: "A radar chart compares the shape of two or three things scored on the same measures.",
    },
    {
      slug: "radial-chart",
      label: "Radial chart",
      description: "A radial chart shows a few values against the same whole, each as its own ring.",
    },
    {
      slug: "scatter-chart",
      label: "Scatter chart",
      description: "A scatter chart places items on two measures, to see if they move together and which ones stand out.",
    },
    {
      slug: "heatmap",
      label: "Heatmap",
      description: "A heatmap is a grid where a darker cell is a higher number, for busy hours or how groups come back over time.",
    },
    {
      slug: "funnel-chart",
      label: "Funnel chart",
      description: "A funnel chart shows how many people are left at every step, and where most of them stop.",
    },
    {
      slug: "gauge-chart",
      label: "Gauge chart",
      description: "A gauge chart shows one value between its lowest and highest, with zones that say if it is good.",
    },
    {
      slug: "treemap",
      label: "Treemap",
      description: "A treemap shows many parts of one whole as tiles, with the largest first.",
    },
    {
      slug: "waterfall-chart",
      label: "Waterfall chart",
      description: "A waterfall chart shows how a number got from its start to its end, one gain or loss at a time.",
    },
    {
      slug: "sankey-chart",
      label: "Sankey chart",
      description: "A Sankey chart shows how an amount splits and joins on its way, such as from traffic source to page to result.",
    },
    {
      slug: "candlestick-chart",
      label: "Candlestick chart",
      description: "A candlestick chart shows the open, high, low and close of a price for each day.",
    },
    {
      slug: "bullet-chart",
      label: "Bullet chart",
      description: "A bullet chart shows a value against its target in one thin row, for a list of goals.",
    },
    {
      slug: "box-plot",
      label: "Box plot",
      description: "A box plot shows how values are spread in each group: the middle half, the median and the outliers.",
    },
    {
      slug: "comment-thread",
      label: "Comment thread",
      description: "A comment thread is a talk about one thing on the page, with replies and a way to close it.",
    },
    {
      slug: "activity-feed",
      label: "Activity feed",
      description: "An activity feed shows what people did, newest first and by day.",
    },
    {
      slug: "reaction-bar",
      label: "Reaction bar",
      description: "A reaction bar holds the emoji people put under a message or a post.",
    },
    {
      slug: "presence-bar",
      label: "Presence bar",
      description: "A presence bar shows who has the same page open right now.",
    },
    {
      slug: "live-cursors",
      label: "Live cursors",
      description: "Live cursors show where the others point on the page you share.",
    },
    {
      slug: "version-history",
      label: "Version history",
      description: "Version history lists the earlier versions of a document: who changed it, when, and a way back.",
    },
    {
      slug: "number-input",
      label: "Number input",
      description: "A number input takes an amount that people often change by one, such as a quantity or a number of guests.",
    },
    {
      slug: "password-input",
      label: "Password input",
      description: "A password input hides what people type, lets them check it, and says what a new password needs.",
    },
    {
      slug: "tag-input",
      label: "Tag input",
      description: "A tag input takes several short values in one field, such as labels, skills or email addresses.",
    },
    {
      slug: "phone-input",
      label: "Phone input",
      description: "A phone input takes a number with its country, groups the digits, and always gives you the full number.",
    },
    {
      slug: "currency-input",
      label: "Currency input",
      description: "A currency input takes an amount of money and writes it the way people in that country do.",
    },
    {
      slug: "mention-input",
      label: "Mention input",
      description: "A mention input is a text box where an @ brings up people, so a comment reaches the right one.",
    },
    {
      slug: "time-picker",
      label: "Time picker",
      description: "A time picker takes a time of day. People type it, change it with the arrow keys, or choose it from columns.",
    },
    {
      slug: "color-picker",
      label: "Color picker",
      description: "A color picker lets people choose a color by eye, by code, or from the colors you offer.",
    },
    {
      slug: "emoji-picker",
      label: "Emoji picker",
      description: "An emoji picker finds an emoji by name or by group, for reactions, messages and icons.",
    },
    {
      slug: "people-picker",
      label: "People picker",
      description: "A people picker chooses the people to assign, invite or share with, each with a picture and a name.",
    },
    {
      slug: "country-picker",
      label: "Country picker",
      description: "A country picker chooses a country or region from the full list, with its flag and a search.",
    },
    {
      slug: "rating",
      label: "Rating",
      description: "A rating asks for a score from one to five, or shows the average of many.",
    },
    {
      slug: "inline-edit",
      label: "Inline edit",
      description: "Inline edit is text that turns into a field when people press it, so a name can change where it stands.",
    },
    {
      slug: "copy-field",
      label: "Copy field",
      description: "A copy field shows text people take somewhere else, such as a link or an API key, with a button to copy it.",
    },
    {
      slug: "rich-text-editor",
      label: "Rich text editor",
      description: "A rich text editor takes text with headings, lists, links and emphasis, for posts, notes and descriptions.",
    },
    {
      slug: "signature-pad",
      label: "Signature pad",
      description: "A signature pad takes a signature, drawn with a finger, a pen or a mouse, or typed as a name.",
    },
    {
      slug: "keypad",
      label: "Keypad",
      description: "A keypad is a set of big number keys for a PIN or an amount, on a phone, a kiosk or a till.",
    },
    {
      slug: "checkbox-tree",
      label: "Checkbox tree",
      description: "A checkbox tree chooses from options in groups, such as folders, permissions or categories.",
    },
    {
      slug: "transfer-list",
      label: "Transfer list",
      description: "A transfer list moves items between two lists, so people see what is chosen and what is left.",
    },
    {
      slug: "filter-chips",
      label: "Filter chips",
      description: "Filter chips narrow a list with one press each, and always show which filters are on.",
    },
    {
      slug: "poll",
      label: "Poll",
      description: "A poll asks a group one question and shows how everyone voted.",
    },
    {
      slug: "split-button",
      label: "Split button",
      description: "A split button runs the usual action in one press and keeps other ways to do it in a menu next to it.",
    },
    {
      slug: "marquee",
      label: "Marquee",
      description: "A marquee is a row of logos or quotes that runs past without an end.",
    },
    {
      slug: "bento-grid",
      label: "Bento grid",
      description: "A bento grid shows what a product does in cards of different sizes that fit together.",
    },
    {
      slug: "text-reveal",
      label: "Text reveal",
      description: "Text reveal brings a heading or a paragraph in word by word, on its own or while people scroll.",
    },
    {
      slug: "text-shimmer",
      label: "Text shimmer",
      description: "Text shimmer lets a band of light pass over words while something is being worked on.",
    },
    {
      slug: "text-scramble",
      label: "Text scramble",
      description: "Text scramble rolls letters through random signs until the right text is there.",
    },
    {
      slug: "text-morph",
      label: "Text morph",
      description: "Text morph turns one short text into the next, and moves the letters they share.",
    },
    {
      slug: "typewriter",
      label: "Typewriter",
      description: "A typewriter types words and erases them again, one after the other.",
    },
    {
      slug: "gradient-text",
      label: "Gradient text",
      description: "Gradient text gives one word or line of a large heading two colors.",
    },
    {
      slug: "blur-fade",
      label: "Blur fade",
      description: "Blur fade brings content in once it is on the screen, from soft to sharp.",
    },
    {
      slug: "animated-list",
      label: "Animated list",
      description: "An animated list lets its items come in one after the other and push the rest away.",
    },
    {
      slug: "animated-beam",
      label: "Animated beam",
      description: "An animated beam is a line between two things, with light that runs along it.",
    },
    {
      slug: "border-beam",
      label: "Border beam",
      description: "A border beam is a light that runs around the border of a card.",
    },
    {
      slug: "spotlight-card",
      label: "Spotlight card",
      description: "A spotlight card has a soft light under the mouse, on its face and its border.",
    },
    {
      slug: "tilt-card",
      label: "Tilt card",
      description: "A tilt card leans towards the mouse, as if it had a depth.",
    },
    {
      slug: "magnetic-button",
      label: "Magnetic button",
      description: "A magnetic button leans towards the mouse when it comes near.",
    },
    {
      slug: "shimmer-button",
      label: "Shimmer button",
      description: "A shimmer button has a light that passes over it now and then, for the main action of a landing page.",
    },
    {
      slug: "dot-pattern",
      label: "Dot pattern",
      description: "A dot pattern is a quiet background of small dots that fades out at the edges.",
    },
    {
      slug: "grid-pattern",
      label: "Grid pattern",
      description: "A grid pattern is a quiet background of thin lines, with squares you can fill.",
    },
    {
      slug: "particles",
      label: "Particles",
      description: "Particles are small dots that drift behind something and make way for the mouse.",
    },
    {
      slug: "confetti",
      label: "Confetti",
      description: "Confetti celebrates a moment people worked for, once, over the whole window.",
    },
    {
      slug: "globe",
      label: "Globe",
      description: "A globe shows places around the world and the lines between them. People can turn it.",
    },
    {
      slug: "progressive-blur",
      label: "Progressive blur",
      description: "A progressive blur grows towards one edge of a picture or a list.",
    },
    {
      slug: "testimonial-card",
      label: "Testimonial card",
      description: "A testimonial card shows what somebody said about a product, with their name and picture.",
    },
    {
      slug: "orbiting-circles",
      label: "Orbiting circles",
      description: "Orbiting circles turn icons around one thing in the middle.",
    },
    {
      slug: "tree-view",
      label: "Tree view",
      description: "A tree view shows things inside other things, such as folders and files, and opens one level at a time.",
    },
    {
      slug: "dock",
      label: "Dock",
      description: "A dock is a short row of large icons for the apps or tools people use most. The icon under the mouse grows.",
    },
    {
      slug: "page-header",
      label: "Page header",
      description: "A page header is the top of a page in an app: where you are, what this page is and what you can do here.",
    },
    {
      slug: "lightbox",
      label: "Lightbox",
      description: "A lightbox shows pictures over the whole window, with a way to turn, zoom and go back.",
    },
    {
      slug: "coachmark",
      label: "Coachmark",
      description: "A coachmark points at one part of a page at a time and says what it is for, as a short tour.",
    },
    {
      slug: "notification-center",
      label: "Notification center",
      description: "A notification center is a bell that counts what is new and opens the list of messages.",
    },
    {
      slug: "speed-dial",
      label: "Speed dial",
      description: "A speed dial is one round button that opens a few ways to start something, such as a note, a photo or a recording.",
    },
    {
      slug: "action-bar",
      label: "Action bar",
      description: "An action bar shows what people can do with the rows or files they selected, and goes away with the selection.",
    },
    {
      slug: "floating-toolbar",
      label: "Floating toolbar",
      description: "A floating toolbar brings tools to the text people select, such as Bold, a link or a comment.",
    },
    {
      slug: "morphing-dialog",
      label: "Morphing dialog",
      description: "A morphing dialog is a card that grows into a dialog, so people see where the details come from.",
    },
    {
      slug: "image-cropper",
      label: "Image cropper",
      description: "An image cropper chooses the part of a picture to use, for a profile photo or a cover.",
    },
    {
      slug: "hold-to-confirm",
      label: "Hold to confirm",
      description: "Hold to confirm is a button that needs a long press, for something that can't be undone.",
    },
    {
      slug: "swipe-to-confirm",
      label: "Swipe to confirm",
      description: "Swipe to confirm is a handle that people pull across to say yes, such as to a payment on a phone.",
    },
    {
      slug: "swipe-row",
      label: "Swipe row",
      description: "A swipe row is a list row with actions behind it, such as Archive and Delete, that show when people swipe.",
    },
    {
      slug: "usage-meter",
      label: "Usage meter",
      description: "A usage meter shows how much of a limit is used, such as storage, seats or messages, and warns near the end.",
    },
    {
      slug: "countdown",
      label: "Countdown",
      description: "A countdown shows the time left until a moment, such as a launch, the end of a sale or a code that runs out.",
    },
    {
      slug: "status-indicator",
      label: "Status indicator",
      description: "A status indicator is a dot with a word that says how something is right now, such as Online or Down.",
    },
    {
      slug: "scroll-progress",
      label: "Scroll progress",
      description: "A scroll progress bar shows how far people are in a long page, with a button to go back to the top.",
    },
    {
      slug: "filter-builder",
      label: "Filter builder",
      description: "A filter builder lets people put together their own conditions, joined by all or any, to narrow a long list.",
    },
    {
      slug: "theme-toggle",
      label: "Theme toggle",
      description: "A theme toggle switches a site between Light and Dark, or lets it follow the device.",
    },
  ],
  android: [
    {
      slug: "button",
      label: "Button",
      description: "Buttons start an action. Use one filled button for the main action of a screen.",
    },
    {
      slug: "fab",
      label: "FAB",
      description: "A floating action button holds the single most important action of a screen, such as compose.",
    },
    {
      slug: "icon-button",
      label: "Icon button",
      description: "An icon button runs an action with an icon alone, in app bars and on cards.",
    },
    {
      slug: "segmented-button",
      label: "Segmented button",
      description: "A segmented button picks one or more options, or switches between views.",
    },
    {
      slug: "chip",
      label: "Chip",
      description: "Chips filter content, suggest replies or show input as compact elements.",
    },
    {
      slug: "menu",
      label: "Menu",
      description: "A menu shows a list of choices or actions on a temporary surface.",
    },
    {
      slug: "text-field",
      label: "Text field",
      description: "A text field takes text with a floating label, supporting text and an error state.",
    },
    {
      slug: "checkbox",
      label: "Checkbox",
      description: "A checkbox selects one or more options from a list, or turns one option on.",
    },
    {
      slug: "radio-button",
      label: "Radio button",
      description: "Radio buttons pick one option from a list where every option is visible.",
    },
    {
      slug: "switch",
      label: "Switch",
      description: "A switch turns one setting on or off right away.",
    },
    {
      slug: "slider",
      label: "Slider",
      description: "A slider picks a value or a range from a continuous or stepped scale.",
    },
    {
      slug: "snackbar",
      label: "Snackbar",
      description: "A snackbar shows a short message about a process at the bottom of the screen, with an optional action.",
    },
    {
      slug: "progress-indicator",
      label: "Progress indicator",
      description: "A progress indicator shows the progress of a task as a line or a circle.",
    },
    {
      slug: "badge",
      label: "Badge",
      description: "A badge shows a count or a dot on a navigation icon.",
    },
    {
      slug: "dialog",
      label: "Dialog",
      description: "A dialog asks for a decision or shows important information before people go on.",
    },
    {
      slug: "bottom-sheet",
      label: "Bottom sheet",
      description: "A bottom sheet shows secondary content or actions anchored to the bottom of the screen.",
    },
    {
      slug: "top-app-bar",
      label: "Top app bar",
      description: "A top app bar shows the title of a screen with navigation and actions.",
    },
    {
      slug: "navigation-bar",
      label: "Navigation bar",
      description: "A navigation bar switches between three to five top-level destinations on phones.",
    },
    {
      slug: "navigation-drawer",
      label: "Navigation drawer",
      description: "A navigation drawer lists destinations in a panel from the start edge of the screen.",
    },
    {
      slug: "tabs",
      label: "Tabs",
      description: "Tabs switch between related views of content at the same level.",
    },
    {
      slug: "list-item",
      label: "List item",
      description: "A list item shows one row of a list, with leading and trailing elements.",
    },
    {
      slug: "card",
      label: "Card",
      description: "A card holds content and actions about one subject, such as a photo or an event.",
    },
    {
      slug: "divider",
      label: "Divider",
      description: "A divider is a thin line that separates content in lists and layouts.",
    },
    {
      slug: "prompt-input",
      label: "Prompt input",
      description: "A prompt input is where people write to an assistant, add files and send. It grows with the text and turns Send into Stop.",
    },
    {
      slug: "message",
      label: "Message",
      description: "A message is one turn in a conversation: a bubble for people, and the full width for the assistant.",
    },
    {
      slug: "conversation",
      label: "Conversation",
      description: "A conversation is the scrolling list of messages. It follows new text and keeps the place of people who scrolled up.",
    },
    {
      slug: "conversation-list",
      label: "Conversation list",
      description: "A conversation list shows earlier chats grouped by date, with a button to start a new one.",
    },
    {
      slug: "message-actions",
      label: "Message actions",
      description: "Message actions let people copy a reply, rate it or ask for a new one.",
    },
    {
      slug: "branch-switcher",
      label: "Branch switcher",
      description: "A branch switcher moves between versions of the same message after a retry or an edit.",
    },
    {
      slug: "typing-indicator",
      label: "Typing indicator",
      description: "A typing indicator shows that the assistant has started on a reply but has no text to show yet.",
    },
    {
      slug: "suggestions",
      label: "Suggestions",
      description: "Suggestions are short prompts people can send as they are, to start a conversation or to go on with it.",
    },
    {
      slug: "reasoning",
      label: "Reasoning",
      description: "Reasoning shows that the assistant is thinking, and keeps the steps for people who want to read them.",
    },
    {
      slug: "tool-call",
      label: "Tool call",
      description: "A tool call shows one thing the assistant does with a tool, such as a search or a change in a file.",
    },
    {
      slug: "approval",
      label: "Approval",
      description: "An approval asks for a yes before the assistant does something that matters, such as sending an email.",
    },
    {
      slug: "clarifying-question",
      label: "Clarifying question",
      description: "A clarifying question lets the assistant ask what people mean, with ready answers.",
    },
    {
      slug: "sources",
      label: "Sources",
      description: "Sources show the pages and files a reply is based on, so people can check it.",
    },
    {
      slug: "attachment",
      label: "Attachment",
      description: "An attachment is a file or an image that goes with a message, before and after it is sent.",
    },
    {
      slug: "model-picker",
      label: "Model picker",
      description: "A model picker shows which model answers and lets people change it.",
    },
    {
      slug: "context-meter",
      label: "Context meter",
      description: "A context meter shows how much of the memory of a conversation is used.",
    },
    {
      slug: "plan",
      label: "Plan",
      description: "A plan shows what the assistant wants to do, step by step, before it starts.",
    },
    {
      slug: "task-list",
      label: "Task list",
      description: "A task list shows the work of an agent as a checklist that updates while it runs.",
    },
    {
      slug: "checkpoint",
      label: "Checkpoint",
      description: "A checkpoint marks a saved point in a conversation that people can go back to.",
    },
    {
      slug: "queue",
      label: "Queue",
      description: "A queue holds messages people write while the assistant is busy, in the order they will be sent.",
    },
    {
      slug: "agent-card",
      label: "Agent card",
      description: "An agent card shows who an agent is, what it is for and what it does right now.",
    },
    {
      slug: "subagent-tree",
      label: "Subagent tree",
      description: "A subagent tree shows an agent and the agents it started, with the state of each.",
    },
    {
      slug: "run-timeline",
      label: "Run timeline",
      description: "A run timeline puts every step of a run on one time axis, so slow and failed steps stand out.",
    },
    {
      slug: "artifact-panel",
      label: "Artifact panel",
      description: "An artifact panel holds work that is too big for a message, such as a page or a document, next to the conversation.",
    },
    {
      slug: "diff-viewer",
      label: "Diff viewer",
      description: "A diff viewer shows what changed in a file, line by line, with Accept and Reject.",
    },
    {
      slug: "terminal",
      label: "Terminal",
      description: "A terminal shows the commands an agent runs and what they print.",
    },
    {
      slug: "stack-trace",
      label: "Stack trace",
      description: "A stack trace turns the text of an error into its message, the code that failed and the calls that led to it.",
    },
    {
      slug: "test-results",
      label: "Test results",
      description: "Test results show how a test run went, with the failed tests and their errors first in view.",
    },
    {
      slug: "web-preview",
      label: "Web preview",
      description: "A web preview runs a page the assistant built in a small browser, at the width of a desktop, a tablet or a phone.",
    },
    {
      slug: "voice-input",
      label: "Voice input",
      description: "A voice input lets people talk instead of type, with bars that follow the voice.",
    },
    {
      slug: "voice-orb",
      label: "Voice orb",
      description: "A voice orb is the face of a voice conversation: it shows when the assistant listens, thinks or speaks.",
    },
    {
      slug: "transcript",
      label: "Transcript",
      description: "A transcript shows what was said, by whom and when, and follows the recording.",
    },
    {
      slug: "image-generation",
      label: "Image generation",
      description: "Image generation shows images while they are made, then lets people choose, download or try again.",
    },
    {
      slug: "workflow-canvas",
      label: "Workflow canvas",
      description: "A workflow canvas shows the steps of an automation, how they connect and which one runs now.",
    },
    {
      slug: "timeline",
      label: "Timeline",
      description: "A timeline shows what happened in order along one line, such as the steps of an order or the story of a company.",
    },
    {
      slug: "carousel",
      label: "Carousel",
      description: "A carousel holds slides in one row that people swipe, scroll or step through, such as photos or offers.",
    },
    {
      slug: "sortable-list",
      label: "Sortable list",
      description: "A sortable list lets people put things in their own order by dragging, with the keyboard or with buttons.",
    },
    {
      slug: "rolling-number",
      label: "Rolling number",
      description: "A rolling number turns its digits to the new value when it changes, so people notice it.",
    },
    {
      slug: "image-compare",
      label: "Image compare",
      description: "Image compare puts two versions of one picture on top of each other, with a line to drag between them.",
    },
    {
      slug: "key-value-list",
      label: "Key value list",
      description: "A key value list shows the facts about one thing, each name with its value.",
    },
    {
      slug: "comparison-table",
      label: "Comparison table",
      description: "A comparison table puts plans or products next to each other, one feature in each row.",
    },
    {
      slug: "json-viewer",
      label: "JSON viewer",
      description: "A JSON viewer shows data as a tree that opens and closes, for logs, webhooks and API answers.",
    },
    {
      slug: "audio-player",
      label: "Audio player",
      description: "An audio player plays a sound file, such as an episode, a song or a voice message.",
    },
    {
      slug: "video-player",
      label: "Video player",
      description: "A video player plays a video with its own controls: position, sound, captions, speed and full screen.",
    },
    {
      slug: "event-calendar",
      label: "Event calendar",
      description: "An event calendar shows what is planned by month, by week or as a list.",
    },
    {
      slug: "gantt",
      label: "Gantt",
      description: "A Gantt chart shows tasks as bars on a line of days, and which task waits for which.",
    },
    {
      slug: "kanban",
      label: "Kanban",
      description: "A Kanban board shows work in columns from start to done, and people move the cards along.",
    },
    {
      slug: "org-chart",
      label: "Org chart",
      description: "An org chart shows who works with whom, from the top down. Each team opens and closes.",
    },
    {
      slug: "leaderboard",
      label: "Leaderboard",
      description: "A leaderboard ranks people or teams by score, with their place and how it changed.",
    },
    {
      slug: "file-manager",
      label: "File manager",
      description: "A file manager shows files and folders that people open, rename, move and delete, as a list or a grid.",
    },
    {
      slug: "editable-grid",
      label: "Editable grid",
      description: "An editable grid is a table people type in, like a small spreadsheet.",
    },
    {
      slug: "swipe-deck",
      label: "Swipe deck",
      description: "A swipe deck shows one card at a time, and people throw it left or right to decide.",
    },
    {
      slug: "area-chart",
      label: "Area chart",
      description: "An area chart shows a trend over time as a line over a light fill, with one series or a few, side by side or stacked.",
    },
    {
      slug: "bar-chart",
      label: "Bar chart",
      description: "A bar chart compares series across months or groups, with bars side by side or stacked on top of each other.",
    },
    {
      slug: "donut-chart",
      label: "Donut chart",
      description: "A donut chart shows the parts of one whole, with the total in the middle and every part named beside it.",
    },
    {
      slug: "sparkline",
      label: "Sparkline",
      description: "A sparkline is a word-sized trend without axes, for a table row, a stat card or a sentence.",
    },
    {
      slug: "radar-chart",
      label: "Radar chart",
      description: "A radar chart compares the shape of two or three things scored on the same measures.",
    },
    {
      slug: "radial-chart",
      label: "Radial chart",
      description: "A radial chart shows a few values against the same whole, each as its own ring.",
    },
    {
      slug: "scatter-chart",
      label: "Scatter chart",
      description: "A scatter chart places items on two measures, to see if they move together and which ones stand out.",
    },
    {
      slug: "heatmap",
      label: "Heatmap",
      description: "A heatmap is a grid where a darker cell is a higher number, for busy hours or how groups come back over time.",
    },
    {
      slug: "funnel-chart",
      label: "Funnel chart",
      description: "A funnel chart shows how many people are left at every step, and where most of them stop.",
    },
    {
      slug: "gauge-chart",
      label: "Gauge chart",
      description: "A gauge chart shows one value between its lowest and highest, with zones that say if it is good.",
    },
    {
      slug: "treemap",
      label: "Treemap",
      description: "A treemap shows many parts of one whole as tiles, with the largest first.",
    },
    {
      slug: "waterfall-chart",
      label: "Waterfall chart",
      description: "A waterfall chart shows how a number got from its start to its end, one gain or loss at a time.",
    },
    {
      slug: "sankey-chart",
      label: "Sankey chart",
      description: "A Sankey chart shows how an amount splits and joins on its way, such as from traffic source to page to result.",
    },
    {
      slug: "candlestick-chart",
      label: "Candlestick chart",
      description: "A candlestick chart shows the open, high, low and close of a price for each day.",
    },
    {
      slug: "bullet-chart",
      label: "Bullet chart",
      description: "A bullet chart shows a value against its target in one thin row, for a list of goals.",
    },
    {
      slug: "box-plot",
      label: "Box plot",
      description: "A box plot shows how values are spread in each group: the middle half, the median and the outliers.",
    },
    {
      slug: "comment-thread",
      label: "Comment thread",
      description: "A comment thread is a talk about one thing on the page, with replies and a way to close it.",
    },
    {
      slug: "activity-feed",
      label: "Activity feed",
      description: "An activity feed shows what people did, newest first and by day.",
    },
    {
      slug: "reaction-bar",
      label: "Reaction bar",
      description: "A reaction bar holds the emoji people put under a message or a post.",
    },
    {
      slug: "presence-bar",
      label: "Presence bar",
      description: "A presence bar shows who has the same page open right now.",
    },
    {
      slug: "live-cursors",
      label: "Live cursors",
      description: "Live cursors show where the others point on the page you share.",
    },
    {
      slug: "version-history",
      label: "Version history",
      description: "Version history lists the earlier versions of a document: who changed it, when, and a way back.",
    },
    {
      slug: "number-input",
      label: "Number input",
      description: "A number input takes an amount that people often change by one, such as a quantity or a number of guests.",
    },
    {
      slug: "password-input",
      label: "Password input",
      description: "A password input hides what people type, lets them check it, and says what a new password needs.",
    },
    {
      slug: "search-input",
      label: "Search input",
      description: "A search input finds things on a page or a site. It empties with one press and can be reached with a key.",
    },
    {
      slug: "tag-input",
      label: "Tag input",
      description: "A tag input takes several short values in one field, such as labels, skills or email addresses.",
    },
    {
      slug: "phone-input",
      label: "Phone input",
      description: "A phone input takes a number with its country, groups the digits, and always gives you the full number.",
    },
    {
      slug: "currency-input",
      label: "Currency input",
      description: "A currency input takes an amount of money and writes it the way people in that country do.",
    },
    {
      slug: "mention-input",
      label: "Mention input",
      description: "A mention input is a text box where an @ brings up people, so a comment reaches the right one.",
    },
    {
      slug: "time-picker",
      label: "Time picker",
      description: "A time picker takes a time of day. People type it, change it with the arrow keys, or choose it from columns.",
    },
    {
      slug: "color-picker",
      label: "Color picker",
      description: "A color picker lets people choose a color by eye, by code, or from the colors you offer.",
    },
    {
      slug: "emoji-picker",
      label: "Emoji picker",
      description: "An emoji picker finds an emoji by name or by group, for reactions, messages and icons.",
    },
    {
      slug: "people-picker",
      label: "People picker",
      description: "A people picker chooses the people to assign, invite or share with, each with a picture and a name.",
    },
    {
      slug: "country-picker",
      label: "Country picker",
      description: "A country picker chooses a country or region from the full list, with its flag and a search.",
    },
    {
      slug: "rating",
      label: "Rating",
      description: "A rating asks for a score from one to five, or shows the average of many.",
    },
    {
      slug: "inline-edit",
      label: "Inline edit",
      description: "Inline edit is text that turns into a field when people press it, so a name can change where it stands.",
    },
    {
      slug: "copy-field",
      label: "Copy field",
      description: "A copy field shows text people take somewhere else, such as a link or an API key, with a button to copy it.",
    },
    {
      slug: "rich-text-editor",
      label: "Rich text editor",
      description: "A rich text editor takes text with headings, lists, links and emphasis, for posts, notes and descriptions.",
    },
    {
      slug: "signature-pad",
      label: "Signature pad",
      description: "A signature pad takes a signature, drawn with a finger, a pen or a mouse, or typed as a name.",
    },
    {
      slug: "keypad",
      label: "Keypad",
      description: "A keypad is a set of big number keys for a PIN or an amount, on a phone, a kiosk or a till.",
    },
    {
      slug: "checkbox-tree",
      label: "Checkbox tree",
      description: "A checkbox tree chooses from options in groups, such as folders, permissions or categories.",
    },
    {
      slug: "transfer-list",
      label: "Transfer list",
      description: "A transfer list moves items between two lists, so people see what is chosen and what is left.",
    },
    {
      slug: "filter-chips",
      label: "Filter chips",
      description: "Filter chips narrow a list with one press each, and always show which filters are on.",
    },
    {
      slug: "poll",
      label: "Poll",
      description: "A poll asks a group one question and shows how everyone voted.",
    },
    {
      slug: "split-button",
      label: "Split button",
      description: "A split button runs the usual action in one press and keeps other ways to do it in a menu next to it.",
    },
    {
      slug: "marquee",
      label: "Marquee",
      description: "A marquee is a row of logos or quotes that runs past without an end.",
    },
    {
      slug: "bento-grid",
      label: "Bento grid",
      description: "A bento grid shows what a product does in cards of different sizes that fit together.",
    },
    {
      slug: "text-reveal",
      label: "Text reveal",
      description: "Text reveal brings a heading or a paragraph in word by word, on its own or while people scroll.",
    },
    {
      slug: "text-shimmer",
      label: "Text shimmer",
      description: "Text shimmer lets a band of light pass over words while something is being worked on.",
    },
    {
      slug: "text-scramble",
      label: "Text scramble",
      description: "Text scramble rolls letters through random signs until the right text is there.",
    },
    {
      slug: "text-morph",
      label: "Text morph",
      description: "Text morph turns one short text into the next, and moves the letters they share.",
    },
    {
      slug: "typewriter",
      label: "Typewriter",
      description: "A typewriter types words and erases them again, one after the other.",
    },
    {
      slug: "gradient-text",
      label: "Gradient text",
      description: "Gradient text gives one word or line of a large heading two colors.",
    },
    {
      slug: "blur-fade",
      label: "Blur fade",
      description: "Blur fade brings content in once it is on the screen, from soft to sharp.",
    },
    {
      slug: "animated-list",
      label: "Animated list",
      description: "An animated list lets its items come in one after the other and push the rest away.",
    },
    {
      slug: "animated-beam",
      label: "Animated beam",
      description: "An animated beam is a line between two things, with light that runs along it.",
    },
    {
      slug: "border-beam",
      label: "Border beam",
      description: "A border beam is a light that runs around the border of a card.",
    },
    {
      slug: "shimmer-button",
      label: "Shimmer button",
      description: "A shimmer button has a light that passes over it now and then, for the main action of a landing page.",
    },
    {
      slug: "dot-pattern",
      label: "Dot pattern",
      description: "A dot pattern is a quiet background of small dots that fades out at the edges.",
    },
    {
      slug: "grid-pattern",
      label: "Grid pattern",
      description: "A grid pattern is a quiet background of thin lines, with squares you can fill.",
    },
    {
      slug: "particles",
      label: "Particles",
      description: "Particles are small dots that drift behind something and make way for the mouse.",
    },
    {
      slug: "confetti",
      label: "Confetti",
      description: "Confetti celebrates a moment people worked for, once, over the whole window.",
    },
    {
      slug: "globe",
      label: "Globe",
      description: "A globe shows places around the world and the lines between them. People can turn it.",
    },
    {
      slug: "progressive-blur",
      label: "Progressive blur",
      description: "A progressive blur grows towards one edge of a picture or a list.",
    },
    {
      slug: "testimonial-card",
      label: "Testimonial card",
      description: "A testimonial card shows what somebody said about a product, with their name and picture.",
    },
    {
      slug: "orbiting-circles",
      label: "Orbiting circles",
      description: "Orbiting circles turn icons around one thing in the middle.",
    },
    {
      slug: "tree-view",
      label: "Tree view",
      description: "A tree view shows things inside other things, such as folders and files, and opens one level at a time.",
    },
    {
      slug: "dock",
      label: "Dock",
      description: "A dock is a short row of large icons for the apps or tools people use most. The icon under the mouse grows.",
    },
    {
      slug: "page-header",
      label: "Page header",
      description: "A page header is the top of a page in an app: where you are, what this page is and what you can do here.",
    },
    {
      slug: "lightbox",
      label: "Lightbox",
      description: "A lightbox shows pictures over the whole window, with a way to turn, zoom and go back.",
    },
    {
      slug: "coachmark",
      label: "Coachmark",
      description: "A coachmark points at one part of a page at a time and says what it is for, as a short tour.",
    },
    {
      slug: "notification-center",
      label: "Notification center",
      description: "A notification center is a bell that counts what is new and opens the list of messages.",
    },
    {
      slug: "speed-dial",
      label: "Speed dial",
      description: "A speed dial is one round button that opens a few ways to start something, such as a note, a photo or a recording.",
    },
    {
      slug: "action-bar",
      label: "Action bar",
      description: "An action bar shows what people can do with the rows or files they selected, and goes away with the selection.",
    },
    {
      slug: "floating-toolbar",
      label: "Floating toolbar",
      description: "A floating toolbar brings tools to the text people select, such as Bold, a link or a comment.",
    },
    {
      slug: "morphing-dialog",
      label: "Morphing dialog",
      description: "A morphing dialog is a card that grows into a dialog, so people see where the details come from.",
    },
    {
      slug: "image-cropper",
      label: "Image cropper",
      description: "An image cropper chooses the part of a picture to use, for a profile photo or a cover.",
    },
    {
      slug: "hold-to-confirm",
      label: "Hold to confirm",
      description: "Hold to confirm is a button that needs a long press, for something that can't be undone.",
    },
    {
      slug: "swipe-to-confirm",
      label: "Swipe to confirm",
      description: "Swipe to confirm is a handle that people pull across to say yes, such as to a payment on a phone.",
    },
    {
      slug: "swipe-row",
      label: "Swipe row",
      description: "A swipe row is a list row with actions behind it, such as Archive and Delete, that show when people swipe.",
    },
    {
      slug: "usage-meter",
      label: "Usage meter",
      description: "A usage meter shows how much of a limit is used, such as storage, seats or messages, and warns near the end.",
    },
    {
      slug: "countdown",
      label: "Countdown",
      description: "A countdown shows the time left until a moment, such as a launch, the end of a sale or a code that runs out.",
    },
    {
      slug: "status-indicator",
      label: "Status indicator",
      description: "A status indicator is a dot with a word that says how something is right now, such as Online or Down.",
    },
    {
      slug: "scroll-progress",
      label: "Scroll progress",
      description: "A scroll progress bar shows how far people are in a long page, with a button to go back to the top.",
    },
    {
      slug: "filter-builder",
      label: "Filter builder",
      description: "A filter builder lets people put together their own conditions, joined by all or any, to narrow a long list.",
    },
    {
      slug: "theme-toggle",
      label: "Theme toggle",
      description: "A theme toggle switches a site between Light and Dark, or lets it follow the device.",
    },
  ],
  windows: [
    {
      slug: "button",
      label: "Button",
      description: "A button runs an action. The accent button is the main action of a page or a dialog.",
    },
    {
      slug: "toggle-button",
      label: "Toggle button",
      description: "A toggle button looks like a button and stays pressed while an option is on.",
    },
    {
      slug: "split-button",
      label: "Split button",
      description: "A split button runs a main action and opens a menu of related actions from its arrow.",
    },
    {
      slug: "text-box",
      label: "Text box",
      description: "A text box takes a line or several lines of text, with a header above it.",
    },
    {
      slug: "combo-box",
      label: "Combo box",
      description: "A combo box picks one option from a drop-down list, and can let people type their own.",
    },
    {
      slug: "check-box",
      label: "Check box",
      description: "A check box selects or clears an option, or several options from a list.",
    },
    {
      slug: "radio-button",
      label: "Radio button",
      description: "Radio buttons pick one option from a group where every option is visible.",
    },
    {
      slug: "toggle-switch",
      label: "Toggle switch",
      description: "A toggle switch turns a setting on or off right away, as in Windows Settings.",
    },
    {
      slug: "slider",
      label: "Slider",
      description: "A slider picks a value from a range by dragging the thumb.",
    },
    {
      slug: "number-box",
      label: "Number box",
      description: "A number box takes a number, with optional spin buttons and simple math.",
    },
    {
      slug: "info-bar",
      label: "Info bar",
      description: "An info bar shows an app-wide message inline, such as a connection problem.",
    },
    {
      slug: "progress-bar",
      label: "Progress bar",
      description: "A progress bar shows how much of a task is done, or that something is working.",
    },
    {
      slug: "progress-ring",
      label: "Progress ring",
      description: "A progress ring shows that something is loading, in small areas or inside buttons.",
    },
    {
      slug: "content-dialog",
      label: "Content dialog",
      description: "A content dialog asks for a decision or shows important information in a modal window.",
    },
    {
      slug: "flyout",
      label: "Flyout",
      description: "A flyout shows a light surface with controls or information next to the element that opened it.",
    },
    {
      slug: "menu-flyout",
      label: "Menu flyout",
      description: "A menu flyout shows a list of commands, from a button or as a context menu.",
    },
    {
      slug: "tooltip",
      label: "Tooltip",
      description: "A tooltip shows a short description of an element on hover or keyboard focus.",
    },
    {
      slug: "navigation-view",
      label: "Navigation view",
      description: "A navigation view holds the top-level navigation of an app, as a left pane or along the top.",
    },
    {
      slug: "title-bar",
      label: "Title bar",
      description: "A title bar shows the app's name and icon, and holds the window's caption buttons.",
    },
    {
      slug: "breadcrumb-bar",
      label: "Breadcrumb bar",
      description: "A breadcrumb bar shows the path to the current page and lets people go back up.",
    },
    {
      slug: "selector-bar",
      label: "Selector bar",
      description: "A selector bar switches between a few views of the same content.",
    },
    {
      slug: "list-item",
      label: "List item",
      description: "A list item shows one row of a list, with an icon, text and an optional action.",
    },
    {
      slug: "expander",
      label: "Expander",
      description: "An expander shows or hides content under a header, such as advanced settings.",
    },
    {
      slug: "person-picture",
      label: "Person picture",
      description: "A person picture shows a person's photo, or their initials when there is no photo.",
    },
    {
      slug: "prompt-input",
      label: "Prompt input",
      description: "A prompt input is where people write to an assistant, add files and send. It grows with the text and turns Send into Stop.",
    },
    {
      slug: "message",
      label: "Message",
      description: "A message is one turn in a conversation: a bubble for people, and the full width for the assistant.",
    },
    {
      slug: "conversation",
      label: "Conversation",
      description: "A conversation is the scrolling list of messages. It follows new text and keeps the place of people who scrolled up.",
    },
    {
      slug: "conversation-list",
      label: "Conversation list",
      description: "A conversation list shows earlier chats grouped by date, with a button to start a new one.",
    },
    {
      slug: "message-actions",
      label: "Message actions",
      description: "Message actions let people copy a reply, rate it or ask for a new one.",
    },
    {
      slug: "branch-switcher",
      label: "Branch switcher",
      description: "A branch switcher moves between versions of the same message after a retry or an edit.",
    },
    {
      slug: "typing-indicator",
      label: "Typing indicator",
      description: "A typing indicator shows that the assistant has started on a reply but has no text to show yet.",
    },
    {
      slug: "suggestions",
      label: "Suggestions",
      description: "Suggestions are short prompts people can send as they are, to start a conversation or to go on with it.",
    },
    {
      slug: "reasoning",
      label: "Reasoning",
      description: "Reasoning shows that the assistant is thinking, and keeps the steps for people who want to read them.",
    },
    {
      slug: "tool-call",
      label: "Tool call",
      description: "A tool call shows one thing the assistant does with a tool, such as a search or a change in a file.",
    },
    {
      slug: "approval",
      label: "Approval",
      description: "An approval asks for a yes before the assistant does something that matters, such as sending an email.",
    },
    {
      slug: "clarifying-question",
      label: "Clarifying question",
      description: "A clarifying question lets the assistant ask what people mean, with ready answers.",
    },
    {
      slug: "sources",
      label: "Sources",
      description: "Sources show the pages and files a reply is based on, so people can check it.",
    },
    {
      slug: "attachment",
      label: "Attachment",
      description: "An attachment is a file or an image that goes with a message, before and after it is sent.",
    },
    {
      slug: "model-picker",
      label: "Model picker",
      description: "A model picker shows which model answers and lets people change it.",
    },
    {
      slug: "context-meter",
      label: "Context meter",
      description: "A context meter shows how much of the memory of a conversation is used.",
    },
    {
      slug: "plan",
      label: "Plan",
      description: "A plan shows what the assistant wants to do, step by step, before it starts.",
    },
    {
      slug: "task-list",
      label: "Task list",
      description: "A task list shows the work of an agent as a checklist that updates while it runs.",
    },
    {
      slug: "checkpoint",
      label: "Checkpoint",
      description: "A checkpoint marks a saved point in a conversation that people can go back to.",
    },
    {
      slug: "queue",
      label: "Queue",
      description: "A queue holds messages people write while the assistant is busy, in the order they will be sent.",
    },
    {
      slug: "agent-card",
      label: "Agent card",
      description: "An agent card shows who an agent is, what it is for and what it does right now.",
    },
    {
      slug: "subagent-tree",
      label: "Subagent tree",
      description: "A subagent tree shows an agent and the agents it started, with the state of each.",
    },
    {
      slug: "run-timeline",
      label: "Run timeline",
      description: "A run timeline puts every step of a run on one time axis, so slow and failed steps stand out.",
    },
    {
      slug: "artifact-panel",
      label: "Artifact panel",
      description: "An artifact panel holds work that is too big for a message, such as a page or a document, next to the conversation.",
    },
    {
      slug: "diff-viewer",
      label: "Diff viewer",
      description: "A diff viewer shows what changed in a file, line by line, with Accept and Reject.",
    },
    {
      slug: "terminal",
      label: "Terminal",
      description: "A terminal shows the commands an agent runs and what they print.",
    },
    {
      slug: "stack-trace",
      label: "Stack trace",
      description: "A stack trace turns the text of an error into its message, the code that failed and the calls that led to it.",
    },
    {
      slug: "test-results",
      label: "Test results",
      description: "Test results show how a test run went, with the failed tests and their errors first in view.",
    },
    {
      slug: "web-preview",
      label: "Web preview",
      description: "A web preview runs a page the assistant built in a small browser, at the width of a desktop, a tablet or a phone.",
    },
    {
      slug: "voice-input",
      label: "Voice input",
      description: "A voice input lets people talk instead of type, with bars that follow the voice.",
    },
    {
      slug: "voice-orb",
      label: "Voice orb",
      description: "A voice orb is the face of a voice conversation: it shows when the assistant listens, thinks or speaks.",
    },
    {
      slug: "transcript",
      label: "Transcript",
      description: "A transcript shows what was said, by whom and when, and follows the recording.",
    },
    {
      slug: "image-generation",
      label: "Image generation",
      description: "Image generation shows images while they are made, then lets people choose, download or try again.",
    },
    {
      slug: "workflow-canvas",
      label: "Workflow canvas",
      description: "A workflow canvas shows the steps of an automation, how they connect and which one runs now.",
    },
    {
      slug: "timeline",
      label: "Timeline",
      description: "A timeline shows what happened in order along one line, such as the steps of an order or the story of a company.",
    },
    {
      slug: "carousel",
      label: "Carousel",
      description: "A carousel holds slides in one row that people swipe, scroll or step through, such as photos or offers.",
    },
    {
      slug: "sortable-list",
      label: "Sortable list",
      description: "A sortable list lets people put things in their own order by dragging, with the keyboard or with buttons.",
    },
    {
      slug: "rolling-number",
      label: "Rolling number",
      description: "A rolling number turns its digits to the new value when it changes, so people notice it.",
    },
    {
      slug: "image-compare",
      label: "Image compare",
      description: "Image compare puts two versions of one picture on top of each other, with a line to drag between them.",
    },
    {
      slug: "key-value-list",
      label: "Key value list",
      description: "A key value list shows the facts about one thing, each name with its value.",
    },
    {
      slug: "comparison-table",
      label: "Comparison table",
      description: "A comparison table puts plans or products next to each other, one feature in each row.",
    },
    {
      slug: "json-viewer",
      label: "JSON viewer",
      description: "A JSON viewer shows data as a tree that opens and closes, for logs, webhooks and API answers.",
    },
    {
      slug: "audio-player",
      label: "Audio player",
      description: "An audio player plays a sound file, such as an episode, a song or a voice message.",
    },
    {
      slug: "video-player",
      label: "Video player",
      description: "A video player plays a video with its own controls: position, sound, captions, speed and full screen.",
    },
    {
      slug: "event-calendar",
      label: "Event calendar",
      description: "An event calendar shows what is planned by month, by week or as a list.",
    },
    {
      slug: "gantt",
      label: "Gantt",
      description: "A Gantt chart shows tasks as bars on a line of days, and which task waits for which.",
    },
    {
      slug: "kanban",
      label: "Kanban",
      description: "A Kanban board shows work in columns from start to done, and people move the cards along.",
    },
    {
      slug: "org-chart",
      label: "Org chart",
      description: "An org chart shows who works with whom, from the top down. Each team opens and closes.",
    },
    {
      slug: "leaderboard",
      label: "Leaderboard",
      description: "A leaderboard ranks people or teams by score, with their place and how it changed.",
    },
    {
      slug: "file-manager",
      label: "File manager",
      description: "A file manager shows files and folders that people open, rename, move and delete, as a list or a grid.",
    },
    {
      slug: "editable-grid",
      label: "Editable grid",
      description: "An editable grid is a table people type in, like a small spreadsheet.",
    },
    {
      slug: "swipe-deck",
      label: "Swipe deck",
      description: "A swipe deck shows one card at a time, and people throw it left or right to decide.",
    },
    {
      slug: "area-chart",
      label: "Area chart",
      description: "An area chart shows a trend over time as a line over a light fill, with one series or a few, side by side or stacked.",
    },
    {
      slug: "bar-chart",
      label: "Bar chart",
      description: "A bar chart compares series across months or groups, with bars side by side or stacked on top of each other.",
    },
    {
      slug: "donut-chart",
      label: "Donut chart",
      description: "A donut chart shows the parts of one whole, with the total in the middle and every part named beside it.",
    },
    {
      slug: "sparkline",
      label: "Sparkline",
      description: "A sparkline is a word-sized trend without axes, for a table row, a stat card or a sentence.",
    },
    {
      slug: "radar-chart",
      label: "Radar chart",
      description: "A radar chart compares the shape of two or three things scored on the same measures.",
    },
    {
      slug: "radial-chart",
      label: "Radial chart",
      description: "A radial chart shows a few values against the same whole, each as its own ring.",
    },
    {
      slug: "scatter-chart",
      label: "Scatter chart",
      description: "A scatter chart places items on two measures, to see if they move together and which ones stand out.",
    },
    {
      slug: "heatmap",
      label: "Heatmap",
      description: "A heatmap is a grid where a darker cell is a higher number, for busy hours or how groups come back over time.",
    },
    {
      slug: "funnel-chart",
      label: "Funnel chart",
      description: "A funnel chart shows how many people are left at every step, and where most of them stop.",
    },
    {
      slug: "gauge-chart",
      label: "Gauge chart",
      description: "A gauge chart shows one value between its lowest and highest, with zones that say if it is good.",
    },
    {
      slug: "treemap",
      label: "Treemap",
      description: "A treemap shows many parts of one whole as tiles, with the largest first.",
    },
    {
      slug: "waterfall-chart",
      label: "Waterfall chart",
      description: "A waterfall chart shows how a number got from its start to its end, one gain or loss at a time.",
    },
    {
      slug: "sankey-chart",
      label: "Sankey chart",
      description: "A Sankey chart shows how an amount splits and joins on its way, such as from traffic source to page to result.",
    },
    {
      slug: "candlestick-chart",
      label: "Candlestick chart",
      description: "A candlestick chart shows the open, high, low and close of a price for each day.",
    },
    {
      slug: "bullet-chart",
      label: "Bullet chart",
      description: "A bullet chart shows a value against its target in one thin row, for a list of goals.",
    },
    {
      slug: "box-plot",
      label: "Box plot",
      description: "A box plot shows how values are spread in each group: the middle half, the median and the outliers.",
    },
    {
      slug: "comment-thread",
      label: "Comment thread",
      description: "A comment thread is a talk about one thing on the page, with replies and a way to close it.",
    },
    {
      slug: "activity-feed",
      label: "Activity feed",
      description: "An activity feed shows what people did, newest first and by day.",
    },
    {
      slug: "reaction-bar",
      label: "Reaction bar",
      description: "A reaction bar holds the emoji people put under a message or a post.",
    },
    {
      slug: "presence-bar",
      label: "Presence bar",
      description: "A presence bar shows who has the same page open right now.",
    },
    {
      slug: "live-cursors",
      label: "Live cursors",
      description: "Live cursors show where the others point on the page you share.",
    },
    {
      slug: "version-history",
      label: "Version history",
      description: "Version history lists the earlier versions of a document: who changed it, when, and a way back.",
    },
    {
      slug: "password-input",
      label: "Password input",
      description: "A password input hides what people type, lets them check it, and says what a new password needs.",
    },
    {
      slug: "search-input",
      label: "Search input",
      description: "A search input finds things on a page or a site. It empties with one press and can be reached with a key.",
    },
    {
      slug: "tag-input",
      label: "Tag input",
      description: "A tag input takes several short values in one field, such as labels, skills or email addresses.",
    },
    {
      slug: "phone-input",
      label: "Phone input",
      description: "A phone input takes a number with its country, groups the digits, and always gives you the full number.",
    },
    {
      slug: "currency-input",
      label: "Currency input",
      description: "A currency input takes an amount of money and writes it the way people in that country do.",
    },
    {
      slug: "mention-input",
      label: "Mention input",
      description: "A mention input is a text box where an @ brings up people, so a comment reaches the right one.",
    },
    {
      slug: "time-picker",
      label: "Time picker",
      description: "A time picker takes a time of day. People type it, change it with the arrow keys, or choose it from columns.",
    },
    {
      slug: "color-picker",
      label: "Color picker",
      description: "A color picker lets people choose a color by eye, by code, or from the colors you offer.",
    },
    {
      slug: "emoji-picker",
      label: "Emoji picker",
      description: "An emoji picker finds an emoji by name or by group, for reactions, messages and icons.",
    },
    {
      slug: "people-picker",
      label: "People picker",
      description: "A people picker chooses the people to assign, invite or share with, each with a picture and a name.",
    },
    {
      slug: "country-picker",
      label: "Country picker",
      description: "A country picker chooses a country or region from the full list, with its flag and a search.",
    },
    {
      slug: "rating",
      label: "Rating",
      description: "A rating asks for a score from one to five, or shows the average of many.",
    },
    {
      slug: "inline-edit",
      label: "Inline edit",
      description: "Inline edit is text that turns into a field when people press it, so a name can change where it stands.",
    },
    {
      slug: "copy-field",
      label: "Copy field",
      description: "A copy field shows text people take somewhere else, such as a link or an API key, with a button to copy it.",
    },
    {
      slug: "rich-text-editor",
      label: "Rich text editor",
      description: "A rich text editor takes text with headings, lists, links and emphasis, for posts, notes and descriptions.",
    },
    {
      slug: "signature-pad",
      label: "Signature pad",
      description: "A signature pad takes a signature, drawn with a finger, a pen or a mouse, or typed as a name.",
    },
    {
      slug: "keypad",
      label: "Keypad",
      description: "A keypad is a set of big number keys for a PIN or an amount, on a phone, a kiosk or a till.",
    },
    {
      slug: "checkbox-tree",
      label: "Checkbox tree",
      description: "A checkbox tree chooses from options in groups, such as folders, permissions or categories.",
    },
    {
      slug: "transfer-list",
      label: "Transfer list",
      description: "A transfer list moves items between two lists, so people see what is chosen and what is left.",
    },
    {
      slug: "filter-chips",
      label: "Filter chips",
      description: "Filter chips narrow a list with one press each, and always show which filters are on.",
    },
    {
      slug: "poll",
      label: "Poll",
      description: "A poll asks a group one question and shows how everyone voted.",
    },
    {
      slug: "marquee",
      label: "Marquee",
      description: "A marquee is a row of logos or quotes that runs past without an end.",
    },
    {
      slug: "bento-grid",
      label: "Bento grid",
      description: "A bento grid shows what a product does in cards of different sizes that fit together.",
    },
    {
      slug: "text-reveal",
      label: "Text reveal",
      description: "Text reveal brings a heading or a paragraph in word by word, on its own or while people scroll.",
    },
    {
      slug: "text-shimmer",
      label: "Text shimmer",
      description: "Text shimmer lets a band of light pass over words while something is being worked on.",
    },
    {
      slug: "text-scramble",
      label: "Text scramble",
      description: "Text scramble rolls letters through random signs until the right text is there.",
    },
    {
      slug: "text-morph",
      label: "Text morph",
      description: "Text morph turns one short text into the next, and moves the letters they share.",
    },
    {
      slug: "typewriter",
      label: "Typewriter",
      description: "A typewriter types words and erases them again, one after the other.",
    },
    {
      slug: "gradient-text",
      label: "Gradient text",
      description: "Gradient text gives one word or line of a large heading two colors.",
    },
    {
      slug: "blur-fade",
      label: "Blur fade",
      description: "Blur fade brings content in once it is on the screen, from soft to sharp.",
    },
    {
      slug: "animated-list",
      label: "Animated list",
      description: "An animated list lets its items come in one after the other and push the rest away.",
    },
    {
      slug: "animated-beam",
      label: "Animated beam",
      description: "An animated beam is a line between two things, with light that runs along it.",
    },
    {
      slug: "border-beam",
      label: "Border beam",
      description: "A border beam is a light that runs around the border of a card.",
    },
    {
      slug: "spotlight-card",
      label: "Spotlight card",
      description: "A spotlight card has a soft light under the mouse, on its face and its border.",
    },
    {
      slug: "tilt-card",
      label: "Tilt card",
      description: "A tilt card leans towards the mouse, as if it had a depth.",
    },
    {
      slug: "magnetic-button",
      label: "Magnetic button",
      description: "A magnetic button leans towards the mouse when it comes near.",
    },
    {
      slug: "shimmer-button",
      label: "Shimmer button",
      description: "A shimmer button has a light that passes over it now and then, for the main action of a landing page.",
    },
    {
      slug: "dot-pattern",
      label: "Dot pattern",
      description: "A dot pattern is a quiet background of small dots that fades out at the edges.",
    },
    {
      slug: "grid-pattern",
      label: "Grid pattern",
      description: "A grid pattern is a quiet background of thin lines, with squares you can fill.",
    },
    {
      slug: "particles",
      label: "Particles",
      description: "Particles are small dots that drift behind something and make way for the mouse.",
    },
    {
      slug: "confetti",
      label: "Confetti",
      description: "Confetti celebrates a moment people worked for, once, over the whole window.",
    },
    {
      slug: "globe",
      label: "Globe",
      description: "A globe shows places around the world and the lines between them. People can turn it.",
    },
    {
      slug: "testimonial-card",
      label: "Testimonial card",
      description: "A testimonial card shows what somebody said about a product, with their name and picture.",
    },
    {
      slug: "orbiting-circles",
      label: "Orbiting circles",
      description: "Orbiting circles turn icons around one thing in the middle.",
    },
    {
      slug: "tree-view",
      label: "Tree view",
      description: "A tree view shows things inside other things, such as folders and files, and opens one level at a time.",
    },
    {
      slug: "dock",
      label: "Dock",
      description: "A dock is a short row of large icons for the apps or tools people use most. The icon under the mouse grows.",
    },
    {
      slug: "page-header",
      label: "Page header",
      description: "A page header is the top of a page in an app: where you are, what this page is and what you can do here.",
    },
    {
      slug: "lightbox",
      label: "Lightbox",
      description: "A lightbox shows pictures over the whole window, with a way to turn, zoom and go back.",
    },
    {
      slug: "coachmark",
      label: "Coachmark",
      description: "A coachmark points at one part of a page at a time and says what it is for, as a short tour.",
    },
    {
      slug: "notification-center",
      label: "Notification center",
      description: "A notification center is a bell that counts what is new and opens the list of messages.",
    },
    {
      slug: "speed-dial",
      label: "Speed dial",
      description: "A speed dial is one round button that opens a few ways to start something, such as a note, a photo or a recording.",
    },
    {
      slug: "action-bar",
      label: "Action bar",
      description: "An action bar shows what people can do with the rows or files they selected, and goes away with the selection.",
    },
    {
      slug: "floating-toolbar",
      label: "Floating toolbar",
      description: "A floating toolbar brings tools to the text people select, such as Bold, a link or a comment.",
    },
    {
      slug: "morphing-dialog",
      label: "Morphing dialog",
      description: "A morphing dialog is a card that grows into a dialog, so people see where the details come from.",
    },
    {
      slug: "image-cropper",
      label: "Image cropper",
      description: "An image cropper chooses the part of a picture to use, for a profile photo or a cover.",
    },
    {
      slug: "hold-to-confirm",
      label: "Hold to confirm",
      description: "Hold to confirm is a button that needs a long press, for something that can't be undone.",
    },
    {
      slug: "swipe-to-confirm",
      label: "Swipe to confirm",
      description: "Swipe to confirm is a handle that people pull across to say yes, such as to a payment on a phone.",
    },
    {
      slug: "swipe-row",
      label: "Swipe row",
      description: "A swipe row is a list row with actions behind it, such as Archive and Delete, that show when people swipe.",
    },
    {
      slug: "usage-meter",
      label: "Usage meter",
      description: "A usage meter shows how much of a limit is used, such as storage, seats or messages, and warns near the end.",
    },
    {
      slug: "countdown",
      label: "Countdown",
      description: "A countdown shows the time left until a moment, such as a launch, the end of a sale or a code that runs out.",
    },
    {
      slug: "status-indicator",
      label: "Status indicator",
      description: "A status indicator is a dot with a word that says how something is right now, such as Online or Down.",
    },
    {
      slug: "scroll-progress",
      label: "Scroll progress",
      description: "A scroll progress bar shows how far people are in a long page, with a button to go back to the top.",
    },
    {
      slug: "filter-builder",
      label: "Filter builder",
      description: "A filter builder lets people put together their own conditions, joined by all or any, to narrow a long list.",
    },
    {
      slug: "theme-toggle",
      label: "Theme toggle",
      description: "A theme toggle switches a site between Light and Dark, or lets it follow the device.",
    },
  ],
};
