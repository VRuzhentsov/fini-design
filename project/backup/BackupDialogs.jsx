/* BackupDialogs.jsx — Export checklist + Import space mapping + MapToExisting. */

const { useState: useState_b, useMemo: useMemo_b } = React;

/* ============================================================
   ExportSpacesDialog
   ============================================================ */
function ExportSpacesDialog({ spaces, onCancel, onExport, today }) {
  const [picked, setPicked] = useState_b({});
  const selectedIds = Object.keys(picked).filter(id => picked[id]);
  const canExport = selectedIds.length > 0;
  const filename = `fini-backup-${today || isoToday()}.zip`;

  function toggle(id) { setPicked(p => ({ ...p, [id]: !p[id] })); }
  function pickAll() {
    if (selectedIds.length === spaces.length) setPicked({});
    else setPicked(Object.fromEntries(spaces.map(s => [s.id, true])));
  }

  return (
    <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="export-title">
      <div className="dlg-head">
        <div className="ttls">
          <h3 id="export-title">Export backup</h3>
          <p className="sub">Pick the spaces to include. The backup contains every quest in those spaces — active, completed, and abandoned — plus their quest series.</p>
        </div>
      </div>

      <div className="stack" style={{gap:6}}>
        <div className="row" style={{justifyContent:"space-between"}}>
          <span className="muted">Spaces</span>
          <button className="b-btn xs ghost" onClick={pickAll}>
            {selectedIds.length === spaces.length ? "Clear all" : "Select all"}
          </button>
        </div>
        <ul className="checklist" role="listbox" aria-label="Spaces to back up">
          {spaces.map(s => {
            const checked = !!picked[s.id];
            return (
              <li
                key={s.id}
                className={checked ? "selected" : ""}
                role="option" aria-selected={checked}
                onClick={() => toggle(s.id)}
              >
                <input
                  className="b-check" type="checkbox"
                  checked={checked} onChange={() => toggle(s.id)}
                  onClick={(e) => e.stopPropagation()}
                />
                <span className="swatch" style={{background: s.color || "var(--fg-5)"}}/>
                <span className="name">{s.name}</span>
                <span className="meta">{s.quests} quest{s.quests === 1 ? "" : "s"}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="warn">
        <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><circle cx="12" cy="16" r="0.6" fill="currentColor"/>
        </svg>
        <div>The backup file contains your quest data in plain SQLite. It is not password-protected — keep it somewhere safe.</div>
      </div>

      <div className="dlg-foot">
        <span className="hint">Saves as <code style={{fontFamily:"var(--font-mono)", color:"var(--fg-2)"}}>{filename}</code></span>
        <span className="spacer"/>
        <button className="b-btn ghost" onClick={onCancel}>Cancel</button>
        <button
          className="b-btn primary"
          disabled={!canExport}
          onClick={() => onExport && onExport(selectedIds)}
        >
          Export{selectedIds.length ? ` ${selectedIds.length} space${selectedIds.length === 1 ? "" : "s"}` : ""}
        </button>
      </div>
    </div>
  );
}

/* ============================================================
   ImportSpaceMappingDialog — appears for each incoming custom
   space whose ID we don't already have locally. Footer is the
   only place actions live, in this order:

     [Cancel]            [Map to existing]   [Create]
       ghost-left           ghost-center      primary-right

   Clicking "Map to existing" opens MapToExistingDialog (a
   reusable picker also used by device-sync space mapping).
   ============================================================ */
function ImportSpaceMappingDialog({ incoming, localSpaces, index, total, onResolve, onCancel }) {
  const [pickerOpen, setPickerOpen] = useState_b(false);

  function onCreate() {
    onResolve && onResolve({ mode: "create_new", existing_space_id: null });
  }
  function onMap(existingId) {
    setPickerOpen(false);
    onResolve && onResolve({ mode: "use_existing", existing_space_id: existingId });
  }

  return (
    <>
      <div className="dlg" role="dialog" aria-modal="true" aria-labelledby="import-map-title">
        <div className="dlg-head">
          <div className="ttls">
            <h3 id="import-map-title">Map incoming space</h3>
            <p className="sub">This backup contains a space you don't have locally. Create it as a new space, or merge its quests into one you already have.</p>
          </div>
          {total > 1 && (
            <div className="counter" aria-label={`${index + 1} of ${total} spaces`}>
              <strong>{index + 1}</strong>/{total}
            </div>
          )}
        </div>

        <div className="field-row">
          <span className="label">Backup space</span>
          <div className="incoming">
            <span className="swatch" style={{background: incoming.color || "var(--fg-5)"}}/>
            <span className="nm">{incoming.name}</span>
            <span className="id" title={incoming.id}>{shortId(incoming.id)}</span>
          </div>
        </div>

        <div className="stack" style={{gap: 8}}>
          <div className="choice-card">
            <div className="choice-card-ic primary">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
            </div>
            <div>
              <div className="choice-card-t">Create</div>
              <div className="choice-card-d">A new local space <strong>{incoming.name}</strong> is created using the backup's ID. Quests and series keep their IDs.</div>
            </div>
          </div>
          <div className="choice-card">
            <div className="choice-card-ic">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12h18M14 5l7 7-7 7"/>
              </svg>
            </div>
            <div>
              <div className="choice-card-t">Map to existing</div>
              <div className="choice-card-d">Reassign imported quests and series to a local space you already have.</div>
            </div>
          </div>
        </div>

        <div className="dlg-foot map-foot">
          <button className="b-btn ghost" onClick={onCancel}>Cancel</button>
          <span className="spacer"/>
          <button className="b-btn" onClick={() => setPickerOpen(true)}>Map to existing</button>
          <button className="b-btn primary" onClick={onCreate}>Create</button>
        </div>
      </div>

      {pickerOpen && (
        <MapToExistingDialog
          context={{ kind: "backup-space", name: incoming.name }}
          spaces={localSpaces}
          onCancel={() => setPickerOpen(false)}
          onConfirm={onMap}
        />
      )}
    </>
  );
}

/* ============================================================
   MapToExistingDialog — REUSABLE space picker.

   Used by:
     - Backup import (when "Map to existing" is chosen)
     - Device-sync space mapping (when an incoming peer space
       needs to be linked into a local custom space)

   Props:
     context: { kind: "backup-space" | "peer-space", name }
       — used to phrase the header copy correctly
     spaces:  local custom spaces selectable as the target
     onCancel(): close without picking
     onConfirm(spaceId): user picked this local space
   ============================================================ */
function MapToExistingDialog({ context, spaces, onCancel, onConfirm }) {
  const [selectedId, setSelectedId] = useState_b("");
  const canMap = !!selectedId;

  const blurb = useMemo_b(() => {
    if (context?.kind === "peer-space") {
      return `Pick the local space to keep in sync with ${context.name || "the incoming space"}.`;
    }
    return `Pick the local space to merge ${context?.name || "the incoming backup space"} into. Imported quests and series will be reassigned to it.`;
  }, [context?.kind, context?.name]);

  return (
    <div className="dlg-overlay nested">
      <div className="dlg dlg-picker" role="dialog" aria-modal="true" aria-labelledby="map-existing-title">
        <div className="dlg-head">
          <div className="ttls">
            <h3 id="map-existing-title">Map to existing space</h3>
            <p className="sub">{blurb}</p>
          </div>
        </div>

        <ul className="space-picker" role="listbox" aria-label="Pick a local space">
          {spaces.map(s => {
            const isSel = selectedId === s.id;
            return (
              <li
                key={s.id}
                role="option" aria-selected={isSel}
                className={`space-picker-row ${isSel ? "selected" : ""}`}
                onClick={() => setSelectedId(s.id)}
              >
                <span className="swatch" style={{background: s.color || "var(--fg-5)"}}/>
                <span className="info">
                  <span className="nm">{s.name}</span>
                  <span className="id" title={s.id}>{shortId(s.id)}</span>
                </span>
                <span className="radio" aria-hidden="true">
                  <span className="radio-inner"/>
                </span>
              </li>
            );
          })}
          {spaces.length === 0 && (
            <li className="space-picker-empty">No local custom spaces yet.</li>
          )}
        </ul>

        <div className="dlg-foot">
          <button className="b-btn ghost" onClick={onCancel}>Cancel</button>
          <span className="spacer"/>
          <button
            className="b-btn primary"
            disabled={!canMap}
            onClick={() => onConfirm && onConfirm(selectedId)}
          >
            Map{selectedId ? ` to ${spaces.find(s => s.id === selectedId)?.name}` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Helpers ---------- */
function isoToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function shortId(id) {
  if (!id) return "";
  if (id.length <= 8) return id;
  return id.slice(0, 6) + "…" + id.slice(-2);
}

Object.assign(window, { ExportSpacesDialog, ImportSpaceMappingDialog, MapToExistingDialog, isoToday, shortId });
