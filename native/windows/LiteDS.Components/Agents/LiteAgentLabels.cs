using System;
using System.Collections.Generic;

namespace LiteDS.Components;

/// <summary>
/// The words the controls for AI agents and media say by themselves. For another language or tone, give your own once,
/// before the first window: <c>LiteAgentLabels.Current = new() { Start = "Mulai" };</c> Words they share with the chat, such
/// as Copy and Try again, come from <see cref="LiteChatLabels"/>.
/// </summary>
public sealed class LiteAgentLabels
{
    /// <summary>The words in use, in English unless you set your own.</summary>
    public static LiteAgentLabels Current { get; set; } = new();

    /// <summary>"Not started".</summary>
    public string Pending { get; init; } = "Not started";

    /// <summary>"Working".</summary>
    public string Running { get; init; } = "Working";

    /// <summary>"Needs you".</summary>
    public string Waiting { get; init; } = "Needs you";

    /// <summary>"Done".</summary>
    public string Done { get; init; } = "Done";

    /// <summary>"Failed".</summary>
    public string Failed { get; init; } = "Failed";

    /// <summary>"Skipped".</summary>
    public string Skipped { get; init; } = "Skipped";

    /// <summary>"Idle".</summary>
    public string Idle { get; init; } = "Idle";

    /// <summary>"Stopped".</summary>
    public string Stopped { get; init; } = "Stopped";

    /// <summary>"Start".</summary>
    public string Start { get; init; } = "Start";

    /// <summary>"Edit plan".</summary>
    public string EditPlan { get; init; } = "Edit plan";

    /// <summary>"Writing the plan".</summary>
    public string WritingPlan { get; init; } = "Writing the plan";

    /// <summary>"The plan is ready".</summary>
    public string PlanReady { get; init; } = "The plan is ready";

    /// <summary>"Plan approved".</summary>
    public string PlanApproved { get; init; } = "Plan approved";

    /// <summary>"Tasks".</summary>
    public string Tasks { get; init; } = "Tasks";

    /// <summary>For example "2 of 6 tasks done".</summary>
    public Func<int, int, string> TasksDone { get; init; } = (done, total) => $"{done} of {total} tasks done";

    /// <summary>"Restore".</summary>
    public string Restore { get; init; } = "Restore";

    /// <summary>"Go back to this point?".</summary>
    public string RestoreQuestion { get; init; } = "Go back to this point?";

    /// <summary>"Go back".</summary>
    public string GoBack { get; init; } = "Go back";

    /// <summary>"Cancel".</summary>
    public string Cancel { get; init; } = "Cancel";

    /// <summary>"Restored".</summary>
    public string Restored { get; init; } = "Restored";

    /// <summary>"Up next".</summary>
    public string Queue { get; init; } = "Up next";

    /// <summary>For example "2 messages waiting".</summary>
    public Func<int, string> Queued { get; init; } = count => count == 1 ? "1 message waiting" : $"{count} messages waiting";

    /// <summary>"Move up".</summary>
    public string MoveUp { get; init; } = "Move up";

    /// <summary>"Move down".</summary>
    public string MoveDown { get; init; } = "Move down";

    /// <summary>For example "Moved to 2 of 3".</summary>
    public Func<int, int, string> Moved { get; init; } = (place, count) => $"Moved to {place} of {count}";

    /// <summary>"Send now".</summary>
    public string SendNow { get; init; } = "Send now";

    /// <summary>"Edit".</summary>
    public string Edit { get; init; } = "Edit";

    /// <summary>"Remove".</summary>
    public string Remove { get; init; } = "Remove";

    /// <summary>"Tools".</summary>
    public string Tools { get; init; } = "Tools";

    /// <summary>"Agents".</summary>
    public string Agents { get; init; } = "Agents";

    /// <summary>"Run timeline".</summary>
    public string Run { get; init; } = "Run timeline";

    /// <summary>"Model".</summary>
    public string Model { get; init; } = "Model";

