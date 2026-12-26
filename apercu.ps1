# Redraws the pictures shown by social networks: site\apercu.png (French) and site\apercu-en.png (English), 1200 x 630.
#   .\apercu.ps1
# They are snapshots of the two start pages in dark mode, taken with Microsoft Edge. Run it again when a start page changes,
# then raise the ?v= of the picture in site\index.html and site\en\index.html: social networks keep a picture by its address.
param([int]$Port = 8767)
$ErrorActionPreference = 'Stop'
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { throw 'Microsoft Edge not found.' }
Add-Type -AssemblyName System.Drawing
$tmp = Join-Path ([IO.Path]::GetTempPath()) ('quizliberal-apercu-' + [guid]::NewGuid())
New-Item -ItemType Directory $tmp | Out-Null
$server = Start-Process powershell -PassThru -WindowStyle Hidden -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$PSScriptRoot\preview.ps1`"", '-Port', $Port
try {
    for ($i = 0; $i -lt 40; $i++) { try { Invoke-WebRequest "http://localhost:$Port/QuizLiberal/" -UseBasicParsing | Out-Null; break } catch { Start-Sleep -Milliseconds 250 } }
    foreach ($page in @(@('', 'apercu.png'), @('en/', 'apercu-en.png'))) {
        # Taken at twice the size, then reduced, for sharp letters.
        $shot = Join-Path $tmp $page[1]
        $edgeArgs = @('--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--blink-settings=preferredColorScheme=0', '--force-device-scale-factor=2',
            '--window-size=1240,651', '--virtual-time-budget=6000', "--user-data-dir=`"$tmp\profil`"", "--screenshot=`"$shot`"", "http://localhost:$Port/QuizLiberal/$($page[0])")
        $p = Start-Process $edge -PassThru -ArgumentList $edgeArgs
        if (-not $p.WaitForExit(40000)) { $p.Kill(); throw "Edge did not finish for $($page[1])" }
        if (-not (Test-Path $shot)) { throw "No snapshot for $($page[1])" }
        $big = [Drawing.Image]::FromFile($shot)
        $small = New-Object Drawing.Bitmap 1200, 630, ([Drawing.Imaging.PixelFormat]::Format24bppRgb)
        $g = [Drawing.Graphics]::FromImage($small)
        $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
        $g.DrawImage($big, 0, 0, 1200, 630)
        $small.Save((Join-Path $PSScriptRoot "site\$($page[1])"), [Drawing.Imaging.ImageFormat]::Png)
        "$($page[1]): snapshot $($big.Width) x $($big.Height), saved at 1200 x 630"
        $g.Dispose(); $small.Dispose(); $big.Dispose()
    }
} finally {
    Stop-Process -Id $server.Id -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 500
    Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
