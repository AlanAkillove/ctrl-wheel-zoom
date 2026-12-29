# Ctrl Wheel Zoom

A small personal Obsidian plugin for zooming note content with Ctrl + mouse wheel.

**English** · [简体中文](README_zh.md) · [Installation](#installation) · [Usage](#usage) · [Settings](#settings) · [Commands](#commands)

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/preview-dark.svg">
    <img src="assets/preview-light.svg" alt="Ctrl Wheel Zoom in Obsidian — independent split-pane note zoom and status bar quick menu">
  </picture>
</p>

## About

I wrote this plugin for my own Obsidian desktop setup and am sharing it in case it is useful to someone else. It does one main thing: zoom note content with Ctrl + mouse wheel. The other options are there because I use them; this is not meant to be a full zoom framework.

It does not replace Obsidian's built-in window zoom (`Ctrl + =`, `Ctrl + -`, `Ctrl + 0`). Ctrl + wheel inside Canvas, Excalidraw, and PDF views is left to those views.

## Features

- Ctrl + mouse wheel zoom for note content in editing and reading views (trackpad pinch is handled the same way)
- Optional double-click reset to 100%
- Optional zoom lock and preset zoom levels
- Optional independent zoom per pane
- Optional auto zoom rules by file type, folder, or tag
- Optional font size mode (changes text size instead of CSS zoom; images are not scaled)
- Status bar indicator, notifications, zoom history (undo/redo), and English/Chinese UI text

## Installation

### Manual (from source)
1. Download or clone this repository
2. Create folder: `your-vault/.obsidian/plugins/ctrl-wheel-zoom/`
3. Copy `main.js` and `manifest.json` into the folder
4. Restart Obsidian → Settings → Community plugins → Enable "Ctrl Wheel Zoom"

### BRAT
1. Install [BRAT](https://github.com/TfTHacker/obsidian42-brat)
2. Add repository: `AlanAkillove/ctrl-wheel-zoom`
3. Enable the plugin

Requires Obsidian desktop 1.4.0 or later.

## Usage

### Basic controls

| Action | Result |
|--------|--------|
| `Ctrl + Wheel` | Zoom in/out |
| Double-click editor | Reset zoom |

Obsidian's built-in zoom shortcuts (`Ctrl + =`, `Ctrl + -`, `Ctrl + 0`) are left untouched. This plugin's own commands have no default hotkeys; assign them in **Settings → Hotkeys** if you want keyboard control.

### Status bar

- **Left click** - Quick zoom menu
- **Right click** - Lock options and presets

## Settings

### General

| Setting | Description |
|---------|-------------|
| Language | English / 中文 |
| Lock Zoom | Ignore Ctrl+wheel zoom changes while locked |
| Locked Zoom Level | Zoom level used while locked |
| Zoom Step | Zoom increment per wheel notch |
| Min/Max Zoom | Allowed zoom range |
| Presets | Levels shown in the quick menu and preset commands |

### Display

| Setting | Description |
|---------|-------------|
| Show Notifications | Show a notice when zoom changes |
| Show Status Bar | Show the current zoom percentage in the status bar |
| Remember Zoom | Restore the zoom level after restarting Obsidian |
| Enable Animation | Apply a short CSS transition on zoom changes |
| Animation Duration | Transition duration in milliseconds |

### Other options

| Setting | Description |
|---------|-------------|
| Font Size Mode | Change text size instead of CSS zoom; images are not scaled |
| Base Font Size | Font size in pixels at 100% |
| Double-click Reset | Reset zoom by double-clicking note content |
| Independent Zoom | Remember a separate zoom level per pane |
| Enable Auto Zoom | Apply matching auto zoom rules when opening a file |
| Auto Zoom Rules | Configure zoom rules by file type, folder, or tag |

## Commands

No command is bound by default, so Obsidian's built-in zoom shortcuts stay untouched. All commands are available from the Command Palette and can be assigned in **Settings → Hotkeys**.

| Command | Default |
|---------|---------|
| Reset Zoom to 100% | Not assigned |
| Zoom In | Not assigned |
| Zoom Out | Not assigned |
| Undo Zoom | Not assigned |
| Redo Zoom | Not assigned |
| Toggle Zoom Lock | Not assigned |
| Cycle Preset Zoom | Not assigned |

Preset commands (`Preset Zoom 75%`, `100%`, `125%`, `150%`, ...) are also in the Command Palette.

## Auto zoom rules

Rules are checked in order when a file becomes active. Examples:

### File type
```
Type: fileType | Pattern: canvas | Zoom: 0.8
```
Example: zoom Canvas files to 80%.

### Folder
```
Type: folder | Pattern: Templates/ | Zoom: 0.9
```
Example: zoom files in `Templates/` to 90%.

### Tag
```
Type: tag | Pattern: presentation | Zoom: 1.5
```
Example: zoom files tagged `presentation` to 150%.

## Notes

- Built mainly for my own vault; other plugins, themes, or unusual layouts may behave differently.
- Font Size Mode changes text size only. Images are not scaled in that mode.
- Not listed in the Obsidian community plugin directory yet. Install from source or via BRAT.
- If something is broken, feel free to open an issue. This is a small personal project, so replies may be slow.

## License

[MIT License](LICENSE) © 2026 Jianqiu Zheng