    /// <summary>"Tool".</summary>
    public string Tool { get; init; } = "Tool";

    /// <summary>"Agent".</summary>
    public string Agent { get; init; } = "Agent";

    /// <summary>"Waiting for you".</summary>
    public string Wait { get; init; } = "Waiting for you";

    /// <summary>"Total".</summary>
    public string Total { get; init; } = "Total";

    /// <summary>"Preview".</summary>
    public string Preview { get; init; } = "Preview";

    /// <summary>"Code".</summary>
    public string Code { get; init; } = "Code";

    /// <summary>"Writing".</summary>
    public string Writing { get; init; } = "Writing";

    /// <summary>"Download".</summary>
    public string Download { get; init; } = "Download";

    /// <summary>"Full screen".</summary>
    public string FullScreen { get; init; } = "Full screen";

    /// <summary>"Exit full screen".</summary>
    public string ExitFullScreen { get; init; } = "Exit full screen";

    /// <summary>"Close".</summary>
    public string Close { get; init; } = "Close";

    /// <summary>For example "2 lines added".</summary>
    public Func<int, string> LinesAdded { get; init; } = count => count == 1 ? "1 line added" : $"{count} lines added";

    /// <summary>For example "2 lines removed".</summary>
    public Func<int, string> LinesRemoved { get; init; } = count => count == 1 ? "1 line removed" : $"{count} lines removed";

    /// <summary>"Added".</summary>
    public string Added { get; init; } = "Added";

    /// <summary>"Removed".</summary>
    public string Removed { get; init; } = "Removed";

    /// <summary>For example "Show 12 lines without changes".</summary>
    public Func<int, string> HiddenLines { get; init; } = count =>
        count == 1 ? "Show 1 line without changes" : $"Show {count} lines without changes";

    /// <summary>"Show in one column".</summary>
    public string OneColumn { get; init; } = "Show in one column";

    /// <summary>"Show side by side".</summary>
    public string SideBySide { get; init; } = "Show side by side";

    /// <summary>"Accept".</summary>
    public string Accept { get; init; } = "Accept";

    /// <summary>"Reject".</summary>
    public string Reject { get; init; } = "Reject";

    /// <summary>"Accepted".</summary>
    public string Accepted { get; init; } = "Accepted";

    /// <summary>"Rejected".</summary>
    public string Rejected { get; init; } = "Rejected";

    /// <summary>"No changes".</summary>
    public string NoChanges { get; init; } = "No changes";

    /// <summary>"Terminal".</summary>
    public string Terminal { get; init; } = "Terminal";

    /// <summary>For example "Stopped with exit code 1".</summary>
    public Func<int, string> Finished { get; init; } = exitCode => exitCode == 0 ? "Finished" : $"Stopped with exit code {exitCode}";

    /// <summary>"Where it happened".</summary>
    public string Calls { get; init; } = "Where it happened";

    /// <summary>For example "3 library calls".</summary>
    public Func<int, string> LibraryCalls { get; init; } = count => count == 1 ? "1 library call" : $"{count} library calls";

    /// <summary>"anonymous".</summary>
    public string Anonymous { get; init; } = "anonymous";

    /// <summary>"All".</summary>
    public string All { get; init; } = "All";

    /// <summary>"Passed".</summary>
    public string Passed { get; init; } = "Passed";

    /// <summary>"Run failed tests again".</summary>
    public string RunFailedAgain { get; init; } = "Run failed tests again";

    /// <summary>For example "1 of 4 tests failed".</summary>
    public Func<int, int, int, string> TestSummary { get; init; } = (failed, running, total) =>
        running > 0 ? $"Running, {total - running} of {total} done"
        : failed > 0 ? $"{failed} of {total} tests failed"
        : total == 1 ? "1 test passed" : $"All {total} tests passed";

    /// <summary>"Back".</summary>
    public string Back { get; init; } = "Back";

    /// <summary>"Forward".</summary>
    public string Forward { get; init; } = "Forward";

    /// <summary>"Reload".</summary>
    public string Reload { get; init; } = "Reload";

