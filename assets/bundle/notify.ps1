param(
  [Parameter(Mandatory = $true)][string]$TitleB64,
  [Parameter(Mandatory = $true)][AllowEmptyString()][string]$DetailB64,
  [Parameter(Mandatory = $true)][string]$KickerB64,
  [long]$DurationMs = -1,
  [ValidateSet('complete','reply','failed')][string]$Kind = 'complete',
  [int]$HoldMs = 5000
)

# Overdrive HUD notification window.
#
# Drawn by WPF so it can carry the interface's art direction instead of the
# system toast chrome: charcoal plate, orange frame and accent bar, reticle
# notch, and a timer bar that drains over HoldMs before the window closes.
# ShowActivated is false and Topmost is true, so it appears in the corner of
# the desktop without stealing focus from whatever the user is doing.

$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
Add-Type -AssemblyName System.Windows.Forms

function Decode-Text([string]$value) {
  return [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($value))
}

$title = Decode-Text $TitleB64
$detail = Decode-Text $DetailB64
$kicker = Decode-Text $KickerB64

try {
  $area = [System.Windows.Forms.Screen]::FromPoint([System.Windows.Forms.Cursor]::Position).WorkingArea
} catch {
  $area = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
}

# One palette controls every accent. Completed retains its shipped orange;
# reply shifts toward amber and failure toward red-orange.
$palette = switch ($Kind) {
  'reply'  { @{ title='#FFCB58'; glow='#FFB326'; edge='#FFD276' } }
  'failed' { @{ title='#FF6B5E'; glow='#C82A26'; edge='#F05A4C' } }
  default  { @{ title='#FF8B2F'; glow='#FF7A1C'; edge='#FF9C45' } }
}
$titleColor = $palette.title
# #59 is 35% alpha. Apply it to the circle and glyph separately rather than
# reducing opacity of their shared container after compositing.
$symbolColor = '#59' + $titleColor.Substring(1)
$glowColor = $palette.glow
$edgeColor = $palette.edge
$titleGlowOpacity = if ($Kind -eq 'failed') { '0.44' } else { '0.65' }
$borderColor = '#A6' + $edgeColor.Substring(1)
$topAlpha = if ($Kind -eq 'failed') { '#1C' } else { '#29' }
$midAlpha = if ($Kind -eq 'failed') { '#0F' } else { '#16' }
$lowAlpha = if ($Kind -eq 'failed') { '#06' } else { '#09' }
$washTop = $topAlpha + $titleColor.Substring(1)
$washMid = $midAlpha + $glowColor.Substring(1)
$washLow = $lowAlpha + $glowColor.Substring(1)
$washFoot = '#02' + $glowColor.Substring(1)
$washClear = '#00' + $glowColor.Substring(1)

$width = 296
$height = 76
$left = $area.Right - $width - 20
$top = $area.Bottom - $height - 20

