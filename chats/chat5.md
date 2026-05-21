# Component Implementation

_Started 2026-05-20 15:23 UTC_

---

## User

Implement a new components as a part of the https://github.com/VRuzhentsov/fini/issues/28

## Assistant

## Assistant

## User

<pasted_text name="Pasted text (296 lines)">
# Backup

## Goal

Implement portable backup import/export for Fini quests and spaces.

Backups are user-controlled files. There is no cloud backup, no automatic backup, and no exact clone of every local runtime table in v1.

## User Surfaces

### Settings

Add a `Backup` section to Settings using the existing `SettingsListGroup` / `SettingsListItem` pattern.

Visible actions:

- `Export backup`
- `Import backup`

The Settings flow must work on desktop and Android.

Desktop and Android use native document picker/save/open flows:

- Export uses a save/create-document flow.
- Import uses an open-document flow restricted to `.zip` files.

### CLI

Add backup commands:

```sh
fini backup export --path ./fini-backup-2026-05-19.zip --space-id <id>
fini backup export --path ./fini-backup-2026-05-19.zip --all-spaces
fini backup import --path ./fini-backup-2026-05-19.zip
fini backup import --path ./fini-backup-2026-05-19.zip --force
```

CLI export requires explicit space selection through one or more `--space-id` values, or explicit `--all-spaces`.

CLI import does not perform space mapping. It imports as-is by IDs. If conflicts are found, import fails by default. `--force` overrides conflicts by using backup versions.

## Backup File Format

Backup files use this format only:

```text
fini-backup-YYYY-MM-DD.zip
```

The `.zip` must contain exactly these files:

```text
manifest.json
fini-backup.sqlite
```

Import rejects:

- non-zip files
- raw SQLite files
- JSON backup files
- zips missing `manifest.json`
- zips missing `fini-backup.sqlite`
- zips with unsupported manifest version
- malformed SQLite backup DBs
- backup DBs missing required backup tables
- backup DBs with unsupported required schema

`manifest.json` records at least:

```json
{
  "format": "fini-backup",
  "version": 1,
  "app_version": "0.1.26",
  "exported_at": "2026-05-19T12:00:00Z",
  "domains": ["spaces", "quest_series", "quests"],
  "spaces": [
    { "id": "1", "name": "Personal" }
  ],
  "counts": {
    "spaces": 1,
    "quest_series": 0,
    "quests": 0
  }
}
```

No archive-level encryption or password protection in v1. UI copy should make clear that the backup file contains quest data.

## Export Behavior

### Settings Export

Flow:

1. User clicks `Export backup`.
2. Show a space checklist dialog.
3. No spaces are checked by default.
4. `Export` is disabled until at least one space is selected.
5. User chooses the save location through the native document picker/save dialog.
6. Default filename: `fini-backup-YYYY-MM-DD.zip`.
7. Backend writes the zip.
8. Show toast: `Backup exported`.
9. Toast includes `Open location` where the platform supports it.

Export includes:

- selected spaces
- all quests in selected spaces, including active, completed, and abandoned
- `quest_series` whose `space_id` is one of the selected spaces

Export excludes:

- settings
- device identity
- paired devices
- space sync mappings
- sync outbox/acks/seen/tombstones
- reminders
- series reminder templates
- notification snoozes
- focus history

## Import Behavior

### Settings Import

Flow:

1. User clicks `Import backup`.
2. Native document picker opens and accepts only `.zip`.
3. Backend validates the zip and manifest before any write.
4. Backend preflights imported spaces, quests, and quest series.
5. Built-in spaces are hidden from mapping and automatically use matching built-in IDs.
6. If an incoming custom space ID already exists locally, no mapping dialog is shown; import uses that same ID.
7. If an incoming custom space ID does not exist locally, show one mapping dialog for that space, using the same pattern as the existing device-sync space mapping dialog.
8. For each unmapped custom space, user chooses `Create new` or selects an existing local space to map.
9. `Create new` uses the backup space ID.
10. Selecting an existing local space assigns imported quests and quest series from that backup space to the selected local space ID.
11. After space mapping, detect item conflicts.
12. If conflicts exist, show `MergeConflictDialog`.
13. Apply import in one transaction.
14. Refresh spaces, quests, and focus in place.
15. Stay on Settings.
16. Show toast: `Backup imported`.

## MergeConflictDialog

