/* Fini UI kit — components — aligned with Fini @ main */

function Icon({ name, size = 20, style = {}, className = '' }) {
  return <img src={`../../assets/icons/${name}.svg`} width={size} height={size} style={{opacity:0.7, ...style}} className={className} alt=""/>;
}

function Badge({ children, kind = 'personal', className = '', monospace = false }) {
  const style = monospace ? { fontFamily: 'JetBrains Mono, ui-monospace, monospace' } : {};
  return <span className={`badge ${kind} ${className}`} style={style}>{children}</span>;
}

function IconBtn({ icon, onClick, title, disabled, size = 'md' }) {
  return (
    <button className={`icon-btn ${size === 'xs' ? 'xs' : ''}`} onClick={onClick} title={title} disabled={disabled}>
      <Icon name={icon} size={size === 'xs' ? 16 : 20} />
    </button>
  );
}

function Nav({ view, setView, space, onPickSpace, spaces }) {
  const [open, setOpen] = React.useState(false);
  const picked = spaces.find(s => s.id === space);
  const chipClass = !picked ? '' : picked.id === '1' ? '' : picked.id === '2' ? 'family' : 'work';
  return (
    <div className="nav">
      <div className="tabs">
        <a className={view === 'focus' ? 'active' : ''} onClick={() => setView('focus')}>Focus</a>
        <a className={view === 'history' ? 'active' : ''} onClick={() => setView('history')}>History</a>
        <a className={view === 'settings' ? 'active' : ''} onClick={() => setView('settings')}>Settings</a>
      </div>
      <div style={{position:'relative'}}>
        {picked ? (
          <div className={`space-chip ${chipClass}`} role="group" aria-label="Active space">
            <button className="open" onClick={() => setOpen(!open)} title="Switch space">
              {picked.name}
              <svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
            </button>
            <span className="sep"/>
            <button className="clear" onClick={() => onPickSpace(null)} aria-label="Clear space filter">
              <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>
            </button>
          </div>
        ) : (
          <button className="picker" onClick={() => setOpen(!open)}>
            All spaces
            <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d="M6 9l6 6 6-6"/></svg>
          </button>
        )}
        {open && (
          <div className="menu" style={{top:42, right:0, width:180}} onMouseLeave={() => setOpen(false)}>
            <a className={!space ? 'active' : ''} onClick={() => { onPickSpace(null); setOpen(false); }}>All spaces</a>
            {spaces.map(s => (
              <a key={s.id} className={space === s.id ? 'active' : ''} onClick={() => { onPickSpace(s.id); setOpen(false); }}>
                <span style={{
                  width:8,height:8,borderRadius:999,
                  background: s.id === '1' ? 'var(--space-color-personal)' : s.id === '2' ? 'var(--space-color-family)' : 'var(--space-color-work)'
                }}/>
                {s.name}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function spaceMeta(id) {
  return {
    '1': { name: 'Personal', kind: 'personal' },
    '2': { name: 'Family', kind: 'family' },
    '3': { name: 'Work', kind: 'work' },
  }[id] || { name: 'Space', kind: 'personal' };
}

function localDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2,'0');
  const day = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
}

function formatTime(t) {
  if (!t) return '';
  const [h, m] = t.split(':');
  return `${parseInt(h,10)}:${m}`;
}

function smartDue(q) {
  if (!q.due) return null;
  const today = localDateStr(new Date());
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate()+1);
  const tomorrowStr = localDateStr(tomorrow);
  const t = q.due_time ? `, ${formatTime(q.due_time)}` : '';
  let label;
  if (q.due === today) label = `Today${t}`;
  else if (q.due === tomorrowStr) label = `Tomorrow${t}`;
  else label = new Date(q.due + 'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}) + t;
  let kind = 'ghost';
  if (q.due < today) kind = 'error';
  else if (q.due === today) kind = 'success';
  return { label, kind };
}

function formatTimestamp(q) {
  const raw = q.completed_at || q.updated_at || new Date().toISOString();
  const date = new Date(raw);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate()-1);
  const time = date.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',hour12:false});
  if (date.toDateString() === today.toDateString()) return `Today, ${time}`;
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`;
  return date.toLocaleDateString('en-US',{month:'short',day:'numeric'}) + `, ${time}`;
}

/* ---------- Quest row (backlog + history) ---------- */
function QuestRow({ quest, onToggle, onOpen, onContext }) {
  const space = spaceMeta(quest.space_id);
  const due = smartDue(quest);
  const status = quest.status;
  return (
    <li className="quest-row-li">
      <div className="quest-row-surface" onClick={onOpen} onContextMenu={(e)=>{e.preventDefault(); onContext && onContext(e);}}>
        <button
          className={`quest-check ${status !== 'active' ? status : ''}`}
          aria-label={status === 'active' ? `Complete ${quest.title}` : `Make ${quest.title} active`}
          onClick={(e)=>{e.stopPropagation(); onToggle();}}
        />
        {status !== 'active' && (
          <span className={`quest-status-badge ${status}`}>
            {status === 'completed' ? 'Completed' : 'Abandoned'} · {formatTimestamp(quest)}
          </span>
        )}
        {status === 'active' && due && (
          <span className={`quest-due-badge badge-${due.kind}`}>
            {due.label}
            {quest.repeat_rule && <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4v5h5M20 20v-5h-5"/><path d="M20 9A8 8 0 0 0 5.6 5.6L4 9M4 15a8 8 0 0 0 14.4 3.4L20 15"/></svg>}
          </span>
        )}
        {status === 'active' && !due && quest.repeat_rule && (
          <span className="quest-repeat-badge">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4v5h5M20 20v-5h-5"/><path d="M20 9A8 8 0 0 0 5.6 5.6L4 9M4 15a8 8 0 0 0 14.4 3.4L20 15"/></svg>
            every day
          </span>
        )}
        <span className={`quest-title ${status !== 'active' ? status : ''}`}>{quest.title}</span>
        <span className={`quest-space-badge badge ${space.kind}`}>{space.name}</span>
      </div>
    </li>
  );
}

/* ---------- ActiveQuestPanel (focus card, hold-to-act) ---------- */
const HOLD_MS = 900;
const MENU_HOLD_MS = 700;

function useHoldButton(onFire, ms) {
  const [phase, setPhase] = React.useState('idle'); // idle | active | released | done
  const timer = React.useRef(null);
  const releaseTimer = React.useRef(null);
  const doneTimer = React.useRef(null);

  function start(e) {
    e.preventDefault();
    if (e.currentTarget && e.currentTarget.setPointerCapture) {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    }
    setPhase('active');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = null;
      setPhase('done');
      onFire();
      doneTimer.current = setTimeout(() => setPhase('idle'), 700);
    }, ms);
  }
  function end() {
    if (!timer.current) return;
    clearTimeout(timer.current); timer.current = null;
    setPhase('released');
    if (releaseTimer.current) clearTimeout(releaseTimer.current);
    releaseTimer.current = setTimeout(() => setPhase('idle'), 220);
  }
  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    if (releaseTimer.current) clearTimeout(releaseTimer.current);
    if (doneTimer.current) clearTimeout(doneTimer.current);
  }, []);
  return { phase, start, end };
}

function FocusCard({ quest, onComplete, onAbandon, onMore, onExpand }) {
  const space = spaceMeta(quest.space_id);
  const abandon = useHoldButton(onAbandon, HOLD_MS);
  const complete = useHoldButton(onComplete, HOLD_MS);
  const menu = useHoldButton(() => onMore && onMore(), MENU_HOLD_MS);

  return (
    <div className="active-quest-card">
      <div className="active-quest-top">
        <button className="active-quest-title" onClick={onExpand}>{quest.title}</button>
        <div className="active-quest-meta">
          <span className={`badge ${space.kind} active-quest-space`}>{space.name}</span>
          <button
            className={`hold-ring-menu ${menu.phase}`}
            title="Hold for more"
            aria-label="Hold for more actions"
            onPointerDown={menu.start} onPointerUp={menu.end} onPointerLeave={menu.end} onPointerCancel={menu.end}
          >
            <span className="ring-bg"/>
            <svg className="ring" viewBox="0 0 36 36" aria-hidden="true">
              <circle className="track" cx="18" cy="18" r="16" pathLength="100"/>
              <circle className="fg" cx="18" cy="18" r="16" pathLength="100"/>
            </svg>
            <span className="kebab-glyph"><span/></span>
          </button>
        </div>
      </div>
      <div className="active-quest-actions">
        <button
          className={`hold-action abandon ${abandon.phase}`}
          aria-label="Abandon (hold)"
          onPointerDown={abandon.start} onPointerUp={abandon.end} onPointerLeave={abandon.end} onPointerCancel={abandon.end}
        >
          <span className="hold-fill"/>
          <span className="hold-glyph x"/>
        </button>
        <button
          className={`hold-action complete ${complete.phase}`}
          aria-label="Complete (hold)"
          onPointerDown={complete.start} onPointerUp={complete.end} onPointerLeave={complete.end} onPointerCancel={complete.end}
        >
          <span className="hold-fill"/>
          <span className="hold-glyph check"/>
        </button>
      </div>
    </div>
  );
}

/* ---------- ChatInput / NewQuestForm composer ---------- */
function Composer({ onSubmit, placeholder = 'Write a message…' }) {
  const [text, setText] = React.useState('');
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  }, [text]);
  function submit() {
    const val = text.trim();
    if (!val) return;
    onSubmit(val);
    setText('');
  }
  const has = text.trim().length > 0;
  return (
    <div className="chat-composer-bar">
      <form className="chat-composer" onSubmit={(e)=>{e.preventDefault(); submit();}}>
        <textarea
          ref={ref}
          rows={1}
          className="chat-composer-input"
          placeholder={placeholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }}}
        />
        <button type="button" className="chat-composer-button" disabled aria-label="Attach" title="Attachments are not available yet">
          <svg viewBox="0 0 24 24" fill="none"><path d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m5.699-9.941l-7.81 7.81a1.5 1.5 0 0 0 2.112 2.13"/></svg>
        </button>
        {has ? (
          <button type="submit" className="chat-composer-button send" aria-label="Send">
            <svg viewBox="0 0 24 24" fill="none"><path d="M6 12L3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12zm0 0h7.5"/></svg>
          </button>
        ) : (
          <button type="button" className="chat-composer-button" disabled aria-label="Hold to speak" title="Voice input is not available yet">
            <svg viewBox="0 0 24 24" fill="none"><path d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3z"/></svg>
          </button>
        )}
      </form>
    </div>
  );
}

function SettingsSection({ title, children }) {
  return (
    <section className="section-card">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function Toast({ message }) {
  return <div className="toast">{message}</div>;
}

Object.assign(window, { Icon, Badge, IconBtn, Nav, QuestRow, FocusCard, Composer, SettingsSection, Toast, spaceMeta, smartDue });
