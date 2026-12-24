using System;
using Microsoft.UI.Xaml;

namespace LiteDS.Tokens;

/// <summary>The Lite tokens as XAML resources. Merge it in App.xaml, then use the keys, such as <c>LitePrimaryBrush</c>.</summary>
public partial class LiteTokens : ResourceDictionary
{
    /// <summary>Loads LiteTokens.xaml from this package.</summary>
    public LiteTokens()
    {
        Source = new Uri("ms-appx:///LiteDS.Tokens/LiteTokens.xaml");
    }
}