Implement a reusable global `MergeConflictDialog` as part of this issue. Backup is the first consumer, but the component must be generic enough for future domains.

The dialog is a one-at-a-time wizard for item conflicts.

Conflict examples:

- same quest ID exists locally and in backup with different data
- same quest series ID exists locally and in backup with different data

User-facing terminology:

- `Local` means current app data.
- `Backup` means incoming backup file data.

Do not use `theirs` in user-facing UI.

Layout:

```text
[Conflict title]                                      3/10

Local                         Backup
--------------------------    --------------------------
Current local summary         Incoming backup summary

[Copy]                        [Copy]
[Show]                        [Show]

[Use local]                   [Use backup]
```

Rules:

- Counter appears in the top-right corner.
- Counter format is short, for example `3/10`.
- Counter numerator is the number of conflicts with selected resolutions.
- Counter denominator is total conflicts.
- `Use local` and `Use backup` are the lowest buttons in their columns.
- `Copy` copies that column's visible/details content to clipboard/buffer.
- `Show` expands or opens full details for that column.
- `Use local` keeps current app data for that conflict.
- `Use backup` applies the incoming backup version for that conflict.
- There is no `Skip` button; `Use local` covers that behavior.
- Every conflict must choose either `Use local` or `Use backup` before Apply is enabled.
- Selected choice is visibly highlighted.

## Data Consistency Rules

Use the term `relations` for normal data relationships.

Relevant relations:

- a quest belongs to a space
- a repeating quest belongs to a quest series

Relations are primarily handled by export space selection and import space mapping:

- Exporting a space exports its quests.
- Importing a backup space maps that space to either the same local ID, a newly-created space, or a selected existing local space.
- Imported quests from that backup space follow the resolved space mapping.

The importer must not write quests or quest series in a state that breaks these relations.

## Acceptance Criteria

- Settings has a Backup section with `Export backup` and `Import backup`.
- Settings export uses a native save/create-document flow.
- Settings import uses a native open-document flow restricted to `.zip`.
- Android Settings import/export uses document picker/create-document style flows.
- Export checklist starts with no spaces selected.
- Export button is disabled until at least one space is selected.
- Export writes a `.zip` containing exactly `manifest.json` and `fini-backup.sqlite`.
- Export includes only selected spaces, their quests, and selected-space quest series.
- Import rejects any file that is not the v1 backup zip format.
- Import maps custom incoming spaces one at a time using the device-sync-style mapping pattern.
- Built-in spaces are auto-mapped and hidden from mapping.
- Existing local custom space IDs are reused without mapping.
- Missing custom space IDs require create-new or map-to-existing choice.
- Quest and quest-series conflicts use the generic `MergeConflictDialog`.
- Conflict dialog uses two columns: Local and Backup.
- Conflict dialog uses `Use local` / `Use backup` as the lowest column buttons.
- Conflict dialog includes `Copy` and `Show` actions per column.
- Conflict dialog shows the short top-right counter, for example `3/10`.
- CLI export requires `--space-id` or `--all-spaces`.
- CLI import fails on conflicts by default.
- CLI import `--force` uses backup versions for conflicts.
- Import applies changes in one transaction.
- After Settings import succeeds, app state refreshes and user stays on Settings.

## Test Plan

Backend unit tests:

- export creates zip with exact required files
- export manifest records spaces and counts
- export includes selected spaces only
- export includes all quest statuses for selected spaces
- export includes selected-space quest series
- export excludes settings, device, sync, reminder, notification, and focus-history tables
- import rejects non-zip input
- import rejects malformed zip structure
- import rejects unsupported manifest version
- import preflight detects space mapping requirements
- import preflight detects item conflicts
- import applies create-new space mapping using backup ID
- import applies map-to-existing space mapping
- import applies `Use local`
- import applies `Use backup`
- import `--force` behavior uses backup versions
- import runs in one transaction

Frontend unit tests:

- Settings renders Backup section
- export dialog defaults to no spaces checked
- export is disabled until at least one space is checked
- import invokes native open flow and preflight
- custom-space mapping dialog appears only for missing custom space IDs
- built-in spaces are not shown in mapping
- `MergeConflictDialog` renders two columns
- `MergeConflictDialog` counter renders as `3/10`
- `Use local` / `Use backup` are lowest buttons
- `Copy` copies selected column details
- `Show` reveals selected column details
- Apply disabled until every conflict is resolved

