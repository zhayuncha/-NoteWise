import { useState, useEffect, useCallback } from 'react';
import { Bot, Tag, Plus, X, Clock } from 'lucide-react';
import { useNotes } from '@/hooks/useNotes';
import Sidebar from '@/components/Sidebar';
import NoteList from '@/components/NoteList';
import NoteEditor from '@/components/NoteEditor';
import SearchModal from '@/components/SearchModal';
import AIPanel from '@/components/AIPanel';
import { formatDate } from '@/utils/data';

const SIDEBAR_MIN = 200;
const SIDEBAR_MAX = 360;
const NOTELIST_WIDTH = 260;

export default function App() {
  const notes = useNotes();
  const [showSearch, setShowSearch] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [sidebarDragging, setSidebarDragging] = useState(false);
  const [sidebarW, setSidebarW] = useState(notes.sidebarWidth);
  const theme = notes.theme;

  // ⌘K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setShowSearch(true); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Sidebar resize
  const onSidebarMouseDown = useCallback(() => { setSidebarDragging(true); }, []);
  useEffect(() => {
    if (!sidebarDragging) return;
    const move = (e: MouseEvent) => {
      setSidebarW(Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, e.clientX)));
    };
    const up = () => { setSidebarDragging(false); };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
  }, [sidebarDragging]);

  const activeNote = notes.activeNote;
  const filteredNotes = notes.getFilteredNotes();
  const activeFolder = notes.folders.find(f => f.id === notes.activeFolderId);

  const handleUpdateNote = (content: string, title: string) => {
    if (!activeNote) return;
    notes.updateNote(activeNote.id, { content, title });
  };

  const addTag = () => {
    if (!tagInput.trim() || !activeNote) return;
    const tag = tagInput.trim();
    if (!activeNote.tags.includes(tag)) {
      notes.updateNote(activeNote.id, { tags: [...activeNote.tags, tag] });
    }
    setTagInput('');
    setShowTagInput(false);
  };

  const removeTag = (tag: string) => {
    if (!activeNote) return;
    notes.updateNote(activeNote.id, { tags: activeNote.tags.filter(t => t !== tag) });
  };

  return (
    <div data-theme={theme} className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-body)' }}>

      {/* Sidebar */}
      <div style={{ width: sidebarW, flexShrink: 0 }} className="relative">
        <Sidebar
          folders={notes.folders}
          notes={notes.notes}
          activeFolderId={notes.activeFolderId}
          activeNoteId={notes.activeNoteId}
          viewMode={notes.viewMode}
          theme={theme}
          onSelectFolder={notes.setActiveFolder}
          onSelectNote={notes.setActiveNote}
          onCreateNote={notes.createNote}
          onCreateFolder={notes.createFolder}
          onDeleteFolder={notes.deleteFolder}
          onRenameFolder={(id, name) => notes.updateFolder(id, { name })}
          onToggleExpand={notes.toggleFolderExpand}
          onViewMode={notes.setViewMode}
          onToggleTheme={notes.toggleTheme}
          onSearch={() => setShowSearch(true)}
        />
        {/* Resize handle */}
        <div
          className="absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-blue-500/40 transition-colors"
          onMouseDown={onSidebarMouseDown}
        />
      </div>

      {/* Note list */}
      <div style={{ width: NOTELIST_WIDTH, flexShrink: 0 }}>
        <NoteList
          notes={filteredNotes}
          activeNoteId={notes.activeNoteId}
          searchQuery={notes.searchQuery}
          onSelectNote={notes.setActiveNote}
          onCreateNote={notes.createNote}
          onDeleteNote={notes.deleteNote}
          onPinNote={(id, pinned) => notes.updateNote(id, { isPinned: pinned })}
          onSearch={notes.setSearch}
          activeFolderId={notes.activeFolderId}
          folderName={activeFolder?.name}
        />
      </div>

      {/* Editor area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeNote ? (
          <>
            {/* Editor top bar */}
            <div className="flex items-center justify-between px-6 py-2.5 flex-shrink-0" style={{ borderBottom: '0.5px solid var(--border-separator)', background: 'var(--bg-toolbar)' }}>
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  <Clock size={12} />
                  <span>{formatDate(activeNote.updatedAt)}</span>
                </div>
                <div className="h-3 w-px" style={{ background: 'var(--border-separator)' }} />
                {/* Tags */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {activeNote.tags.map(tag => (
                    <span key={tag} className="group flex items-center gap-1 text-[11px] px-2 py-[2px]" style={{ background: 'var(--accent-soft)', color: 'var(--accent-text)', borderRadius: '4px' }}>
                      #{tag}
                      <button onClick={() => removeTag(tag)} className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--red-text)' }}>
                        <X size={9} />
                      </button>
                    </span>
                  ))}
                  {showTagInput ? (
                    <input
                      autoFocus
                      value={tagInput}
                      onChange={e => setTagInput(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') addTag();
                        if (e.key === 'Escape') setShowTagInput(false);
                      }}
                      onBlur={() => { addTag(); setShowTagInput(false); }}
                      placeholder="输入标签…"
                      className="text-[11px] bg-transparent outline-none w-20"
                      style={{ color: 'var(--text-secondary)', borderBottom: '1px solid var(--accent)' }}
                    />
                  ) : (
                    <button
                      onClick={() => setShowTagInput(true)}
                      className="text-[11px] flex items-center gap-1 transition-opacity hover:opacity-60"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Tag size={11} /> 添加标签
                    </button>
                  )}
                </div>
              </div>
              {/* AI toggle */}
              <button
                onClick={() => setShowAI(v => !v)}
                className="flex items-center gap-1.5 px-3 py-[6px] text-[12px] font-medium transition-all"
                style={showAI
                  ? { background: 'var(--purple-soft)', color: 'var(--purple-text)', borderRadius: 'var(--radius-sm)' }
                  : { color: 'var(--text-tertiary)', borderRadius: 'var(--radius-sm)' }}
              >
                <Bot size={13} />
                <span>AI 助手</span>
              </button>
            </div>

            {/* Editor + AI panel */}
            <div className="flex flex-1 overflow-hidden">
              <div className={`flex-1 overflow-hidden transition-all ${showAI ? '' : ''}`} style={showAI ? { borderRight: '0.5px solid var(--border-separator)' } : undefined}>
                <NoteEditor
                  note={activeNote}
                  onUpdate={handleUpdateNote}
                  theme={theme}
                />
              </div>
              {showAI && (
                <div style={{ width: 320, flexShrink: 0 }}>
                  <AIPanel
                    onClose={() => setShowAI(false)}
                    noteTitle={activeNote.title}
                  />
                </div>
              )}
            </div>
          </>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center h-full" style={{ color: 'var(--text-muted)' }}>
            <div className="text-5xl mb-4">📝</div>
            <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-tertiary)' }}>选择一篇笔记开始编辑</p>
            <p className="text-xs mb-4" style={{ color: 'var(--text-faint)' }}>或者创建一篇新笔记</p>
            <button
              onClick={() => notes.createNote(notes.activeFolderId)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors"
            >
              <Plus size={14} /> 新建笔记
            </button>
          </div>
        )}
      </div>

      {/* Search modal */}
      {showSearch && (
        <SearchModal
          notes={notes.notes}
          folders={notes.folders}
          onSelectNote={id => { notes.setActiveNote(id); setShowSearch(false); }}
          onClose={() => setShowSearch(false)}
        />
      )}
    </div>
  );
}
