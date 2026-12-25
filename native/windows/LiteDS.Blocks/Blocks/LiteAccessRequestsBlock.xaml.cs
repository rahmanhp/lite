using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;

namespace LiteDS.Blocks;

/// <summary>Someone who asks to open something, in <see cref="LiteAccessRequestsBlock"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">Who asks.</param>
/// <param name="project">What they want to open.</param>
/// <param name="time">When they asked.</param>
/// <param name="role">The access they asked for: one of the roles in <see cref="LiteAccessRequestsWords"/>.</param>
/// <param name="note">Why they need it.</param>
public sealed class LiteAccessRequest(string id, string name, string project, string time, string role, string note = "")
    : INotifyPropertyChanged
{
    private bool? _isGranted;

    public event PropertyChangedEventHandler? PropertyChanged;

    public string Id { get; } = id;
    public string Name { get; } = name;
    public string Project { get; } = project;
    public string Time { get; } = time;

    /// <summary>The access they get. It follows what the person picks.</summary>
    public string Role { get; set; } = role;
    public string Note { get; } = note;
    public string Details => $"{Project} · {Time}";

    /// <summary>The answer, or null while the request waits.</summary>
    public bool? IsGranted
    {
        get => _isGranted;
        set
        {
            _isGranted = value;
            PropertyChanged?.Invoke(this, new(null));
        }
    }

    public bool HasNote => Note.Length > 0;
    public bool IsWaiting => IsGranted is null;
    public bool IsAnswered => IsGranted is not null;
    public bool IsApproved => IsGranted == true;
    public bool IsDeclined => IsGranted == false;
}

/// <summary>The words of <see cref="LiteAccessRequestsBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteAccessRequestsWords
{
    public string Heading { get; set; } = "Access requests";

    /// <summary>{0} is how many requests wait.</summary>
    public string Waiting { get; set; } = "{0} waiting for you";
    public string NoneWaiting { get; set; } = "Nothing is waiting for you.";
    public IReadOnlyList<string> Roles { get; set; } = ["Can view", "Can edit"];

    /// <summary>{0} is the name of the person. Narrator reads it for the list of roles.</summary>
    public string RoleFor { get; set; } = "Access for {0}";
    public string Approve { get; set; } = "Approve";
    public string Decline { get; set; } = "Decline";
    public string Approved { get; set; } = "Approved";
    public string Declined { get; set; } = "Declined";
    public string Undo { get; set; } = "Undo";

    /// <summary>{0} is the action and {1} the person. Narrator reads it for each button.</summary>
    public string Label { get; set; } = "{0}, {1}";
}

/// <summary>Requests to join a project, each with its reason: pick the access, approve or decline, and undo a slip.</summary>
public sealed partial class LiteAccessRequestsBlock : UserControl
{
    private IReadOnlyList<LiteAccessRequest> _requests =
    [
        new("dina", "Dina Kusuma", "Brand refresh", "10 minutes ago", "Can view", "I am writing the launch page and need the final logo."),
        new("bima", "Bima Surya", "Mobile app", "Yesterday", "Can edit", "Joining the team on Monday."),
        new("nadia", "Nadia Lestari", "Q3 report", "2 days ago", "Can view"),
    ];

    public LiteAccessRequestsBlock()
    {
        InitializeComponent();
        Loaded += (_, _) => Fill();
    }

    /// <summary>The person approves this request: its Role is the access to give.</summary>
    public event EventHandler<LiteAccessRequest>? ApproveClick;
    public event EventHandler<LiteAccessRequest>? DeclineClick;

    /// <summary>The person takes the last answer back.</summary>
    public event EventHandler<LiteAccessRequest>? UndoClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteAccessRequestsWords Words { get; set; } = new();

    /// <summary>The defaults are an example.</summary>
    public IReadOnlyList<LiteAccessRequest> Requests
    {
        get => _requests;
        set
        {
            _requests = value;
            if (IsLoaded) Fill();
        }
    }

    private void Fill()
    {
        List.ItemsSource = Requests;
        Count();
    }

    private void Count()
    {
        int waiting = Requests.Count(request => request.IsWaiting);
        Waiting.Text = waiting > 0 ? string.Format(Words.Waiting, waiting) : Words.NoneWaiting;
    }

    private void Answer(object sender, bool? isGranted, EventHandler<LiteAccessRequest>? answered)
    {
        if (((Button)sender).DataContext is not LiteAccessRequest request) return;
        request.IsGranted = isGranted;
        Count();
        answered?.Invoke(this, request);
    }

    private void Label(object sender, string action)
    {
        var button = (Button)sender;
        button.Content = action;
        if (button.DataContext is not LiteAccessRequest request) return;
        AutomationProperties.SetName(button, string.Format(Words.Label, action, request.Name));
    }

    private void OnRoleLoaded(object sender, RoutedEventArgs e)
    {
        var box = (ComboBox)sender;
        if (box.DataContext is not LiteAccessRequest request) return;
        box.ItemsSource = Words.Roles;
        box.SelectedItem = request.Role;
        AutomationProperties.SetName(box, string.Format(Words.RoleFor, request.Name));
    }

    private void OnRole(object sender, SelectionChangedEventArgs e)
    {
        if (sender is ComboBox { DataContext: LiteAccessRequest request, SelectedItem: string role }) request.Role = role;
    }

    private void OnApproveLoaded(object sender, RoutedEventArgs e) => Label(sender, Words.Approve);

    private void OnDeclineLoaded(object sender, RoutedEventArgs e) => Label(sender, Words.Decline);

    private void OnUndoLoaded(object sender, RoutedEventArgs e) => Label(sender, Words.Undo);

    private void OnApprovedLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.Approved;

    private void OnDeclinedLoaded(object sender, RoutedEventArgs e) => ((TextBlock)sender).Text = Words.Declined;

    private void OnApprove(object sender, RoutedEventArgs e) => Answer(sender, true, ApproveClick);

    private void OnDecline(object sender, RoutedEventArgs e) => Answer(sender, false, DeclineClick);

    private void OnUndo(object sender, RoutedEventArgs e) => Answer(sender, null, UndoClick);
}
