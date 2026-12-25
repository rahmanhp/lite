# LiteDS.Blocks

Lite Design System blocks for WinUI 3 (Windows App SDK 1.8): 21 ready screens and dialogs, built from the system
controls in Lite colors, in Light and Dark.

```bash
dotnet add package LiteDS.Blocks
```

Merge the resources in `App.xaml`, after `XamlControlsResources`. Both come with this package:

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

A block is a UserControl. It tells you what people do with events, and it saves and sends nothing by itself:

```xml
<blocks:LiteSignInBlock xmlns:blocks="using:LiteDS.Blocks" SignInClick="OnSignIn" />
```

All the words are in `Words`, with an example as the default. Set it before the block is shown:

```csharp
var signIn = new LiteSignInBlock { Words = new() { Heading = "Sign in to Contoso" } };
signIn.SignInClick += (_, account) => SignIn(account.Email, account.Password);
```

| Group | Blocks |
| --- | --- |
| Authentication | LiteSignInBlock, LiteSignUpBlock, LiteResetPasswordBlock, LiteTwoStepBlock |
| Onboarding | LiteWelcomeStepsBlock, LiteChoosePlanBlock, LiteInviteTeamBlock, LiteChecklistBlock |
| App | LiteAppShellBlock, LiteStatsOverviewBlock, LiteRecentActivityBlock, LiteAccountSettingsBlock, LiteFilteredListBlock, LiteTeamMembersBlock |
| Messages and states | LiteEmptyStateBlock, LiteNotFoundBlock, LiteConfirmDeleteBlock, LiteFeedbackBlock, LiteWhatsNewBlock, LiteUpgradeBlock, LiteHelpBlock |

Need another layout? Each block is one XAML file with its code: copy it into your app and change it.

Docs: https://litedesignsystem.vercel.app. Free for personal and commercial work, no reselling: see LICENSE.
