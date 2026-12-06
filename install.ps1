# waffleworks installer for Windows (PowerShell 5.1 or 7+).
#
#   irm https://raw.githubusercontent.com/andrew44/waffleworks/main/install.ps1 | iex
#
# Adds the waffleworks plugin to whichever assistants it finds: Claude Code (`claude`) and
# GitHub Copilot CLI (`copilot`). VS Code picks up plugins installed with Copilot CLI. Safe to
# run again: it updates what's there.
#
# Options: the same as install.sh. Run the file with them (.\install.ps1 --skills), or for the
# one-liner put them in WAFFLEWORKS_ARGS first, e.g. $env:WAFFLEWORKS_ARGS = '--skills'
#   --skills            copy the plain skill folders into ~\.claude\skills and/or ~\.copilot\skills
#                       instead of installing the plugin (no plugin system needed)
#   --skills-dir DIR    with --skills: copy into DIR instead (implies --skills)
#   --scope SCOPE       Claude Code plugin scope: user (default), project or local
#   --no-claude         leave Claude Code alone
#   --no-copilot        leave GitHub Copilot CLI alone
#   --uninstall         remove the plugin (or, with --skills, the skill folders this installer copied)
#
# Environment: WAFFLEWORKS_REPO (default andrew44/waffleworks), WAFFLEWORKS_REF (a branch, tag
#              or commit; default: the default branch), WAFFLEWORKS_SRC (a local checkout to
#              install from instead of GitHub), WAFFLEWORKS_ARGS (options, as above)

