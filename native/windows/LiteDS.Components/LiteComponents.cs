using System;
using Microsoft.UI.Xaml;

namespace LiteDS.Components;

/// <summary>Turns the WinUI controls into Lite components. Merge it in App.xaml after <c>XamlControlsResources</c>.</summary>
public partial class LiteComponents : ResourceDictionary
{
    /// <summary>Loads LiteComponents.xaml from this package.</summary>
    public LiteComponents()
    {
        Source = new Uri("ms-appx:///LiteDS.Components/LiteComponents.xaml");
    }
}
