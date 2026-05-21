/* MergeConflictDialog.jsx — generic merge conflict resolver. MOBILE-FIRST.
 *
 * Layout:
 *   - <720px (phone):  one stacked column per side. Local then Backup.
 *                      Each panel has Copy/Show and "Use local" / "Use backup"
 *                      as its own lowest action.
 *   - ≥720px (tablet/desktop): the two panels sit side-by-side.
 *
 * Wizard: one conflict at a time, counter top-right, prev/next pager
 * in the footer, Apply gated until every conflict has a resolution.
 *
 * Reusable beyond Backup — the dialog only knows about a generic
 * `conflicts` array: { id, kind, title, local, backup }.
 */

const { useState: useM, useMemo: useMM } = React;

function MergeConflictDialog({ conflicts, onApply, onCancel, subtitle }) {
  const [resolutions, setResolutions] = useM({});
  const [index, setIndex] = useM(0);
  const [showLocal, setShowLocal] = useM({});
  const [showBackup, setShowBackup] = useM({});
  const [justCopied, setJustCopied] = useM(null);

  const total = conflicts.length;
  const resolvedCount = Object.keys(resolutions).length;
  const current = conflicts[index] || conflicts[0];

  if (!current) return null;

  const choice = resolutions[current.id];
  const allResolved = resolvedCount === total;

  function pick(side) {
    const next = { ...resolutions, [current.id]: side };
    setResolutions(next);
    setTimeout(() => {
      const ni = nextUnresolved(index, conflicts, next);
      if (ni !== -1) setIndex(ni);
    }, 220);
  }

  function copyCol(side) {
    const c = current[side];
    const text = `[${side === "local" ? "Local" : "Backup"}] ${current.title}\n` +
      (c.details || "") +
      (c.meta ? "\n" + c.meta.map(m => `${m.label}: ${m.value}`).join("\n") : "");
    try { navigator.clipboard?.writeText?.(text); } catch (_) {}
    setJustCopied(side);
    setTimeout(() => setJustCopied(null), 1200);
  }
  function toggleShow(side) {
    if (side === "local") setShowLocal(s => ({ ...s, [current.id]: !s[current.id] }));
    else setShowBackup(s => ({ ...s, [current.id]: !s[current.id] }));
  }

  return (
    <div className="dlg merge mobile" role="dialog" aria-modal="true" aria-labelledby="merge-title">
      <div className="dlg-head">
        <div className="ttls">
          <div className="row" style={{gap:8, marginBottom:4}}>
            <span className={`kind-pill ${current.kind === "Quest series" ? "series" : "quest"}`}>
              <span className="dot"/>{current.kind}
            </span>
          </div>
          <h3 id="merge-title">{current.title}</h3>
          {subtitle && <p className="sub">{subtitle}</p>}
        </div>
        <div className="counter" aria-label={`${resolvedCount} of ${total} resolved`}>
          <strong>{resolvedCount}</strong>/{total}
        </div>
      </div>

      <div className="merge-cols">
        <ConflictColumn
          side="local"
          column={current.local}
          selected={choice === "local"}
          onUse={() => pick("local")}
          onCopy={() => copyCol("local")}
          onShow={() => toggleShow("local")}
          showing={!!showLocal[current.id]}
          copied={justCopied === "local"}
        />
        <ConflictColumn
          side="backup"
          column={current.backup}
          selected={choice === "backup"}
          onUse={() => pick("backup")}
          onCopy={() => copyCol("backup")}
          onShow={() => toggleShow("backup")}
          showing={!!showBackup[current.id]}
          copied={justCopied === "backup"}
        />
      </div>

      <div className="dlg-foot merge-foot">
        <div className="wizard-nav" aria-label="Conflict pager">
          <button
            disabled={index === 0}
            onClick={() => setIndex(i => Math.max(0, i - 1))}
            aria-label="Previous conflict" title="Previous"
          >‹</button>
          <span className="pgnum">{index + 1} of {total}</span>
          <button
            disabled={index === total - 1}
            onClick={() => setIndex(i => Math.min(total - 1, i + 1))}
            aria-label="Next conflict" title="Next"
          >›</button>
        </div>
        <span className="spacer"/>
        {!allResolved && <span className="hint">{total - resolvedCount} remaining</span>}
        <button className="b-btn ghost" onClick={onCancel}>Cancel</button>
        <button
          className="b-btn primary"
          disabled={!allResolved}
          onClick={() => onApply && onApply(resolutions)}
        >
          Apply{allResolved ? ` ${total} resolution${total === 1 ? "" : "s"}` : ""}
        </button>
      </div>
    </div>
  );
}

function ConflictColumn({ side, column, selected, onUse, onCopy, onShow, showing, copied }) {
  const role = side === "local" ? "Local" : "Backup";
  return (
    <div className={`merge-col ${side} ${selected ? "selected" : ""}`}>
      <div className="col-head">
        <span className="role">{role}</span>
        <span className="selected-pill">
          {side === "local" ? "Keeping local" : "Using backup"}
        </span>
      </div>
      <div className="col-body">
        <div className="summary">
          {column.summary}
        </div>
        {column.meta && (
          <div className="meta-grid">
            {column.meta.map((m, i) => (
              <React.Fragment key={i}>
                <span className="k">{m.label}</span>
                <span className={`v ${m.diff ? "diff" : ""}`}>{m.value}</span>
              </React.Fragment>
            ))}
          </div>
        )}
        {showing && column.details && (
          <pre className="details">{column.details}</pre>
        )}
      </div>
      <div className="col-actions">
        <button className="b-btn xs ghost" onClick={onCopy} title={`Copy ${role.toLowerCase()} details to clipboard`}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          {copied ? "Copied" : "Copy"}
        </button>
        <button className="b-btn xs ghost" onClick={onShow}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          {showing ? "Hide" : "Show"}
        </button>
        <span className="spacer"/>
      </div>
      <div className="col-use">
        <button onClick={onUse}>
          Use {role.toLowerCase()}
        </button>
      </div>
    </div>
  );
}

function nextUnresolved(currentIdx, conflicts, resolutions) {
  for (let i = currentIdx + 1; i < conflicts.length; i++) {
    if (!resolutions[conflicts[i].id]) return i;
  }
  for (let i = 0; i < currentIdx; i++) {
    if (!resolutions[conflicts[i].id]) return i;
  }
  return -1;
}

Object.assign(window, { MergeConflictDialog, ConflictColumn });
