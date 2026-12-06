#!/bin/sh
# waffleworks installer for macOS and Linux.
#
#   curl -fsSL https://raw.githubusercontent.com/andrew44/waffleworks/main/install.sh | sh
#
# Adds the waffleworks plugin to whichever assistants it finds: Claude Code (`claude`) and
# GitHub Copilot CLI (`copilot`). VS Code picks up plugins installed with Copilot CLI. Safe to
# run again: it updates what's there.
#
# Options (after `sh -s --`):
#   --skills            copy the plain skill folders into ~/.claude/skills and/or ~/.copilot/skills
#                       instead of installing the plugin (no plugin system needed)
#   --skills-dir DIR    with --skills: copy into DIR instead (implies --skills)
#   --scope SCOPE       Claude Code plugin scope: user (default), project or local
#   --no-claude         leave Claude Code alone
#   --no-copilot        leave GitHub Copilot CLI alone
#   --uninstall         remove the plugin (or, with --skills, the skill folders this installer copied)
#
# Environment: WAFFLEWORKS_REPO (default andrew44/waffleworks), WAFFLEWORKS_REF (a branch, tag
#              or commit; default: the default branch), WAFFLEWORKS_SRC (a local checkout to
#              install from instead of GitHub)

# Everything is inside main() so a half-downloaded script never runs.
main() {
    set -eu
    repo="${WAFFLEWORKS_REPO:-andrew44/waffleworks}"
    ref="${WAFFLEWORKS_REF:-}"
    src="${WAFFLEWORKS_SRC:-}"
    mode=plugin
    skills_dir=""
    scope=""
    claude=1
    copilot=1
    uninstall=0

    say() { printf '%s\n' "$*"; }
    warn() { printf 'waffleworks: %s\n' "$*" >&2; }
    fail() { printf '\nwaffleworks: %s\n' "$*" >&2; exit 1; }
    has() { command -v "$1" >/dev/null 2>&1; }

    while [ $# -gt 0 ]; do
        case "$1" in
            --skills)      mode=skills ;;
            --skills-dir)  [ $# -ge 2 ] || fail "--skills-dir needs a folder."
                           mode=skills; skills_dir="$2"; shift ;;
            --skills-dir=*) mode=skills; skills_dir="${1#*=}" ;;
            --scope)       [ $# -ge 2 ] || fail "--scope needs user, project or local."
                           scope="$2"; shift ;;
            --scope=*)     scope="${1#*=}" ;;
            --no-claude)   claude=0 ;;
            --no-copilot)  copilot=0 ;;
            --uninstall)   uninstall=1 ;;
            -h|--help)     say "Usage: install.sh [--skills | --skills-dir DIR] [--scope user|project|local]"
                           say "                  [--no-claude] [--no-copilot] [--uninstall]"
                           say "See https://github.com/$repo#-one-line-installer"; return 0 ;;
            *)             fail "unknown option: $1  (try --help)" ;;
        esac
        shift
    done
    case "$scope" in ""|user|project|local) ;; *) fail "--scope must be user, project or local." ;; esac
    if [ -n "$src" ]; then
        [ -f "$src/.claude-plugin/marketplace.json" ] || fail "WAFFLEWORKS_SRC=$src isn't a waffleworks checkout."
        src="$(cd "$src" && pwd)"
    fi

    found_claude=0; found_copilot=0
    [ "$claude" = 1 ] && has claude && found_claude=1
    [ "$copilot" = 1 ] && has copilot && found_copilot=1

    node_hint() {
        if has node && node -e 'process.exit(+process.versions.node.split(".")[0]>=20?0:1)' </dev/null >/dev/null 2>&1; then
            return 0
        fi
        say ""
        say "Note: consultant, bingo, meeting-cost, two-by-two and waffle-index need Node.js 20 or"
        say "newer for their scripts (the other skills don't). Get it from https://nodejs.org whenever"
        say "you want them."
    }

    # ---------------------------------------------------------------- plugin
    plugin_for() {  # plugin_for CLI NAME PLUGIN-ID
        cli="$1"; name="$2"; id="$3"
        scope_args=""
        if [ -n "$scope" ] && [ "$cli" = claude ]; then scope_args="--scope $scope"; fi
        say ""
        say "== $name"
        if [ "$uninstall" = 1 ]; then
            if "$cli" plugin uninstall "$id" $scope_args </dev/null; then
                say "Removed waffleworks from $name."
            else
                warn "$name didn't remove the plugin (maybe it wasn't installed)."
            fi
            "$cli" plugin marketplace remove waffleworks $scope_args </dev/null >/dev/null 2>&1 || true
            return 0
        fi
        source="$repo${ref:+#$ref}"
        [ -n "$src" ] && source="$src"
        added=0
        "$cli" plugin marketplace add "$source" $scope_args </dev/null && added=1 || true
        if ! "$cli" plugin marketplace update waffleworks </dev/null && [ "$added" = 0 ]; then
            warn "couldn't add the waffleworks marketplace to $name."
            return 1
        fi
        if "$cli" plugin install "$id" $scope_args </dev/null; then
            "$cli" plugin update "$id" $scope_args </dev/null >/dev/null 2>&1 || true
        elif ! "$cli" plugin update "$id" $scope_args </dev/null; then
            warn "$name couldn't install the plugin."
            return 1
        fi
        say "waffleworks is installed in $name."
    }

    if [ "$mode" = plugin ]; then
        if [ "$found_claude" = 0 ] && [ "$found_copilot" = 0 ]; then
            fail "couldn't find Claude Code (claude) or GitHub Copilot CLI (copilot) on your PATH.
