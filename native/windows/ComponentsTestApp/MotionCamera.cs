using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.WindowsRuntime;
using System.Threading.Tasks;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Windows.Foundation;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;

namespace ComponentsTestApp;

/// <summary>A few controls that move, and when to take their pictures.</summary>
/// <param name="Name">The name of its sheet.</param>
/// <param name="Height">The height of the window that goes on the sheet.</param>
/// <param name="Page">Makes the controls.</param>
/// <param name="Act">What happens while the pictures are taken: new values, clicks and moves of the pointer.</param>
internal sealed record MotionScene(string Name, int Height, Func<FrameworkElement> Page, Func<FrameworkElement, Task>? Act = null, int Frames = 12, int Every = 120, int After = 0);

/// <summary>
/// Films every scene: opens it, does what people would do and puts the pictures on one sheet. The pictures come from the screen,
/// so they show the middle of a move. The machine needs animations turned on (see native-motion.yml).
/// </summary>
internal static class MotionCamera
{
    private const int Width = 520, Columns = 4, Shown = 340, Label = 20;
    private static nint _window;
    private static Point _corner;

    public static async Task<string?> Film(Window window, ScrollViewer root, string folder, string only)
    {
        Directory.CreateDirectory(folder);
        _window = WinRT.Interop.WindowNative.GetWindowHandle(window);
        window.AppWindow.MoveAndResize(new Windows.Graphics.RectInt32(0, 0, 560, 760));
        SetForegroundWindow(_window);
        var problems = new List<string>();
        bool moves = new Windows.UI.ViewManagement.UISettings().AnimationsEnabled;
        if (!moves) problems.Add("Animations are off on this machine");
        foreach (var scene in MotionScenes.All.Where(scene => scene.Name.Contains(only, StringComparison.Ordinal)))
        {
            try
            {
                await Film(scene, root, Path.Combine(folder, $"motion-{scene.Name}.png"));
            }
            catch (Exception e)
            {
                problems.Add($"{scene.Name}: {e}");
            }
        }
        return problems.Count == 0 ? null : string.Join(Environment.NewLine, problems);
    }

    /// <summary>Moves the real pointer to a place in an element, in steps.</summary>
    public static async Task Drag(FrameworkElement element, double fromX, double fromY, double toX, double toY, int milliseconds, bool isPressed = false)
    {
        var start = element.TransformToVisual(null).TransformPoint(default);
        // As input from a mouse: only setting the place of the pointer tells the app nothing.
        void Go(double share) => mouse_event(
            0x8001, (int)((_corner.X + start.X + fromX + ((toX - fromX) * share)) * 65536 / GetSystemMetrics(0)) + 1,
            (int)((_corner.Y + start.Y + fromY + ((toY - fromY) * share)) * 65536 / GetSystemMetrics(1)) + 1, 0, 0);
        Go(0);
        await Task.Delay(30);
        if (isPressed) mouse_event(2, 0, 0, 0, 0);
        for (int step = 1; step <= 12; step++)
        {
            Go(step / 12d);
            await Task.Delay(milliseconds / 12);
        }
        if (isPressed) mouse_event(4, 0, 0, 0, 0);
    }

    public static Task Click(FrameworkElement element, double x, double y) => Drag(element, x, y, x, y, 40, true);

