import { useState } from 'react';
import {
  ChevronRight, ChevronDown, Folder, Plus, MoreHorizontal,
  Trash2, Edit3, FileText, Search, Home, Star, Sun, Moon
} from 'lucide-react';
import type { Folder as FolderType, AppState } from '@/types';

interface SidebarProps {
  folders: FolderType[];
  notes: AppState['notes'];
  activeFolderId: string | null;
  activeNoteId: string | null;
  viewMode: AppState['viewMode'];
  theme: AppState['theme'];
  onSelectFolder: (id: string | null) => void;
  onSelectNote: (id: string) => void;
  onCreateNote: (folderId: string | null) => void;
  onCreateFolder: (parentId: string | null) => void;
  onDeleteFolder: (id: string) => void;
  onRenameFolder: (id: string, name: string) => void;
  onToggleExpand: (id: string) => void;
  onViewMode: (mode: AppState['viewMode']) => void;
  onToggleTheme: () => void;
  onSearch: () => void;
}

const hoverStyle = (e: React.MouseEvent<HTMLElement>) => {
  e.currentTarget.style.background = 'var(--bg-hover)';
};
const leaveStyle = (e: React.MouseEvent<HTMLElement>, isActive: boolean) => {
  if (!isActive) e.currentTarget.style.background = 'transparent';
};
const dangerHover = (e: React.MouseEvent<HTMLElement>) => {
  e.currentTarget.style.background = 'rgba(255, 59, 48, 0.08)';
};
const dangerLeave = (e: React.MouseEvent<HTMLElement>) => {
  e.currentTarget.style.background = 'transparent';
};

