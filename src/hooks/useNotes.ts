import { useState, useCallback, useEffect } from 'react';
import type { Note, Folder, AppState } from '@/types';
import { generateId, getDefaultFolders, getDefaultNotes, randomColor, randomIcon } from '@/utils/data';

const STORAGE_KEY = 'notewise_data';

function loadState(): Partial<AppState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

function saveState(state: Partial<AppState>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function useNotes() {
  const [state, setState] = useState<AppState>(() => {
    const saved = loadState();
    const defaultFolders = getDefaultFolders();
    const defaultNotes = getDefaultNotes();
    return {
      folders: saved.folders || defaultFolders,
      notes: saved.notes || defaultNotes,
      activeNoteId: saved.activeNoteId || 'n1',
      activeFolderId: saved.activeFolderId || null,
      viewMode: saved.viewMode || 'all',
      searchQuery: '',
      sidebarWidth: saved.sidebarWidth || 260,
      theme: saved.theme || 'dark',
    };
  });

  useEffect(() => {
    saveState({
      folders: state.folders,
      notes: state.notes,
      activeNoteId: state.activeNoteId,
      activeFolderId: state.activeFolderId,
      viewMode: state.viewMode,
      sidebarWidth: state.sidebarWidth,
      theme: state.theme,
    });
  }, [state]);

  const createNote = useCallback((folderId: string | null = null) => {
    const note: Note = {
      id: generateId(),
      title: '无标题笔记',
      content: JSON.stringify({ type: 'doc', content: [{ type: 'paragraph' }] }),
      folderId,
      tags: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setState(s => ({ ...s, notes: [note, ...s.notes], activeNoteId: note.id, viewMode: 'all' }));
    return note.id;
  }, []);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    setState(s => ({
      ...s,
      notes: s.notes.map(n => n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n),
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState(s => {
      const remaining = s.notes.filter(n => n.id !== id);
      return {
        ...s,
        notes: remaining,
        activeNoteId: s.activeNoteId === id ? (remaining[0]?.id || null) : s.activeNoteId,
      };
    });
  }, []);

  const createFolder = useCallback((parentId: string | null = null, name = '新文件夹') => {
    const folder: Folder = {
      id: generateId(),
      name,
      parentId,
      color: randomColor(),
      icon: randomIcon(),
      createdAt: Date.now(),
      isExpanded: true,
    };
    setState(s => ({ ...s, folders: [...s.folders, folder] }));
    return folder.id;
  }, []);

  const updateFolder = useCallback((id: string, updates: Partial<Folder>) => {
    setState(s => ({
      ...s,
      folders: s.folders.map(f => f.id === id ? { ...f, ...updates } : f),
    }));
  }, []);

  const deleteFolder = useCallback((id: string) => {
    setState(s => {
      // collect all descendant folder ids
      const toDelete = new Set<string>();
      const queue = [id];
      while (queue.length) {
        const cur = queue.shift()!;
        toDelete.add(cur);
        s.folders.filter(f => f.parentId === cur).forEach(f => queue.push(f.id));
      }
      return {
        ...s,
        folders: s.folders.filter(f => !toDelete.has(f.id)),
        notes: s.notes.map(n => toDelete.has(n.folderId || '') ? { ...n, folderId: null } : n),
        activeFolderId: toDelete.has(s.activeFolderId || '') ? null : s.activeFolderId,
      };
    });
  }, []);

  const setActiveNote = useCallback((id: string | null) => {
    setState(s => ({ ...s, activeNoteId: id }));
  }, []);

  const setActiveFolder = useCallback((id: string | null) => {
    setState(s => ({ ...s, activeFolderId: id, viewMode: 'notes' }));
  }, []);

  const setViewMode = useCallback((mode: AppState['viewMode']) => {
    setState(s => ({ ...s, viewMode: mode, activeFolderId: null }));
  }, []);

  const setSearch = useCallback((q: string) => {
    setState(s => ({ ...s, searchQuery: q }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState(s => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }));
  }, []);

  const toggleFolderExpand = useCallback((id: string) => {
    setState(s => ({
      ...s,
      folders: s.folders.map(f => f.id === id ? { ...f, isExpanded: !f.isExpanded } : f),
    }));
  }, []);

  const getFilteredNotes = useCallback(() => {
    let notes = state.notes;
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      notes = notes.filter(n =>
        n.title.toLowerCase().includes(q) ||
        n.tags.some(t => t.toLowerCase().includes(q)) ||
        n.content.toLowerCase().includes(q)
      );
    } else if (state.viewMode === 'notes' && state.activeFolderId) {
      notes = notes.filter(n => n.folderId === state.activeFolderId);
    } else if (state.viewMode === 'pinned') {
      notes = notes.filter(n => n.isPinned);
    }
    return notes.sort((a, b) => b.updatedAt - a.updatedAt);
  }, [state.notes, state.searchQuery, state.viewMode, state.activeFolderId]);

  return {
    ...state,
    createNote,
    updateNote,
    deleteNote,
    createFolder,
    updateFolder,
    deleteFolder,
    setActiveNote,
    setActiveFolder,
    setViewMode,
    setSearch,
    toggleTheme,
    toggleFolderExpand,
    getFilteredNotes,
    activeNote: state.notes.find(n => n.id === state.activeNoteId) || null,
  };
}
