# LiteDS.Tokens

Lite Design System tokens for WinUI 3 (Windows App SDK): colors and brushes in Light and Dark, space, radius, type and
motion as XAML resources.

```bash
dotnet add package LiteDS.Tokens
```

Merge the tokens in `App.xaml`:

```xml
<Application
    xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
    xmlns:lite="using:LiteDS.Tokens">
  <Application.Resources>
    <ResourceDictionary>
      <ResourceDictionary.MergedDictionaries>
        <XamlControlsResources xmlns="using:Microsoft.UI.Xaml.Controls" />
        <lite:LiteTokens />
      </ResourceDictionary.MergedDictionaries>
    </ResourceDictionary>
  </Application.Resources>
</Application>
```

Then use the keys. `ThemeResource` makes colors follow Light and Dark:

```xml
<Border Background="{ThemeResource LiteSurfaceBrush}" CornerRadius="{StaticResource LitePlatformRadiusCard}" />
```

Docs: https://litedesignsystem.vercel.app. Free for personal and commercial work, no reselling: see LICENSE.
