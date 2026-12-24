using System;
using System.Collections.Generic;
using LiteDS.Components;
using Microsoft.UI.Xaml.Controls;

namespace ComponentsTestApp;

/// <summary>The AI chat controls in one theme.</summary>
public sealed partial class ChatGallery : UserControl
{
    public ChatGallery()
    {
        InitializeComponent();
        LiteSource[] sources =
        [
            new("Kyoto travel guide", new Uri("https://www.example.com/kyoto")),
            new("Temples by season", new Uri("https://example.org/temples")),
            new("brief.pdf", address: "brief.pdf, page 4"),
        ];
        Sources.Sources = SourceList.Sources = sources;
        First.Source = sources[0];
        Second.Source = sources[1];
        Reasoning.IsOpen = true;
        Question.Answers = ["By train", "By car"];
        Several.Answers = ["Temples", "Food", "Nature"];
        AnsweredQuestion.Answers = ["3 days", "5 days"];
        AnsweredQuestion.ChosenAnswers = ["3 days"];
        Chips.Suggestions = ["Plan a trip", "Write an email", "Explain this code", "Summarize"];
        Rows.Suggestions = ["Plan a trip", "Write an email"];
        Picker.Models = [new("fast", "Fast", "Quick answers"), new("deep", "Deep", "Takes longer for hard questions")];
    }

    /// <summary>One line per control that does not do what it should.</summary>
    internal List<string> Check()
    {
        var problems = new List<string>();
        void Is(string what, bool right)
        {
            if (!right) problems.Add($"{RequestedTheme} chat: {what}");
        }

        Is("the switcher is on the second version", Branches.Index == 1 && Branches.Visibility == Microsoft.UI.Xaml.Visibility.Visible);
        Is("the source has a short address", SourceList.Sources[0].Address == "example.com/kyoto");
        Is("the reasoning stays open", Reasoning.IsOpen);
        Is("the prompt keeps its text", Prompt.Text == "Make it shorter");
        Prompt.Text = "First line\nSecond line";
        Is("the prompt takes a new text", Prompt.Text.StartsWith("First line", StringComparison.Ordinal));
        Prompt.Text = "Make it shorter";
        return problems;
    }
}
