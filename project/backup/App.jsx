/* App.jsx — Backup feature design canvas.
 *
 * Composes every state of the new components into one reviewable canvas:
 *   1. Settings entry (Backup section)
 *   2. Export space checklist dialog (no spaces selected → some selected)
 *   3. Native save sheet (illustrative — Tauri uses platform-native)
 *   4. Import space-mapping dialog (device-sync style)
 *   5. MergeConflictDialog — fresh, mid-resolution, with details expanded
 *   6. Toasts: Backup exported (with Open location) · Backup imported
 *   7. Backup file format (zip + manifest)
 *   8. CLI states
 *   9. Interactive end-to-end demo (phone-width Settings → Export → Import)
 */

const { useState: useS, useEffect: useE } = React;

/* ------------------------------------------------------------------ */
/* Sample data                                                         */
/* ------------------------------------------------------------------ */

const BUILTIN_IDS = new Set(["1", "2", "3"]);

const SPACES = [
  { id: "1",                        name: "Personal",     color: "var(--space-color-personal)", builtin: true,  quests: 14 },
  { id: "2",                        name: "Family",       color: "var(--space-color-family)",   builtin: true,  quests: 6  },
  { id: "3",                        name: "Work",         color: "var(--space-color-work)",     builtin: true,  quests: 22 },
  { id: "c9c0b5e1-7b3a-4d1e-9f6c", name: "Side projects", color: "#0aa07d",                      builtin: false, quests: 11 },
  { id: "c1f47d40-9aa8-4f53-8c12", name: "Book club",     color: "#7b5cff",                      builtin: false, quests: 4  },
];

/* Pretend the backup file we're importing has these spaces (a mix of
 * built-ins and custom). Mapping dialog will only ever appear for the
 * custom one whose ID we don't already have. */
const BACKUP_SPACES = [
  { id: "1",                        name: "Personal",     color: "var(--space-color-personal)", builtin: true  },
  { id: "3",                        name: "Work",         color: "var(--space-color-work)",     builtin: true  },
  { id: "c9c0b5e1-7b3a-4d1e-9f6c", name: "Side projects", color: "#0aa07d",                      builtin: false }, // matches local
  { id: "f7a23b91-04d2-4e88-bbc0", name: "Reading list",  color: "#e36a8a",                      builtin: false }, // NEW
];