    /// <summary>"Address".</summary>
    public string Address { get; init; } = "Address";

    /// <summary>"Open in the browser".</summary>
    public string OpenInBrowser { get; init; } = "Open in the browser";

    /// <summary>"Desktop".</summary>
    public string Desktop { get; init; } = "Desktop";

    /// <summary>"Tablet".</summary>
    public string Tablet { get; init; } = "Tablet";

    /// <summary>"Phone".</summary>
    public string Phone { get; init; } = "Phone";

    /// <summary>"Loading the page".</summary>
    public string Loading { get; init; } = "Loading the page";

    /// <summary>"The page did not load".</summary>
    public string PageFailed { get; init; } = "The page did not load";

    /// <summary>"Check that it is running, then reload.".</summary>
    public string PageFailedHint { get; init; } = "Check that it is running, then reload.";

    /// <summary>"Start talking".</summary>
    public string StartTalking { get; init; } = "Start talking";

    /// <summary>"Cancel recording".</summary>
    public string CancelRecording { get; init; } = "Cancel recording";

    /// <summary>"Finish recording".</summary>
    public string FinishRecording { get; init; } = "Finish recording";

    /// <summary>"Listening".</summary>
    public string Listening { get; init; } = "Listening";

    /// <summary>"Writing down what you said".</summary>
    public string WritingDown { get; init; } = "Writing down what you said";

    /// <summary>"The microphone is off. Allow it in Settings.".</summary>
    public string MicrophoneOff { get; init; } = "The microphone is off. Allow it in Settings.";

    /// <summary>"Ready".</summary>
    public string Ready { get; init; } = "Ready";

    /// <summary>"Thinking".</summary>
    public string Thinking { get; init; } = "Thinking";

    /// <summary>"Speaking".</summary>
    public string Speaking { get; init; } = "Speaking";

    /// <summary>"Transcript".</summary>
    public string Transcript { get; init; } = "Transcript";

    /// <summary>"Back to now".</summary>
    public string BackToNow { get; init; } = "Back to now";

    /// <summary>For example "Play from 1:15".</summary>
    public Func<string, string> PlayFrom { get; init; } = time => $"Play from {time}";

    /// <summary>"Waiting".</summary>
    public string InQueue { get; init; } = "Waiting";

    /// <summary>For example "Creating 40%".</summary>
    public Func<int?, string> Creating { get; init; } = percent => percent is null ? "Creating" : $"Creating {percent}%";

    /// <summary>For example "2 images are ready".</summary>
    public Func<int, string> ImagesReady { get; init; } = count => count == 1 ? "The image is ready" : $"{count} images are ready";

    /// <summary>"This image could not be made".</summary>
    public string ImageFailed { get; init; } = "This image could not be made";

    /// <summary>For example "Choose A red boat".</summary>
    public Func<string, string> ChooseImage { get; init; } = name => $"Choose {name}";

    /// <summary>For example "Download A red boat".</summary>
    public Func<string, string> DownloadImage { get; init; } = name => $"Download {name}";

    /// <summary>"Workflow".</summary>
    public string Workflow { get; init; } = "Workflow";

    /// <summary>For example "leads to Send email".</summary>
    public Func<IReadOnlyList<string>, string> LeadsTo { get; init; } = names => $"leads to {string.Join(" and ", names)}";

    /// <summary>"Zoom in".</summary>
    public string ZoomIn { get; init; } = "Zoom in";

    /// <summary>"Zoom out".</summary>
    public string ZoomOut { get; init; } = "Zoom out";

    /// <summary>"Show everything".</summary>
    public string ShowEverything { get; init; } = "Show everything";

    internal string For(LiteWorkStatus status) => status switch
    {
        LiteWorkStatus.Pending => Pending,
        LiteWorkStatus.Running => Running,
        LiteWorkStatus.Waiting => Waiting,
        LiteWorkStatus.Done => Done,
        LiteWorkStatus.Error => Failed,
        _ => Skipped,
    };
}
