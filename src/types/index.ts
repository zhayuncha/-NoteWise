export interface Note {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  tags: string[];
  createdAt: number;
  updatedAt: number;
  isPinned?: boolean;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  color: string;
  icon: string;
  createdAt: number;
  isExpanded?: boolean;
}

export type ViewMode = 'notes' | 'all' | 'pinned' | 'trash';

export interface AppState {
  folders: Folder[];
  notes: Note[];
  activeNoteId: string | null;
  activeFolderId: string | null;
  viewMode: ViewMode;
  searchQuery: string;
  sidebarWidth: number;
  theme: 'light' | 'dark';
}