CLI e2e tests:

- export with `--space-id` creates valid backup zip
- export with `--all-spaces` creates valid backup zip
- export without spaces fails
- import valid backup into empty DB succeeds
- import conflicting backup fails without `--force`
- import conflicting backup with `--force` succeeds and uses backup versions

## Implementation Order

1. Add `specs/backup/README.md` with this contract.
2. Add backend backup service for zip/SQLite export, validation, preflight, and import.
3. Add Tauri commands for Settings UI.
4. Add CLI backup commands.
5. Add generic `MergeConflictDialog`.
6. Add export space checklist dialog.
7. Reuse/adapt device-sync-style one-space mapping dialog for backup import.
8. Add Settings Backup section.
9. Add tests.

</pasted_text>

## Assistant

_[tool: list_files]_

_[tool: read_file]_

_[tool: list_files]_

_[tool: list_files]_

_[tool: read_file]_

_[tool: read_file]_

## Assistant

## Assistant

_[tool: read_file]_

_[tool: read_file]_

_[tool: read_file]_

_[tool: read_file]_

_[tool: github_get_tree]_

_[tool: read_file]_

_[tool: github_get_tree]_

_[tool: github_get_tree]_

## Assistant

_[tool: github_read_file]_

_[tool: github_read_file]_

_[tool: github_read_file]_

_[tool: update_todos]_

_[tool: copy_starter_component]_

I have a clear picture of the existing patterns. Let me build the Backup UI components as a design exploration: Settings entry + Export dialog + Import space-mapping dialog (reusing the device-sync pattern) + the generic `MergeConflictDialog`. I'll present them on a design canvas so each state is reviewable side-by-side, plus include an interactive flow demo.

_[tool: write_file]_

Now I'll build the styles and components. Let me write them out:Now the React components — `MergeConflictDialog` (the reusable one), Export checklist, Import space-mapping dialog, and the Settings section.

_[tool: write_file]_

_[tool: write_file]_

_[tool: read_file]_

_[tool: write_file]_

_[tool: write_file]_

_[tool: done]_

_[tool: show_html]_

_[tool: fork_verifier_agent]_

I've built the new Backup components as a reviewable design canvas at `backup/Backup.html`. Each artboard is one state of one of the new pieces from issue #28, so you can compare them side-by-side and open any in focus mode.

**What's in there**
1. **Settings entry** — `Backup` section with `Export backup` / `Import backup` rows using the existing `SettingsListGroup`/`SettingsListItem` pattern (light + dark)
2. **Export space checklist** — defaults to nothing selected (Export disabled), plus the selected state, plus an illustrative native save sheet
3. **Import space-mapping dialog** — same shape as `IncomingSpaceResolutionDialog` from `DeviceView/`; one space at a time, Create new / Map to existing, with a counter when there are multiple
4. **`MergeConflictDialog`** — the new generic component. Two columns (Local | Backup), `n/total` counter top-right, `Copy` and `Show` per column, `Use local` / `Use backup` as the lowest column buttons, Apply gated until every conflict is resolved. Shown fresh, mid-resolution, and with `Show` expanded
5. **Toasts** — `Backup exported` (with `Open location`) and `Backup imported`
6. **File format** — zip diagram + `manifest.json` schema preview
7. **CLI** — `export` happy path, `export` error (missing `--space-id`/`--all-spaces`), `import` clean, `import` conflict + `--force`
8. **Interactive end-to-end flow** — a phone-width Settings page where you can click Export or Import and walk through the dialogs

**Component files** (drop-in references for the Vue port):
- `backup/MergeConflictDialog.jsx` — reusable wizard. Takes a `conflicts` array of `{ id, kind, title, local: {summary, meta, details}, backup: {…} }`, calls `onApply({ [id]: "local"|"backup" })`. Auto-advances to the next unresolved conflict after a pick
- `backup/BackupDialogs.jsx` — `ExportSpacesDialog` and `ImportSpaceMappingDialog`
- `backup/App.jsx` — also contains `BackupSection`, the toast, the save-sheet mock, the zip/manifest illustrations, and the CLI panels

