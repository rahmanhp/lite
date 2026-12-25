using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using LiteDS.Components;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace ComponentsTestApp;

/// <summary>The effect and landing controls in one theme.</summary>
public sealed partial class EffectGallery : UserControl
{
    private int _opened, _started;

    public EffectGallery()
    {
        InitializeComponent();
        LiteGlobePlace jakarta = new(-6.2, 106.8), tokyo = new(35.7, 139.7), sydney = new(-33.9, 151.2);
        Globe.Places = [jakarta, tokyo, sydney];
        Globe.Arcs = [new(jakarta, tokyo), new(jakarta, sydney)];
        Beams.Beams = [new("files", "app", 40), new("mail", "app"), new("chat", "app", -40), new("app", "you")];
        Squares.Squares = [new(3, 0), new(5, 1), new(8, 0)];
        Typed.Words = ["Made for designers"];
        Marquee.ItemsSource = new List<string> { "Northwind", "Acme", "Lumen", "Harbor", "Fieldnote" };
        Quote.Person = new("ayu", "Ayu Pratama", "Head of design, Northwind");
        Large.Person = new("budi", "Budi Santoso", "Engineer");
        foreach (string note in new[] { "New order", "Payment received", "New review" }) Notes.Items.Add(Note(note));
        Private.Click += (_, _) => _opened++;
        Shimmer.Click += (_, _) => _started++;
        Magnet.Click += (_, _) => _started++;
        Loaded += (_, _) => Confetti.Fire();
    }

    private static Border Note(string text) => new()
    {
        Padding = new Thickness(16),
        CornerRadius = new CornerRadius(8),
        Background = new Microsoft.UI.Xaml.Media.SolidColorBrush(Microsoft.UI.Colors.Gray) { Opacity = 0.15 },
        Child = new TextBlock { Text = text },
    };

    /// <summary>One line per control that does not do what it should.</summary>
    internal async Task<List<string>> Check()
    {
        var problems = new List<string>();
        void Is(string what, bool right)
        {
            if (!right) problems.Add($"{RequestedTheme} effects: {what}");
        }

        Is("the text has its words for Narrator", AutomationProperties.GetName(Reveal) == Reveal.Text);
        Is("the globe is as high as it is wide", Math.Abs(Globe.ActualHeight - Globe.ActualWidth) < 1 && Globe.ActualWidth > 200);
        Is("the orbit is as high as it is wide", Math.Abs(Orbit.ActualHeight - Orbit.ActualWidth) < 1 && Orbit.ActualWidth > 200);
        double Top(int card) => Bento.Children[card].TransformToVisual(Bento).TransformPoint(default).Y;
        Is("the wide card has a row of its own", Top(1) >= 160 && Math.Abs(Top(1) - Top(2)) < 1);
        await AgentGallery.Press(Private, "Private, Your notes stay yours.");
        Is("a card opens", _opened == 1);
        await AgentGallery.Press(Shimmer, "Start for free");
        await AgentGallery.Press(Magnet, "Come closer");
        Is("the buttons work", _started == 2);
        await AgentGallery.Press(Marquee, LiteEffectLabels.Current.PauseRow);
        Is("the row stops", Marquee.IsPaused || !new Windows.UI.ViewManagement.UISettings().AnimationsEnabled);
        double before = Morph.ActualWidth;
        Morph.Text = "Saved";
        await Task.Delay(700);
        Is("the new word is narrower", Morph.ActualWidth > 0 && ((FrameworkElement)Morph.Content).Width < before + 1);
        Notes.Items.Add(Note("New message"));
        await Task.Delay(700);
        Is("the newest note is on top", ((StackPanel)Notes.Content).Children.First() == Notes.Items.Last());
        Scramble.Text = "Locked again";
        await Task.Delay(1200);
        double spaced = Scramble.Content.DesiredSize.Width;
        Scramble.Text = "Lockedagain";
        await Task.Delay(100);
        Is("the words keep the space between them", spaced > Scramble.Content.DesiredSize.Width + 2);
        Scramble.Text = "Locked again";
        await Task.Delay(1200);
        return problems;
    }
}
