import { useState } from 'react';
import { Plus, Search, Pin, Trash2, MoreHorizontal, X } from 'lucide-react';
import type { Note } from '@/types';
import { formatDate, getTextFromContent } from '@/utils/data';

interface NoteListProps {
  notes: Note[];
  activeNoteId: string | null;
  searchQuery: string;
  onSelectNote: (id: string) => void;
  onCreateNote: (folderId: string | null) => void;
  onDeleteNote: (id: string) => void;
  onPinNote: (id: string, pinned: boolean) => void;
  onSearch: (q: string) => void;
  activeFolderId: string | null;
  folderName?: string;
}

export default function NoteList({
  notes, activeNoteId, searchQuery, onSelectNote, onCreateNote,
  onDeleteNote, onPinNote, onSearch, activeFolderId, folderName
}: NoteListProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [menuId, setMenuId] = useState<string | null>(null);

  return (
    <div className="flex flex-col h-full" style={{
      width: '100%',
      background: 'var(--bg-notelist)',
      borderRight: '0.5px solid var(--border-separator)',
    }}>
      {/* Header */}
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15px] font-semibold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            {searchQuery ? `搜索: "${searchQuery}"` : (folderName || '所有笔记')}
          </h2>
          <button
            onClick={() => onCreateNote(activeFolderId)}
            className="p-1 transition-opacity hover:opacity-60"
            style={{ color: 'var(--accent)' }}
            title="新建笔记"
          >
            <Plus size={16} strokeWidth={2} />
          </button>
        </div>
        {/* Search */}
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            value={searchQuery}
            onChange={e => onSearch(e.target.value)}
            placeholder="搜索笔记…"
            className="w-full text-[13px] outline-none transition-all"
            style={{
              background: 'var(--bg-input)',
              border: '0.5px solid transparent',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              paddingLeft: '32px',
              paddingRight: '12px',
              paddingTop: '7px',
              paddingBottom: '7px',
            }}
            onFocus={e => e.currentTarget.style.borderColor = 'var(--accent)'}
            onBlur={e => e.currentTarget.style.borderColor = 'transparent'}
          />
          {searchQuery && (
            <button onClick={() => onSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-60" style={{ color: 'var(--text-muted)' }}>
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Note count */}
      <div className="px-4 py-1.5">
        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{notes.length} 篇笔记</span>
      </div>

      {/* Note list */}
      <div className="flex-1 overflow-y-auto">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-[13px] text-center px-4" style={{ color: 'var(--text-muted)' }}>
            <span className="text-2xl mb-2">📝</span>
            <p>{searchQuery ? '没有找到相关笔记' : '这里还没有笔记'}</p>
            {!searchQuery && (
              <button onClick={() => onCreateNote(activeFolderId)} className="mt-2 text-[13px]" style={{ color: 'var(--accent)' }}>
                + 创建第一篇
              </button>
            )}
          </div>
        ) : (
          notes.map(note => {
            const isActive = activeNoteId === note.id;
            return (
              <div
                key={note.id}
                className="relative mx-2 mb-[3px] px-3 py-2.5 cursor-pointer transition-all"
                style={{
                  background: isActive ? 'var(--bg-active)' : 'transparent',
                  borderRadius: 'var(--radius-sm)',
                }}
                onMouseEnter={e => {
                  setHoveredId(note.id);
                  if (!isActive) e.currentTarget.style.background = 'var(--bg-hover-soft)';
                }}
                onMouseLeave={e => {
                  setHoveredId(null);
                  setMenuId(null);
                  if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
                onClick={() => onSelectNote(note.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-[3px]">
                      {note.isPinned && <Pin size={10} className="flex-shrink-0" style={{ color: 'var(--orange)' }} />}
                      <span className="text-[13px] font-medium truncate leading-tight" style={{ color: isActive ? 'var(--accent-text)' : 'var(--text-primary)' }}>
                        {note.title}
                      </span>
                    </div>
                    <p className="text-[12px] line-clamp-2 leading-[1.45]" style={{ color: 'var(--text-tertiary)' }}>
                      {getTextFromContent(note.content) || '（空笔记）'}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{formatDate(note.updatedAt)}</span>
                      {note.tags.length > 0 && (
                        <div className="flex gap-1 overflow-hidden">
                          {note.tags.slice(0, 2).map(tag => (
                            <span key={tag} className="text-[10px] px-1.5 py-[1px]"
                              style={{ background: 'var(--accent-soft)', color: 'var(--accent-text)', borderRadius: '4px' }}>
                              {tag}
                            </span>
                          ))}
                          {note.tags.length > 2 && (
                            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>+{note.tags.length - 2}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  {/* Context menu trigger */}
                  {hoveredId === note.id && (
                    <div className="relative flex-shrink-0">
                      <button
                        onClick={e => { e.stopPropagation(); setMenuId(menuId === note.id ? null : note.id); }}
                        className="p-1 transition-opacity hover:opacity-60"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <MoreHorizontal size={14} />
                      </button>
                      {menuId === note.id && (
                        <div className="absolute right-0 top-full mt-1 w-40 py-1 shadow-lg z-50"
                          style={{ background: 'var(--bg-elevated)', border: '0.5px solid var(--border-default)', borderRadius: 'var(--radius-lg)' }}>
                          <button
                            onClick={e => { e.stopPropagation(); onPinNote(note.id, !note.isPinned); setMenuId(null); }}
                            className="w-full text-left px-3 py-[7px] text-[13px] flex items-center gap-2 transition-colors"
                            style={{ color: 'var(--text-secondary)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                          >
                            <Pin size={12} /> {note.isPinned ? '取消置顶' : '置顶笔记'}
                          </button>
                          <div className="h-px my-1" style={{ background: 'var(--border-separator)' }} />
                          <button
                            onClick={e => { e.stopPropagation(); onDeleteNote(note.id); setMenuId(null); }}
                            className="w-full text-left px-3 py-[7px] text-[13px] flex items-center gap-2 transition-colors"
                            style={{ color: 'var(--red-text)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255, 59, 48, 0.08)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                          >
                            <Trash2 size={12} /> 删除
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
