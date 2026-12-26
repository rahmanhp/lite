# LiteDS.Blocks

Lite Design System blocks for WinUI 3 (Windows App SDK 1.8): 110 ready screens and dialogs, built from the system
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
| Authentication | LiteSignInBlock, LiteSignUpBlock, LiteResetPasswordBlock, LiteTwoStepBlock, LiteSingleSignOnBlock, LiteAcceptInviteBlock, LiteVerifyEmailBlock, LiteAccountSwitcherBlock |
| Onboarding | LiteWelcomeStepsBlock, LiteChoosePlanBlock, LiteInviteTeamBlock, LiteChecklistBlock |
| App | LiteAppShellBlock, LiteStatsOverviewBlock, LiteRecentActivityBlock, LiteAccountSettingsBlock, LiteFilteredListBlock, LiteTeamMembersBlock |
| Messages and states | LiteEmptyStateBlock, LiteNotFoundBlock, LiteConfirmDeleteBlock, LiteFeedbackBlock, LiteWhatsNewBlock, LiteUpgradeBlock, LiteHelpBlock |
| Settings | LiteProfileSettingsBlock, LiteNotificationSettingsBlock, LiteSecuritySettingsBlock, LiteAppearanceSettingsBlock, LiteWorkspaceSettingsBlock, LiteConnectedAppsBlock, LitePrivacyDataBlock |
| Screen states | LiteNoResultsBlock, LiteLoadErrorBlock, LiteAccessDeniedBlock, LiteOfflineBlock, LiteUpdateRequiredBlock, LiteLoadingPageBlock, LitePermissionRequestBlock |
| AI chat | LiteChatAppBlock, LiteAssistantHomeBlock, LiteAnswerWithSourcesBlock, LiteAssistantPanelBlock, LiteShareConversationBlock, LiteAssistantMemoryBlock, LiteKnowledgeSourcesBlock, LiteVoiceAssistantBlock, LiteResearchReportBlock, LiteImageStudioBlock |
| AI agents | LiteAgentOverviewBlock, LiteApprovalsInboxBlock, LiteAgentWorkspaceBlock, LiteRunTraceBlock, LiteWorkflowBuilderBlock |
| Data | LiteRecordPanelBlock, LiteAccessRequestsBlock, LiteCsvImportBlock, LiteExpandableTableBlock, LiteRolesPermissionsBlock |
| Billing | LitePaymentMethodsBlock, LiteBillingHistoryBlock |
| Content and people | LiteUserProfileBlock, LiteDirectMessagesBlock, LiteHelpCenterBlock |

The AI chat blocks use `LiteChatTurn`: put the turns in an `ObservableCollection`, add the reply at once with `IsWriting`,
and let its `Text` grow.

Need another layout? Each block is one XAML file with its code: copy it into your app and change it.

Docs: https://litedesignsystem.vercel.app. Free for personal and commercial work, no reselling: see LICENSE.
