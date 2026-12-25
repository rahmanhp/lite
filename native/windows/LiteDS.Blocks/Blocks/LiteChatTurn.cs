using System;
using System.ComponentModel;
using LiteDS.Components;

namespace LiteDS.Blocks;

/// <summary>One turn of a chat with an assistant, in the AI chat blocks.</summary>
/// <param name="text">What was written. It can grow while the assistant writes.</param>
/// <param name="isFromUser">The person wrote it, not the assistant.</param>
public sealed partial class LiteChatTurn(string text = "", bool isFromUser = false) : INotifyPropertyChanged
{
    private string _text = text;
    private bool _isWriting;

    /// <inheritdoc/>
    public event PropertyChangedEventHandler? PropertyChanged;

    public bool IsFromUser { get; } = isFromUser;

    public string Text
    {
        get => _text;
        set
        {
            _text = value;
            Change();
        }
    }

    /// <summary>The assistant is still busy with it. Without text yet, the block shows that it is thinking.</summary>
    public bool IsWriting
    {
        get => _isWriting;
        set
        {
            _isWriting = value;
            Change();
        }
    }

    /// <summary>For the rows of a chat.</summary>
    public bool IsWaiting => IsWriting && Text.Length == 0;

    /// <summary>For the rows of a chat.</summary>
    public bool IsReply => !IsFromUser && !IsWaiting;

    /// <summary>For the rows of a chat.</summary>
    public LiteMessageStatus Status => IsWriting ? LiteMessageStatus.Writing : LiteMessageStatus.Done;

    private void Change()
    {
        // Every property depends on these two.
        foreach (string name in new[] { nameof(Text), nameof(IsWriting), nameof(IsWaiting), nameof(IsReply), nameof(Status) })
        {
            PropertyChanged?.Invoke(this, new(name));
        }
    }
}
