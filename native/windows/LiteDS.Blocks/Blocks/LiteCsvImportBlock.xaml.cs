using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Automation;
using Microsoft.UI.Xaml.Controls;
using Microsoft.Windows.Storage.Pickers;
using Windows.ApplicationModel.DataTransfer;
using Windows.Storage;

namespace LiteDS.Blocks;

/// <summary>Where a column of the file goes, in <see cref="LiteCsvImportBlock"/>.</summary>
public enum LiteImportField
{
    /// <summary>The column is left out.</summary>
    Skip,
    Name,
    Email,
    Role,
}

/// <summary>A column of the file that is open in <see cref="LiteCsvImportBlock"/>.</summary>
public sealed class LiteImportColumn(string name, string sample, LiteImportField field)
{
    public string Name { get; } = name;

    /// <summary>The first value below the name.</summary>
    public string Sample { get; } = sample;
    public LiteImportField Field { get; set; } = field;
}

/// <summary>Someone from the file of <see cref="LiteCsvImportBlock"/>.</summary>
public sealed record LiteImportedPerson(string Name, string Email, string Role);

/// <summary>The words of <see cref="LiteCsvImportBlock"/>. The defaults are an example: replace them with your own.</summary>
public sealed class LiteCsvImportWords
{
    public string Heading { get; set; } = "Import people";
    public IReadOnlyList<string> Steps { get; set; } = ["Choose", "Match", "Check"];
    public string Drop { get; set; } = "Drop a CSV file here";
    public string Hint { get; set; } = "The first row holds the column names.";
    public string Browse { get; set; } = "Choose file";
    public string Example { get; set; } = "Try an example file";
    public string ExampleName { get; set; } = "people.csv";
    public string ExampleText { get; set; } =
        "Full name,E-mail,Job\nAna Putri,ana@example.com,Designer\nBima Surya,bima@example.com,Developer\n"
        + "Dina Kusuma,dina.example.com,Developer\n";
    public string Empty { get; set; } = "This file has no rows. Choose another one.";

    /// <summary>{0} is how many rows there are below the column names.</summary>
    public string Found { get; set; } = "Rows: {0}";
    public string Column { get; set; } = "Column in your file";
    public string Sample { get; set; } = "First value";
    public string Field { get; set; } = "Goes to";

    /// <summary>{0} is the column. Narrator reads it for the list of fields.</summary>
    public string GoesTo { get; set; } = "Where {0} goes";

    /// <summary>In the order of <see cref="LiteImportField"/>.</summary>
    public IReadOnlyList<string> Fields { get; set; } = ["Do not import", "Name", "Email", "Role"];
    public string NeedEmail { get; set; } = "Match one column to Email, so everyone can be invited.";
    public string ReadyOne { get; set; } = "1 person is ready";

    /// <summary>{0} is how many people can be imported.</summary>
    public string Ready { get; set; } = "{0} people are ready";
    public string ProblemsOne { get; set; } = "1 row needs a fix";

    /// <summary>{0} is how many rows can't be imported.</summary>
    public string Problems { get; set; } = "{0} rows need a fix";

    /// <summary>{0} is the row in the file and {1} what it holds.</summary>
    public string Problem { get; set; } = "Row {0}: “{1}” is not an email address.";
    public string Skipped { get; set; } = "You can import the rest now and fix these later.";
    public string Back { get; set; } = "Back";
    public string Next { get; set; } = "Continue";

    /// <summary>{0} is how many people are imported.</summary>
    public string Submit { get; set; } = "Import {0}";

    /// <summary>{0} is how many people were imported.</summary>
    public string Success { get; set; } = "Imported {0}";
    public string Again { get; set; } = "Import another file";
}

/// <summary>Brings a CSV file in: choose it, match its columns to your fields, and see what is wrong before anything is saved.</summary>
public sealed partial class LiteCsvImportBlock : UserControl
{
    private readonly List<ComboBox> _boxes = [];
    private IReadOnlyList<IReadOnlyList<string>> _rows = [];
    private List<LiteImportColumn> _columns = [];
    private bool _isImported;

    public LiteCsvImportBlock()
    {
        InitializeComponent();
        Loaded += (_, _) =>
        {
            if (_rows.Count == 0) Show(0);
        };
    }