    private static async Task Film(MotionScene scene, ScrollViewer root, string file)
    {
        SetCursorPos(1000, 740);
        root.Content = null;
        await Task.Delay(300);
        var origin = default(NativePoint);
        ClientToScreen(_window, ref origin);
        _corner = new Point(origin.X, origin.Y);

        int high = Label + (scene.Height * Shown / Width), rows = (scene.Frames + Columns - 1) / Columns;
        int sheetWidth = Columns * (Shown + 8), sheetHeight = rows * high;
        nint screen = GetDC(0), sheet = CreateCompatibleDC(screen), bitmap = CreateCompatibleBitmap(screen, sheetWidth, sheetHeight), old = SelectObject(sheet, bitmap);
        SetStretchBltMode(sheet, 4);
        PatBlt(sheet, 0, 0, sheetWidth, sheetHeight, 0x00FF0062);

        var page = new Grid { Width = Width, Padding = new Thickness(16), VerticalAlignment = VerticalAlignment.Top, RequestedTheme = ElementTheme.Light, Children = { scene.Page() } };
        var shown = new TaskCompletionSource();
        page.Loaded += (_, _) => shown.TrySetResult();
        root.Content = page;
        await shown.Task;
        var clock = System.Diagnostics.Stopwatch.StartNew();
        var acting = scene.Act?.Invoke((FrameworkElement)page.Children[0]) ?? Task.CompletedTask;
        for (int i = 0; i < scene.Frames; i++)
        {
            long left = scene.After + (i * scene.Every) - clock.ElapsedMilliseconds;
            if (left > 0) await Task.Delay((int)left);
            int x = i % Columns * (Shown + 8), y = i / Columns * high;
            string text = $"{scene.Name} {clock.ElapsedMilliseconds} ms";
            TextOut(sheet, x + 4, y + 2, text, text.Length);
            StretchBlt(sheet, x, y + Label, Shown, high - Label - 4, screen, origin.X, origin.Y, Width, scene.Height, 0x00CC0020);
        }
        await acting;

        var header = new BitmapHeader { Size = 40, Width = sheetWidth, Height = -sheetHeight, Planes = 1, Bits = 32 };
        byte[] pixels = new byte[sheetWidth * sheetHeight * 4];
        SelectObject(sheet, old);
        GetDIBits(sheet, bitmap, 0, (uint)sheetHeight, pixels, ref header, 0);
        DeleteObject(bitmap);
        DeleteDC(sheet);
        _ = ReleaseDC(0, screen);
        using var stream = new InMemoryRandomAccessStream();
        var encoder = await BitmapEncoder.CreateAsync(BitmapEncoder.PngEncoderId, stream);
        encoder.SetPixelData(BitmapPixelFormat.Bgra8, BitmapAlphaMode.Ignore, (uint)sheetWidth, (uint)sheetHeight, 96, 96, pixels);
        await encoder.FlushAsync();
        using var target = File.Create(file);
        await stream.AsStreamForRead().CopyToAsync(target);
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct NativePoint
    {
        public int X, Y;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct BitmapHeader
    {
        public uint Size;
        public int Width, Height;
        public ushort Planes, Bits;
        public uint Compression, ImageSize;
        public int PerMeterX, PerMeterY;
        public uint Used, Important, Color;
    }

    [DllImport("user32.dll")] private static extern bool SetForegroundWindow(nint window);
    [DllImport("user32.dll")] private static extern bool ClientToScreen(nint window, ref NativePoint point);
    [DllImport("user32.dll")] private static extern bool SetCursorPos(int x, int y);
    [DllImport("user32.dll")] private static extern int GetSystemMetrics(int index);
    [DllImport("user32.dll")] private static extern void mouse_event(uint flags, int x, int y, uint data, nuint extra);
    [DllImport("user32.dll")] private static extern nint GetDC(nint window);
    [DllImport("user32.dll")] private static extern int ReleaseDC(nint window, nint context);
    [DllImport("gdi32.dll")] private static extern nint CreateCompatibleDC(nint context);
    [DllImport("gdi32.dll")] private static extern nint CreateCompatibleBitmap(nint context, int width, int height);
    [DllImport("gdi32.dll")] private static extern nint SelectObject(nint context, nint item);
    [DllImport("gdi32.dll")] private static extern bool DeleteObject(nint item);
    [DllImport("gdi32.dll")] private static extern bool DeleteDC(nint context);
    [DllImport("gdi32.dll")] private static extern int SetStretchBltMode(nint context, int mode);
    [DllImport("gdi32.dll")] private static extern bool PatBlt(nint context, int x, int y, int width, int height, uint operation);
    [DllImport("gdi32.dll", CharSet = CharSet.Unicode)] private static extern bool TextOut(nint context, int x, int y, string text, int length);
    [DllImport("gdi32.dll")] private static extern bool StretchBlt(nint target, int x, int y, int width, int height, nint source, int fromX, int fromY, int fromWidth, int fromHeight, uint operation);
    [DllImport("gdi32.dll")] private static extern int GetDIBits(nint context, nint bitmap, uint start, uint lines, byte[] pixels, ref BitmapHeader header, uint usage);
}
