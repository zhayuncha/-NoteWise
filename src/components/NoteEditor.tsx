import { useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Highlight from '@tiptap/extension-highlight';
import Typography from '@tiptap/extension-typography';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import {
  Bold, Italic, Strikethrough, Code, Heading1, Heading2, Heading3,
  List, ListOrdered, CheckSquare, Quote, Link as LinkIcon,
  Highlighter, Undo, Redo, Image as ImageIcon
} from 'lucide-react';
import type { Note } from '@/types';

interface EditorProps {
  note: Note;
  onUpdate: (content: string, title: string) => void;
  theme: 'light' | 'dark';
}

function ToolbarBtn({ onClick, active, title, children }: {
  onClick: () => void; active?: boolean; title: string; children: React.ReactNode;
}) {
  return (
    <button
      onMouseDown={e => { e.preventDefault(); onClick(); }}
      title={title}
      className="p-[5px] transition-all"
      style={{
        borderRadius: 'var(--radius-sm)',
        color: active ? 'var(--accent)' : 'var(--text-tertiary)',
        background: active ? 'var(--accent-soft)' : 'transparent',
      }}
    >
      {children}
    </button>
  );
}

const Divider = () => (
  <div className="w-px h-4 mx-1" style={{ background: 'var(--border-separator)' }} />
);

export default function NoteEditor({ note, onUpdate }: EditorProps) {
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const titleRef = useRef<HTMLDivElement>(null);

  const getContent = () => {
    try { return JSON.parse(note.content); } catch { return note.content || '<p></p>'; }
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        codeBlock: { HTMLAttributes: { class: 'code-block' } },
      }),
      Placeholder.configure({ placeholder: '开始写作…' }),
      Highlight.configure({ multicolor: true }),
      Typography,
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({ openOnClick: false, HTMLAttributes: { class: 'note-link' } }),
      Image.configure({ HTMLAttributes: { class: 'note-image' } }),
    ],
    content: getContent(),
    onUpdate: ({ editor }) => {
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        const content = JSON.stringify(editor.getJSON());
        const titleEl = titleRef.current;
        const title = titleEl ? titleEl.innerText.trim() || '无标题笔记' : note.title;
        onUpdate(content, title);
      }, 600);
    },
  });

  useEffect(() => {
    if (!editor) return;
    const parsed = (() => { try { return JSON.parse(note.content); } catch { return null; } })();
    editor.commands.setContent(parsed || note.content || '<p></p>');
    if (titleRef.current) {
      titleRef.current.innerText = note.title === '无标题笔记' ? '' : note.title;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note.id]);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  if (!editor) return null;

  const addImage = () => {
    const url = window.prompt('输入图片 URL：');
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  const setLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('输入链接：', prev || '');
    if (url === null) return;
    if (url === '') { editor.chain().focus().unsetLink().run(); return; }
    editor.chain().focus().setLink({ href: url }).run();
  };

  return (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-body)' }}>
      {/* Toolbar — Apple-style segmented bar */}
      <div className="flex items-center gap-[2px] px-5 py-2 flex-wrap"
        style={{ borderBottom: '0.5px solid var(--border-separator)', background: 'var(--bg-toolbar)' }}>
        <ToolbarBtn onClick={() => editor.chain().focus().undo().run()} title="撤销"><Undo size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().redo().run()} title="重做"><Redo size={15} /></ToolbarBtn>
        <Divider />
        <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="标题 1"><Heading1 size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="标题 2"><Heading2 size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="标题 3"><Heading3 size={15} /></ToolbarBtn>
        <Divider />
        <ToolbarBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="加粗"><Bold size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="斜体"><Italic size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="删除线"><Strikethrough size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="行内代码"><Code size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleHighlight().run()} active={editor.isActive('highlight')} title="高亮"><Highlighter size={15} /></ToolbarBtn>
        <Divider />
        <ToolbarBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="无序列表"><List size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="有序列表"><ListOrdered size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleTaskList().run()} active={editor.isActive('taskList')} title="任务清单"><CheckSquare size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="引用"><Quote size={15} /></ToolbarBtn>
        <Divider />
        <ToolbarBtn onClick={setLink} active={editor.isActive('link')} title="链接"><LinkIcon size={15} /></ToolbarBtn>
        <ToolbarBtn onClick={addImage} title="图片"><ImageIcon size={15} /></ToolbarBtn>
      </div>

      {/* Title + Content */}
      <div className="flex-1 overflow-y-auto px-12 py-10 editor-scroll">
        <div
          ref={titleRef}
          contentEditable
          suppressContentEditableWarning
          className="text-[28px] font-bold mb-8 outline-none leading-tight empty:before:content-['无标题笔记'] empty:before:text-[rgba(60,60,67,0.2)]"
          style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}
          onKeyDown={e => {
            if (e.key === 'Enter') { e.preventDefault(); editor?.commands.focus(); }
          }}
        >
          {note.title === '无标题笔记' ? '' : note.title}
        </div>
        <EditorContent editor={editor} className="prose-editor" />
      </div>
    </div>
  );
}