    /// <summary>The person imports these people: the rows with a full email address.</summary>
    public event EventHandler<IReadOnlyList<LiteImportedPerson>>? ImportClick;

    /// <summary>Set it before the block is shown.</summary>
    public LiteCsvImportWords Words { get; set; } = new();

    /// <summary>Opens a file, as if the person had chosen it.</summary>
    public void Read(string name, string text)
    {
        var rows = Cells(text);
        Problem.Text = Words.Empty;
        Problem.Visibility = rows.Count > 1 ? Visibility.Collapsed : Visibility.Visible;
        if (rows.Count < 2) return;
        _rows = rows;
        _isImported = false;
        _boxes.Clear();
        _columns = Guess(rows[0]).Select((field, i) => new LiteImportColumn(rows[0][i], rows[1].ElementAtOrDefault(i) ?? "", field)).ToList();
        FileName.Text = name;
        RowCount.Text = string.Format(Words.Found, rows.Count - 1);
        Columns.ItemsSource = _columns;
        Show(1);
    }

    /// <summary>Rows of cells. Reads quoted cells ("Putri, Ana") and doubled quotes; for large files use a CSV library.</summary>
    private static List<IReadOnlyList<string>> Cells(string text)
    {
        var rows = new List<List<string>> { new() };
        var cell = new StringBuilder();
        bool isQuoted = false;
        void End()
        {
            rows[^1].Add(cell.ToString().Trim());
            cell.Clear();
        }

        for (int i = 0; i < text.Length; i++)
        {
            char letter = text[i];
            if (letter == '"' && isQuoted && i + 1 < text.Length && text[i + 1] == '"') cell.Append(text[++i]);
            else if (letter == '"') isQuoted = !isQuoted;
            else if (letter == ',' && !isQuoted) End();
            else if (letter == '\n' && !isQuoted)
            {
                End();
                rows.Add([]);
            }
            else cell.Append(letter);
        }
        End();
        return rows.Where(row => row.Any(value => value.Length > 0)).ToList<IReadOnlyList<string>>();
    }

    /// <summary>The likely field of each column. A field takes one column, and people can change every one of them.</summary>
    private static List<LiteImportField> Guess(IReadOnlyList<string> columns)
    {
        var fields = new List<LiteImportField>();
        foreach (string column in columns)
        {
            bool Has(string word) => column.Contains(word, StringComparison.OrdinalIgnoreCase);
            var field = Has("mail") ? LiteImportField.Email
                : Has("name") ? LiteImportField.Name
                : Has("role") || Has("job") || Has("title") ? LiteImportField.Role
                : LiteImportField.Skip;
            fields.Add(fields.Contains(field) ? LiteImportField.Skip : field);
        }
        return fields;
    }

    [GeneratedRegex(@"^\S+@\S+\.\S+$")]
    private static partial Regex Email();

    private string Value(IReadOnlyList<string> row, LiteImportField field)
    {
        int index = _columns.FindIndex(column => column.Field == field);
        return index < 0 ? "" : row.ElementAtOrDefault(index) ?? "";
    }

    private List<LiteImportedPerson> People() => _rows.Skip(1)
        .Select(row => new LiteImportedPerson(
            Value(row, LiteImportField.Name),
            Value(row, LiteImportField.Email),
            Value(row, LiteImportField.Role)))
        .ToList();

    private void Show(int step)
    {
        ChoosePage.Visibility = step == 0 ? Visibility.Visible : Visibility.Collapsed;
        MatchPage.Visibility = step == 1 ? Visibility.Visible : Visibility.Collapsed;
        CheckPage.Visibility = step == 2 ? Visibility.Visible : Visibility.Collapsed;
        Progress.Children.Clear();
        for (int i = 0; i < Words.Steps.Count; i++)
        {
            bool isDone = i < step || _isImported;
            Progress.Children.Add(new TextBlock
            {
                Text = isDone ? $"✓ {Words.Steps[i]}" : $"{i + 1}. {Words.Steps[i]}",
                Style = (Style)Application.Current.Resources[i == step ? "BodyStrongTextBlockStyle" : "BodyTextBlockStyle"],
                Opacity = i == step ? 1 : 0.7,
            });
        }
        if (step == 1) Match();
        if (step == 2) Check();
    }

