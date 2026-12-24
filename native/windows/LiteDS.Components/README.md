# LiteDS.Components

Lite Design System components for WinUI 3 (Windows App SDK 1.8): the system controls in Lite colors, in Light and
Dark, plus 16 controls for AI chat, which Windows doesn't have. Keyboard, Narrator and high contrast work as Windows
does them.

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

Docs: https://litedesignsystem.vercel.app. Free for personal and commercial work, no reselling: see LICENSE.
