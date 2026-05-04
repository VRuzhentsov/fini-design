/* Fini UI kit — components */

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

function formatDue(q) {
  if (!q.due) return null;
  const now = new Date();
  const t = new Date(q.due + 'T00:00:00');
  const diffDays = Math.floor((t - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  const time = q.due_time ? `, ${q.due_time}` : '';
  const label = diffDays === 0 ? `Today${time}` : diffDays === 1 ? `Tomorrow${time}` : diffDays === -1 ? `Yesterday${time}` : t.toLocaleDateString('en-US', {month:'short', day:'numeric'}) + time;
  const kind = diffDays < 0 ? 'over' : diffDays === 0 ? '' : 'later';
  return { label, kind };
}

function QuestRow({ quest, onToggle, onOpen, onContext }) {
  const space = spaceMeta(quest.space_id);
  const due = formatDue(quest);
  const done = quest.status !== 'active';
  return (
    <li className={`quest-row ${done ? 'done' : ''}`} onClick={onOpen} onContextMenu={(e)=>{e.preventDefault(); onContext && onContext(e);}}>
      <input type="checkbox" checked={done} onChange={(e)=>{e.stopPropagation(); onToggle();}} onClick={(e)=>e.stopPropagation()}/>
      {done ? (
        <Badge kind={quest.status === 'completed' ? 'success' : 'outline'} monospace>
          {quest.status === 'completed' ? 'Completed' : 'Abandoned'}
        </Badge>
      ) : due && (
        <Badge kind={`due ${due.kind}`}>
          {due.label}
          {quest.repeat_rule && <Icon name="arrow-path" size={12} style={{opacity:1, filter:'invert(1)'}}/>}
        </Badge>
      )}
      <span className="title">{quest.title}</span>
      <Badge kind={space.kind} className="sm">{space.name}</Badge>
    </li>
  );
}

function FocusCard({ quest, onComplete, onAbandon, onReminder }) {
  const space = spaceMeta(quest.space_id);
  const due = formatDue(quest);
  return (
    <div className="focus-card">
      <div className="focus-card-head">
        <h2>{quest.title}</h2>
        <Badge kind={space.kind} className="sm">{space.name}</Badge>
        <div style={{display:'flex', gap:6}}>
          <button className="btn ghost" onClick={onAbandon}>Abandon</button>
          <button className="btn primary" onClick={onComplete}>Complete</button>
        </div>
      </div>
      {quest.description && <p className="desc">{quest.description}</p>}
      <div className="foot">
        <button className="reminder" onClick={onReminder}>
          <Icon name="clock" size={14}/>
          {due ? due.label : 'Add reminder'}
          {quest.repeat_rule && <>, every day</>}
        </button>
        <div style={{display:'flex', gap:2}}>
          <IconBtn icon="paper-clip" title="Attach" disabled size="xs"/>
          <IconBtn icon="tag" title="Label" disabled size="xs"/>
          <IconBtn icon="flag" title="Priority" size="xs"/>
          <IconBtn icon="ellipsis-vertical" title="More" size="xs"/>
        </div>
      </div>
    </div>
  );
}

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
  return (
    <form className="composer" onSubmit={(e)=>{e.preventDefault(); submit();}}>
      <textarea
        ref={ref}
        rows={1}
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }}}
      />
      <IconBtn icon="paper-airplane" title="Send" />
    </form>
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

Object.assign(window, { Icon, Badge, IconBtn, Nav, QuestRow, FocusCard, Composer, SettingsSection, Toast, spaceMeta, formatDue });
