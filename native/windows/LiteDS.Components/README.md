# LiteDS.Components

Lite Design System components for WinUI 3 (Windows App SDK 1.8): the system controls in Lite colors, in Light and
Dark, plus 131 controls for AI chat, agents, code, voice, inputs, navigation, overlays, data, collaboration, charts, effects
and landing pages, which Windows doesn't have. Keyboard, Narrator and high contrast work as Windows does them.

```bash
dotnet add package LiteDS.Components
```

Merge the resources in `App.xaml`, after `XamlControlsResources`. `LiteTokens` comes with this package:

```xml
<Application
    xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
    xmlns:tokens="using:LiteDS.Tokens"
    xmlns:lite="using:LiteDS.Components">
  <Application.Resources>
    <ResourceDictionary>
      <ResourceDictionary.MergedDictionaries>
        <XamlControlsResources xmlns="using:Microsoft.UI.Xaml.Controls" />
        <tokens:LiteTokens />
        <lite:LiteComponents />
      </ResourceDictionary.MergedDictionaries>
    </ResourceDictionary>
  </Application.Resources>
</Application>
```

Then use the controls as usual:

```xml
<StackPanel Spacing="{StaticResource LiteSpace4}">
  <Button Content="Save" Style="{StaticResource AccentButtonStyle}" />
  <Button Content="Cancel" />
  <Button Content="Skip" Style="{StaticResource SubtleButtonStyle}" />
  <TextBox Header="Display name" PlaceholderText="Enter a name" />
  <TitleBar Title="Lite Notes" Background="{ThemeResource LiteSurfaceBrush}" />
</StackPanel>
```

Covered: Button, ToggleButton, SplitButton, DropDownButton, TextBox, PasswordBox, ComboBox, CheckBox, RadioButton,
ToggleSwitch, Slider, NumberBox, InfoBar, ProgressBar, ProgressRing, ContentDialog, Flyout, MenuFlyout, ToolTip,
NavigationView, TitleBar, BreadcrumbBar, SelectorBar, ListView, Expander and PersonPicture. Other WinUI controls take
the Lite accent and neutral colors too.

## AI chat

Built from the system controls, in the same namespace: LitePromptInput, LiteMessage, LiteMessageActions,
LiteBranchSwitcher, LiteConversation, LiteConversationList, LiteTypingIndicator, LiteSuggestions, LiteReasoning,
LiteToolCall, LiteApproval, LiteClarifyingQuestion, LiteSources, LiteAttachment, LiteModelPicker and LiteContextMeter.

```xml
<lite:LiteMessage Sender="User" Text="Can you plan three days in Kyoto?" />
<lite:LiteMessage Text="Sure. Start in Higashiyama." />
<lite:LitePromptInput x:Name="Prompt" CanAdd="True" SendClick="OnSend" />
```

They show no data and call no model by themselves. For another language, set `LiteChatLabels.Current` before the first
window.

## AI agents and media

LitePlan, LiteTaskList, LiteCheckpoint, LiteQueue, LiteAgentCard, LiteSubagentTree, LiteRunTimeline, LiteWorkflowCanvas,
LiteArtifactPanel, LiteDiffViewer, LiteTerminal, LiteStackTrace, LiteTestResults, LiteWebPreview, LiteVoiceInput,
LiteVoiceOrb, LiteTranscript and LiteImageGeneration. Lists are set in code:

```csharp
Tasks.Tasks =
[
    new("Read the brief", LiteWorkStatus.Done),
    new("Compare the prices", LiteWorkStatus.Running, "Page 3 of 8"),
    new("Write the summary"),
];
```

Give a new list when something changes. For another language, set `LiteAgentLabels.Current` before the first window.
LiteWebPreview needs the WebView2 Runtime, which is part of Windows 11.

## Inputs

LitePasswordInput, LiteTagInput, LitePhoneInput, LiteCurrencyInput, LiteMentionInput, LiteCountryPicker,
LitePeoplePicker, LiteEmojiPicker, LiteInlineEdit, LiteCopyField, LiteRichTextEditor, LiteSignaturePad, LiteKeypad,
LiteTransferList, LiteFilterChips and LitePoll. For the rest, use what Windows has: NumberBox, AutoSuggestBox,
TimePicker, ColorPicker, RatingControl, SplitButton, and a TreeView with checkboxes.

