import type { Note, Folder } from '@/types';

const FOLDER_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#EC4899'];
const FOLDER_ICONS = ['📁', '📂', '🗂️', '📋', '📝', '🔖'];

export function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getDefaultFolders(): Folder[] {
  return [
    { id: 'f1', name: '工作', parentId: null, color: '#3B82F6', icon: '💼', createdAt: Date.now() - 86400000 * 7, isExpanded: true },
    { id: 'f2', name: '学习', parentId: null, color: '#8B5CF6', icon: '📚', createdAt: Date.now() - 86400000 * 5, isExpanded: false },
    { id: 'f3', name: '个人', parentId: null, color: '#10B981', icon: '🌱', createdAt: Date.now() - 86400000 * 3, isExpanded: false },
    { id: 'f4', name: '项目计划', parentId: 'f1', color: '#F59E0B', icon: '📊', createdAt: Date.now() - 86400000 * 2, isExpanded: false },
  ];
}

export function getDefaultNotes(): Note[] {
  return [
    {
      id: 'n1',
      title: '👋 欢迎使用 NoteWise',
      folderId: null,
      tags: ['入门', '指南'],
      createdAt: Date.now() - 86400000 * 3,
      updatedAt: Date.now() - 3600000,
      isPinned: true,
      content: JSON.stringify({
        type: 'doc',
        content: [
          { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: '欢迎使用 NoteWise 🎉' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'NoteWise 是一款强大、美观的笔记应用。以下是核心功能概览：' }] },
          { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '✏️ 编辑器功能' }] },
          { type: 'bulletList', content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '支持 Markdown 快捷语法（输入 # 创建标题，** 加粗等）' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '任务清单、代码块、引用块' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '图片、链接嵌入' }] }] },
          ]},
          { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '📁 笔记管理' }] },
          { type: 'bulletList', content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '无限层级文件夹' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '多标签分类系统' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '⌘K 全局快速搜索' }] }] },
          ]},
          { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '🤖 AI 助手' }] },
          { type: 'paragraph', content: [{ type: 'text', text: '点击右下角的 AI 按钮，体验 AI 写作助手功能。' }] },
          { type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', text: '💡 提示：选中文字后，可以看到格式化工具栏。' }] }] },
        ]
      })
    },
    {
      id: 'n2',
      title: 'NoteWise PRD 要点总结',
      folderId: 'f1',
      tags: ['产品', 'PRD'],
      createdAt: Date.now() - 86400000 * 2,
      updatedAt: Date.now() - 7200000,
      content: JSON.stringify({
        type: 'doc',
        content: [
          { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'NoteWise PRD 要点' }] },
          { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '核心功能' }] },
          { type: 'taskList', content: [
            { type: 'taskItem', attrs: { checked: true }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'WYSIWYG 编辑器' }] }] },
            { type: 'taskItem', attrs: { checked: true }, content: [{ type: 'paragraph', content: [{ type: 'text', text: '文件夹管理系统' }] }] },
            { type: 'taskItem', attrs: { checked: false }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'AI 写作助手' }] }] },
            { type: 'taskItem', attrs: { checked: false }, content: [{ type: 'paragraph', content: [{ type: 'text', text: '云端同步' }] }] },
          ]},
          { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'V1.0 目标' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'DAU 1000，NPS ≥ 50，7日留存率 ≥ 35%' }] },
        ]
      })
    },
    {
      id: 'n3',
      title: '技术选型笔记',
      folderId: 'f4',
      tags: ['技术', '前端'],
      createdAt: Date.now() - 86400000,
      updatedAt: Date.now() - 1800000,
      content: JSON.stringify({
        type: 'doc',
        content: [
          { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: '技术栈选型' }] },
          { type: 'paragraph', content: [{ type: 'text', text: '编辑器内核最终选择 Tiptap（基于 ProseMirror），原因如下：' }] },
          { type: 'orderedList', content: [
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '扩展性强，社区活跃' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: '支持协同编辑（Yjs 集成）' }] }] },
            { type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'TypeScript 原生支持' }] }] },
          ]},
          { type: 'codeBlock', attrs: { language: 'typescript' }, content: [{ type: 'text', text: "import { useEditor, EditorContent } from '@tiptap/react'\nimport StarterKit from '@tiptap/starter-kit'\n\nconst editor = useEditor({\n  extensions: [StarterKit],\n  content: '<p>Hello World!</p>',\n})" }] },
        ]
      })
    },
    {
      id: 'n4',
      title: '今日待办',
      folderId: 'f3',
      tags: ['生活', '待办'],
      createdAt: Date.now() - 3600000,
      updatedAt: Date.now() - 600000,
      content: JSON.stringify({
        type: 'doc',
        content: [
          { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: '今日待办 ✅' }] },
          { type: 'taskList', content: [
            { type: 'taskItem', attrs: { checked: true }, content: [{ type: 'paragraph', content: [{ type: 'text', text: '完成 NoteWise Demo' }] }] },
            { type: 'taskItem', attrs: { checked: false }, content: [{ type: 'paragraph', content: [{ type: 'text', text: '整理产品反馈' }] }] },
            { type: 'taskItem', attrs: { checked: false }, content: [{ type: 'paragraph', content: [{ type: 'text', text: '准备周报' }] }] },
          ]},
        ]
      })
    },
  ];
}

export function randomColor() {
  return FOLDER_COLORS[Math.floor(Math.random() * FOLDER_COLORS.length)];
}
export function randomIcon() {
  return FOLDER_ICONS[Math.floor(Math.random() * FOLDER_ICONS.length)];
}

export function formatDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
  if (diff < 86400000 * 7) return `${Math.floor(diff / 86400000)} 天前`;
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export function getTextFromContent(content: string): string {
  try {
    const doc = JSON.parse(content);
    const texts: string[] = [];
    function traverse(node: any) {
      if (node.type === 'text') texts.push(node.text || '');
      if (node.content) node.content.forEach(traverse);
    }
    traverse(doc);
    return texts.join(' ').slice(0, 120);
  } catch {
    return content.slice(0, 120);
  }
}