/* Three sample conflicts to drive the MergeConflictDialog. */
const SAMPLE_CONFLICTS = [
  {
    id: "q-2f3a",
    kind: "Quest",
    title: "Ship MVP to Linux flatpak",
    local: {
      summary: (
        <>
          <div className="item-title">Ship MVP to Linux flatpak</div>
          <div className="item-desc">Verify the manifest, push to flathub, tag <code style={{fontFamily:"var(--font-mono)"}}>v0.4.2</code>.</div>
        </>
      ),
      meta: [
        { label: "Space",    value: "Work" },
        { label: "Status",   value: "active" },
        { label: "Due",      value: "May 21, 09:00", diff: true },
        { label: "Updated",  value: "Today, 14:08" },
      ],
      details:
`title:       Ship MVP to Linux flatpak
description: Verify the manifest, push to flathub, tag v0.4.2.
space_id:    3
status:      active
due:         2026-05-21
due_time:    09:00
priority:    high
updated_at:  2026-05-21T14:08:11Z`,
    },
    backup: {
      summary: (
        <>
          <div className="item-title">Ship MVP to Linux flatpak</div>
          <div className="item-desc">Verify the manifest, push to flathub, tag <code style={{fontFamily:"var(--font-mono)"}}>v0.4.2</code>. Remember to update the .desktop file.</div>
        </>
      ),
      meta: [
        { label: "Space",    value: "Work" },
        { label: "Status",   value: "active" },
        { label: "Due",      value: "May 23, 09:00", diff: true },
        { label: "Updated",  value: "Yesterday, 22:14" },
      ],
      details:
`title:       Ship MVP to Linux flatpak
description: Verify the manifest, push to flathub, tag v0.4.2.
             Remember to update the .desktop file.
space_id:    3
status:      active
due:         2026-05-23
due_time:    09:00
priority:    high
updated_at:  2026-05-20T22:14:50Z`,
    },
  },
  {
    id: "q-7d1c",
    kind: "Quest",
    title: "Morning walk",
    local: {
      summary: (
        <>
          <div className="item-title">Morning walk</div>
          <div className="item-desc">30 min, before coffee.</div>
        </>
      ),
      meta: [
        { label: "Status",  value: "active", diff: true },
        { label: "Series",  value: "Daily 07:00" },
      ],
      details:
`title:    Morning walk
status:   active
series:   daily-morning-walk
notes:    30 min, before coffee.`,
    },
    backup: {
      summary: (
        <>
          <div className="item-title">Morning walk</div>
          <div className="item-desc">30 min, before coffee.</div>
        </>
      ),
      meta: [
        { label: "Status",  value: "abandoned", diff: true },
        { label: "Series",  value: "Daily 07:00" },
      ],
      details:
`title:    Morning walk
status:   abandoned
series:   daily-morning-walk
notes:    30 min, before coffee.
closed:   2026-05-18T07:22Z`,
    },
  },
  {
    id: "qs-08b2",
    kind: "Quest series",
    title: "Pay rent",
    local: {
      summary: (
        <>
          <div className="item-title">Pay rent</div>
          <div className="item-desc">Repeats on the 1st of every month.</div>
        </>
      ),
      meta: [
        { label: "Rule",   value: "monthly · day 1", diff: true },
        { label: "Time",   value: "09:00" },
      ],
      details:
`title:   Pay rent
rule:    FREQ=MONTHLY;BYMONTHDAY=1
time:    09:00
space:   Personal`,
    },
    backup: {
      summary: (
        <>
          <div className="item-title">Pay rent</div>
          <div className="item-desc">Repeats on the 28th of every month.</div>
        </>
      ),
      meta: [
        { label: "Rule",   value: "monthly · day 28", diff: true },
        { label: "Time",   value: "09:00" },
      ],
      details:
`title:   Pay rent
rule:    FREQ=MONTHLY;BYMONTHDAY=28
time:    09:00
space:   Personal`,
    },
  },
];

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

function BackupSection({ onExport, onImport }) {
  return (
    <section className="sect">
      <h2>Backup</h2>
      <p className="help">Save your spaces and quests to a portable file, or restore from one.</p>
      <ul className="slg">
        <button className="sli" onClick={onExport}>
          <span className="lead">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12"/><path d="M7 10l5 5 5-5"/>
              <path d="M5 21h14"/>
            </svg>
          </span>
          <span className="body">
            Export backup
            <span className="desc">Saves a <code style={{fontFamily:"var(--font-mono)"}}>.zip</code> with quests and quest series for the spaces you pick.</span>
          </span>
          <span className="chev">›</span>
        </button>
        <button className="sli" onClick={onImport}>
          <span className="lead">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21V9"/><path d="M7 14l5-5 5 5"/>
              <path d="M5 3h14"/>
            </svg>
          </span>
          <span className="body">
            Import backup
            <span className="desc">Restore from a <code style={{fontFamily:"var(--font-mono)"}}>.zip</code>. Conflicts will ask before overwriting.</span>
          </span>
          <span className="chev">›</span>
        </button>
      </ul>
    </section>
  );
}

function Toast({ message, action, onAction }) {
  return (
    <div className="toast-host">
      <span>{message}</span>
      {action && (
        <button className="toast-action" onClick={onAction}>{action}</button>
      )}
    </div>
  );
}