```xml
<lite:LitePhoneInput Header="Phone number" Value="+6281234567890" />
<lite:LiteCurrencyInput Header="Price" Currency="EUR" Value="24.5" />
<lite:LiteRichTextEditor x:Name="Notes" Header="Notes" HtmlChanged="OnNotesChanged" />
```

`LiteRichText` reads and writes the HTML of the editor in code. For another language, set `LiteInputLabels.Current`
before the first window.

Docs: https://litedesignsystem.vercel.app. Free for personal and commercial work, no reselling: see LICENSE.

## Navigation, overlays and feedback

LiteDock, LitePageHeader, LiteLightbox, LiteCoachmark, LiteNotificationCenter, LiteNotificationList, LiteSpeedDial,
LiteActionBar, LiteFloatingToolbar, LiteMorphingDialog, LiteImageCropper, LiteHoldToConfirm, LiteSwipeToConfirm,
LiteUsageMeter, LiteCountdown, LiteStatusIndicator, LiteScrollProgress, LiteScrollToTop, LiteFilterBuilder,
LiteThemeToggle and LiteThemePicker. For the rest, use what Windows has: TreeView and SwipeControl.

```csharp
Selection.Actions = [new("Archive", "\uE7B8", Archive), new("Delete", "\uE74D", Delete, LiteDataTone.Red)];
Pay.Confirm = async () => await Send();
Tour.Steps = [new(NewButton, "Start here", "A project holds your files, tasks and notes in one place.")];
Tour.Start();
```

For another language, set `LiteNavigationLabels.Current` before the first window.

## Data and collaboration

LiteTimeline, LiteCarousel, LiteSortableList, LiteRollingNumber, LiteImageCompare, LiteKeyValueList, LiteComparisonTable,
LiteLeaderboard, LiteOrgChart, LiteJsonViewer, LiteAudioPlayer, LiteVideoPlayer, LiteEventCalendar, LiteGantt, LiteKanban,
LiteFileManager, LiteEditableGrid, LiteSwipeDeck, LiteCommentThread, LiteActivityFeed, LiteReactionBar, LitePresenceBar,
LiteLiveCursors and LiteVersionHistory.

```csharp
Board.Columns =
[
    new("todo", "To do", [new("1", "Write the FAQ", Note: "18 Dec")]),
    new("done", "Done", []),
];
Board.CardMoved += (_, move) => Save(move.CardId, move.ColumnId, move.Index);
```

Everything people can drag also has a menu or works with the keyboard. For another language, set
`LiteDataLabels.Current` before the first window.

## Charts

LiteAreaChart, LiteBarChart, LiteDonutChart, LiteRadialChart, LiteRadarChart, LiteGaugeChart, LiteScatterChart,
LiteHeatmap, LiteTreemap, LiteFunnelChart, LiteSankeyChart, LiteWaterfallChart, LiteBulletChart, LiteCandlestickChart,
LiteBoxPlot and LiteSparkline. They need no chart library.

```csharp
Orders.Series = ["New", "Returning"];
Orders.Data = [new("Jan", 42, 31), new("Feb", 58, 36), new("Mar", 51, 44)];
Revenue.Format = LiteChartFormat.Currency("USD", 0);
```

The mouse, a tap or the arrow keys show the values of a point, and Narrator says them. `ShowsTable` adds a table with
every number. For another language, set `LiteChartLabels.Current` before the first window.

## Effects and landing pages

LiteTextReveal, LiteTextShimmer, LiteTextScramble, LiteTextMorph, LiteTypewriter, LiteGradientText, LiteMarquee,
LiteBlurFade, LiteAnimatedList, LiteAnimatedBeam, LiteBorderBeam, LiteOrbitingCircles, LiteDotPattern, LiteGridPattern,
LiteParticles, LiteConfetti, LiteGlobe, LiteBentoGrid, LiteTestimonialCard, LiteShimmerButton, LiteMagneticButton,
LiteSpotlightCard and LiteTiltCard.

```xml
<Grid>
  <lite:LiteDotPattern Shines="True" />
  <lite:LiteTextReveal FontSize="40" FontWeight="SemiBold" Text="Plan the week in ten minutes" />
</Grid>
```

They stand still when people turned off animation effects in Windows. The colors of the text effects are easy to read in
Light and Dark; the backgrounds take no clicks and Narrator skips them.