    private void Match()
    {
        bool hasEmail = _columns.Exists(column => column.Field == LiteImportField.Email);
        NextButton.IsEnabled = hasEmail;
        NeedEmail.Visibility = hasEmail ? Visibility.Collapsed : Visibility.Visible;
    }

    private void Check()
    {
        var people = People();
        int good = people.Count(person => Email().IsMatch(person.Email));
        int bad = people.Count - good;
        // Rows are numbered as in a spreadsheet, where the column names are row 1.
        var problems = people.Select((person, i) => (person.Email, Row: i + 2))
            .Where(person => !Email().IsMatch(person.Email))
            .Take(5)
            .Select(person => string.Format(Words.Problem, person.Row, person.Email));
        Ready.Text = _isImported ? string.Format(Words.Success, good) : good == 1 ? Words.ReadyOne : string.Format(Words.Ready, good);
        Bad.IsOpen = bad > 0 && !_isImported;
        Bad.Title = bad == 1 ? Words.ProblemsOne : string.Format(Words.Problems, bad);
        Bad.Message = string.Join(Environment.NewLine, problems.Append(Words.Skipped));
        ImportButton.Content = string.Format(Words.Submit, good);
        ImportButton.IsEnabled = good > 0;
        BackButton.Visibility = ImportButton.Visibility = _isImported ? Visibility.Collapsed : Visibility.Visible;
        AgainButton.Visibility = _isImported ? Visibility.Visible : Visibility.Collapsed;
    }

    private void OnFieldLoaded(object sender, RoutedEventArgs e)
    {
        var box = (ComboBox)sender;
        if (box.DataContext is not LiteImportColumn column) return;
        box.ItemsSource = Words.Fields;
        box.SelectedIndex = (int)column.Field;
        AutomationProperties.SetName(box, string.Format(Words.GoesTo, column.Name));
        _boxes.Add(box);
    }

    /// <summary>Picking a field here frees it in the column that had it.</summary>
    private void OnField(object sender, SelectionChangedEventArgs e)
    {
        if (sender is not ComboBox { DataContext: LiteImportColumn column, SelectedIndex: >= 0 } box) return;
        var field = (LiteImportField)box.SelectedIndex;
        if (field == column.Field) return;
        column.Field = field;
        var other = field == LiteImportField.Skip ? null : _columns.Find(item => item != column && item.Field == field);
        if (other is not null) _boxes.Find(item => item.DataContext == other)!.SelectedIndex = (int)LiteImportField.Skip;
        Match();
    }

    private void OnDragOver(object sender, DragEventArgs e)
    {
        if (e.DataView.Contains(StandardDataFormats.StorageItems)) e.AcceptedOperation = DataPackageOperation.Copy;
    }

    private async void OnDrop(object sender, DragEventArgs e)
    {
        if (!e.DataView.Contains(StandardDataFormats.StorageItems)) return;
        var items = await e.DataView.GetStorageItemsAsync();
        if (items.OfType<StorageFile>().FirstOrDefault() is { } file) Read(file.Name, await FileIO.ReadTextAsync(file));
    }

    private async void OnBrowse(object sender, RoutedEventArgs e)
    {
        var picker = new FileOpenPicker(XamlRoot.ContentIslandEnvironment.AppWindowId) { FileTypeFilter = { ".csv" } };
        if (await picker.PickSingleFileAsync() is { } file) Read(Path.GetFileName(file.Path), await File.ReadAllTextAsync(file.Path));
    }

    private void OnExample(object sender, RoutedEventArgs e) => Read(Words.ExampleName, Words.ExampleText);

    private void OnRestart(object sender, RoutedEventArgs e)
    {
        _isImported = false;
        Show(0);
    }

    private void OnNext(object sender, RoutedEventArgs e) => Show(2);

    private void OnBack(object sender, RoutedEventArgs e) => Show(1);

    private void OnImport(object sender, RoutedEventArgs e)
    {
        _isImported = true;
        ImportClick?.Invoke(this, People().Where(person => Email().IsMatch(person.Email)).ToList());
        Show(2);
    }
}
