import { useState, useEffect, useRef } from 'react';
import { Search, X, FileText } from 'lucide-react';
import type { Note, Folder as FolderType } from '@/types';
import { getTextFromContent, formatDate } from '@/utils/data';

interface SearchModalProps {
  notes: Note[];
  folders: FolderType[];
  onSelectNote: (id: string) => void;
  onClose: () => void;
}

export default function SearchModal({ notes, folders, onSelectNote, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = query
    ? notes.filter(n =>
        n.title.toLowerCase().includes(query.toLowerCase()) ||
        n.tags.some(t => t.toLowerCase().includes(query.toLowerCase())) ||
        n.content.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : notes.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 6);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => { setSelected(0); }, [query]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, results.length - 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)); }
      if (e.key === 'Enter' && results[selected]) { onSelectNote(results[selected].id); onClose(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [results, selected, onClose, onSelectNote]);

  const getFolder = (folderId: string | null) =>
    folders.find(f => f.id === folderId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]"
      style={{ background: 'rgba(0, 0, 0, 0.4)' }}
      onClick={onClose}
    >
      <div
        className="w-[520px] overflow-hidden"
        style={{
          background: 'var(--bg-elevated)',
          border: '0.5px solid var(--border-default)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: '0 24px 80px rgba(0,0,0,0.25), 0 0 0 0.5px rgba(0,0,0,0.1)',
          backdropFilter: 'saturate(200%) blur(40px)',
          WebkitBackdropFilter: 'saturate(200%) blur(40px)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3.5" style={{ borderBottom: '0.5px solid var(--border-separator)' }}>
          <Search size={16} className="flex-shrink-0" style={{ color: 'var(--text-tertiary)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="搜索笔记、标签…"
            className="flex-1 bg-transparent outline-none text-[14px]"
            style={{ color: 'var(--text-primary)', letterSpacing: '-0.01em' }}
          />
          {query && (
            <button onClick={() => setQuery('')} className="transition-opacity hover:opacity-60" style={{ color: 'var(--text-muted)' }}>
              <X size={14} />
            </button>
          )}
          <kbd className="text-[11px] px-1.5 py-[2px]" style={{ color: 'var(--text-muted)', background: 'var(--bg-input)', borderRadius: '4px' }}>ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-[320px] overflow-y-auto">
          {results.length === 0 ? (
            <div className="text-center py-10 text-[13px]" style={{ color: 'var(--text-muted)' }}>
              没有找到 "{query}" 相关的笔记
            </div>
          ) : (
            <div className="py-1.5">
              <div className="px-4 pb-1.5">
                <span className="text-[11px] font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {query ? `找到 ${results.length} 条结果` : '最近编辑'}
                </span>
              </div>
              {results.map((note, idx) => {
                const folder = getFolder(note.folderId);
                const preview = getTextFromContent(note.content);
                return (
                  <div
                    key={note.id}
                    className="flex items-start gap-3 px-4 py-2.5 cursor-pointer transition-colors"
                    style={{
                      background: selected === idx ? 'var(--bg-active)' : 'transparent',
                      borderRadius: 'var(--radius-sm)',
                      margin: '0 6px',
                      padding: '8px 10px',
                    }}
                    onClick={() => { onSelectNote(note.id); onClose(); }}
                    onMouseEnter={() => setSelected(idx)}
                  >
                    <FileText size={15} className="flex-shrink-0 mt-0.5" style={{ color: 'var(--text-tertiary)' }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-[2px]">
                        <span className="text-[13px] font-medium truncate" style={{ color: selected === idx ? 'var(--accent-text)' : 'var(--text-primary)' }}>{note.title}</span>
                        {folder && (
                          <span className="text-[11px] flex items-center gap-1 flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
                            <span>{folder.icon}</span>
                            <span>{folder.name}</span>
                          </span>
                        )}
                      </div>
                      {preview && <p className="text-[12px] truncate" style={{ color: 'var(--text-tertiary)' }}>{preview}</p>}
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{formatDate(note.updatedAt)}</span>
                        {note.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-[10px] px-1.5 py-[1px]"
                            style={{ color: 'var(--accent-text)', background: 'var(--accent-soft)', borderRadius: '4px' }}>
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 flex items-center gap-4 text-[11px]"
          style={{ borderTop: '0.5px solid var(--border-separator)', color: 'var(--text-muted)' }}>
          <span><kbd className="px-1" style={{ background: 'var(--bg-input)', borderRadius: '3px' }}>↑↓</kbd> 导航</span>
          <span><kbd className="px-1" style={{ background: 'var(--bg-input)', borderRadius: '3px' }}>↵</kbd> 打开</span>
          <span><kbd className="px-1" style={{ background: 'var(--bg-input)', borderRadius: '3px' }}>ESC</kbd> 关闭</span>
        </div>
      </div>
    </div>
  );
}