Install one first: https://code.claude.com/docs/en/setup or
https://docs.github.com/en/copilot/how-tos/use-copilot-agents/use-copilot-cli
then run this installer again. Using another Agent Skills agent? Add --skills-dir <its skills folder>."
        fi
        ok=1
        [ "$found_claude" = 1 ] && { plugin_for claude "Claude Code" waffleworks@waffleworks || ok=0; }
        [ "$found_copilot" = 1 ] && { plugin_for copilot "GitHub Copilot CLI" waffleworks || ok=0; }
        [ "$ok" = 1 ] || fail "something didn't install; see the messages above."
        say ""
        if [ "$uninstall" = 1 ]; then
            say "Done. Restart your assistant to finish removing it."
        else
            say "Done. Restart Claude Code or Copilot CLI, then try:"
            say "  /waffleworks:add-waffle we need to fix the login bug before Friday"
            node_hint
        fi
        return 0
    fi

    # ---------------------------------------------------------------- plain skills
    # Each copied folder gets a .waffleworks marker so --uninstall only removes our folders.
    if [ -n "$skills_dir" ]; then
        dirs="$skills_dir"
    else
        dirs=""
        { [ "$found_claude" = 1 ] || { [ "$claude" = 1 ] && [ -d "$HOME/.claude" ]; }; } && dirs="$HOME/.claude/skills"
        { [ "$found_copilot" = 1 ] || { [ "$copilot" = 1 ] && [ -d "$HOME/.copilot" ]; }; } && dirs="$dirs${dirs:+
}$HOME/.copilot/skills"
        [ -n "$dirs" ] || fail "couldn't find Claude Code or GitHub Copilot CLI. Pass --skills-dir <folder> to say where the skills go."
    fi

    if [ "$uninstall" = 1 ]; then
        printf '%s\n' "$dirs" | while IFS= read -r dir; do
            [ -d "$dir" ] || continue
            n=0
            for marker in "$dir"/*/.waffleworks; do
                [ -f "$marker" ] || continue
                rm -rf "$(dirname "$marker")"; n=$((n + 1))
            done
            say "Removed $n waffleworks skills from $dir"
        done
        return 0
    fi

    tmp="$(mktemp -d 2>/dev/null || mktemp -d -t waffleworks)"
    trap 'rm -rf "$tmp"' EXIT INT TERM
    if [ -z "$src" ]; then
        url="https://github.com/$repo/archive/${ref:-HEAD}.tar.gz"
        say "Downloading waffleworks ($repo${ref:+@$ref})..."
        if has curl; then
            curl -fsSL --retry 3 "$url" -o "$tmp/src.tar.gz" || fail "download failed: $url"
        elif has wget; then
            wget -q "$url" -O "$tmp/src.tar.gz" || fail "download failed: $url"
        else
            fail "curl or wget is needed to download waffleworks."
        fi
        mkdir -p "$tmp/src"
        tar -xzf "$tmp/src.tar.gz" -C "$tmp/src" || fail "couldn't unpack the download."
        src="$(find "$tmp/src" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
        [ -f "$src/.claude-plugin/marketplace.json" ] || fail "the download doesn't look like waffleworks."
    fi

    printf '%s\n' "$dirs" | while IFS= read -r dir; do
        mkdir -p "$dir"
        n=0
        for skill in "$src"/skills/*/; do
            skill="${skill%/}"; base="$(basename "$skill")"
            [ -f "$skill/SKILL.md" ] || continue
            rm -rf "$dir/$base.new"
            cp -R "$skill" "$dir/$base.new"
            rm -rf "$dir/$base.new/node_modules"
            : > "$dir/$base.new/.waffleworks"
            rm -rf "$dir/$base"
            mv "$dir/$base.new" "$dir/$base"
            n=$((n + 1))
        done
        say "Copied $n skills into $dir"
    done
    say ""
    say "Done. Restart your assistant, then try: /add-waffle we need to fix the login bug before Friday"
    node_hint
}

main "$@"