& { try {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'           # Invoke-WebRequest is very slow without this
    try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch { }
    try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch { }

    $repo = if ($env:WAFFLEWORKS_REPO) { $env:WAFFLEWORKS_REPO } else { 'andrew44/waffleworks' }
    $ref  = $env:WAFFLEWORKS_REF
    $src  = $env:WAFFLEWORKS_SRC

    function Stop-WithMessage([string]$msg) {
        Write-Host ''
        Write-Host "waffleworks: $msg" -ForegroundColor Red
        throw 'waffleworks-stop'                        # caught below: no stack trace for users
    }
    function Test-Command([string]$name) { [bool](Get-Command $name -ErrorAction SilentlyContinue) }
    # The .exe or .cmd for a CLI, skipping npm's .ps1 shims (execution policy can block those).
    function Find-Cli([string]$name) {
        $c = Get-Command $name -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($c) { return $c.Source } else { return $null }
    }

    # Options: WAFFLEWORKS_ARGS first, then anything passed to the script itself.
    $opts = @()
    if ($env:WAFFLEWORKS_ARGS) { $opts += ($env:WAFFLEWORKS_ARGS -split '\s+' | Where-Object { $_ }) }
    $opts += $args
    $mode = 'plugin'; $skillsDir = $null; $scope = $null
    $useClaude = $true; $useCopilot = $true; $uninstall = $false
    for ($i = 0; $i -lt $opts.Count; $i++) {
        $o = [string]$opts[$i]
        switch -Regex ($o) {
            '^--skills$'        { $mode = 'skills'; break }
            '^--skills-dir$'    { if ($i + 1 -ge $opts.Count) { Stop-WithMessage '--skills-dir needs a folder.' }
                                  $mode = 'skills'; $i++; $skillsDir = [string]$opts[$i]; break }
            '^--skills-dir='    { $mode = 'skills'; $skillsDir = $o.Substring(13); break }
            '^--scope$'         { if ($i + 1 -ge $opts.Count) { Stop-WithMessage '--scope needs user, project or local.' }
                                  $i++; $scope = [string]$opts[$i]; break }
            '^--scope='         { $scope = $o.Substring(8); break }
            '^--no-claude$'     { $useClaude = $false; break }
            '^--no-copilot$'    { $useCopilot = $false; break }
            '^--uninstall$'     { $uninstall = $true; break }
            '^(-h|--help)$'     {
                Write-Host 'Usage: install.ps1 [--skills | --skills-dir DIR] [--scope user|project|local]'
                Write-Host '                   [--no-claude] [--no-copilot] [--uninstall]'
                Write-Host "See https://github.com/$repo#-one-line-installer"
                return
            }
            default             { Stop-WithMessage "unknown option: $o  (try --help)" }
        }
    }
    if ($scope -and @('user', 'project', 'local') -notcontains $scope) { Stop-WithMessage '--scope must be user, project or local.' }
    if ($src) {
        if (-not (Test-Path (Join-Path $src '.claude-plugin\marketplace.json'))) { Stop-WithMessage "WAFFLEWORKS_SRC=$src isn't a waffleworks checkout." }
        $src = (Resolve-Path $src).Path
    }

    $claudeExe  = if ($useClaude)  { Find-Cli 'claude' }  else { $null }
    $copilotExe = if ($useCopilot) { Find-Cli 'copilot' } else { $null }
    $foundClaude  = [bool]$claudeExe
    $foundCopilot = [bool]$copilotExe

    function Show-NodeHint {
        $ok = $false
        if (Test-Command 'node') {
            try { $major = [int]((& node -p 'process.versions.node' 2>$null) -split '\.')[0]; $ok = $major -ge 20 } catch { }
        }
        if (-not $ok) {
            Write-Host ''
            Write-Host "Note: consultant, bingo, meeting-cost, two-by-two and waffle-index need Node.js 20 or"
            Write-Host "newer for their scripts (the other skills don't). Get it from https://nodejs.org whenever"
            Write-Host "you want them."
        }
    }

    # Runs a native command with no stdin, showing its output; returns $true if it exited 0.
    function Invoke-Cli([string]$cli, [string[]]$cliArgs, [switch]$Quiet) {
        $old = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
        try {
            if ($Quiet) { $null | & $cli @cliArgs *> $null } else { $null | & $cli @cliArgs 2>&1 | ForEach-Object { Write-Host $_ } }
            return ($LASTEXITCODE -eq 0)
        } catch { return $false } finally { $ErrorActionPreference = $old }
    }

    # ------------------------------------------------------------------ plugin
    function Install-PluginFor([string]$cli, [string]$name, [string]$id) {
        $scopeArgs = @()
        if ($scope -and $cli -eq $claudeExe) { $scopeArgs = @('--scope', $scope) }
        Write-Host ''
        Write-Host "== $name"
        if ($uninstall) {
            if (Invoke-Cli $cli (@('plugin', 'uninstall', $id) + $scopeArgs)) { Write-Host "Removed waffleworks from $name." }
            else { Write-Host "$name didn't remove the plugin (maybe it wasn't installed)." -ForegroundColor Yellow }
            Invoke-Cli $cli (@('plugin', 'marketplace', 'remove', 'waffleworks') + $scopeArgs) -Quiet | Out-Null
            return $true
        }
        $source = if ($src) { $src } elseif ($ref) { "$repo#$ref" } else { $repo }
        $added = Invoke-Cli $cli (@('plugin', 'marketplace', 'add', $source) + $scopeArgs)
        if (-not (Invoke-Cli $cli @('plugin', 'marketplace', 'update', 'waffleworks')) -and -not $added) {
            Write-Host "Couldn't add the waffleworks marketplace to $name." -ForegroundColor Red
            return $false
        }
        if (Invoke-Cli $cli (@('plugin', 'install', $id) + $scopeArgs)) {
            Invoke-Cli $cli (@('plugin', 'update', $id) + $scopeArgs) -Quiet | Out-Null
        } elseif (-not (Invoke-Cli $cli (@('plugin', 'update', $id) + $scopeArgs))) {
            Write-Host "$name couldn't install the plugin." -ForegroundColor Red
            return $false
        }
        Write-Host "waffleworks is installed in $name."
        return $true
    }

    if ($mode -eq 'plugin') {
        if (-not $foundClaude -and -not $foundCopilot) {
            Stop-WithMessage ("couldn't find Claude Code (claude) or GitHub Copilot CLI (copilot) on your PATH.`n" +
                'Install one first: https://code.claude.com/docs/en/setup or ' +
                "https://docs.github.com/en/copilot/how-tos/use-copilot-agents/use-copilot-cli`n" +
                "then run this installer again. Using another Agent Skills agent? Add --skills-dir <its skills folder>.")
        }
        $ok = $true
        if ($foundClaude)  { if (-not (Install-PluginFor $claudeExe  'Claude Code'        'waffleworks@waffleworks')) { $ok = $false } }
        if ($foundCopilot) { if (-not (Install-PluginFor $copilotExe 'GitHub Copilot CLI' 'waffleworks')) { $ok = $false } }
        if (-not $ok) { Stop-WithMessage "something didn't install; see the messages above." }
        Write-Host ''
        if ($uninstall) {
            Write-Host 'Done. Restart your assistant to finish removing it.'
        } else {
            Write-Host 'Done. Restart Claude Code or Copilot CLI, then try:'
            Write-Host '  /waffleworks:add-waffle we need to fix the login bug before Friday'
            Show-NodeHint
        }
        $global:LASTEXITCODE = 0
        return
    }

    # ------------------------------------------------------------------ plain skills
    # Each copied folder gets a .waffleworks marker so --uninstall only removes our folders.
    $dirs = @()
    if ($skillsDir) {
        $dirs = @($skillsDir)
    } else {
        if ($foundClaude  -or ($useClaude  -and (Test-Path (Join-Path $HOME '.claude'))))  { $dirs += (Join-Path $HOME '.claude\skills') }
        if ($foundCopilot -or ($useCopilot -and (Test-Path (Join-Path $HOME '.copilot')))) { $dirs += (Join-Path $HOME '.copilot\skills') }
        if (-not $dirs) { Stop-WithMessage "couldn't find Claude Code or GitHub Copilot CLI. Pass --skills-dir <folder> to say where the skills go." }
    }

    if ($uninstall) {
        foreach ($dir in $dirs) {
            if (-not (Test-Path $dir)) { continue }
            $n = 0
            foreach ($d in Get-ChildItem $dir -Directory) {
                if (Test-Path (Join-Path $d.FullName '.waffleworks')) { Remove-Item $d.FullName -Recurse -Force; $n++ }
            }
            Write-Host "Removed $n waffleworks skills from $dir"
        }
        $global:LASTEXITCODE = 0
        return
    }

    $tmp = Join-Path ([IO.Path]::GetTempPath()) ('waffleworks-' + [guid]::NewGuid())
    New-Item -ItemType Directory -Path $tmp -Force | Out-Null
    try {
        if (-not $src) {
            $url = "https://github.com/$repo/archive/$(if ($ref) { $ref } else { 'HEAD' }).zip"
            Write-Host "Downloading waffleworks ($repo$(if ($ref) { "@$ref" }))..."
            $zip = Join-Path $tmp 'src.zip'
            try { Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $zip }
            catch { Stop-WithMessage "download failed: $url (check your internet connection and try again)" }
            Expand-Archive -Path $zip -DestinationPath (Join-Path $tmp 'src') -Force
            $src = (Get-ChildItem (Join-Path $tmp 'src') -Directory | Select-Object -First 1).FullName
            if (-not (Test-Path (Join-Path $src '.claude-plugin\marketplace.json'))) { Stop-WithMessage "the download doesn't look like waffleworks." }
        }
        foreach ($dir in $dirs) {
            New-Item -ItemType Directory -Path $dir -Force | Out-Null
            $n = 0
            foreach ($skill in Get-ChildItem (Join-Path $src 'skills') -Directory) {
                if (-not (Test-Path (Join-Path $skill.FullName 'SKILL.md'))) { continue }
                $dest = Join-Path $dir $skill.Name
                $staged = "$dest.new"
                if (Test-Path $staged) { Remove-Item $staged -Recurse -Force }
                Copy-Item $skill.FullName $staged -Recurse
                $nm = Join-Path $staged 'node_modules'
                if (Test-Path $nm) { Remove-Item $nm -Recurse -Force }
                New-Item -ItemType File -Path (Join-Path $staged '.waffleworks') -Force | Out-Null
                if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
                Move-Item $staged $dest
                $n++
            }
            Write-Host "Copied $n skills into $dir"
        }
    } finally {
        Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
    }
    Write-Host ''
    Write-Host 'Done. Restart your assistant, then try: /add-waffle we need to fix the login bug before Friday'
    Show-NodeHint
    $global:LASTEXITCODE = 0
} catch {
    # Show a plain message, not a PowerShell stack trace, and leave the window open (iex runs in
    # the user's own session, so `exit` would close their terminal).
    if ("$_" -ne 'waffleworks-stop') {
        Write-Host ''
        Write-Host "waffleworks: something went wrong: $_" -ForegroundColor Red
        Write-Host 'Please try again; if it keeps failing, open an issue at https://github.com/andrew44/waffleworks/issues' -ForegroundColor Red
    }
    $global:LASTEXITCODE = 1
} } @args
