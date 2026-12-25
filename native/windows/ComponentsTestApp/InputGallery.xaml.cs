using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using LiteDS.Components;
using Microsoft.UI.Xaml.Controls;

namespace ComponentsTestApp;

/// <summary>The inputs in one theme.</summary>
public sealed partial class InputGallery : UserControl
{
    private const string Notes = "<h2>Kyoto</h2><p>Go by <strong>train</strong>, <em>not</em> by <s>bus</s>. See <a href=\"https://example.com\">the map</a>.</p>"
        + "<ul><li>Temples</li><li>Tea</li></ul><ol><li>Book</li><li>Pack</li></ol><blockquote><p>Start early.</p></blockquote><h3>Costs</h3><p>Run <code>sum</code> &amp; <u>check</u> café.</p>";

    public InputGallery()
    {
        InitializeComponent();
        LitePerson ayu = new("ayu", "Ayu Pratama", "Design"), budi = new("budi", "Budi Santoso", "Engineering"), citra = new("citra", "Citra Lestari", "Product");
        Password.Rules =
        [
            new("At least 12 characters", text => text.Length >= 12),
            new("A number", text => text.Any(char.IsDigit)),
            new("A symbol", text => text.Any(letter => !char.IsLetterOrDigit(letter))),
        ];
        Tags.Tags = ["Design", "Travel", "Food"];
        Mention.People = People.People = [ayu, budi, citra];
        People.Selection = [ayu, citra];
        Editor.Html = Notes;
        Filters.Filters =
        [
            new("free", "Free entry") { IsOn = true },
            new("near", "Near me"),
            new("kind", "Kind", ["Temple", "Garden", "Museum"]) { Chosen = [0, 1] },
        ];
        Poll.Options = [new("kyoto", "Kyoto", 5), new("nara", "Nara", 2)];
        Results.Options = [new("spring", "Spring", 5), new("autumn", "Autumn", 2)];
        Results.VotedIds = ["spring"];
        var pages = new TreeViewNode { Content = "Pages", IsExpanded = true, Children = { new TreeViewNode { Content = "Home" }, new TreeViewNode { Content = "Prices" } } };
        Tree.RootNodes.Add(pages);
        Tree.SelectedNodes.Add(pages.Children[0]);
        Start.SelectedTime = new TimeSpan(9, 30, 0);
        Columns.Items = [new("name", "Name", IsEnabled: false), new("size", "Size"), new("owner", "Owner", "Who made it"), new("date", "Date")];
        Columns.ChosenIds = ["name", "size"];
    }

    /// <summary>One line per control that does not do what it should.</summary>
    internal async Task<List<string>> Check()
    {
        var problems = new List<string>();
        void Is(string what, bool right)
        {
            if (!right) problems.Add($"{RequestedTheme} inputs: {what}");
        }

        Is("two of three rules are not enough", !Password.IsStrong);
        Is("the comment names Budi", Mention.Mentions.SequenceEqual(["budi"]));
        Is($"the price reads as euros: {Price.Text}", Price.Text.Contains('€') && Price.Text.Contains("1,234.50", StringComparison.Ordinal));
        Price.Text = "€2,000.75";
        Is($"the price reads what people type: {Price.Value}", Price.Value == 2000.75);
        Price.Value = 1234.5;

        Is($"the editor keeps its text: {Editor.Html}", Editor.Html == Notes);
        Is("an empty editor is empty", EmptyEditor.Html.Length == 0);
        Is($"the editor finds its text as lines", LiteRichText.FromHtml(Editor.Html).Blocks.Count == 8);

        await AgentGallery.Press(Tags, "Remove Travel");
        Is("a tag goes away", Tags.Tags.SequenceEqual(["Design", "Food"]));
        await AgentGallery.Press(People, "Remove Citra Lestari");
        Is("a person goes away", People.Selection.Select(person => person.Id).SequenceEqual(["ayu"]));

        await AgentGallery.Press(Secret, "Show");
        Is("the key can hide again", await AgentGallery.Press(Secret, "Hide"));

        await AgentGallery.Press(Filters, "Clear all");
        Is("no filter is on", Filters.Filters.All(filter => !filter.IsOn && filter.Chosen.Count == 0));

        await AgentGallery.Press(Columns, "Move all to Shown");
        Is("all columns are shown", Columns.ChosenIds.Count == 4);
        await AgentGallery.Press(Columns, "Move all to Hidden");
        Is("a fixed column stays", Columns.ChosenIds.SequenceEqual(["name"]));

        string code = "";
        Code.Completed += (_, text) => code = text;
        foreach (string key in new[] { "3", "4", "5", "6", "7" }) await AgentGallery.Press(Code, key);
        Is($"the code is done after six digits: {Code.Value}", code == "123456" && Code.Value == "123456");
        await AgentGallery.Press(Amount, "Decimal point");
        await AgentGallery.Press(Amount, "Decimal point");
        await AgentGallery.Press(Amount, "5");
        await AgentGallery.Press(Amount, "0");
        await AgentGallery.Press(Amount, "Delete");
        Is($"an amount has one point: {Amount.Value}", Amount.Value == "12.5");

        Is("nothing is signed yet", Sign.Svg is null);
        await AgentGallery.Press(Results, "Change vote");
        Is("a vote can change", await AgentGallery.Press(Results, "Vote"));
        return problems;
    }
}
