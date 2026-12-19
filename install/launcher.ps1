# Byte City: The Glitch Protocol - the Windows edition's launcher (Windows PowerShell 5.1, nothing to install, no administrator rights).
#
#  1. Brings the game's own copy up to date from the live site (files.json lists every file with a hash: only what changed is fetched),
#     or plays the copy already here when there is no internet.
#  2. Serves that copy on this computer only (127.0.0.1, a fixed port so the game's saves stay put) - the game needs a web server, not
#     files opened straight from the disk.
#  3. Opens it in its own window (Microsoft Edge, or Chrome) and waits; when the window closes, everything stops.
#  4. Keeps the game's saves and settings in saves\store.json beside the game - on the network drive N: at school, so a pupil's game
#     follows them to any school computer.
#
# Started by the Start menu and desktop shortcuts, or "Play Byte City.cmd" in the game's folder, as text (iex) rather than as a script
# file, so a school's script-signing policy does not stop it. $GP, when set, is the game's folder.

$ErrorActionPreference = 'Stop'
$Site = 'https://popcorn483.github.io/GlitchProtocol/'
$Title = 'Byte City - The Glitch Protocol'
if ($GP) { $Dir = $GP.TrimEnd('\') } elseif ($PSScriptRoot) { $Dir = Split-Path -Parent $PSScriptRoot } else { $Dir = (Get-Location).Path }
$Saves = Join-Path $Dir 'saves'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch { }
try { [Net.WebRequest]::DefaultWebProxy.Credentials = [Net.CredentialCache]::DefaultNetworkCredentials } catch { }
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[Windows.Forms.Application]::EnableVisualStyles()

# ---- one copy at a time ----
$isNew = $false
$Mutex = New-Object Threading.Mutex($true, 'Local\ByteCityGlitchProtocol', [ref]$isNew)
$PortFile = Join-Path $env:TEMP 'ByteCity.port'
if (-not $isNew) {   # (already running: just open another window onto it)
  try { $st = ([IO.File]::ReadAllText($PortFile)).Trim().Split('|'); if ($st.Length -ge 3 -and [IO.File]::Exists($st[1])) {
      Start-Process -FilePath $st[1] -ArgumentList @('--app=http://127.0.0.1:' + $st[0] + '/index.html?app=win', ('--user-data-dir="' + $st[2] + '"')) } } catch { }
  exit }

# ---- the splash: title, what it is doing, a progress bar ----
$Form = New-Object Windows.Forms.Form
$Form.Text = $Title; $Form.FormBorderStyle = 'None'; $Form.StartPosition = 'CenterScreen'; $Form.ShowInTaskbar = $true
$Form.Size = New-Object Drawing.Size(500, 178); $Form.BackColor = [Drawing.Color]::FromArgb(14, 20, 38)
try { $Form.Icon = New-Object Drawing.Icon (Join-Path $Dir 'icons\glitch.ico') } catch { }
function New-Label([string]$text, [int]$x, [int]$y, [single]$size, [bool]$bold, $color) {
  $l = New-Object Windows.Forms.Label; $l.Text = $text; $l.AutoSize = $true; $l.Location = New-Object Drawing.Point($x, $y); $l.ForeColor = $color
  $st = [Drawing.FontStyle]::Regular; if ($bold) { $st = [Drawing.FontStyle]::Bold }
  $l.Font = New-Object Drawing.Font('Segoe UI', $size, $st); return $l }
$L1 = New-Label 'BYTE CITY' 26 16 24 $true ([Drawing.Color]::FromArgb(94, 234, 255))
$L2 = New-Label 'The Glitch Protocol' 30 62 12 $false ([Drawing.Color]::FromArgb(255, 79, 216))
$Msg = New-Label 'Starting...' 30 108 9.5 $false ([Drawing.Color]::FromArgb(200, 210, 230))
$Bar = New-Object Windows.Forms.ProgressBar; $Bar.Location = New-Object Drawing.Point(30, 138); $Bar.Size = New-Object Drawing.Size(440, 12); $Bar.Style = 'Continuous'
$Form.Controls.AddRange(@($L1, $L2, $Msg, $Bar))
$Form.Show(); [Windows.Forms.Application]::DoEvents()
function Say([string]$text, [int]$pct) {
  $Msg.Text = $text; if ($pct -ge 0) { $Bar.Value = [Math]::Max(0, [Math]::Min(100, $pct)) }
  [Windows.Forms.Application]::DoEvents() }
function Fail([string]$text) {
  try { $Form.Hide() } catch { }
  [void][Windows.Forms.MessageBox]::Show($text, $Title, 'OK', 'Warning'); exit 1 }

# ---- fetching from the live site ----
function Open-Url([string]$url, [int]$timeout) {
  $rq = [Net.HttpWebRequest]::Create($url); $rq.Timeout = $timeout; $rq.ReadWriteTimeout = $timeout; $rq.UserAgent = 'ByteCity-Windows/1'
  $rq.Headers.Add('Cache-Control', 'no-cache'); return $rq.GetResponse() }
function Get-Text([string]$url, [int]$timeout) {
  $rs = Open-Url $url $timeout
  try { $rd = New-Object IO.StreamReader($rs.GetResponseStream(), [Text.Encoding]::UTF8); return $rd.ReadToEnd() } finally { $rs.Close() } }
function Get-Sha16([string]$path) {
  $sha = [Security.Cryptography.SHA1]::Create(); $fs = [IO.File]::OpenRead($path)
  try { return (([BitConverter]::ToString($sha.ComputeHash($fs))).Replace('-', '').ToLower()).Substring(0, 16) } finally { $fs.Close() } }
function Save-Url([string]$url, [string]$part, [ref]$done, [long]$total) {   # (into a .part file beside the real one)
  $dirOf = Split-Path -Parent $part; if (-not [IO.Directory]::Exists($dirOf)) { [void][IO.Directory]::CreateDirectory($dirOf) }
  $rs = Open-Url $url 30000
  try {
    $src = $rs.GetResponseStream(); $out = [IO.File]::Create($part); $buf = New-Object byte[] 262144; $tick = 0
    try { while (($n = $src.Read($buf, 0, $buf.Length)) -gt 0) { $out.Write($buf, 0, $n); $done.Value += $n; $tick++
        if ($tick % 8 -eq 0) { Say ('Downloading the game... ' + [Math]::Round($done.Value / 1MB, 1) + ' of ' + [Math]::Round($total / 1MB, 1) + ' MB') ([int](100 * $done.Value / [Math]::Max(1, $total))) } } }
    finally { $out.Close() }
  } finally { $rs.Close() } }

# ---- 1. up to date (only the files whose hash has changed; the list itself written last, so a broken download is finished next time) ----
function Sync-Game {
  $lf = Join-Path $Dir 'files.json'; $local = $null
  if ([IO.File]::Exists($lf)) { try { $local = [IO.File]::ReadAllText($lf) | ConvertFrom-Json } catch { $local = $null } }
  Say 'Checking for a new version...' 1
  $raw = Get-Text ($Site + 'files.json?t=' + [DateTime]::UtcNow.Ticks) 8000
  $remote = $raw | ConvertFrom-Json
  $have = @{}; if ($local) { foreach ($f in $local.files) { $have[[string]$f[0]] = [string]$f[2] } }
  $need = New-Object Collections.ArrayList; [long]$total = 0
  foreach ($f in $remote.files) { $p = Join-Path $Dir (([string]$f[0]).Replace('/', '\'))
    if ($have[[string]$f[0]] -ne [string]$f[2] -or -not [IO.File]::Exists($p)) { [void]$need.Add($f); $total += [long]$f[1] } }
  if ($need.Count -eq 0) { if (-not $local -or $local.version -ne $remote.version) { [IO.File]::WriteAllText($lf, $raw) }; return }
  $what = 'Updating to ' + $remote.version; if (-not $local) { $what = 'Installing ' + $remote.version }
  Say ($what + ' - ' + $need.Count + ' files') 2
  [long]$done = 0; $parts = New-Object Collections.ArrayList
  try {
    foreach ($f in $need) { $rel = [string]$f[0]; $dst = Join-Path $Dir $rel.Replace('/', '\'); $part = $dst + '.part'
      $url = $Site + (($rel.Split('/') | ForEach-Object { [Uri]::EscapeDataString($_) }) -join '/') + '?v=' + [string]$f[2]
      Save-Url $url $part ([ref]$done) $total; [void]$parts.Add(@($part, $dst))
      if ((Get-Sha16 $part) -ne [string]$f[2]) {   # (the site still part-way through publishing: once more, then leave it for next time)
        Start-Sleep -Seconds 2; Save-Url ($url + '&r=' + [DateTime]::UtcNow.Ticks) $part ([ref]$done) $total
        if ((Get-Sha16 $part) -ne [string]$f[2]) { throw ('The new version is still being published (' + $rel + ').') } } }
  } catch { foreach ($q in $parts) { try { [IO.File]::Delete($q[0]) } catch { } }; throw }
  # (every file in hand and checked: only now does the copy change, all at once - never half old and half new)
  foreach ($q in $parts) { if ([IO.File]::Exists($q[1])) { [IO.File]::Delete($q[1]) }; [IO.File]::Move($q[0], $q[1]) }
  [IO.File]::WriteAllText($lf, $raw)
  Say ('Up to date: ' + $remote.version) 100 }

$haveGame = [IO.File]::Exists((Join-Path $Dir 'index.html'))
try { Sync-Game } catch {
  if (-not $haveGame) { Fail ("The game could not be downloaded:`n`n" + $_.Exception.Message + "`n`nCheck the internet connection and try again.") }
  Say 'Offline - playing the copy on this computer' 100 }

# ---- the shortcuts, on this computer (made again on any computer the game is started on from N:) ----
function Set-Shortcuts {
  $ps = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'
  $launch = Join-Path $Dir 'install\launcher.ps1'
  $sargs = '-NoProfile -WindowStyle Hidden -Command "$GP=''' + $Dir + '''; iex ([IO.File]::ReadAllText(''' + $launch + '''))"'
  $ws = New-Object -ComObject WScript.Shell
  foreach ($where in @([Environment]::GetFolderPath('Programs'), [Environment]::GetFolderPath('Desktop'))) {
    if (-not $where -or -not [IO.Directory]::Exists($where)) { continue }
    $lnk = Join-Path $where 'Byte City - The Glitch Protocol.lnk'
    $s = $ws.CreateShortcut($lnk); $s.TargetPath = $ps; $s.Arguments = $sargs; $s.WorkingDirectory = $Dir; $s.WindowStyle = 7
    $s.IconLocation = (Join-Path $Dir 'icons\glitch.ico') + ',0'; $s.Description = 'Byte City: The Glitch Protocol'; $s.Save() } }
try { Set-Shortcuts } catch { }
try { if (-not [IO.Directory]::Exists($Saves)) { [void][IO.Directory]::CreateDirectory($Saves) } } catch { }

# ---- 2. the game served on this computer only, four requests at a time ----
Say 'Starting the game...' 100
$Listener = $null; $Port = 0
foreach ($p in 47621..47640) { try { $l = New-Object Net.Sockets.TcpListener([Net.IPAddress]::Loopback, $p); $l.Start(64); $Listener = $l; $Port = $p; break } catch { } }
if (-not $Listener) { Fail 'The game could not start its server on this computer (ports 47621-47640 are all in use).' }

$Serve = {
  param($listener, $root, $saves)
  $root = [IO.Path]::GetFullPath($root).TrimEnd('\') + '\'
  $types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
    '.webmanifest' = 'application/manifest+json'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'; '.gif' = 'image/gif'; '.svg' = 'image/svg+xml'
    '.ico' = 'image/x-icon'; '.webp' = 'image/webp'; '.bin' = 'application/octet-stream'; '.mp4' = 'video/mp4'; '.webm' = 'video/webm'; '.mp3' = 'audio/mpeg'
    '.ogg' = 'audio/ogg'; '.wav' = 'audio/wav'; '.m4a' = 'audio/mp4'; '.glb' = 'model/gltf-binary'; '.woff2' = 'font/woff2'; '.woff' = 'font/woff'; '.txt' = 'text/plain; charset=utf-8' }
  $enc = [Text.Encoding]::ASCII
  function Send-Head([string]$status, [string]$type, [long]$len, [string]$extra) {
    $h = 'HTTP/1.1 ' + $status + "`r`nContent-Type: " + $type + "`r`nContent-Length: " + $len + "`r`nCache-Control: no-cache`r`nConnection: close`r`n" + $extra + "`r`n"
    $hb = $enc.GetBytes($h); $stream.Write($hb, 0, $hb.Length) }
  while ($true) {
    try { $client = $listener.AcceptTcpClient() } catch { return }
    try {
      $client.NoDelay = $true; $client.ReceiveTimeout = 15000; $client.SendTimeout = 30000
      $stream = $client.GetStream()
      $buf = New-Object byte[] 65536; $got = 0; $end = -1; $txt = ''
      while ($got -lt $buf.Length) { $r = $stream.Read($buf, $got, $buf.Length - $got); if ($r -le 0) { break }; $got += $r
        $txt = $enc.GetString($buf, 0, $got); $end = $txt.IndexOf("`r`n`r`n"); if ($end -ge 0) { break } }
      if ($end -lt 0) { continue }
      $lines = $txt.Substring(0, $end).Split("`n"); $req = $lines[0].Trim().Split(' ')
      if ($req.Length -lt 2) { continue }
      $method = $req[0]; $hdrs = @{}
      for ($k = 1; $k -lt $lines.Length; $k++) { $ln = $lines[$k]; $i = $ln.IndexOf(':'); if ($i -gt 0) { $hdrs[$ln.Substring(0, $i).Trim().ToLower()] = $ln.Substring($i + 1).Trim() } }
      $path = [Uri]::UnescapeDataString($req[1].Split('?')[0]).TrimStart('/'); if ($path -eq '') { $path = 'index.html' }
      if ($path -eq '__store') {   # the saves: the whole of the game's storage, as one file
        $sf = Join-Path $saves 'store.json'
        if ($method -eq 'POST') {
          $len = 0; [void][int]::TryParse([string]$hdrs['content-length'], [ref]$len)
          $body = New-Object byte[] $len; $at = [Math]::Min($len, $got - ($end + 4)); if ($at -gt 0) { [Array]::Copy($buf, $end + 4, $body, 0, $at) }
          while ($at -lt $len) { $r = $stream.Read($body, $at, $len - $at); if ($r -le 0) { break }; $at += $r }
          if ($at -eq $len -and $len -gt 2) {
            if (-not [IO.Directory]::Exists($saves)) { [void][IO.Directory]::CreateDirectory($saves) }
            $tmp = $sf + '.' + [Guid]::NewGuid().ToString('N') + '.tmp'; [IO.File]::WriteAllBytes($tmp, $body)
            if ([IO.File]::Exists($sf)) { try { [IO.File]::Replace($tmp, $sf, $sf + '.bak') } catch { [IO.File]::Copy($tmp, $sf, $true); [IO.File]::Delete($tmp) } } else { [IO.File]::Move($tmp, $sf) } }
          Send-Head '204 No Content' 'text/plain' 0 ''
        } else {
          if ([IO.File]::Exists($sf)) { $data = [IO.File]::ReadAllBytes($sf) } else { $data = $enc.GetBytes('{}') }
          Send-Head '200 OK' 'application/json' $data.Length ''; $stream.Write($data, 0, $data.Length) }
        continue }
      $full = [IO.Path]::GetFullPath([IO.Path]::Combine($root, $path.Replace('/', '\')))
      if (-not $full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -or -not [IO.File]::Exists($full)) {
        $nb = $enc.GetBytes('Not found'); Send-Head '404 Not Found' 'text/plain' $nb.Length ''; $stream.Write($nb, 0, $nb.Length); continue }
      $ext = [IO.Path]::GetExtension($full).ToLower(); $type = $types[$ext]; if (-not $type) { $type = 'application/octet-stream' }
      $media = ($ext -eq '.mp4' -or $ext -eq '.webm' -or $ext -eq '.mp3' -or $ext -eq '.ogg' -or $ext -eq '.m4a')
      $fs = [IO.File]::Open($full, 'Open', 'Read', 'ReadWrite')
      try {
        [long]$flen = $fs.Length; [long]$a = 0; [long]$z = $flen - 1; $status = '200 OK'; $extra = "Accept-Ranges: bytes`r`n"
        $rg = [string]$hdrs['range']
        if ($rg -and $flen -gt 0 -and $rg -match '^bytes=(\d*)-(\d*)$') {
          if ($matches[1] -ne '') { $a = [long]$matches[1]; if ($matches[2] -ne '') { $z = [Math]::Min([long]$matches[2], $flen - 1) } }
          elseif ($matches[2] -ne '') { $a = [Math]::Max([long]0, $flen - [long]$matches[2]) }
          if ($media -and ($z - $a) -ge 4MB) { $z = $a + 4MB - 1 }   # (a film in pieces: the window asks for the next as it plays)
          if ($a -gt $z) { Send-Head '416 Range Not Satisfiable' 'text/plain' 0 ("Content-Range: bytes */" + $flen + "`r`n"); continue }
          $status = '206 Partial Content'; $extra += 'Content-Range: bytes ' + $a + '-' + $z + '/' + $flen + "`r`n" }
        [long]$n = 0; if ($flen -gt 0) { $n = $z - $a + 1 }
        Send-Head $status $type $n $extra
        if ($method -ne 'HEAD' -and $n -gt 0) { [void]$fs.Seek($a, 'Begin'); $chunk = New-Object byte[] 262144; [long]$left = $n
          while ($left -gt 0) { $r = $fs.Read($chunk, 0, [int][Math]::Min([long]$chunk.Length, $left)); if ($r -le 0) { break }; $stream.Write($chunk, 0, $r); $left -= $r } }
      } finally { $fs.Close() }
    } catch { } finally { try { $client.Close() } catch { } }
  }
}
$Pool = [RunspaceFactory]::CreateRunspacePool(1, 4); $Pool.Open(); $Workers = @()
for ($w = 0; $w -lt 4; $w++) { $ps = [PowerShell]::Create(); $ps.RunspacePool = $Pool
  [void]$ps.AddScript($Serve).AddArgument($Listener).AddArgument($Dir).AddArgument($Saves); $Workers += , @($ps, $ps.BeginInvoke()) }

# ---- 3. its own window: Edge (on every school computer), else Chrome; a browser profile of its own on this computer ----
$Browser = @((Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe'), (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe'),
  (Join-Path $env:LOCALAPPDATA 'Microsoft\Edge\Application\msedge.exe'), (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),
  (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'), (Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe')) |
  Where-Object { $_ -and [IO.File]::Exists($_) } | Select-Object -First 1
if (-not $Browser) { $Listener.Stop(); Fail 'Microsoft Edge or Google Chrome is needed to play, and neither was found on this computer.' }
$BProfile = Join-Path $env:LOCALAPPDATA 'ByteCity\browser'
$Url = 'http://127.0.0.1:' + $Port + '/index.html?app=win'
$BArgs = @('--app=' + $Url, ('--user-data-dir="' + $BProfile + '"'), '--no-first-run', '--no-default-browser-check', '--start-maximized',
  '--autoplay-policy=no-user-gesture-required', '--hide-crash-restore-bubble', '--disable-features=Translate', ('--disk-cache-dir="' + (Join-Path $env:TEMP 'ByteCityCache') + '"'))
try { [IO.File]::WriteAllText($PortFile, [string]$Port + '|' + $Browser + '|' + $BProfile) } catch { }
$Proc = Start-Process -FilePath $Browser -ArgumentList $BArgs -PassThru
Start-Sleep -Milliseconds 1500; try { $Form.Close() } catch { }

# ---- 4. wait for the window to close (the browser may hand over to a process of the same profile: wait for all of them) ----
function Get-Alive {
  try { return @(Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($BProfile) }).Count }
  catch { if ($Proc -and -not $Proc.HasExited) { return 1 } else { return 0 } } }
try { [void]$Proc.WaitForExit(2000) } catch { }
while ((Get-Alive) -gt 0) { Start-Sleep -Seconds 3 }
Start-Sleep -Milliseconds 800
try { $Listener.Stop() } catch { }
foreach ($w in $Workers) { try { $w[0].Stop(); $w[0].Dispose() } catch { } }
try { $Pool.Close() } catch { }
try { [IO.File]::Delete($PortFile) } catch { }
try { $Mutex.ReleaseMutex() } catch { }
exit