$xaml = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        WindowStyle="None" AllowsTransparency="True" Background="Transparent"
        ShowInTaskbar="False" ShowActivated="False" Topmost="True" Focusable="False"
        ResizeMode="NoResize" WindowStartupLocation="Manual"
        Left="$left" Top="$top" Width="$width" Height="$height" Opacity="0">
  <Grid>
    <Border BorderBrush="$borderColor" BorderThickness="1">
      <Border.Background>
        <LinearGradientBrush StartPoint="0,0" EndPoint="1,1">
          <GradientStop Color="#F02C3945" Offset="0"/>
          <GradientStop Color="#F01A242D" Offset="1"/>
        </LinearGradientBrush>
      </Border.Background>
      <Grid>
        <Rectangle IsHitTestVisible="False">
          <Rectangle.Fill>
            <LinearGradientBrush StartPoint="0,0" EndPoint="0,1">
              <GradientStop Color="$washTop" Offset="0"/>
              <GradientStop Color="$washMid" Offset="0.18"/>
              <GradientStop Color="$washLow" Offset="0.40"/>
              <GradientStop Color="$washFoot" Offset="0.65"/>
              <GradientStop Color="$washClear" Offset="0.85"/>
            </LinearGradientBrush>
          </Rectangle.Fill>
        </Rectangle>
        <Grid x:Name="ResultSymbol" Width="52" Height="52" HorizontalAlignment="Right"
              VerticalAlignment="Center" Margin="0,0,9,0"
              RenderTransformOrigin="0.5,0.5" IsHitTestVisible="False"
              Visibility="Collapsed" Panel.ZIndex="3">
          <Grid.RenderTransform>
            <ScaleTransform ScaleX="1.8" ScaleY="1.8"/>
          </Grid.RenderTransform>
          <Ellipse Stroke="$symbolColor" StrokeThickness="2" Margin="2"/>
          <Path x:Name="ReplyGlyph" Data="M22,13 H30 L29,32 H23 Z M23,37 H29 V44 H23 Z"
                Fill="$symbolColor" Visibility="Collapsed"/>
          <Path x:Name="CompleteGlyph" Data="M16,26 L22,21 L25,25 L36,13 L41,18 L25,36 Z"
                Fill="$symbolColor" Visibility="Collapsed"/>
          <Path x:Name="FailedGlyph" Data="M17,12 L26,21 L35,12 L40,17 L31,26 L40,35 L35,40 L26,31 L17,40 L12,35 L21,26 L12,17 Z"
                Fill="$symbolColor" Visibility="Collapsed"/>
        </Grid>
        <Rectangle Width="2" HorizontalAlignment="Left" Fill="$edgeColor"/>
        <Rectangle Height="1" Margin="7,0,10,0" VerticalAlignment="Top" Fill="#55EDF1F4"/>
        <Rectangle Width="5" Height="5" Margin="0,3,3,0" HorizontalAlignment="Right" VerticalAlignment="Top" Fill="$edgeColor"/>
        <StackPanel x:Name="CountdownIcon" Orientation="Horizontal" VerticalAlignment="Center" Margin="8,0,0,0" IsHitTestVisible="False">
          <Grid Width="24" Height="24">
            <Ellipse Stroke="#66EDF1F4" StrokeThickness="1" Margin="1"/>
            <Path x:Name="CountdownRing" Data="M12,3 A9,9 0 1 1 12,21 A9,9 0 1 1 12,3"
                  Stroke="$edgeColor" StrokeThickness="2" StrokeDashArray="28.275 28.275"
                  StrokeDashOffset="0" StrokeStartLineCap="Flat" StrokeEndLineCap="Flat"/>
            <Ellipse Fill="$edgeColor" Width="5" Height="5"/>
          </Grid>
        </StackPanel>
        <StackPanel x:Name="NoticeTextStack" Margin="40,0,7,0" VerticalAlignment="Center" Panel.ZIndex="2">
          <TextBlock x:Name="TitleText" Margin="0"
                     FontFamily="Microsoft YaHei UI" FontSize="17" FontWeight="Bold"
                     Foreground="$titleColor" TextTrimming="CharacterEllipsis">
            <TextBlock.Effect>
              <DropShadowEffect Color="$glowColor" ShadowDepth="0" BlurRadius="14" Opacity="$titleGlowOpacity"/>
            </TextBlock.Effect>
          </TextBlock>
          <TextBlock x:Name="DurationText" Margin="0,2,0,0"
                     FontFamily="Microsoft YaHei UI" FontSize="11.5"
                     Foreground="#C1B3A7" TextTrimming="CharacterEllipsis"/>
        </StackPanel>
      </Grid>
    </Border>
  </Grid>
</Window>
"@

$window = [Windows.Markup.XamlReader]::Parse($xaml)
# Fixed requested copy, encoded to stay safe under Windows PowerShell's ANSI
# handling of UTF-8 scripts without a BOM. Legacy arguments remain compatible.
$window.FindName('TitleText').Text = -join @(
  [char]0x4EFB, [char]0x52A1, [char]0x5B8C, [char]0x6210, [char]0xFF0C,
  [char]0x8BF7, [char]0x6CE8, [char]0x610F, [char]0x786E, [char]0x8BA4,
  [char]0x3002
)

