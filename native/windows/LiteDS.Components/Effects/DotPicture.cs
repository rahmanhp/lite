using System;
using System.IO;
using System.Runtime.InteropServices.WindowsRuntime;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media;
using Microsoft.UI.Xaml.Media.Imaging;

namespace LiteDS.Components;

/// <summary>A picture of many small dots and thin lines. One picture is much lighter than thousands of shapes.</summary>
internal sealed class DotPicture
{
    private WriteableBitmap? _bitmap;
    private byte[] _pixels = [];
    private double _scale = 1;

    public Image Image { get; } = EffectKit.Decorative(new Image { Stretch = Stretch.Fill });

    /// <summary>Starts an empty picture. False when there is no room for one.</summary>
    public bool Begin(double width, double height, double scale)
    {
        // Nobody sees more detail than this, and a very large picture takes too much memory.
        _scale = Math.Min(scale, Math.Sqrt(8_000_000 / Math.Max(1, width * height)));
        int columns = (int)Math.Round(width * _scale), rows = (int)Math.Round(height * _scale);
        if (columns < 1 || rows < 1) return false;
        if (_bitmap?.PixelWidth != columns || _bitmap.PixelHeight != rows)
        {
            _bitmap = new WriteableBitmap(columns, rows);
            _pixels = new byte[columns * rows * 4];
            Image.Source = _bitmap;
            (Image.Width, Image.Height) = (width, height);
        }
        else Array.Clear(_pixels);
        return true;
    }

    public void Dot(double x, double y, double size, Windows.UI.Color color, double opacity = 1)
    {
        double radius = size * _scale / 2;
        (x, y) = (x * _scale, y * _scale);
        Each(x - radius, y - radius, x + radius, y + radius, color, opacity, (column, row) =>
        {
            double dx = column + 0.5 - x, dy = row + 0.5 - y;
            return radius - Math.Sqrt(dx * dx + dy * dy) + 0.5;
        });
    }

    /// <summary>A box without soft edges, such as a line that is one pixel wide.</summary>
    public void Box(double x, double y, double width, double height, Windows.UI.Color color, Func<double, double, double> opacity)
    {
        int left = (int)Math.Round(x * _scale), top = (int)Math.Round(y * _scale);
        int right = left + Math.Max(1, (int)Math.Round(width * _scale)), bottom = top + Math.Max(1, (int)Math.Round(height * _scale));
        Each(left, top, right - 1, bottom - 1, color, 1, (column, row) => opacity(column / _scale, row / _scale));
    }

    public void End()
    {
        if (_bitmap is null) return;
        using (var stream = _bitmap.PixelBuffer.AsStream()) stream.Write(_pixels, 0, _pixels.Length);
        _bitmap.Invalidate();
    }

    private void Each(double left, double top, double right, double bottom, Windows.UI.Color color, double opacity, Func<int, int, double> covers)
    {
        int columns = _bitmap!.PixelWidth, rows = _bitmap.PixelHeight;
        for (int row = Math.Max(0, (int)Math.Floor(top)); row <= Math.Min(rows - 1, (int)Math.Floor(bottom)); row++)
        {
            for (int column = Math.Max(0, (int)Math.Floor(left)); column <= Math.Min(columns - 1, (int)Math.Floor(right)); column++)
            {
                double alpha = Math.Clamp(covers(column, row), 0, 1) * opacity * color.A / 255;
                if (alpha <= 0) continue;
                // The colors of the picture are multiplied by their opacity.
                int at = (row * columns + column) * 4;
                _pixels[at] = Over(color.B, alpha, _pixels[at]);
                _pixels[at + 1] = Over(color.G, alpha, _pixels[at + 1]);
                _pixels[at + 2] = Over(color.R, alpha, _pixels[at + 2]);
                _pixels[at + 3] = Over(255, alpha, _pixels[at + 3]);
            }
        }
    }

    private static byte Over(byte color, double alpha, byte under) => (byte)Math.Min(255, Math.Round(color * alpha + under * (1 - alpha)));
}
