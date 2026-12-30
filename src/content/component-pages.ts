/**
 * What the page of a Web component says beside its MDX file: "When to use", and what each part of the preview on top is.
 * React Native has the same components, so its pages use this too.
 *
 * - `use`: when the component is right.
 * - `not`: when something else is, with the component to pick instead.
 * - `parts`: a part of the preview, its name and what it does. `#alert-title` is the element with that `data-slot`; anything
 *   else is a CSS selector. The first one that fits wins, so put the small parts first.
 */
export type ComponentPage = {
  use?: string[];
  not?: [when: string, instead: string][];
  parts?: [match: string, name: string, text: string][];
};

export const componentPages: Record<string, ComponentPage> = {
  // Actions
  button: {
    use: ["Start an action: save, send, open or delete.", "Finish a form or a dialog."],
    not: [["Going to another page", "link"], ["Close variants of one action", "split-button"]],
  },
  "icon-button": {
    use: ["Offer an action that its icon alone makes clear, such as Close or More.", "Save room in toolbars, rows and cards."],
    not: [["An action people may not recognize", "button"], ["A setting that stays on or off", "toggle"]],
    parts: [['[data-part="primary"]', "Primary", "The one main action, such as Add."], ['[data-part="secondary"]', "Secondary", "Stands on its own, away from the others."], ['[data-part="ghost"]', "Ghost", "Quiet, for toolbars and rows."]],
  },
  toggle: {
    use: ["Turn one thing on or off right where people work, such as Bold.", "Show a state that stays, such as Favorite."],
    not: [["An action that runs once", "button"], ["A setting on a settings page", "switch"], ["One choice out of a few", "toggle-group"]],
    parts: [['#toggle[aria-pressed="true"]', "On", "Filled, so the state does not depend on color alone."], ["#toggle", "Off", "Looks like a quiet button until it is on."]],
  },
  "toggle-group": {
    use: ["Switch between two to five views of the same content.", "Set options that belong together, such as text alignment."],
    not: [["Sections with content of their own", "tabs"], ["More than five choices", "select"]],
    parts: [['#toggle-group-item[data-state="on"]', "Selected", "Stands out from the others by its fill."], ["#toggle-group-item", "Option", "One or two words, or an icon with a label."]],
  },
  "button-group": {
    use: ["Put actions of the same kind side by side.", "Show that a few buttons work on the same thing."],
    not: [["One main action with variants", "split-button"], ["A choice that stays", "toggle-group"]],
    parts: [['#button-group-item[aria-pressed="true"]', "Pressed item", "Shows which one is on now."], ["#button-group-item", "Item", "Shares its border with the next one."]],
  },
  "split-button": {
    use: ["Offer one common action with a few close variants.", "Keep a form short when most people want the same thing."],
    not: [["Actions that have nothing in common", "dropdown-menu"], ["One action without variants", "button"]],
    parts: [['[aria-label="More options"]', "More options", "Opens the other ways to do it."], ["#button", "Main action", "Runs what most people want, in one click."]],
  },
  link: {
    use: ["Go to another page or another part of this one.", "Point to more details inside a sentence."],
    not: [["Something that happens on this page", "button"]],
    parts: [["#link", "Link", "Its words say where it goes, also out of context."]],
  },
  "speed-dial": {
    use: ["Offer a few ways to create something on a screen that scrolls.", "Keep the main action within reach of the thumb."],
    not: [["One main action", "button"], ["A long list of actions", "dropdown-menu"]],
    parts: [["#speed-dial", "Main button", "Opens the actions above it."]],
  },
  "action-bar": {
    use: ["Show what people can do with the rows they selected.", "Keep those actions in view while the list scrolls."],
    not: [["Actions on a single row", "dropdown-menu"], ["Formatting of selected text", "floating-toolbar"]],
    parts: [['[aria-label="Clear selection"]', "Clear", "Ends the selection and closes the bar."], ["#action-bar #button", "Action", "Runs on everything that is selected."], ["#checkbox", "Selection", "The bar shows once one row is selected."], ["#action-bar", "Action bar", "Says how many rows are selected."]],
  },
  "floating-toolbar": {
    use: ["Format text right where it is selected.", "Offer quick actions on one selected object."],
    not: [["Tools people need all the time", "rich-text-editor"], ["Actions on selected rows", "action-bar"]],
    parts: [['[role="textbox"]', "Text", "Select some words to see the toolbar."]],
  },
  "hold-to-confirm": {
    use: ["Protect an action that is hard to undo, without a dialog.", "Confirm something people do often."],
    not: [["An action that needs an explanation first", "alert-dialog"], ["An action that people can undo", "button"]],
    parts: [["#hold-to-confirm", "Button", "Fills up while someone holds it, and runs at the end."]],
  },
  "swipe-to-confirm": {
    use: ["Confirm a payment or a transfer on a phone.", "Make sure that nobody runs it by accident."],
    not: [["Everyday actions", "button"], ["An action that deletes something", "alert-dialog"]],
    parts: [["#swipe-to-confirm", "Track", "Slide the handle to the end. The arrow keys work too."]],
  },
  "swipe-row": {
    use: ["Offer quick actions on a row of a list on a phone.", "Archive or delete without opening the item."],
    not: [["Actions that people must find", "dropdown-menu"], ["Many rows at once", "action-bar"]],
    parts: [["#swipe-row-content", "Row", "Swipe it to either side to see its actions."], ["#swipe-row button", "Action", "Also there for the keyboard and screen readers."]],
  },
  "theme-toggle": {
    use: ["Let people switch between Light and Dark.", "Keep their choice for the next visit."],
    not: [["More settings of the look", "select"]],
    parts: [["#theme-toggle", "Toggle", "Shows the theme of now and switches to the other one."]],
  },
  // Forms and inputs
  input: {
    use: ["Ask for one short line of text, such as a name or an email."],
    not: [["Text of more than one line", "textarea"], ["A choice from a known list", "select"], ["A number people step through", "number-input"]],
    parts: [["#label", "Label", "Always visible, above the field."], ["#input", "Input", "The placeholder shows the format, never the label."]],
  },
  textarea: {
    use: ["Ask for text of more than one line, such as a message."],
    not: [["One short line", "input"], ["Text with formatting", "rich-text-editor"]],
    parts: [["#label", "Label", "Always visible, above the field."], ["#textarea", "Text area", "Shows about as many lines as you expect."]],
  },
  label: {
    use: ["Name a control. Every control needs one.", "Make a small control easier to press: a click on the label counts."],
    not: [["A field with a hint or an error", "field"]],
    parts: [["#label", "Label", "A click on it moves the focus to the field."], ["#input", "Field", "The label belongs to it through its id."]],
  },
  field: {
    use: ["Put a label, a control and its message together.", "Show a hint or an error next to the control it is about."],
    not: [["A control without a message", "label"]],
    parts: [["#label", "Label", "Names the control."], ["#field-message", "Message", "A hint, or what to fix. Screen readers read it with the control."], ["#input", "Control", "Any form control fits here."]],
  },
  checkbox: {
    use: ["Agree to one thing, or pick any number out of a list."],
    not: [["A setting that works at once", "switch"], ["One choice out of a few", "radio-group"]],
    parts: [["#checkbox", "Checkbox", "Saved with the rest of the form."], ["#label", "Label", "Part of the target: a click on it counts."]],
  },
  "checkbox-tree": {
    use: ["Pick from choices that have levels, such as permissions or folders."],
    not: [["A flat list of choices", "checkbox"], ["Opening files and folders", "tree-view"]],
    parts: [['[role="treeitem"]', "Row", "A parent shows a dash when only some of its children are picked."]],
  },
  "radio-group": {
    use: ["Pick one out of two to six choices.", "Let people compare the choices before they pick."],
    not: [["More than six choices", "select"], ["More than one choice", "checkbox"]],
    parts: [["#radio-group-item", "Option", "Exactly one is picked. The arrow keys move between them."], ["#label", "Label", "Part of the target."]],
  },
  switch: {
    use: ["Turn a setting on or off. It works at once, without Save."],
    not: [["Something that is saved with a form", "checkbox"], ["A tool in a toolbar", "toggle"]],
    parts: [["#switch", "Switch", "Changes the setting the moment it moves."], ["#label", "Label", "Names what is on, and never changes."]],
  },
  select: {
    use: ["Pick one out of about six to fifteen choices that people know."],
    not: [["Two to six choices with room for them", "radio-group"], ["A long list that needs a search", "combobox"], ["A list of actions", "dropdown-menu"]],
    parts: [["#label", "Label", "Names what the choice is for."], ["#select-trigger", "Trigger", "Shows the current choice and opens the list."]],
  },
  combobox: {
    use: ["Pick one out of a long list. Typing filters it."],
    not: [["A short list", "select"], ["Commands and pages", "command"]],
    parts: [["#label", "Label", "Names what the choice is for."], ["#combobox", "Field", "Type to filter, then pick with the arrow keys."]],
  },
  slider: {
    use: ["Set a value where close is good enough, such as volume.", "Show the effect while people drag."],
    not: [["An exact number", "number-input"], ["A rating", "rating"]],
    parts: [['[role="slider"]', "Thumb", "Drag it, or use the arrow keys."], ["#slider", "Track", "The filled part is the value."]],
  },
  "number-input": {
    use: ["Ask for a small whole number that people step up or down."],
    not: [["An amount of money", "currency-input"], ["A rough value", "slider"], ["A code or a phone number", "input"]],
    parts: [['[aria-label="Decrease"]', "Decrease", "One step down. It turns off at the lowest value."], ['[aria-label="Increase"]', "Increase", "One step up. It turns off at the highest value."], ["#number-input", "Field", "People can type the number too."]],
  },
  "currency-input": {
    use: ["Ask for an amount of money, with the right signs for the currency."],
    not: [["A plain number", "number-input"], ["An amount typed on a phone", "keypad"]],
    parts: [["#label", "Label", "Names the amount."], ["#currency-input", "Amount", "Groups the digits while people type."]],
  },
  "password-input": {
    use: ["Ask for a password, new or known.", "Show the rules of a new password while people type."],
    not: [["A code from a message", "input-otp"]],
    parts: [['[aria-label="Show password"]', "Show password", "Lets people check what they typed."], ['[role="meter"]', "Strength", "Grows with each rule that is met."], ["#password-input input", "Field", "Password managers can fill it in."]],
  },
  "phone-input": {
    use: ["Ask for a phone number from any country."],
    not: [["A country alone", "country-picker"]],
    parts: [["#phone-input button", "Country code", "Opens a list that people can search."], ["#phone-input input", "Number", "Groups the digits. A pasted number with a code sets the country."]],
  },
  "country-picker": {
    use: ["Ask for a country, with the likely ones on top."],
    not: [["A phone number", "phone-input"], ["Any other long list", "combobox"]],
    parts: [["#country-picker", "Picker", "Opens the list. Typing finds a country by its name."]],
  },
  "input-otp": {
    use: ["Ask for a short code from a message or an app."],
    not: [["A password", "password-input"], ["A PIN on a phone", "keypad"]],
    parts: [["#input-otp-separator", "Separator", "Splits the code the way people read it."], ["#input-otp-slot", "Slot", "One character. Pasting fills them all."]],
  },
  "search-input": {
    use: ["Search in a list or a page, right where it is."],
    not: [["Search in the whole app", "command"], ["A choice from a list", "combobox"]],
    parts: [["#kbd", "Shortcut", "Moves the focus to the field."], ["#search-input", "Field", "Shows a clear button once there is text."]],
  },
  "tag-input": {
    use: ["Collect a few short words, such as labels."],
    not: [["People", "people-picker"], ["A fixed set of filters", "filter-chips"]],
    parts: [["#tag-chip-remove", "Remove", "Takes the tag out. Backspace does it for the last one."], ["#tag-chip", "Tag", "Made with Enter or a comma."], ["#tag-input", "Field", "Pasted lists become tags."]],
  },
  "people-picker": {
    use: ["Pick one or more people, such as for an invite."],
    not: [["Naming someone inside a text", "mention-input"], ["Words that people make up", "tag-input"]],
    parts: [["#tag-chip-remove", "Remove", "Takes the person out."], ["#tag-chip", "Person", "The picture and the name, so nobody is mixed up."], ["#people-picker", "Field", "Finds people by name or email."]],
  },
  "mention-input": {
    use: ["Let people name someone in a comment with @."],
    not: [["Picking people without a text", "people-picker"], ["Text with formatting", "rich-text-editor"]],
    parts: [["#mention-input", "Field", "Type @ to see the people."]],
  },
  "date-picker": {
    use: ["Pick a day in the near past or future."],
    not: [["A time of the day", "time-picker"], ["A plan with many events", "event-calendar"], ["A birthday, which is faster to type", "input"]],
    parts: [["#date-picker", "Trigger", "Shows the day and opens the calendar."]],
  },
  "time-picker": {
    use: ["Ask for a time of the day."],
    not: [["A day", "date-picker"]],
    parts: [['[aria-label="Choose a time"]', "List", "Opens the common times."], ['[aria-label="Hour"]', "Hour", "Type it, or use the arrow keys."], ['[aria-label="Minute"]', "Minute", "Type it, or use the arrow keys."]],
  },
  "color-picker": {
    use: ["Let people choose any color, such as for a brand."],
    not: [["A few fixed colors", "radio-group"]],
    parts: [["#color-picker", "Trigger", "Shows the color and its code, and opens the panel."]],
  },
  "file-upload": {
    use: ["Take files from people, dropped or picked."],
    not: [["A file in a chat", "attachment"], ["Files that are already there", "file-manager"]],
    parts: [['[aria-label^="Remove"]', "Remove", "Takes the file out before it is sent."], ["#file-upload-item", "File", "Its name, its size and how far it is."], ["#file-upload label", "Drop area", "Says which files fit and how large they can be."]],
  },
  "image-cropper": {
    use: ["Let people pick the part of a picture to keep, such as for a profile."],
    not: [["Uploading a picture as it is", "file-upload"]],
    parts: [["#slider", "Zoom", "Makes the picture larger inside the frame."], ['[aria-label^="Picture to crop"]', "Picture", "Drag it, or use the arrow keys."], ["#button", "Finish", "Gives you the cropped picture."]],
  },
  "signature-pad": {
    use: ["Ask someone to sign with a finger, a pen or the keyboard."],
    not: [["Agreeing to terms", "checkbox"]],
    parts: [["#toggle-group", "Way to sign", "Drawing, or typing for people who can't draw."], ["#button", "Undo and Clear", "Takes back the last line or all of them."], ['[aria-label="Signature"]', "Pad", "Sign here."]],
  },
  "rich-text-editor": {
    use: ["Let people write text with headings, lists and links."],
    not: [["Plain text", "textarea"], ["A comment that names people", "mention-input"]],
    parts: [["#icon-button", "Tool", "Shows when it is on for the text at the cursor."], ['[role="toolbar"]', "Toolbar", "One stop for Tab; the arrow keys move inside."], ["#rich-text-editor", "Text", "Shortcuts such as Ctrl B work too."]],
  },
  "inline-edit": {
    use: ["Change a name or a title right where it is shown."],
    not: [["A form with more fields", "field"], ["Cells of a table", "editable-grid"]],
    parts: [["#inline-edit", "Text", "Click it to edit. Enter saves and Escape cancels."]],
  },
  "copy-field": {
    use: ["Show a link or a key that people copy as it is."],
    not: [["A piece of code", "code-block"]],
    parts: [["#copy-field button", "Copy", "Says when it is copied."], ["#copy-field input", "Value", "Can be selected, but not changed."]],
  },
  keypad: {
    use: ["Ask for a PIN or an amount on a phone or a shared screen."],
    not: [["A code from a message", "input-otp"], ["An amount in a form", "currency-input"]],
    parts: [["#keypad button", "Key", "Large enough for a thumb. A keyboard works too."]],
  },
  "emoji-picker": {
    use: ["Let people add an emoji to a text or a reaction."],
    not: [["Reactions under a message", "reaction-bar"]],
    parts: [["#button", "Trigger", "Opens the emoji, with a search and the last used ones."]],
  },
  rating: {
    use: ["Ask how good something was, in one tap.", "Show the average of many ratings."],
    not: [["A value on a scale", "slider"], ["A question with answers", "poll"]],
    parts: [["#rating", "Stars", "Real radio buttons, so the arrow keys work."]],
  },
  "filter-chips": {
    use: ["Narrow a list with a few known filters, always in view."],
    not: [["Filters with rules people build", "filter-builder"], ["One view out of a few", "toggle-group"]],
    parts: [["#filter-chip-menu", "Filter with a menu", "Opens more choices for this filter."], ["#filter-chip", "Filter", "On or off. The number says how many fit."]],
  },
  "filter-builder": {
    use: ["Let people combine conditions, such as status is open and price above 50."],
    not: [["A few simple filters", "filter-chips"]],
    parts: [['[aria-label="Match"]', "Match", "All conditions, or any of them."], ['[aria-label^="Remove condition"]', "Remove", "Takes this condition out."], ['[aria-label="Field"]', "Field", "What the condition looks at."], ['[aria-label="Rule"]', "Rule", "How it compares. It fits the kind of field."], ['[aria-label="Value"]', "Value", "What it compares with."]],
  },
  "transfer-list": {
    use: ["Pick many items out of a long list and see both sides."],
    not: [["A short list", "checkbox"], ["Changing the order alone", "sortable-list"]],
    parts: [["#icon-button", "Move", "Moves the selected items, or all of them."], ["#search-input", "Search", "Filters this side only."], ['[role="option"]', "Item", "Click to select, then move it."]],
  },
  // Overlays
  dialog: {
    use: ["Ask for something short without leaving the page.", "Focus people on one task until they finish or close it."],
    not: [["Confirming something that can't be undone", "alert-dialog"], ["Details beside the page", "sheet"], ["A few extra options", "popover"]],
    parts: [["#button", "Trigger", "Click it to open the dialog. The focus comes back here."]],
  },
  "alert-dialog": {
    use: ["Confirm an action that deletes something or can't be undone."],
    not: [["Any other task", "dialog"], ["An action people can undo", "toast"]],
    parts: [["#button", "Trigger", "Click it to see the question. Escape cancels."]],
  },
  sheet: {
    use: ["Show details or filters beside the page.", "Show a menu or a form from the bottom on a phone."],
    not: [["A short question", "dialog"], ["A few options next to a button", "popover"]],
    parts: [["#button", "Trigger", "Click it to slide the sheet in."]],
  },
  popover: {
    use: ["Show a few controls next to the button they belong to."],
    not: [["A list of actions", "dropdown-menu"], ["A short explanation", "tooltip"], ["A longer task", "dialog"]],
    parts: [["#button", "Trigger", "Click it to open the popover. Escape closes it."]],
  },
  tooltip: {
    use: ["Name an icon button, or show its shortcut."],
    not: [["Something people need to do the task", "field"], ["A preview of a person or a page", "hover-card"]],
    parts: [["#icon-button", "Trigger", "The tooltip shows on hover and on focus."]],
  },
  "hover-card": {
    use: ["Preview a person or a page behind a link."],
    not: [["Anything people must read or press", "popover"], ["One short line", "tooltip"]],
    parts: [["#link", "Trigger", "Rest the mouse on it to see the card. The link still works."]],
  },
  "dropdown-menu": {
    use: ["Put the less used actions behind one button."],
    not: [["Picking a value for a form", "select"], ["Actions on a right click", "context-menu"]],
    parts: [["#icon-button", "Trigger", "Opens the menu. The arrow keys move inside it."]],
  },
  "context-menu": {
    use: ["Offer actions on the thing under the mouse, as a shortcut."],
    not: [["Actions that are nowhere else", "dropdown-menu"]],
  },
  command: {
    use: ["Find a page or run an action by typing, from anywhere."],
    not: [["Search in one list", "search-input"], ["Picking a value", "combobox"]],
    parts: [["#command-input", "Search", "Filters while people type."], ["#command-item", "Item", "Enter runs it. A shortcut can sit at the end."], ["#command-list", "Results", "In groups, with the best match on top."]],
  },
  toast: {
    use: ["Say that something worked, with a way to undo it."],
    not: [["Something people must act on", "alert"], ["A question", "alert-dialog"]],
    parts: [["#button", "Trigger", "Click it to see the toast. It stays longer while the mouse is on it."]],
  },
  "morphing-dialog": {
    use: ["Open a card into its details, so people see where they came from."],
    not: [["A task or a form", "dialog"], ["A set of pictures", "lightbox"]],
    parts: [["#morphing-dialog-trigger", "Card", "Click it: the card itself grows into the dialog."]],
  },
  lightbox: {
    use: ["Show pictures large, one after the other."],
    not: [["Pictures inside the page", "carousel"], ["Two versions of one picture", "image-compare"]],
    parts: [['[aria-label^="Open"]', "Picture", "Click it to see it large. The arrow keys go to the next."]],
  },
  coachmark: {
    use: ["Point at what is new, one step at a time.", "Show new people around once."],
    not: [["Help that is always there", "tooltip"], ["A list of first tasks", "task-list"]],
    parts: [["#button", "Button", "Start the tour to see each one explained."]],
  },
  // Feedback and status
  alert: {
    use: ["Tell people something about this page that stays until it is solved."],
    not: [["A short message after an action", "toast"], ["An error of one field", "field"]],
    parts: [["#alert-title", "Title", "What is going on, in a few words."], ["#alert-description", "Description", "What it means and what to do."], ["#alert", "Alert", "The icon and the color say how serious it is."]],
  },
  badge: {
    use: ["Show the status or the kind of something in one word."],
    not: [["Something people can press", "filter-chips"], ["Whether a person or a system is up", "status-indicator"]],
    parts: [
      ['[data-part="success"]', "Success", "Done, paid or active."],
      ['[data-part="warning"]', "Warning", "Needs attention soon."],
      ['[data-part="danger"]', "Danger", "Failed, late or blocked."],
      ['[data-part="secondary"]', "Secondary", "Neutral, such as Draft."],
      ['[data-part="default"]', "Default", "Draws the eye to what is new."],
    ],
  },
  "status-indicator": {
    use: ["Show whether a person or a system is up, at a glance."],
    not: [["The status of an order or a task", "badge"]],
    parts: [["#status-indicator", "Status", "A dot with a word, so it works without color."]],
  },
  progress: {
    use: ["Show how far a task is when you know its end."],
    not: [["A wait without a known end", "spinner"], ["A part of a limit", "usage-meter"]],
    parts: [["#progress", "Progress", "Its label says what is going on."]],
  },
  spinner: {
    use: ["Show that something loads, for a second or a few."],
    not: [["A page that takes shape", "skeleton"], ["A task with a known end", "progress"]],
    parts: [["#spinner", "Spinner", "Screen readers get its label."]],
  },
  skeleton: {
    use: ["Show the shape of the page while its content loads."],
    not: [["A short wait in a button", "spinner"]],
    parts: [["#skeleton", "Skeleton", "As large as what will take its place, so nothing jumps."]],
  },
  "empty-state": {
    use: ["Say why there is nothing here yet, and what to do first."],
    not: [["Something that went wrong", "alert"]],
    parts: [["#empty-state-icon", "Icon", "Shows what will be here."], ["#empty-state-title", "Title", "Says what is missing."], ["#empty-state-description", "Description", "Says why it helps to add one."], ["#button", "Action", "The first step."]],
  },
  "usage-meter": {
    use: ["Show how much of a plan or a limit is used."],
    not: [["How far a task is", "progress"], ["The room left in a chat", "context-meter"]],
    parts: [["#button", "Action", "What to do before the limit is reached."], ['[role="meter"]', "Meter", "Changes its color close to the limit."], ["#usage-meter", "Usage", "The numbers are always there as text."]],
  },
  "notification-center": {
    use: ["Keep the notifications people may have missed in one place."],
    not: [["A message right after an action", "toast"], ["What happened on one item", "activity-feed"]],
    parts: [["#notification-center", "Bell", "The number says how many are new. Click it to open the list."]],
  },
  countdown: {
    use: ["Show the time left until something starts or ends."],
    not: [["How far a task is", "progress"]],
    parts: [["#countdown", "Countdown", "Every digit keeps its width, so nothing jumps."]],
  },
  confetti: {
    use: ["Celebrate a rare moment, such as a first order."],
    not: [["Everyday messages", "toast"]],
    parts: [["#confetti-button", "Button", "Click it. The confetti stays off for people who want less motion."]],
  },
  // Navigation
  tabs: {
    use: ["Switch between sections of one page that people don't need at the same time."],
    not: [["Views of the same data", "toggle-group"], ["Steps in an order", "stepper"]],
    parts: [['#tabs-trigger[data-state="active"]', "Selected tab", "A line or a fill marks it."], ["#tabs-trigger", "Tab", "One or two words. The arrow keys move between them."], ["#tabs-content", "Content", "Belongs to the selected tab."]],
  },
  breadcrumb: {
    use: ["Show where a page sits, and the way back up."],
    not: [["Steps of a task", "stepper"], ["The main menu", "navigation-menu"]],
    parts: [["#breadcrumb-link", "Parent page", "Goes one or more levels up."], ["#breadcrumb-page", "This page", "Not a link, because people are here."]],
  },
  pagination: {
    use: ["Split a long list into pages that people can come back to."],
    not: [["A list people read from top to bottom", "scroll-area"]],
    parts: [['#pagination-link[aria-current="page"]', "This page", "Marked for screen readers too."], ["#pagination-link", "Page", "Goes right to it."], ["#pagination a", "Previous and Next", "One page back or on."]],
  },
  stepper: {
    use: ["Show the steps of a task in an order, and where people are."],
    not: [["Sections in any order", "tabs"], ["What happened over time", "timeline"]],
    parts: [["#step", "Step", "Done, current or still to come."]],
  },
  sidebar: {
    use: ["Hold the main pages of an app on a wide screen."],
    not: [["The menu of a website", "navigation-menu"], ["The main pages on a phone", "bottom-tab-bar"]],
    parts: [['#sidebar-item[aria-current="page"]', "Current page", "Filled, and announced as the current page."], ["#sidebar-label", "Group", "Names the items under it."], ["#sidebar-item", "Item", "An icon and one or two words."]],
  },
  "navigation-menu": {
    use: ["Hold the main pages of a website, with panels for the large sections."],
    not: [["The menu of an app", "sidebar"], ["A list of actions", "dropdown-menu"]],
    parts: [["#navigation-menu-trigger", "Section", "Opens a panel with its pages."], ["#navigation-menu-link", "Link", "Goes right to a page."]],
  },
  "bottom-tab-bar": {
    use: ["Hold the three to five main pages of an app on a phone."],
    not: [["A wide screen", "sidebar"], ["Sections inside a page", "tabs"]],
    parts: [['#bottom-tab-bar-item[aria-current="page"]', "Current page", "The solid icon and the color mark it."], ["#bottom-tab-bar-item", "Tab", "Always an icon with a word. A badge can count what is new."]],
  },
  dock: {
    use: ["Offer a few large shortcuts that react to the mouse."],
    not: [["The main pages on a phone", "bottom-tab-bar"], ["The menu of an app", "sidebar"]],
    parts: [["#dock-item", "Item", "Grows under the mouse. Its name shows above it."]],
  },
  "page-header": {
    use: ["Start a page with its title, its status and its actions."],
    not: [["The menu of the whole site", "navigation-menu"]],
    parts: [["#breadcrumb", "Way back", "Where the page sits."], ["#page-header-meta", "Details", "Status, owner or date."], ["#button", "Action", "One primary action, at the end."], ["#page-header", "Header", "The title is the heading of the page."]],
  },
  "tree-view": {
    use: ["Browse things inside things, such as files and folders."],
    not: [["Picking many at once", "checkbox-tree"], ["Sections of text", "accordion"]],
    parts: [['[role="treeitem"]', "Item", "The arrow keys open, close and move."]],
  },
  "scroll-progress": {
    use: ["Show how far people are in a long article."],
    not: [["How far a task is", "progress"]],
    parts: [["#scroll-to-top", "Back to top", "Shows once people have scrolled."], ["#scroll-progress", "Progress", "Fills while the text scrolls."]],
  },
  // Layout
  accordion: {
    use: ["Shorten a page of sections that people read one at a time, such as an FAQ."],
    not: [["One section that opens", "collapsible"], ["Sections people switch between", "tabs"]],
    parts: [["#accordion-trigger", "Heading", "Opens and closes its section."], ["#accordion-content", "Content", "Hidden from everyone while it is closed."]],
  },
  collapsible: {
    use: ["Hide one part that few people need."],
    not: [["A list of sections", "accordion"], ["A menu", "dropdown-menu"]],
    parts: [["#collapsible-trigger", "Trigger", "Says what opens, and turns its arrow."], ["#collapsible-content", "Content", "Stays in the page, so it keeps its state."]],
  },
  card: {
    use: ["Group what belongs to one thing: a plan, a product, a person."],
    not: [["Rows people compare", "table"], ["A message about the page", "alert"]],
    parts: [["#card-title", "Title", "Names the thing."], ["#card-description", "Description", "One line on what it is."], ["#button", "Action", "One main action per card."], ["#card-content", "Content", "Anything that fits."]],
  },
  separator: {
    use: ["Set groups apart where space alone is not enough."],
    not: [["Parts that need a name", "card"]],
    parts: [["#separator", "Separator", "A thin line. Screen readers skip it when it is only a look."]],
  },
  "aspect-ratio": {
    use: ["Keep the shape of a picture or a video at every width."],
    not: [["A set of slides", "carousel"]],
    parts: [["#aspect-ratio", "Frame", "Keeps 16:9 while its width changes."]],
  },
  "scroll-area": {
    use: ["Let a list scroll inside a fixed height, with a scrollbar that looks the same everywhere."],
    not: [["The page itself, which scrolls on its own", "scroll-progress"]],
    parts: [["#scroll-area", "Area", "The keyboard can scroll it too."]],
  },
  resizable: {
    use: ["Let people decide how much room two panels get."],
    not: [["A panel that is there or not", "sheet"]],
    parts: [["#resizable-handle", "Handle", "Drag it, or use the arrow keys."], ["#resizable-panel", "Panel", "Has a smallest and a largest size."]],
  },
  carousel: {
    use: ["Browse a few pictures or cards in little room."],
    not: [["Pictures shown large", "lightbox"], ["Something everyone must see", "card"]],
    parts: [["#icon-button", "Previous and Next", "For people who don't swipe."], ['[aria-label^="Go to slide"]', "Dots", "Show how many there are, and where people are."], ['[aria-roledescription="slide"]', "Slide", "Swipe it, or use the arrow keys."]],
  },
  "bento-grid": {
    use: ["Show the best features of a product in cards of different sizes."],
    not: [["Cards that are all the same", "card"]],
    parts: [["#bento-card", "Card", "The larger it is, the more it matters."]],
  },
  "device-mock": {
    use: ["Show a screen of your app inside a phone or a browser."],
    not: [["A page people can use", "web-preview"]],
    parts: [["#device-mock", "Device", "Only a frame: put your own screen inside."]],
  },
  // Data and content
  table: {
    use: ["Show rows that people read and compare."],
    not: [["Rows people sort, search and select", "data-table"], ["Cells people edit", "editable-grid"], ["A few facts about one thing", "key-value-list"]],
    parts: [["#table-head", "Column heading", "Names the column for screen readers too."], ["#badge", "Status", "A word with a color."], ["#table-footer", "Footer", "The total."], ["#table-row", "Row", "Numbers line up at the end."]],
  },
  "data-table": {
    use: ["Let people sort, search, select and page through many rows."],
    not: [["A few rows to read", "table"], ["Cells people edit", "editable-grid"]],
    parts: [["#input-group", "Search", "Filters the rows."], ["#checkbox", "Select", "One row, or all of them from the heading."], ["#table-head button", "Sort", "A click sorts, one more turns it around."], ["#table-cell", "Cell", "Numbers line up at the end."]],
  },
  "editable-grid": {
    use: ["Let people edit many cells quickly, as in a spreadsheet."],
    not: [["Rows to read", "data-table"], ["One name or title", "inline-edit"]],
    parts: [['[role="gridcell"]', "Cell", "Type to change it. The arrow keys move on."], ["#editable-grid button", "Add a row", "Adds an empty one at the end."]],
  },
  "key-value-list": {
    use: ["List the facts about one thing, such as an order."],
    not: [["Many things to compare", "table"]],
    parts: [['[aria-label^="Copy"]', "Copy", "Copies this value."], ["#key-value-list dt", "Name", "Always at the start."], ["#key-value-list dd", "Value", "Can be text, a badge or a link."]],
  },
  "comparison-table": {
    use: ["Compare a few plans, feature by feature."],
    not: [["Data with many rows", "table"], ["Two pictures", "image-compare"]],
    parts: [["#badge", "Recommended", "At most one plan has it."], ["#button", "Choose", "One for each plan, always in view."], ["#comparison-table", "Table", "On a phone people pick the plan they want to see."]],
  },
  avatar: {
    use: ["Show who someone is, next to their name or alone in a small place."],
    not: [["The people who are here now", "presence-bar"]],
    parts: [["#avatar-image", "Picture", "Fills the circle."], ["#avatar-fallback", "Initials", "Show when there is no picture."], ["#avatar", "Avatar", "Round for people."]],
  },
  "activity-feed": {
    use: ["Show what happened on one item, the newest first."],
    not: [["Steps in the past of a story", "timeline"], ["Messages for one person", "notification-center"]],
    parts: [["#avatar", "Person", "Who did it."], ["time", "Time", "How long ago. The exact time is there too."], ["#activity-feed li", "Event", "Who, what and when, in one line."]],
  },
  timeline: {
    use: ["Show events in the order they happened, such as releases."],
    not: [["Steps people still go through", "stepper"], ["What people did on an item", "activity-feed"]],
    parts: [["time", "Date", "When it was."], ["#timeline-item", "Event", "A title and one or two lines."]],
  },
  kanban: {
    use: ["Move tasks through a few stages."],
    not: [["One list in an order", "sortable-list"], ["Tasks over days", "gantt"]],
    parts: [['[aria-label^="Add a card"]', "Add", "Adds a card to this column."], ['[aria-label^="Move"]', "Move", "For people who don't drag."], ["#badge", "Label", "What kind of task it is."], ['#kanban [role="button"]', "Card", "Drag it to another column."]],
  },
  "sortable-list": {
    use: ["Let people put a short list in their own order."],
    not: [["Moving between columns", "kanban"], ["Rows sorted by a value", "data-table"]],
    parts: [["#icon-button", "Move", "Moves one place, for people who don't drag."], ["#sortable-list button", "Handle", "Drag it. Space and the arrow keys work too."]],
  },
  "event-calendar": {
    use: ["Show events in a month, a week or a list."],
    not: [["Picking one day", "date-picker"], ["Tasks that take days", "gantt"]],
    parts: [["#toggle-group", "View", "Month, week or list."], ["#icon-button", "Previous and Next", "One month or one week."], ["#event-calendar button", "Day", "Opens it, or adds an event."]],
  },
  gantt: {
    use: ["Plan tasks that take days and depend on each other."],
    not: [["Meetings and dates", "event-calendar"], ["Tasks in stages", "kanban"]],
    parts: [["#toggle-group", "Zoom", "Days, weeks or months."], ['#gantt [aria-label="Schedule"] button', "Task", "Its length is its time. Drag it to move it."], ["#gantt", "Schedule", "A line marks today."]],
  },
  "file-manager": {
    use: ["Let people browse, search and sort the files of an app."],
    not: [["Adding files", "file-upload"], ["Folders alone", "tree-view"]],
    parts: [["#breadcrumb", "Path", "The folders above this one."], ["#input-group", "Search", "Looks in this folder."], ["#toggle-group", "View", "A list or a grid."], ["#checkbox", "Select", "To move or delete more than one."], ["#button", "New folder", "Adds one here."]],
  },
  "json-viewer": {
    use: ["Let developers read data as JSON and fold what they don't need."],
    not: [["A piece of code", "code-block"], ["Facts for everyone", "key-value-list"]],
    parts: [["#json-viewer li button", "Object or list", "Opens and closes, and says how much is inside."], ["#json-viewer button", "Tools", "Open all of it, or copy it."]],
  },
  "code-block": {
    use: ["Show code or a command that people can copy."],
    not: [["The output of a command", "terminal"], ["What changed in a file", "diff-viewer"]],
    parts: [["#icon-button", "Copy", "Copies all of it and says so."], ["#code-block", "Code", "Long lines scroll, so nothing breaks."]],
  },
  kbd: {
    use: ["Show a key or a shortcut."],
    not: [["Code or a file name", "code-block"]],
    parts: [["#kbd", "Key", "One for each key."]],
  },
  "org-chart": {
    use: ["Show who works with whom."],
    not: [["Files and folders", "tree-view"]],
    parts: [["#org-chart button", "Team", "Hides or shows the people under someone."], ["#avatar", "Person", "The picture or the initials."]],
  },
  leaderboard: {
    use: ["Rank people or teams by one number."],
    not: [["Rows with more numbers", "table"]],
    parts: [["#rolling-number", "Score", "Rolls to its new value."], ["#avatar", "Person", "Who it is."], ["#button", "Try it", "Changes a score, so you see the rows move."]],
  },
  "audio-player": {
    use: ["Play a podcast, a song or a voice message."],
    not: [["A film", "video-player"], ["Reading along", "transcript"]],
    parts: [['[aria-label="Position"]', "Position", "Drag it, or use the arrow keys."], ['[aria-label="Play"]', "Play", "Space works too."], ["#icon-button", "Controls", "Back, forward, speed and sound."]],
  },
  "video-player": {
    use: ["Play a film with captions, on every device the same."],
    not: [["Sound alone", "audio-player"]],
    parts: [['[aria-label="Position"]', "Position", "Shows how much is loaded."], ['[aria-label="Show captions"]', "Captions", "Turns the text on and off."], ['[aria-label="Full screen"]', "Full screen", "Escape goes back."], ["#icon-button", "Controls", "Hide while the film plays."], ["video", "Film", "A click plays or stops it."]],
  },
  "image-compare": {
    use: ["Compare two versions of one picture, such as before and after."],
    not: [["Different pictures", "carousel"]],
    parts: [["#image-compare", "Pictures", "Drag the line, or use the arrow keys."]],
  },
  "swipe-deck": {
    use: ["Let people decide on one card at a time."],
    not: [["Browsing without deciding", "carousel"]],
    parts: [["#icon-button", "Yes, No and Undo", "The same as a swipe, for everyone."], ["#swipe-deck", "Card", "Swipe it to either side."]],
  },
  "testimonial-card": {
    use: ["Show what a customer says, with their name."],
    not: [["Asking for a rating", "rating"]],
    parts: [['[aria-label$="stars"]', "Stars", "Their rating, also as text."], ["#avatar", "Person", "A real name makes it easier to trust."], ["#testimonial-card", "Card", "Their words, unchanged."]],
  },
  "rolling-number": {
    use: ["Show a number that changes while people watch."],
    not: [["Text that changes", "text-morph"], ["The time left", "countdown"]],
    parts: [["#rolling-number", "Number", "Each digit rolls to its new value."], ["#button", "Try it", "Changes the number."]],
  },
  // Collaboration
  "comment-thread": {
    use: ["Let people discuss one thing, next to it."],
    not: [["A chat between people", "conversation"], ["What happened on an item", "activity-feed"]],
    parts: [["#reaction-bar", "Reactions", "A quick answer without a comment."], ["#mention-input", "Reply", "Type @ to name someone."], ["#button", "Resolve", "Folds the thread when it is done."], ["#avatar", "Person", "Who wrote it."]],
  },
  "reaction-bar": {
    use: ["Let people react to a message with an emoji."],
    not: [["Asking a question", "poll"], ["An emoji in a text", "emoji-picker"]],
    parts: [['[aria-label="Add a reaction"]', "Add", "Opens the emoji."], ["#reaction-bar button", "Reaction", "How many people. A click adds or removes yours."]],
  },
  "presence-bar": {
    use: ["Show who is on this page now."],
    not: [["One person", "avatar"], ["Where they are on the page", "live-cursors"]],
    parts: [["#presence-bar", "People", "The first few, then a number. Open it for the names."]],
  },
  "live-cursors": {
    use: ["Show where others are while people work on one canvas."],
    not: [["Only who is there", "presence-bar"]],
    parts: [["#live-cursors", "Canvas", "Each cursor carries a name, not only a color."]],
  },
  poll: {
    use: ["Ask a group one question and show the votes."],
    not: [["How good something was", "rating"], ["A question of an assistant", "clarifying-question"]],
    parts: [["#button", "Vote", "The results show after it."], ["#poll label", "Answer", "Pick one."], ["#poll", "Poll", "Says how many voted and how long it runs."]],
  },
  "version-history": {
    use: ["Let people look at older versions and bring one back."],
    not: [["Points in an AI chat", "checkpoint"], ["What people did", "activity-feed"]],
    parts: [["#switch", "Filter", "Only the versions with a name."], ["#badge", "Current", "The version of now."], ["#version-history button", "Version", "When, and by whom. Click it to look at it."]],
  },
  "conversation-list": {
    use: ["List the chats of someone, the newest first."],
    not: [["The messages of one chat", "conversation"]],
    parts: [["#icon-button", "Options", "Rename, share or delete this chat."], ["#conversation-row", "Chat", "Its title. The open one is filled."], ["#conversation-list button", "New chat", "Always on top."]],
  },
  // AI chat
  conversation: {
    use: ["Show a chat that keeps the newest message in view."],
    not: [["Comments on a page", "comment-thread"]],
    parts: [["#prompt-input", "Prompt", "Stays at the bottom."], ["#message", "Message", "People at the end, the assistant at the start."]],
  },
  message: {
    use: ["Show one message of a person or an assistant."],
    not: [["The whole chat", "conversation"]],
    parts: [["#message-actions", "Actions", "Copy, rate or try again."], ["#message", "Message", "People at the end, the assistant at the start."]],
  },
  "message-actions": {
    use: ["Offer what people do with an answer: copy it, rate it, try again."],
    not: [["Reactions between people", "reaction-bar"]],
    parts: [['[aria-label="Copy"]', "Copy", "Copies the answer and says so."], ['[aria-label="Try again"]', "Try again", "Asks for a new answer."], ["#icon-button", "Rate", "Good or bad. One of them stays on."]],
  },
  "prompt-input": {
    use: ["Let people write to an assistant, with files."],
    not: [["A comment", "mention-input"], ["A plain form", "textarea"]],
    parts: [["#attachment", "File", "Goes along with the message."], ["#model-picker", "Model", "Which one answers."], ['[aria-label="Send"]', "Send", "Turns into Stop while the answer comes in."], ["#icon-button", "Tools", "Add files or talk."], ["textarea", "Text", "Grows with the text. Enter sends."]],
  },
  "model-picker": {
    use: ["Let people pick which model answers, and see how they differ."],
    not: [["Any other choice", "select"]],
    parts: [["#model-picker", "Trigger", "Shows the model of now and opens the list."]],
  },
  attachment: {
    use: ["Show a file that goes along with a message."],
    not: [["Adding files to a form", "file-upload"]],
    parts: [["#attachment-remove", "Remove", "Takes it out before it is sent."], ["#attachment", "File", "A small picture or an icon, its name and its size."]],
  },
  suggestions: {
    use: ["Help people start with a few prompts, or go on after an answer."],
    not: [["Filters", "filter-chips"]],
    parts: [["#suggestion", "Suggestion", "A click sends it."]],
  },
  "typing-indicator": {
    use: ["Show that an answer is on its way."],
    not: [["What the assistant thinks", "reasoning"], ["Anything else that loads", "spinner"]],
    parts: [["#typing-indicator", "Indicator", "Three dots, or a word that says more."]],
  },
  reasoning: {
    use: ["Show how an assistant got to its answer, folded once it is done."],
    not: [["The steps it will take", "plan"], ["A tool it used", "tool-call"]],
    parts: [["#reasoning button", "Heading", "How long it took. Click it to read on."]],
  },
  sources: {
    use: ["Show where the facts of an answer come from."],
    not: [["A plain link", "link"]],
    parts: [["#source-mark", "Number", "Sits at the fact and opens its source."], ["#sources", "Sources", "All of them, at the end."]],
  },
  "tool-call": {
    use: ["Show what an assistant did with a tool, and with what result."],
    not: [["Asking first", "approval"], ["Many steps of a run", "run-timeline"]],
    parts: [["#tool-call button", "Tool", "Its name, its status and a short result. Click it for the details."]],
  },
  approval: {
    use: ["Ask before an assistant does something that matters."],
    not: [["A question about the task", "clarifying-question"], ["A question of your own app", "alert-dialog"]],
    parts: [["#button", "Answer", "Once, always or not."], ["#approval", "Request", "Says exactly what will happen."]],
  },
  "clarifying-question": {
    use: ["Let an assistant ask what it needs to know, with answers to pick."],
    not: [["Asking for a permission", "approval"], ["A vote of a group", "poll"]],
    parts: [["#button", "Send or Skip", "People can always go on without an answer."], ["#clarifying-question label", "Answer", "Pick one, or write your own."]],
  },
  "branch-switcher": {
    use: ["Go between versions of one answer."],
    not: [["Pages of a list", "pagination"]],
    parts: [["#icon-button", "Previous and Next", "Shows the other version in place."], ["#branch-switcher", "Versions", "Which one of how many."]],
  },
  "context-meter": {
    use: ["Show how much room is left in a chat."],
    not: [["A limit of a plan", "usage-meter"]],
    parts: [["#context-meter", "Meter", "Warns when the room gets short."]],
  },
  "voice-input": {
    use: ["Let people talk in place of typing."],
    not: [["A talk with an assistant", "voice-orb"]],
    parts: [["#icon-button", "Talk", "Click it to start and to finish."], ["#voice-input", "Voice input", "Shows the sound while people talk."]],
  },
  "voice-orb": {
    use: ["Show whether a voice assistant listens, thinks or speaks."],
    not: [["Turning speech into text", "voice-input"]],
    parts: [["#toggle-group", "State", "Pick one to see how the orb moves."], ["#voice-orb", "Orb", "Moves with the sound. The state is there as text too."]],
  },
  "image-generation": {
    use: ["Show pictures while they are made, then let people pick one."],
    not: [["Pictures that are there", "lightbox"]],
    parts: [['[aria-label^="Download"]', "Download", "Saves this one."], ['[aria-label^="Choose"]', "Picture", "Click it to pick it."], ["#button", "Run again", "Shows how they take shape."]],
  },
  transcript: {
    use: ["Show what was said, and follow the sound."],
    not: [["A chat", "conversation"]],
    parts: [["#transcript button:not(#transcript #button)", "Line", "Click it to hear it from here."], ["#button", "Play", "The current line is marked."]],
  },
  // AI agents
  "agent-card": {
    use: ["Show an agent, what it can use and what it is doing."],
    not: [["Agents under agents", "subagent-tree"], ["A person", "avatar"]],
    parts: [['[aria-label="Tools"]', "Tools", "What it may use."], ["#button", "Stop", "Always within reach while it works."], ["#agent-card", "Agent", "Its name, its task and its status."]],
  },
  "subagent-tree": {
    use: ["Show which agents work for which, and how far they are."],
    not: [["One agent", "agent-card"], ["Files and folders", "tree-view"]],
    parts: [["#subagent-toggle", "Open", "Shows or hides the agents under it."], ["#status-mark", "Status", "Working, done or failed, with an icon."], ['[role="treeitem"]', "Agent", "Its task and its time."]],
  },
  "task-list": {
    use: ["Show the tasks of an agent and which one it works on."],
    not: [["A plan to approve first", "plan"], ["Tasks of people", "checkbox"]],
    parts: [["#status-mark", "Status", "Not started, working or done."], ["#button", "Run again", "Shows how it moves on."], ["#task-list li", "Task", "One line on what it does."], ["#task-list button", "Heading", "How many are done. It folds the list."]],
  },
  plan: {
    use: ["Show what an agent wants to do, before it starts."],
    not: [["Tasks that are running", "task-list"], ["One risky step", "approval"]],
    parts: [["#button", "Start or edit", "Nothing runs before someone says so."], ["#plan li", "Step", "Short, and in the order it runs."]],
  },
  queue: {
    use: ["Show the messages that wait for the agent, and let people change them."],
    not: [["Tasks it is working on", "task-list"]],
    parts: [["#icon-button", "Actions", "Send now, change or remove."], ["#queue button", "Handle", "Drag it to change the order."]],
  },
  checkpoint: {
    use: ["Mark a point in a run that people can go back to."],
    not: [["All versions of a document", "version-history"]],
    parts: [["#button", "Restore", "Asks first, then goes back."], ["#checkpoint", "Checkpoint", "Says what was there at this point."]],
  },
  "run-timeline": {
    use: ["Show where the time of a run went, step by step."],
    not: [["Tasks and their status", "task-list"], ["One tool", "tool-call"]],
    parts: [["#run-timeline button", "Step", "Its length is its time. Click it for the details."]],
  },
  "workflow-canvas": {
    use: ["Show or build the steps of a workflow and how they connect."],
    not: [["Steps in one line", "stepper"], ["Agents under agents", "subagent-tree"]],
    parts: [["#status-mark", "Status", "Whether the step ran."], ["#workflow-canvas #icon-button", "View", "Zoom, or fit it all."], ['#workflow-canvas [role="group"][aria-label]', "Step", "Drag it. Its lines follow."]],
  },
  "artifact-panel": {
    use: ["Show what an assistant made, beside the chat."],
    not: [["A page with an address", "web-preview"], ["A piece of code", "code-block"]],
    parts: [["#branch-switcher", "Versions", "Goes back to an older one."], ['[role="tab"]', "View", "The result, or its code."], ["#icon-button", "Actions", "Copy or download it."]],
  },
  "web-preview": {
    use: ["Show a website that is being made, at the size of a device."],
    not: [["A picture of an app", "device-mock"], ["Something without an address", "artifact-panel"]],
    parts: [['[aria-label="Reload"]', "Reload", "Loads the page again."], ['[aria-label="Address"]', "Address", "Type another page."], ["#icon-button", "Screen size", "Desktop, tablet or phone."], ["iframe", "Page", "Runs apart from your site."]],
  },
  terminal: {
    use: ["Show a command while it runs, and its output."],
    not: [["A command to copy", "code-block"], ["An error of your code", "stack-trace"]],
    parts: [["#status-mark", "Status", "Running, done or failed."], ['[aria-label="Copy output"]', "Copy", "Copies all of the output."], ["#button", "Run again", "Shows the lines come in."], ['[aria-label="Terminal output"]', "Output", "Follows the newest line."]],
  },
  "diff-viewer": {
    use: ["Show what changed in a file, and let people accept it."],
    not: [["Code without changes", "code-block"], ["Two pictures", "image-compare"]],
    parts: [['[aria-label="Show side by side"]', "Layout", "One column, or old and new side by side."], ["#button", "Accept or Reject", "For the whole file."], ["#diff-viewer button", "Unchanged lines", "Folded until someone wants them."], ["#diff-viewer", "Changes", "A plus or a minus marks each line, not only a color."]],
  },
  "test-results": {
    use: ["Show which tests passed, and why the others failed."],
    not: [["The output of a command", "terminal"]],
    parts: [["#status-mark", "Result", "Passed, failed or skipped."], ["#button", "Run again", "Only the failed ones."], ['[aria-label="Show tests"]', "Filter", "One kind at a time."], ["#test-results button", "Test", "Click a failed one to see why."]],
  },
  "stack-trace": {
    use: ["Show an error to a developer, with their own code first."],
    not: [["An error for everyone", "alert"], ["The output of a command", "terminal"]],
    parts: [["#icon-button", "Copy", "Copies the whole error."], ["#stack-trace li button", "Line", "Opens the file, or shows the folded library calls."], ["#stack-trace", "Error", "What went wrong, on top."]],
  },
  // Charts
  "area-chart": { use: ["Show how an amount changes over time, and how large it is."], not: [["Lines that people compare", "chart"], ["A trend in a small place", "sparkline"]] },
  "bar-chart": { use: ["Compare groups, or parts of groups side by side."], not: [["One simple series", "chart"], ["A share of a whole", "donut-chart"]] },
  chart: { use: ["Show one series as bars or a line, with little code."], not: [["More than one series of bars", "bar-chart"], ["The amount under a line", "area-chart"]] },
  "gauge-chart": { use: ["Show one value on a scale with good and bad zones."], not: [["Goals side by side", "bullet-chart"], ["A limit that fills up", "usage-meter"]] },
  heatmap: { use: ["Find the busy and the quiet moments in two directions, such as days and hours."], not: [["Exact numbers", "table"]] },
  sparkline: { use: ["Show a trend next to a number, without axes."], not: [["Values that people read", "chart"]] },
  // Effects and landing
  "animated-beam": {
    use: ["Show that things are connected, and which way it flows."],
    not: [["Steps that people read", "workflow-canvas"]],
    parts: [['[role="img"]', "Point", "A beam goes from one to the next."], ["#animated-beam", "Beam", "Rests for people who want less motion."]],
  },
  "animated-list": {
    use: ["Show items that come in one by one, such as new orders."],
    not: [["Notifications that people keep", "notification-center"]],
    parts: [["#button", "Play again", "Shows it from the start."], ["#animated-list li", "Item", "Pushes the others down softly."]],
  },
  "blur-fade": {
    use: ["Bring in a part of the page when people reach it."],
    not: [["A headline alone", "text-reveal"]],
    parts: [["#button", "Play again", "Shows it from the start."], ["#blur-fade", "Content", "Gets sharp and moves into place."]],
  },
  "border-beam": {
    use: ["Draw the eye to one card or button."],
    not: [["A light that follows the mouse", "spotlight-card"]],
    parts: [["#border-beam", "Beam", "Runs along the edge. Use it once per page."]],
  },
  "dot-pattern": { use: ["Give a hero or a card a quiet background."], not: [["Lines in place of dots", "grid-pattern"], ["A background that moves", "particles"]], parts: [["#dot-pattern", "Pattern", "Fades out, so text on it stays easy to read."]] },
  "grid-pattern": { use: ["Give a hero or a card a background with structure."], not: [["Something quieter", "dot-pattern"]], parts: [["#grid-pattern", "Pattern", "Fades out, so text on it stays easy to read."]] },
  particles: { use: ["Let a hero move a little in the background."], not: [["A background that is still", "dot-pattern"]], parts: [["#particles", "Particles", "Move away from the mouse."]] },
  globe: { use: ["Show places around the world, such as offices."], not: [["Numbers per country", "table"]], parts: [["#globe", "Globe", "Turns on its own. Drag it to look around."]] },
  "gradient-text": { use: ["Make one or two words of a large headline stand out."], not: [["Text that people read", "link"]], parts: [["#gradient-text", "Words", "Still real text, with enough contrast."]] },
  "magnetic-button": { use: ["Give the one main button of a landing page some play."], not: [["Buttons in an app", "button"]], parts: [["#magnetic-button", "Button", "Leans toward the mouse."]] },
  marquee: { use: ["Show many logos or quotes in one row."], not: [["Something people must read", "carousel"]], parts: [["#marquee", "Row", "Stops under the mouse."]] },
  "orbiting-circles": { use: ["Show what belongs to one product, around it."], not: [["Things that flow", "animated-beam"]], parts: [['[role="img"]', "Item", "Has a name for screen readers."], ["#orbiting-circles", "Orbit", "Rests for people who want less motion."]] },
  "progressive-blur": { use: ["Let content fade out at the edge of an area that scrolls."], not: [["A solid bar", "separator"]], parts: [["#progressive-blur", "Blur", "Gets stronger toward the edge."]] },
  "ripple-button": { use: ["Show where someone pressed, as on Android."], not: [["Buttons without the effect", "button"]], parts: [["#ripple-button", "Button", "Click it: the ripple starts at the mouse."]] },
  "shimmer-button": { use: ["Draw the eye to the one main button of a landing page."], not: [["Buttons in an app", "button"]], parts: [["#shimmer-button", "Button", "A light runs over it. Use it once per page."]] },
  "spotlight-card": { use: ["Let cards react to the mouse on a landing page."], not: [["A card that tilts", "tilt-card"], ["Cards in an app", "card"]], parts: [["#spotlight-card", "Card", "A soft light follows the mouse."]] },
  "tilt-card": { use: ["Give a picture or a card some depth."], not: [["Cards in an app", "card"]], parts: [["#tilt-card", "Card", "Tilts toward the mouse."]] },
  "text-morph": { use: ["Change a word in place, such as Copy to Copied."], not: [["A number", "rolling-number"]], parts: [["#text-morph", "Text", "The letters both words share move over."], ["#button", "Try it", "Changes the text."]] },
  "text-reveal": { use: ["Bring in a headline word by word."], not: [["A whole part of the page", "blur-fade"], ["Text that looks typed", "typewriter"]], parts: [["#text-reveal", "Text", "Screen readers get it at once."], ["#button", "Play again", "Shows it from the start."]] },
  "text-scramble": { use: ["Give a short technical headline some play."], not: [["Text that people read", "text-reveal"]], parts: [["#text-scramble", "Text", "Random letters settle into the words."], ["#button", "Try it", "Changes the text."]] },
  "text-shimmer": { use: ["Show that an assistant is busy, in words."], not: [["A wait without words", "spinner"]], parts: [["#text-shimmer", "Text", "A light runs over it while it works."]] },
  typewriter: { use: ["Show a few examples in one line, one after the other."], not: [["One headline", "text-reveal"]], parts: [["#typewriter", "Text", "Types, waits and goes to the next."]] },
};