if ($Kind -eq 'reply') {
  # 任务暂停，请求下一步。 Keep Chinese text reliable under Windows PowerShell 5.1.
  $window.FindName('TitleText').Text = -join @(
    [char]0x4EFB,[char]0x52A1,[char]0x6682,[char]0x505C,[char]0xFF0C,
    [char]0x8BF7,[char]0x6C42,[char]0x4E0B,[char]0x4E00,[char]0x6B65,[char]0x3002
  )
  $window.FindName('ResultSymbol').Visibility = 'Visible'
  $window.FindName('ReplyGlyph').Visibility = 'Visible'
  $window.FindName('DurationText').Visibility = 'Collapsed'
  $window.FindName('NoticeTextStack').Margin = [System.Windows.Thickness]::new(40,0,67,0)
}
if ($Kind -eq 'complete') {
  $window.FindName('ResultSymbol').Visibility = 'Visible'
  $window.FindName('CompleteGlyph').Visibility = 'Visible'
  $window.FindName('NoticeTextStack').Margin = [System.Windows.Thickness]::new(40,0,67,0)
}
if ($Kind -eq 'failed') {
  $window.FindName('ResultSymbol').Visibility = 'Visible'
  $window.FindName('FailedGlyph').Visibility = 'Visible'
  $window.FindName('NoticeTextStack').Margin = [System.Windows.Thickness]::new(40,0,67,0)
  # 任务失败，检测到阻断。 Keep Chinese text reliable on Windows PowerShell 5.1.
  $window.FindName('TitleText').Text = -join @(
    [char]0x4EFB,[char]0x52A1,[char]0x5931,[char]0x8D25,[char]0xFF0C,
    [char]0x68C0,[char]0x6D4B,[char]0x5230,[char]0x963B,[char]0x65AD,[char]0x3002
  )
}
if ($Kind -ne 'reply' -and $DurationMs -ge 0) {
  $seconds = [long][Math]::Floor($DurationMs / 1000)
  $hours = [long][Math]::Floor($seconds / 3600)
  $minutes = [long][Math]::Floor(($seconds % 3600) / 60)
  $remaining = $seconds % 60
  $value = if ($hours -gt 0) { '{0}:{1:00}:{2:00}' -f $hours,$minutes,$remaining } else { '{0:00}:{1:00}' -f $minutes,$remaining }
  $prefix = -join @([char]0x672C,[char]0x8F6E,[char]0x7528,[char]0x65F6)
  $window.FindName('DurationText').Text = $prefix + '  ' + $value
} else {
  $window.FindName('DurationText').Visibility = 'Collapsed'
}
# Align the countdown ring with the primary message, not with the entire
# title+elapsed-time stack. The reply variant has only the primary line.
if ($window.FindName('DurationText').Visibility -eq 'Visible') {
  $window.FindName('CountdownIcon').Margin = [System.Windows.Thickness]::new(8,0,0,16)
}

# Match only this Desktop installation; never activate a similarly named browser.
Add-Type -TypeDefinition @'
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
public static class TacticalHarnessWindow {
    private delegate bool EnumWindowProc(IntPtr window, IntPtr parameter);
    [DllImport("user32.dll")] private static extern bool EnumWindows(EnumWindowProc callback, IntPtr parameter);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr window);
    [DllImport("user32.dll")] private static extern bool IsIconic(IntPtr window);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr window, out uint processId);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern int GetWindowText(IntPtr window, StringBuilder text, int length);
    [DllImport("user32.dll")] private static extern bool ShowWindowAsync(IntPtr window, int command);
    [DllImport("user32.dll")] private static extern bool SetForegroundWindow(IntPtr window);
    [DllImport("user32.dll")] private static extern bool BringWindowToTop(IntPtr window);
    [DllImport("user32.dll")] private static extern IntPtr GetForegroundWindow();
    [DllImport("kernel32.dll")] private static extern uint GetCurrentThreadId();
    [DllImport("user32.dll")] private static extern bool AttachThreadInput(uint from, uint to, bool attach);
    public static bool Activate(string executable) {
        IntPtr target = IntPtr.Zero;
        EnumWindows(delegate(IntPtr window, IntPtr parameter) {
            if (!IsWindowVisible(window) && !IsIconic(window)) return true;
            uint pid;
            GetWindowThreadProcessId(window, out pid);
            try {
                using (Process process = Process.GetProcessById((int)pid)) {
                    StringBuilder title = new StringBuilder(512);
                    GetWindowText(window, title, title.Capacity);
                    if (title.Length == 0) return true;
                    bool exact = !String.IsNullOrEmpty(executable) && String.Equals(process.MainModule.FileName, executable, StringComparison.OrdinalIgnoreCase);
                    bool desktop = String.Equals(process.ProcessName, "DeepSeek Harness", StringComparison.OrdinalIgnoreCase)
                        && title.ToString().IndexOf("DeepSeek Harness", StringComparison.OrdinalIgnoreCase) >= 0;
                    if (!exact && !desktop) return true;
                    target = window;
                    return false;
                }
            } catch { }
            return true;
        }, IntPtr.Zero);
        if (target == IntPtr.Zero) return false;
        uint ignored;
        uint current = GetCurrentThreadId();
        uint foreground = GetWindowThreadProcessId(GetForegroundWindow(), out ignored);
        bool attached = foreground != 0 && foreground != current && AttachThreadInput(current, foreground, true);
        try {
            if (IsIconic(target)) ShowWindowAsync(target, 9);
            BringWindowToTop(target);
            SetForegroundWindow(target);
            return GetForegroundWindow() == target;
        } finally {
            if (attached) AttachThreadInput(current, foreground, false);
        }
    }
}
'@
$window.Cursor = [System.Windows.Input.Cursors]::Hand
$window.Add_MouseLeftButtonDown({
  $timer.Stop()
  try {
    # The original non-activating popup had no foreground entitlement. Activate
    # this clicked window first, then transfer foreground to Harness.
    $window.ShowActivated = $true
    $window.Focusable = $true
    $null = $window.Activate()
    $null = [TacticalHarnessWindow]::Activate($env:DSH_NODE_EXECUTABLE)
  } finally {
    $window.Close()
  }
})