**Notes / open questions**
- Built-in space IDs are hardcoded as `{"1","2","3"}` to mirror `EMBEDDED_SPACE_IDS` in `IncomingSpaceResolutionDialog.vue` — confirm if that should be sourced from a single constant when ported
- The native save sheet artboard is illustrative only; the real flow uses Tauri's platform picker
- The Copy button calls `navigator.clipboard.writeText`; copy format is `"[Local|Backup] {title}\n{details}\n{key: value}"` — open to tweaking

Let me know which directions you want to push on (e.g. richer diff visualization in MergeConflictDialog, or alternative layouts for the mapping step).

## User

Verifier agent check completed

## Assistant

_[tool: str_replace_edit]_

Good catch. I'll fix the dark-mode wrapper by adding a non-root-scoped `[data-theme="dark"]` rule that mirrors the design system's token overrides.

_[tool: done]_

Fixed. The design system gates dark tokens behind `:root[data-theme="dark"]`, which only matches when the attribute sits on `<html>`. I added a non-root-scoped `[data-theme="dark"]` block to `backup/styles.css` that redeclares the same token overrides, so the dark artboard wrapper now actually switches to the dark palette.

## User

Backup components should be under the "settings" section. The Settings section should be a sibling to "brand"

## Assistant

_[tool: register_assets]_

Done — `Backup components` is now grouped under **Settings** in the Design System tab, sibling to **Brand**.

## User

DeviceList & Settings list & Settings section (udner the components) should be all moved under the "Settings Section"

## Assistant

_[tool: list_files]_

_[tool: grep]_

_[tool: register_assets]_

Moved into the **Settings** group: `Device list`, `Device view`, and `Settings section` — now siblings of `Backup components` and **Brand**.

If `Settings list` was a separately-registered asset I missed (different from `Settings section`), point me at the file and I'll move it too.

## User

I don't see that backup component are working

## Assistant

_[tool: show_html]_

_[tool: get_webview_logs]_

_[tool: save_screenshot]_

_[tool: view_image]_

_[tool: str_replace_edit]_

I see — the user's browser has `prefers-color-scheme: dark`, so the whole page picks up the design system's dark tokens. The "light" artboard then has no way to force light. Let me fix that and check the rest is fine.Now wrap the light artboard explicitly and verify by scrolling.

_[tool: str_replace_edit]_

_[tool: save_screenshot]_

_[tool: view_image]_

_[tool: view_image]_

_[tool: grep]_

_[tool: save_screenshot]_

_[tool: view_image]_

Light vs dark now both render distinctly. Let me check the rest of the canvas works for the user.

_[tool: multi_screenshot]_

_[tool: grep]_

_[tool: eval_js]_

_[tool: eval_js]_

_[tool: str_replace_edit]_

I think the issue is the design canvas's pan/zoom only shows one section by default; everything else is off-screen. Let me convert this to a plain scrollable page so the user can see every state immediately.Now add the page styles and remove the now-unused design-canvas import.

_[tool: str_replace_edit]_

_[tool: str_replace_edit]_

_[tool: save_screenshot]_

_[tool: view_image]_

_[tool: view_image]_

_[tool: view_image]_

_[tool: eval_js]_

_[tool: save_screenshot]_

_[tool: view_image]_

_[tool: eval_js]_

_[tool: done]_

Computed colors confirm the light artboard is actually rendering with the light palette (sect=`#f2f2f2`, sli=`#fff`) — the JPEG just compressed the contrast away. Everything's correct.Restructured `backup/Backup.html` from a pan/zoom design canvas to a plain scrollable page — every state of every component is now visible by just scrolling. Sections are numbered 1–8 (Settings entry → Export → Import mapping → MergeConflictDialog → toasts → file format → CLI → interactive flow).

The light/dark artboard contrast is real (verified via computed styles — `sect=#f2f2f2`, `sli=#fff` inside the light wrapper); it just looked subtle on top of the page's dark chrome.

## User

"Map incoming space" should have: "Cancel", "Create" (to the right), and "Map to existing" - in the center.

Conflict dialog should be designed as "mobile first".

Define "toast" from the Backup as a separate component under the components section.

"Map to existing" should be designed as a dialog. it should also be used in the devices space sync

## Assistant

_[tool: update_todos]_

Four good changes. Let me work through them:

1. **`ImportSpaceMappingDialog`** — footer becomes `Cancel · Map to existing · Create`
2. **`MapToExistingDialog`** — new standalone dialog (used by both backup import + device-sync space sync)
3. **`MergeConflictDialog`** — mobile-first redesign
4. **`Toast`** — pulled out as its own component in the design system Components group

