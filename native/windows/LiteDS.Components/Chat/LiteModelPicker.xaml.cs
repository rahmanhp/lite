using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using static LiteDS.Components.ChatParts;

namespace LiteDS.Components;

/// <summary>One choice in a <see cref="LiteModelPicker"/>.</summary>
/// <param name="id">What you use in code.</param>
/// <param name="name">A name people know.</param>
/// <param name="details">What it is good at, in a few words.</param>
public sealed class LiteModel(string id, string name, string? details = null)
{
    /// <summary>What you use in code.</summary>
    public string Id { get; } = id;

    /// <summary>A name people know.</summary>
    public string Name { get; } = name;

    /// <summary>What it is good at, in a few words.</summary>
    public string? Details { get; } = details;
}

/// <summary>Picks the model that replies, usually in the <see cref="LitePromptInput"/>.</summary>
public sealed partial class LiteModelPicker : UserControl
{
    /// <summary>Identifies <see cref="SelectedId"/>.</summary>
    public static readonly DependencyProperty SelectedIdProperty = Property<LiteModelPicker, string>(nameof(SelectedId), "", c => c.Update());

    private IReadOnlyList<LiteModel> _models = [];

    /// <summary>Empty: set <see cref="Models"/> and <see cref="SelectedId"/>.</summary>
    public LiteModelPicker()
    {
        InitializeComponent();
        AutomationProperties.SetName(Choices, Labels.Model);
        Update();
    }

    /// <summary>The person picked another model. <see cref="SelectedId"/> has the new value.</summary>
    public event EventHandler? SelectionChanged;

    /// <summary>The choices, with the one for most people first.</summary>
    public IReadOnlyList<LiteModel> Models
    {
        get => _models;
        set
        {
            _models = value;
            Choices.ItemsSource = value.Select(Row).ToList();
            Update();
        }
    }

    /// <summary>The <see cref="LiteModel.Id"/> of the model in use.</summary>
    public string SelectedId { get => (string)GetValue(SelectedIdProperty); set => SetValue(SelectedIdProperty, value); }

    private StackPanel Row(LiteModel model)
    {
        var row = new StackPanel { Padding = new Thickness(0, 6, 0, 6) };
        row.Children.Add(new TextBlock { Text = model.Name, Style = this.Find("ChatText") });
        if (model.Details is { } details) row.Children.Add(new TextBlock { Text = details, Style = this.Find("ChatCaption") });
        return row;
    }

    private void Update()
    {
        int index = _models.ToList().FindIndex(model => model.Id == SelectedId);
        string name = index < 0 ? Labels.Model : _models[index].Name;
        Picker.Content = name;
        AutomationProperties.SetName(Picker, index < 0 ? name : $"{Labels.Model}, {name}");
        Choices.SelectedIndex = index;
    }

    private void OnOpened(object? sender, object e) => Choices.Focus(FocusState.Programmatic);

    private void OnItemClick(object sender, ItemClickEventArgs e)
    {
        string id = _models[Choices.Items.IndexOf(e.ClickedItem)].Id;
        Menu.Hide();
        if (id == SelectedId) return;
        SelectedId = id;
        SelectionChanged?.Invoke(this, EventArgs.Empty);
    }
}