$timer = New-Object System.Windows.Threading.DispatcherTimer
$timer.Interval = [TimeSpan]::FromMilliseconds($HoldMs)
$timer.Add_Tick({
  $timer.Stop()
  if (-not [System.Windows.SystemParameters]::ClientAreaAnimation) {
    $window.Close()
    return
  }
  $easeOut = New-Object System.Windows.Media.Animation.CubicEase
  $easeOut.EasingMode = [System.Windows.Media.Animation.EasingMode]::EaseIn

  $fadeOut = New-Object System.Windows.Media.Animation.DoubleAnimation
  $fadeOut.To = 0
  $fadeOut.Duration = [System.Windows.Duration]::new([TimeSpan]::FromMilliseconds(320))
  $fadeOut.EasingFunction = $easeOut
  $fadeOut.Add_Completed({ $window.Close() })
  $window.BeginAnimation([System.Windows.Window]::OpacityProperty, $fadeOut)
})

$window.Add_Loaded({
  # WinForms monitor coordinates are device pixels; WPF placement uses DIPs.
  $source = [System.Windows.PresentationSource]::FromVisual($window)
  if ($null -ne $source -and $null -ne $source.CompositionTarget) {
    $fromDevice = $source.CompositionTarget.TransformFromDevice
    $edge = $fromDevice.Transform([System.Windows.Point]::new($area.Right, $area.Bottom))
    $window.Left = $edge.X - $width - 20
    $window.Top = $edge.Y - $height - 20
  }
  if (-not [System.Windows.SystemParameters]::ClientAreaAnimation) {
    $window.Opacity = 1
    $timer.Start()
    return
  }
  $easeIn = New-Object System.Windows.Media.Animation.QuadraticEase
  $easeIn.EasingMode = [System.Windows.Media.Animation.EasingMode]::EaseOut

  $fadeIn = New-Object System.Windows.Media.Animation.DoubleAnimation
  $fadeIn.From = 0
  $fadeIn.To = 1
  $fadeIn.Duration = [System.Windows.Duration]::new([TimeSpan]::FromMilliseconds(180))
  $fadeIn.EasingFunction = $easeIn
  # The countdown and the timer bar start only once the plate is fully in, so
  # the notification is legible for the whole HoldMs instead of spending the
  # fade-in inside it.
  $fadeIn.Add_Completed({
    $ring = $window.FindName('CountdownRing')
    $drain = New-Object System.Windows.Media.Animation.DoubleAnimation
    # WPF dash units scale with stroke width (2): this dash spans the full
    # circumference at 28.275 units. Negative offset reverses the current
    # visible countdown direction without changing its duration.
    $drain.From = 0
    $drain.To = -28.275
    $drain.Duration = [System.Windows.Duration]::new([TimeSpan]::FromMilliseconds($HoldMs))
    $ring.BeginAnimation([System.Windows.Shapes.Shape]::StrokeDashOffsetProperty, $drain)
    $timer.Start()
  })
  $window.BeginAnimation([System.Windows.Window]::OpacityProperty, $fadeIn)
})

$null = $window.ShowDialog()