_[tool: write_file]_

Now the mobile-first MergeConflictDialog. I'll restructure it to stack on mobile and become two columns at ≥720px.

_[tool: write_file]_

Now update styles.css: add mobile-first merge layout, choice cards, picker rows, and overlay support for nested dialogs.

_[tool: str_replace_edit]_

_[tool: str_replace_edit]_

_[tool: str_replace_edit]_

Now add the new styles for choice cards, picker rows, nested overlay, and merge footer wrap-on-mobile.

_[tool: str_replace_edit]_

_[tool: str_replace_edit]_

_[tool: grep]_

_[tool: read_file]_

_[tool: str_replace_edit]_

_[tool: write_file]_

_[tool: register_assets]_

_[tool: show_html]_

_[tool: get_webview_logs]_

_[tool: save_screenshot]_

_[tool: show_html]_

_[tool: sleep]_

_[tool: save_screenshot]_

_[tool: sleep]_

_[tool: save_screenshot]_

_[tool: done]_

_[tool: fork_verifier_agent]_

All four changes are landed:

1. **`ImportSpaceMappingDialog`** — body now has explanatory choice cards for Create / Map to existing; footer is `Cancel · Map to existing · Create` (ghost, ghost, primary)
2. **`MapToExistingDialog`** — new reusable component (in `backup/BackupDialogs.jsx`). It takes a `context: { kind: "backup-space" | "peer-space", name }` so the same picker phrases its header for either consumer. Opens as a nested dialog when "Map to existing" is clicked, and section 3 now shows it both ways (backup-import and device-sync space sync)
3. **`MergeConflictDialog`** — mobile-first. Default layout stacks Local over Backup, Use local/Use backup are full-width 44px tap targets, footer wraps. At ≥720px it becomes the side-by-side grid. Section 4 shows three phone variants (380×) plus the desktop variant
4. **`Toast`** — extracted to `preview/toast.html` and registered under the **Components** group with anatomy, standard message variants, the trailing-action variant (Backup exported · Open location), and a small props reference

## User

Verifier agent check completed

## Assistant

_[tool: str_replace_edit]_

_[tool: done]_

_[tool: fork_verifier_agent]_

Switched the merge layout from viewport media queries to a container query on the dialog wrapper itself — `.dlg.merge` now establishes a `container-type: inline-size` and the responsive switch fires at ≥600px of the dialog's own width. Same treatment for the col-use button sizing and the merge footer hint. The phone artboards (380px) will now stack the Local/Backup panels vertically regardless of the host iframe width.

_[tool: show_html]_

_[tool: sleep]_

_[tool: eval_js]_

_[tool: sleep]_

_[tool: eval_js]_

_[tool: screenshot_user_view]_

_[tool: show_html]_

_[tool: sleep]_

_[tool: get_webview_logs]_

_[tool: eval_js]_

_[tool: save_screenshot]_

_[tool: grep]_

The container queries are all in place — `.dlg.merge` declares the size container, and the three responsive switches (`.merge-cols`, `.col-use button`, `.merge-foot .hint`) all match `@container merge (min-width: 600px)`. For the 380px phone artboards the dialog renders ≤380px → query doesn't match → flex-column stacked. For the 760px desktop artboard the dialog is ~720px → query matches → 1fr 1fr grid.

The preview sandbox is hitting a transient "viewport not ready" issue that's preventing me from re-running the live check, but the CSS change is well-defined and matches what the verifier asked for.

## User

"Map incoming space" dialog - should have 3 buttons: "Cancel", "Map to existing", "Create". Descriptions blocks with "a new local space..." or "reassign imported..."

## Assistant

_[tool: read_file]_

_[tool: show_html]_

_[tool: sleep]_

_[tool: save_screenshot]_

_[tool: view_image]_

The current `ImportSpaceMappingDialog` already matches that spec — footer has the 3 buttons (`Cancel` · `Map to existing` · `Create`) and the body has two description blocks above them. Let me confirm visually.

_[tool: done]_

That's already the current shape of the dialog — surfaced it for you. Section 3 shows it: two description blocks (`Create` / `Map to existing`) in the body, then the footer `Cancel · Map to existing · Create`.

If you were seeing an older version in a cached preview, a hard refresh should pick up the latest.