function FolderItem({
  folder, depth, folders, notes, activeFolderId, activeNoteId,
  onSelect, onCreateNote, onCreateFolder, onDelete, onRename, onToggle, onSelectNote
}: {
  folder: FolderType;
  depth: number;
  folders: FolderType[];
  notes: AppState['notes'];
  activeFolderId: string | null;
  activeNoteId: string | null;
  onSelect: (id: string) => void;
  onCreateNote: (id: string) => void;
  onCreateFolder: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onToggle: (id: string) => void;
  onSelectNote: (id: string) => void;
}) {
  const [showMenu, setShowMenu] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(folder.name);

  const children = folders.filter(f => f.parentId === folder.id);
  const folderNotes = notes.filter(n => n.folderId === folder.id);
  const isActive = activeFolderId === folder.id;

  return (
    <div>
      <div
        className="group flex items-center gap-1.5 px-2 py-[6px] cursor-pointer mx-1 transition-all relative"
        style={{
          background: isActive ? 'var(--bg-active)' : 'transparent',
          color: isActive ? 'var(--accent-text)' : 'var(--text-secondary)',
          borderRadius: 'var(--radius-sm)',
          paddingLeft: `${8 + depth * 16}px`,
        }}
        onMouseEnter={hoverStyle}
        onMouseLeave={e => leaveStyle(e, isActive)}
        onClick={() => { onToggle(folder.id); onSelect(folder.id); }}
      >
        <span className="flex-shrink-0 opacity-50" style={{ color: isActive ? 'var(--accent-text)' : undefined }}>
          {folder.isExpanded && children.length > 0
            ? <ChevronDown size={11} />
            : <ChevronRight size={11} className={children.length === 0 ? 'opacity-0' : ''} />}
        </span>
        <span className="text-[13px] leading-none">{folder.icon}</span>
        {editing ? (
          <input
            autoFocus
            value={editVal}
            onChange={e => setEditVal(e.target.value)}
            onBlur={() => { onRename(folder.id, editVal || folder.name); setEditing(false); }}
            onKeyDown={e => { if (e.key === 'Enter') { onRename(folder.id, editVal || folder.name); setEditing(false); } e.stopPropagation(); }}
            onClick={e => e.stopPropagation()}
            className="flex-1 bg-transparent outline-none text-[13px]"
            style={{ color: 'var(--text-primary)' }}
          />
        ) : (
          <span className="flex-1 text-[13px] truncate font-normal">{folder.name}</span>
        )}
        <span className="text-[11px] mr-1" style={{ color: 'var(--text-muted)' }}>{folderNotes.length || ''}</span>
        <div
          className="opacity-0 group-hover:opacity-100 relative"
          onClick={e => { e.stopPropagation(); setShowMenu(v => !v); }}
        >
          <MoreHorizontal size={13} style={{ color: 'var(--text-muted)' }} />
          {showMenu && (
            <div
              className="absolute right-0 top-full mt-1 w-40 py-1 shadow-lg z-50"
              style={{ background: 'var(--bg-elevated)', border: '0.5px solid var(--border-default)', borderRadius: 'var(--radius-lg)' }}
              onBlur={() => setShowMenu(false)}
            >
              {[
                { icon: <FileText size={12} />, label: '新建笔记', action: () => { onCreateNote(folder.id); setShowMenu(false); } },
                { icon: <Folder size={12} />, label: '新建子文件夹', action: () => { onCreateFolder(folder.id); setShowMenu(false); } },
                { icon: <Edit3 size={12} />, label: '重命名', action: () => { setEditing(true); setShowMenu(false); } },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={e => { e.stopPropagation(); item.action(); }}
                  className="w-full text-left px-3 py-[7px] text-[13px] flex items-center gap-2 transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={hoverStyle}
                  onMouseLeave={dangerLeave}
                >
                  {item.icon} {item.label}
                </button>
              ))}
              <div className="h-px my-1" style={{ background: 'var(--border-separator)' }} />
              <button
                onClick={e => { e.stopPropagation(); onDelete(folder.id); setShowMenu(false); }}
                className="w-full text-left px-3 py-[7px] text-[13px] flex items-center gap-2 transition-colors"
                style={{ color: 'var(--red-text)' }}
                onMouseEnter={dangerHover}
                onMouseLeave={dangerLeave}
              >
                <Trash2 size={12} /> 删除
              </button>
            </div>
          )}
        </div>
      </div>
      {folder.isExpanded && (
        <div>
          {children.map(child => (
            <FolderItem key={child.id} folder={child} depth={depth + 1} folders={folders} notes={notes}
              activeFolderId={activeFolderId} activeNoteId={activeNoteId}
              onSelect={onSelect} onCreateNote={onCreateNote} onCreateFolder={onCreateFolder}
              onDelete={onDelete} onRename={onRename} onToggle={onToggle} onSelectNote={onSelectNote} />
          ))}
          {folderNotes.length > 0 && isActive && (
            <div className="ml-2">
              {folderNotes.slice(0, 5).map(note => (
                <div
                  key={note.id}
                  onClick={e => { e.stopPropagation(); onSelectNote(note.id); }}
                  className="flex items-center gap-1.5 px-2 py-1 cursor-pointer mx-1 transition-all"
                  style={activeNoteId === note.id
                    ? { background: 'var(--bg-active)', color: 'var(--accent-text)' }
                    : { color: 'var(--text-tertiary)' }}
                  onMouseEnter={e => { if (activeNoteId !== note.id) e.currentTarget.style.background = 'var(--bg-hover-soft)'; }}
                  onMouseLeave={e => { if (activeNoteId !== note.id) e.currentTarget.style.background = 'transparent'; }}
                >
                  <FileText size={10} className="flex-shrink-0" />
                  <span className="text-[12px] truncate">{note.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Sidebar(props: SidebarProps) {
  const {
    folders, notes, activeFolderId, activeNoteId, viewMode, theme,
    onSelectFolder, onSelectNote, onCreateNote, onCreateFolder,
    onDeleteFolder, onRenameFolder, onToggleExpand, onViewMode, onToggleTheme, onSearch
  } = props;

  const rootFolders = folders.filter(f => f.parentId === null);
  const pinnedCount = notes.filter(n => n.isPinned).length;
  const allCount = notes.length;

  return (
    <div className="flex flex-col h-full" style={{
      background: 'var(--bg-sidebar)',
      backdropFilter: 'saturate(180%) blur(20px)',
      WebkitBackdropFilter: 'saturate(180%) blur(20px)',
      borderRight: '0.5px solid var(--border-separator)',
    }}>
      {/* Logo + Theme toggle */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="w-[26px] h-[26px] flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #007aff, #5856d6)', borderRadius: 'var(--radius-sm)' }}>
            <span className="text-[11px] font-bold text-white" style={{ letterSpacing: '-0.02em' }}>N</span>
          </div>
          <span className="font-semibold text-[14px]" style={{ color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>NoteWise</span>
        </div>
        <button onClick={onToggleTheme} className="transition-opacity hover:opacity-70" style={{ color: 'var(--text-tertiary)' }} title="切换主题">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pb-2">
        <button
          onClick={onSearch}
          className="w-full flex items-center gap-2 px-3 py-[7px] text-[13px] transition-all"
          style={{ color: 'var(--text-tertiary)', borderRadius: 'var(--radius-sm)' }}
          onMouseEnter={hoverStyle}
          onMouseLeave={dangerLeave}
        >
          <Search size={14} /> <span>搜索</span>
          <span className="ml-auto text-[11px] px-1.5 py-[1px]" style={{ color: 'var(--text-muted)', background: 'var(--bg-input)', borderRadius: '4px' }}>⌘K</span>
        </button>
      </div>

      {/* Quick nav */}
      <div className="px-2 space-y-[2px]">
        {[
          { id: 'all' as const, icon: <Home size={14} />, label: '所有笔记', count: allCount },
          { id: 'pinned' as const, icon: <Star size={14} />, label: '已置顶', count: pinnedCount },
        ].map(item => {
          const isActive = viewMode === item.id && !activeFolderId;
          return (
            <button
              key={item.id}
              onClick={() => onViewMode(item.id)}
              className="w-full flex items-center gap-2 px-3 py-[6px] text-[13px] transition-all"
              style={{
                background: isActive ? 'var(--bg-active)' : 'transparent',
                color: isActive ? 'var(--accent-text)' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-sm)',
              }}
              onMouseEnter={e => { if (!isActive) hoverStyle(e); }}
              onMouseLeave={e => { if (!isActive) dangerLeave(e); }}
            >
              {item.icon}
              <span>{item.label}</span>
              <span className="ml-auto text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>{item.count}</span>
            </button>
          );
        })}
      </div>

      {/* Folders section */}
      <div className="px-4 pt-4 pb-1.5 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          文件夹
        </span>
        <button
          onClick={() => onCreateFolder(null)}
          className="transition-opacity hover:opacity-70 p-0.5"
          style={{ color: 'var(--text-muted)' }}
          title="新建文件夹"
        >
          <Plus size={13} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pb-4">
        {rootFolders.map(folder => (
          <FolderItem
            key={folder.id}
            folder={folder}
            depth={0}
            folders={folders}
            notes={notes}
            activeFolderId={activeFolderId}
            activeNoteId={activeNoteId}
            onSelect={onSelectFolder}
            onCreateNote={onCreateNote}
            onCreateFolder={onCreateFolder}
            onDelete={onDeleteFolder}
            onRename={onRenameFolder}
            onToggle={onToggleExpand}
            onSelectNote={onSelectNote}
          />
        ))}
      </div>

      {/* Bottom button */}
      <div className="px-3 pb-3 pt-2" style={{ borderTop: '0.5px solid var(--border-separator)' }}>
        <button
          onClick={() => onCreateNote(activeFolderId)}
          className="w-full flex items-center justify-center gap-1.5 py-[8px] text-[13px] font-medium text-white transition-all"
          style={{ background: 'var(--accent)', borderRadius: 'var(--radius-md)' }}
        >
          <Plus size={14} /> 新建笔记
        </button>
      </div>
    </div>
  );
}
