using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Text;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Controls.Primitives;
using Microsoft.UI.Xaml.Media;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>An answer of a <see cref="LitePoll"/>.</summary>
/// <param name="Id">Your own name for it.</param>
/// <param name="Label">What people read.</param>
/// <param name="Votes">The votes of other people. The vote given here is added to them.</param>
public sealed record LitePollOption(string Id, string Label, int Votes = 0);

/// <summary>A question people vote on. After the vote, the answers turn into bars that grow to their share.</summary>
public sealed partial class LitePoll : UserControl
{
    /// <summary>Identifies <see cref="Question"/>.</summary>
    public static readonly DependencyProperty QuestionProperty = Property<LitePoll, string>(nameof(Question), "", c => c._kit.Changed());

    /// <summary>Identifies <see cref="Options"/>.</summary>
    public static readonly DependencyProperty OptionsProperty = Property<LitePoll, IReadOnlyList<LitePollOption>>(nameof(Options), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="VotedIds"/>.</summary>
    public static readonly DependencyProperty VotedIdsProperty = Property<LitePoll, IReadOnlyList<string>>(nameof(VotedIds), [], c => c._kit.Changed());

    /// <summary>Identifies <see cref="AllowsMany"/>.</summary>
    public static readonly DependencyProperty AllowsManyProperty = Property<LitePoll, bool>(nameof(AllowsMany), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="IsClosed"/>.</summary>
    public static readonly DependencyProperty IsClosedProperty = Property<LitePoll, bool>(nameof(IsClosed), false, c => c._kit.Changed());

    /// <summary>Identifies <see cref="Note"/>.</summary>
    public static readonly DependencyProperty NoteProperty = Property<LitePoll, string>(nameof(Note), "", c => c._kit.Changed());

    private readonly Kit _kit;
    private readonly string _group = Guid.NewGuid().ToString();
    private List<string> _picked = [];
    private bool _isChanging;
    private bool _hasGrown;

    /// <summary>Creates it without a question.</summary>
    public LitePoll()
    {
        _kit = new Kit(this, Update);
        _kit.Update();
    }

    /// <summary>The person voted. <see cref="VotedIds"/> has the answers.</summary>
    public event EventHandler? Voted;

    /// <summary>The question.</summary>
    public string Question { get => (string)GetValue(QuestionProperty); set => SetValue(QuestionProperty, value); }

    /// <summary>The answers.</summary>
    public IReadOnlyList<LitePollOption> Options { get => (IReadOnlyList<LitePollOption>)GetValue(OptionsProperty); set => SetValue(OptionsProperty, value); }

    /// <summary>The ids this person voted for. Without any, the choices are shown.</summary>
    public IReadOnlyList<string> VotedIds { get => (IReadOnlyList<string>)GetValue(VotedIdsProperty); set => SetValue(VotedIdsProperty, value); }

    /// <summary>People can choose more than one answer.</summary>
    public bool AllowsMany { get => (bool)GetValue(AllowsManyProperty); set => SetValue(AllowsManyProperty, value); }

    /// <summary>Voting is over: only the results are shown.</summary>
    public bool IsClosed { get => (bool)GetValue(IsClosedProperty); set => SetValue(IsClosedProperty, value); }

    /// <summary>Text after the number of votes, such as "2 days left".</summary>
    public string Note { get => (string)GetValue(NoteProperty); set => SetValue(NoteProperty, value); }

    private void Update()
    {
        var words = LiteInputLabels.Current;
        bool showsResults = IsClosed || (VotedIds.Count > 0 && !_isChanging);
        var counts = Options.Select(option => option.Votes + (VotedIds.Contains(option.Id) ? 1 : 0)).ToList();
        int total = counts.Sum();
        var card = Kit.Column(12, _kit.Heading(Question));
        Button? vote = null;
        if (!showsResults)
        {
            _hasGrown = false;
            vote = _kit.Button(words.Vote, () =>
            {
                _isChanging = false;
                VotedIds = [.. _picked];
                _kit.Update();
                Voted?.Invoke(this, EventArgs.Empty);
            }, "AccentButtonStyle");
            vote.IsEnabled = _picked.Count > 0;
        }
        for (int i = 0; i < Options.Count; i++)
        {
            card.Children.Add(showsResults ? Result(Options[i], total == 0 ? 0 : (double)counts[i] / total, total > 0 && counts[i] == counts.Max()) : Choice(Options[i], vote!));
        }
        if (showsResults) _hasGrown = true;
        string line = string.Join(" · ", new[] { IsClosed ? words.FinalResults : "", words.Votes(total), Note }.Where(text => text.Length > 0));
        var change = showsResults && !IsClosed ? _kit.Button(words.ChangeVote, () =>
        {
            _picked = [.. VotedIds];
            _isChanging = true;
            _kit.Update();
        }, "SubtleButtonStyle") : null;
        card.Children.Add(Kit.Columns("Auto,*,Auto", vote is null ? 0 : 12, vote, _kit.Text(line, "ChatCaption"), change));
        Content = _kit.Card(card, 16);
    }

    private ToggleButton Choice(LitePollOption option, Button vote)
    {
        ToggleButton choice = AllowsMany ? new CheckBox() : new RadioButton { GroupName = _group };
        choice.Content = option.Label;
        choice.IsChecked = _picked.Contains(option.Id);
        choice.HorizontalAlignment = HorizontalAlignment.Stretch;
        choice.Checked += (_, _) => Pick(true);
        choice.Unchecked += (_, _) => Pick(false);
        return _kit.Keep(choice);

        void Pick(bool isOn)
        {
            _picked.Remove(option.Id);
            if (isOn) _picked.Add(option.Id);
            vote.IsEnabled = _picked.Count > 0;
        }
    }

    private Grid Result(LitePollOption option, double part, bool isMost)
    {
        bool isMine = VotedIds.Contains(option.Id);
        var bar = Kit.Shares(0, (part, new Border { Background = _kit.Brush(isMine ? "LitePrimarySubtle" : "LiteMuted"), CornerRadius = new CornerRadius(4) }), (1 - part, null));
        if (!_hasGrown && Kit.Moves)
        {
            var grow = new ScaleTransform { ScaleX = 0 };
            bar.RenderTransform = grow;
            bar.Loaded += (_, _) => DataKit.Glide(grow, "ScaleX", 1, 500);
        }
        var label = _kit.Text(option.Label, oneLine: true);
        var percent = _kit.Text(Percent(part), color: isMost ? null : "LiteFgMuted");
        if (isMost) label.FontWeight = percent.FontWeight = FontWeights.SemiBold;
        var mine = isMine ? _kit.Icon("\uE930", "LiteLink") : null;
        if (mine is not null) mine.HorizontalAlignment = HorizontalAlignment.Left;
        var text = Kit.Columns("Auto,*,Auto", 8, label, mine, percent);
        text.Margin = new Thickness(12, 0, 12, 0);
        return Kit.Say(new Grid { Height = 36, CornerRadius = new CornerRadius(4), Background = _kit.Brush("LiteSurface"), Children = { bar, text } },
            Kit.Join(option.Label, Percent(part), isMine ? LiteInputLabels.Current.YourVote : null));
    }
}