function NativeSaveSheetMock({ filename }) {
  return (
    <div className="save-sheet">
      <div className="ss-head">
        <span className="ttl">Save backup as…</span>
        <span className="crumbs">~/Documents/fini ›</span>
      </div>
      <div className="ss-body">
        <div className="ss-files">
          {["fini-backup-2026-05-04.zip","photos","notes","invoices","2025-archive.zip","talks.pdf","resume.docx","old.sqlite"].map((n, i) => (
            <div key={i} className="f">
              <span className="ic"/>
              <span style={{maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"}}>{n}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="filename-row">
        <label>Save as</label>
        <input defaultValue={filename} />
        <span className="ext-pill">.zip</span>
      </div>
      <div className="ss-foot">
        <button className="b-btn ghost">Cancel</button>
        <button className="b-btn primary">Save</button>
      </div>
    </div>
  );
}

function ZipDiagram() {
  return (
    <div className="zip-diagram">
      <div className="zip-row head">
        <span className="ic">ZIP</span>
        <span className="nm">fini-backup-2026-05-21.zip</span>
        <span className="sz">86 KB</span>
      </div>
      <div className="zip-children">
        <div className="zip-row">
          <span className="ic">{}</span>
          <span className="nm">manifest.json</span>
          <span className="sz">412 B</span>
        </div>
        <div className="zip-row">
          <span className="ic">DB</span>
          <span className="nm">fini-backup.sqlite</span>
          <span className="sz">84 KB</span>
        </div>
      </div>
      <p className="help">
        Exactly two files. Any zip missing either, or containing other entries the importer doesn't expect, is rejected — same for non-zip files, raw <code style={{fontFamily:"var(--font-mono)"}}>.sqlite</code>, or JSON backups from older builds.
      </p>
    </div>
  );
}

function ManifestPreview() {
  const json =
`{
  "format":      "fini-backup",
  "version":     1,
  "app_version": "0.4.2",
  "exported_at": "2026-05-21T14:08:11Z",
  "domains":     ["spaces", "quest_series", "quests"],
  "spaces": [
    { "id": "1",        "name": "Personal" },
    { "id": "3",        "name": "Work" },
    { "id": "c9c0b5e1", "name": "Side projects" }
  ],
  "counts": {
    "spaces":       3,
    "quest_series": 4,
    "quests":       47
  }
}`;
  // very small token highlighter so it stays in tone with rest of UI
  const colored = json
    .replace(/"([^"]+)":/g, '"<span class="k">$1</span>":')
    .replace(/: "([^"]+)"/g, ': "<span class="s">$1</span>"')
    .replace(/: (\d+)/g, ': <span class="n">$1</span>');
  return <pre className="manifest" dangerouslySetInnerHTML={{__html: colored}}/>;
}

function CLIPanel({ variant }) {
  if (variant === "export-ok") {
    return (
      <div className="cli">
        <div className="ln"><span className="prompt">$</span><span className="cmd">fini backup export <span className="flag">--path</span> <span className="val">./fini-backup-2026-05-21.zip</span> <span className="flag">--space-id</span> <span className="val">1</span> <span className="flag">--space-id</span> <span className="val">3</span></span></div>
        <div className="out"><span className="dim">›</span> selecting 2 spaces (Personal, Work)</div>
        <div className="out"><span className="dim">›</span> writing fini-backup.sqlite (84 KB)</div>
        <div className="out"><span className="dim">›</span> writing manifest.json</div>
        <div className="out"><span className="ok">✓</span> exported 47 quests · 4 series · 2 spaces</div>
        <div className="out dim">→ ./fini-backup-2026-05-21.zip</div>

        <div style={{height: 6}}/>
        <div className="ln"><span className="prompt">$</span><span className="cmd">fini backup export <span className="flag">--path</span> <span className="val">./full.zip</span> <span className="flag">--all-spaces</span></span></div>
        <div className="out"><span className="ok">✓</span> exported 5 spaces · 57 quests · 6 series</div>
      </div>
    );
  }
  if (variant === "export-err") {
    return (
      <div className="cli">
        <div className="ln"><span className="prompt">$</span><span className="cmd">fini backup export <span className="flag">--path</span> <span className="val">./out.zip</span></span></div>
        <div className="out"><span className="err">✗</span> error: must pass either <code>--space-id &lt;id&gt;</code> (one or more) or <code>--all-spaces</code></div>
        <div className="out dim">  hint: <code>fini backup export --all-spaces --path ./out.zip</code></div>
      </div>
    );
  }
  if (variant === "import-ok") {
    return (
      <div className="cli">
        <div className="ln"><span className="prompt">$</span><span className="cmd">fini backup import <span className="flag">--path</span> <span className="val">./fini-backup-2026-05-21.zip</span></span></div>
        <div className="out"><span className="dim">›</span> verifying zip…           <span className="ok">ok</span></div>
        <div className="out"><span className="dim">›</span> verifying manifest…      <span className="ok">v1</span></div>
        <div className="out"><span className="dim">›</span> verifying schema…        <span className="ok">ok</span></div>
        <div className="out"><span className="dim">›</span> preflight conflicts…     <span className="ok">none</span></div>
        <div className="out"><span className="dim">›</span> applying in 1 transaction…</div>
        <div className="out"><span className="ok">✓</span> imported 2 spaces · 4 series · 47 quests</div>
      </div>
    );
  }
  if (variant === "import-conflict") {
    return (
      <div className="cli">
        <div className="ln"><span className="prompt">$</span><span className="cmd">fini backup import <span className="flag">--path</span> <span className="val">./fini-backup-2026-05-21.zip</span></span></div>
        <div className="out"><span className="dim">›</span> verifying zip…           <span className="ok">ok</span></div>
        <div className="out"><span className="dim">›</span> preflight conflicts…     <span className="warn-c">3 found</span></div>
        <div className="out"><span className="err">✗</span> aborted: 3 conflicts. Pass <code>--force</code> to use backup versions, or resolve in the app.</div>
        <div className="out dim">     quests:        q-2f3a, q-7d1c</div>
        <div className="out dim">     quest_series:  qs-08b2</div>

        <div style={{height: 6}}/>
        <div className="ln"><span className="prompt">$</span><span className="cmd">fini backup import <span className="flag">--path</span> <span className="val">./fini-backup-2026-05-21.zip</span> <span className="flag">--force</span></span></div>
        <div className="out"><span className="warn-c">⚠</span> --force: overwriting 3 local records with backup versions</div>
        <div className="out"><span className="ok">✓</span> imported 2 spaces · 4 series · 47 quests <span className="dim">(3 overwritten)</span></div>
      </div>
    );
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Interactive end-to-end demo                                         */
/* ------------------------------------------------------------------ */

function InteractiveDemo() {
  const [mode, setMode] = useS("idle"); // idle | export | save | imported | importMapping | importConflicts
  const [toast, setToast] = useS(null);
  const [mappingIdx, setMappingIdx] = useS(0);

  useE(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const incomingCustomNeedingMap = BACKUP_SPACES.filter(s => !s.builtin && !SPACES.some(ls => ls.id === s.id));

  function startExport() { setMode("export"); }
  function onExportConfirm(selectedIds) {
    setMode("save");
    setTimeout(() => {
      setMode("idle");
      setToast({ msg: "Backup exported", action: "Open location" });
    }, 950);
  }
  function startImport() {
    if (incomingCustomNeedingMap.length > 0) {
      setMappingIdx(0);
      setMode("importMapping");
    } else {
      setMode("importConflicts");
    }
  }
  function onMapResolve() {
    if (mappingIdx + 1 < incomingCustomNeedingMap.length) {
      setMappingIdx(mappingIdx + 1);
    } else {
      setMode("importConflicts");
    }
  }
  function onApplyConflicts() {
    setMode("idle");
    setToast({ msg: "Backup imported" });
  }

  return (
    <div className="dlg-host" style={{padding:0, background:"var(--color-page-bg)", height:"100%"}}>
      <div className="settings-shell">
        <SectFakeHeader title="Settings"/>
        <div className="sect" style={{flexDirection:"row", alignItems:"center", gap:10, padding:"10px 12px"}}>
          <span className="muted" style={{flex:1}}>Try the full flow ↓</span>
          <button className="b-btn xs ghost" onClick={() => { setMode("idle"); setToast(null); }}>Reset</button>
        </div>
        <BackupSection onExport={startExport} onImport={startImport}/>
        <FakeOtherSection/>
      </div>

      {(mode === "export" || mode === "save" || mode === "importMapping" || mode === "importConflicts") && (
        <div style={{position:"absolute", inset:0, background:"rgba(0,0,0,0.45)", display:"flex", alignItems:"center", justifyContent:"center", padding:16, zIndex:5}}>
          {mode === "export" && (
            <ExportSpacesDialog
              spaces={SPACES}
              onCancel={() => setMode("idle")}
              onExport={onExportConfirm}
              today="2026-05-21"
            />
          )}
          {mode === "save" && (
            <NativeSaveSheetMock filename="fini-backup-2026-05-21.zip"/>
          )}
          {mode === "importMapping" && (
            <ImportSpaceMappingDialog
              incoming={incomingCustomNeedingMap[mappingIdx]}
              localSpaces={SPACES.filter(s => !s.builtin)}
              index={mappingIdx}
              total={incomingCustomNeedingMap.length}
              onResolve={onMapResolve}
              onCancel={() => setMode("idle")}
            />
          )}
          {mode === "importConflicts" && (
            <MergeConflictDialog
              conflicts={SAMPLE_CONFLICTS}
              title="Resolve import conflicts"
              subtitle="Pick which version of each item to keep. Local is your current app; Backup is what's in the file."
              onApply={onApplyConflicts}
              onCancel={() => setMode("idle")}
            />
          )}
        </div>
      )}

      {toast && <Toast message={toast.msg} action={toast.action} onAction={() => setToast(null)}/>}
    </div>
  );
}

function SectFakeHeader({ title }) {
  return (
    <div style={{
      padding: "4px 4px 0",
      display: "flex", alignItems: "center", justifyContent: "space-between"
    }}>
      <h2 style={{margin:0, fontSize: 18, fontWeight: 600, color: "var(--fg-1)"}}>{title}</h2>
    </div>
  );
}
function FakeOtherSection() {
  return (
    <section className="sect">
      <h2>Spaces</h2>
      <ul className="slg">
        <li className="sli" style={{cursor:"default"}}>
          <span className="lead"><span style={{width:10, height:10, borderRadius:999, background:"var(--space-color-personal)"}}/></span>
          <span className="body">Personal</span>
          <span className="chev">›</span>
        </li>
        <li className="sli" style={{cursor:"default"}}>
          <span className="lead"><span style={{width:10, height:10, borderRadius:999, background:"var(--space-color-work)"}}/></span>
          <span className="body">Work</span>
          <span className="chev">›</span>
        </li>
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Static states for design-canvas artboards                           */
/* ------------------------------------------------------------------ */

function StaticSettings() {
  return (
    <div className="settings-shell">
      <SectFakeHeader title="Settings"/>
      <BackupSection/>
    </div>
  );
}

function StaticExportEmpty() {
  return (
    <div className="dlg-host shaded center">
      <StaticExportDialog selected={[]}/>
    </div>
  );
}
function StaticExportSelected() {
  return (
    <div className="dlg-host shaded center">
      <StaticExportDialog selected={["1","3","c9c0b5e1-7b3a-4d1e-9f6c"]}/>
    </div>
  );
}
function StaticExportDialog({ selected }) {
  const sel = new Set(selected);
  const canExport = selected.length > 0;
  return (
    <div className="dlg" role="dialog" aria-modal="true">
      <div className="dlg-head">
        <div className="ttls">
          <h3>Export backup</h3>
          <p className="sub">Pick the spaces to include. The backup contains every quest in those spaces — active, completed, and abandoned — plus their quest series.</p>
        </div>
      </div>
      <div className="stack" style={{gap:6}}>
        <div className="row" style={{justifyContent:"space-between"}}>
          <span className="muted">Spaces</span>
          <button className="b-btn xs ghost">Select all</button>
        </div>
        <ul className="checklist">
          {SPACES.map(s => {
            const c = sel.has(s.id);
            return (
              <li key={s.id} className={c ? "selected" : ""}>
                <input className="b-check" type="checkbox" checked={c} readOnly/>
                <span className="swatch" style={{background: s.color}}/>
                <span className="name">{s.name}</span>
                <span className="meta">{s.quests} quest{s.quests === 1 ? "" : "s"}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="warn">
        <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><circle cx="12" cy="16" r="0.6" fill="currentColor"/>
        </svg>
        <div>The backup file contains your quest data in plain SQLite. It is not password-protected — keep it somewhere safe.</div>
      </div>
      <div className="dlg-foot">
        <span className="hint">Saves as <code style={{fontFamily:"var(--font-mono)", color:"var(--fg-2)"}}>fini-backup-2026-05-21.zip</code></span>
        <span className="spacer"/>
        <button className="b-btn ghost">Cancel</button>
        <button className="b-btn primary" disabled={!canExport}>
          Export{selected.length ? ` ${selected.length} space${selected.length === 1 ? "" : "s"}` : ""}
        </button>
      </div>
    </div>
  );
}

function StaticImportMapping() {
  return (
    <div className="dlg-host shaded center">
      <ImportSpaceMappingDialog
        incoming={{ id: "f7a23b91-04d2-4e88-bbc0", name: "Reading list", color: "#e36a8a" }}
        localSpaces={SPACES.filter(s => !s.builtin)}
        index={0}
        total={1}
        onResolve={() => {}}
        onCancel={() => {}}
      />
    </div>
  );
}

/* Static MapToExisting (the second-level picker dialog). We host it in
 * its own dlg-host so the parent backdrop is implied. */
function StaticMapToExistingBackup() {
  return (
    <div className="dlg-host shaded center">
      <MapToExistingDialog
        context={{ kind: "backup-space", name: "Reading list" }}
        spaces={SPACES.filter(s => !s.builtin)}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    </div>
  );
}
function StaticMapToExistingDeviceSync() {
  return (
    <div className="dlg-host shaded center">
      <MapToExistingDialog
        context={{ kind: "peer-space", name: "Reading list (Pixel 8)" }}
        spaces={SPACES.filter(s => !s.builtin)}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    </div>
  );
}

function StaticMergeFresh() {
  return (
    <div className="dlg-host shaded center" style={{padding: 18}}>
      <MergeConflictDialog
        conflicts={SAMPLE_CONFLICTS}
        title="Resolve import conflicts"
        subtitle="Pick which version of each item to keep."
        onApply={() => {}}
        onCancel={() => {}}
      />
    </div>
  );
}
function StaticMergeMid() {
  // simulated 1 of 3 resolved
  return (
    <div className="dlg-host shaded center" style={{padding: 18}}>
      <PrefilledMerge resolved={{ "q-2f3a": "backup" }} startIndex={1}/>
    </div>
  );
}
function StaticMergeWithDetails() {
  return (
    <div className="dlg-host shaded center" style={{padding: 18}}>
      <PrefilledMerge resolved={{ "q-2f3a": "backup", "qs-08b2": "local" }} startIndex={1} showAll/>
    </div>
  );
}

/* Helper wrapper that pre-fills resolutions for the static artboards. */
function PrefilledMerge({ resolved, startIndex, showAll }) {
  // small adapter so we can show a non-trivial state without driving it.
  const [r, setR] = useS(resolved || {});
  const [i, setI] = useS(startIndex || 0);
  const [sL, setSL] = useS(showAll ? {[SAMPLE_CONFLICTS[startIndex || 0].id]: true} : {});
  const [sB, setSB] = useS(showAll ? {[SAMPLE_CONFLICTS[startIndex || 0].id]: true} : {});

  const total = SAMPLE_CONFLICTS.length;
  const resolvedCount = Object.keys(r).length;
  const current = SAMPLE_CONFLICTS[i];
  const choice = r[current.id];
  const allResolved = resolvedCount === total;

  return (
    <div className="dlg merge">
      <div className="dlg-head">
        <div className="ttls">
          <div className="row" style={{gap:8, marginBottom:4}}>
            <span className={`kind-pill ${current.kind === "Quest series" ? "series" : "quest"}`}>
              <span className="dot"/>{current.kind}
            </span>
          </div>
          <h3>{current.title}</h3>
          <p className="sub">Pick which version of each item to keep. Local is your current app; Backup is what's in the file.</p>
        </div>
        <div className="counter"><strong>{resolvedCount}</strong>/{total}</div>
      </div>
      <div className="merge-cols">
        <ConflictColumn side="local"  column={current.local}  selected={choice === "local"}  onUse={() => setR({...r, [current.id]: "local"})}  onCopy={() => {}} onShow={() => setSL(s => ({...s, [current.id]: !s[current.id]}))} showing={!!sL[current.id]}/>
        <ConflictColumn side="backup" column={current.backup} selected={choice === "backup"} onUse={() => setR({...r, [current.id]: "backup"})} onCopy={() => {}} onShow={() => setSB(s => ({...s, [current.id]: !s[current.id]}))} showing={!!sB[current.id]}/>
      </div>
      <div className="dlg-foot">
        <div className="wizard-nav">
          <button disabled={i === 0} onClick={() => setI(Math.max(0, i-1))}>‹</button>
          <span className="pgnum">{i + 1} of {total}</span>
          <button disabled={i === total-1} onClick={() => setI(Math.min(total-1, i+1))}>›</button>
        </div>
        <span className="spacer"/>
        {!allResolved && <span className="hint">{total - resolvedCount} remaining</span>}
        <button className="b-btn ghost">Cancel</button>
        <button className="b-btn primary" disabled={!allResolved}>Apply {allResolved ? `${total} resolutions` : ""}</button>
      </div>
    </div>
  );
}

function StaticToastExported() {
  return (
    <div className="dlg-host" style={{padding:0, alignItems:"flex-end", justifyContent:"center", height:"100%"}}>
      <div style={{flex:1}}/>
      <div style={{paddingBottom: 24}}>
        <div className="toast-host" style={{position:"static", transform:"none"}}>
          <span>Backup exported</span>
          <button className="toast-action">Open location</button>
        </div>
      </div>
    </div>
  );
}
function StaticToastImported() {
  return (
    <div className="dlg-host" style={{padding:0, alignItems:"flex-end", justifyContent:"center", height:"100%"}}>
      <div style={{flex:1}}/>
      <div style={{paddingBottom: 24}}>
        <div className="toast-host" style={{position:"static", transform:"none"}}>
          <span>Backup imported</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Root — design canvas with all sections                              */
/* ------------------------------------------------------------------ */

function App() {
  return (
    <div className="page">
      <header className="page-head">
        <div className="page-head-inner">
          <h1>Backup — issue #28</h1>
          <p>New components for portable backup import/export. Each block shows one state of one of the new pieces.</p>
        </div>
      </header>

      <Section
        n="1" id="entry"
        title="Settings entry"
        subtitle="Backup section sits inside Settings using the existing SettingsListGroup / SettingsListItem pattern."
      >
        <Frame label="Backup section (light)" w={380} h={420}>
          <div data-theme="light" style={{height:"100%"}}><StaticSettings/></div>
        </Frame>
        <Frame label="Backup section (dark)" w={380} h={420}>
          <div data-theme="dark" style={{height:"100%"}}><StaticSettings/></div>
        </Frame>
      </Section>

      <Section
        n="2" id="export"
        title="Export backup"
        subtitle="Space checklist · default empty · disabled until ≥1 selected · saves to a native file picker."
      >
        <Frame label="Checklist · default (nothing selected)" w={460} h={520}><StaticExportEmpty/></Frame>
        <Frame label="Checklist · 3 selected" w={460} h={520}><StaticExportSelected/></Frame>
        <Frame label="Platform save sheet (illustrative)" w={500} h={520}>
          <div className="dlg-host shaded center"><NativeSaveSheetMock filename="fini-backup-2026-05-21.zip"/></div>
        </Frame>
        <Frame label="Toast · Backup exported" w={380} h={220}><StaticToastExported/></Frame>
      </Section>

      <Section
        n="3" id="import-map"
        title="Import · space mapping"
        subtitle="Built-in spaces are auto-mapped. Existing custom IDs reuse themselves. Only NEW custom space IDs raise this dialog. Footer order: Cancel · Map to existing · Create."
      >
        <Frame label="Step 1 · Mapping dialog (single)" w={460} h={560}><StaticImportMapping/></Frame>
        <Frame label="Step 1 · Mapping dialog · 1 of 2" w={460} h={560}>
          <div className="dlg-host shaded center">
            <ImportSpaceMappingDialog
              incoming={{ id: "f7a23b91-04d2-4e88-bbc0", name: "Reading list", color: "#e36a8a" }}
              localSpaces={SPACES.filter(s => !s.builtin)}
              index={0} total={2}
              onResolve={() => {}} onCancel={() => {}}
            />
          </div>
        </Frame>
        <Frame label="Step 2 · MapToExistingDialog (from backup import)" w={460} h={520}><StaticMapToExistingBackup/></Frame>
        <Frame label="Reuse · MapToExistingDialog (from device-sync space mapping)" w={460} h={520}><StaticMapToExistingDeviceSync/></Frame>
      </Section>

      <Section
        n="4" id="merge"
        title="MergeConflictDialog · mobile-first"
        subtitle="Generic component — backup is the first consumer. Phone view stacks the two panels; tablet/desktop view sits them side-by-side. Each panel owns its Use local / Use backup as the lowest action, with Copy and Show above. Apply enabled only once every conflict has a choice."
      >
        <Frame label="Phone · fresh · 0/3" w={380} h={780}><StaticMergeFresh/></Frame>
        <Frame label="Phone · Local selected · 1/3" w={380} h={780}><StaticMergeMid/></Frame>
        <Frame label="Phone · details expanded via Show" w={380} h={900}><StaticMergeWithDetails/></Frame>
        <Frame label="Desktop · side-by-side (≥720px)" w={760} h={560} wide><StaticMergeFresh/></Frame>
      </Section>

      <Section
        n="5" id="format"
        title="Backup file format"
        subtitle="Strict v1 format. Importer rejects anything else."
      >
        <Frame label="zip · exactly 2 entries" w={420} h={300}>
          <div style={{height:"100%", padding:14, background:"var(--color-page-bg)", boxSizing:"border-box"}}><ZipDiagram/></div>
        </Frame>
        <Frame label="manifest.json schema" w={460} h={360}>
          <div style={{height:"100%", padding:14, background:"var(--color-page-bg)", boxSizing:"border-box"}}><ManifestPreview/></div>
        </Frame>
      </Section>

      <Section
        n="6" id="cli"
        title="CLI"
        subtitle="fini backup export requires --space-id or --all-spaces. fini backup import fails on conflicts by default; --force uses backup versions."
      >
        <Frame label="export · happy path" w={520} h={260}><CLIPanel variant="export-ok"/></Frame>
        <Frame label="export · missing space selector" w={520} h={200}><CLIPanel variant="export-err"/></Frame>
        <Frame label="import · clean" w={520} h={260}><CLIPanel variant="import-ok"/></Frame>
        <Frame label="import · conflict · --force" w={520} h={300}><CLIPanel variant="import-conflict"/></Frame>
      </Section>

      <Section
        n="7" id="demo"
        title="End-to-end flow (interactive)"
        subtitle="Click Export backup or Import backup. The import path has one new custom space (Reading list) and three item conflicts, so you'll see the mapping dialog then MergeConflictDialog."
      >
        <Frame label="Full flow" w={420} h={680}><InteractiveDemo/></Frame>
      </Section>
    </div>
  );
}

function Section({ n, id, title, subtitle, children }) {
  return (
    <section className="page-section" id={id}>
      <div className="page-section-head">
        <div className="page-section-num">{n}</div>
        <div className="page-section-meta">
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      <div className="page-section-grid">
        {children}
      </div>
    </section>
  );
}

function Frame({ label, w, h, wide, children }) {
  return (
    <figure className={`page-frame ${wide ? "wide" : ""}`} style={{width: w}}>
      <div className="page-frame-body" style={{width: w, height: h}}>
        {children}
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
