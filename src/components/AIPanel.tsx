import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, RefreshCw, Wand2, FileText, Lightbulb } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const MOCK_RESPONSES: Record<string, string> = {
  default: '我是 NoteWise AI 助手，我可以帮你：\n\n• **续写内容** — 选中段落，告诉我方向\n• **改进表达** — 让文字更专业或更轻松\n• **生成摘要** — 提炼笔记核心要点\n• **头脑风暴** — 给定主题，发散思路\n\n请问有什么我可以帮你的？',
  '续写': '好的，根据你的笔记内容，我为你续写如下：\n\n---\n\n随着产品迭代的深入，**NoteWise 的核心竞争力**将逐渐从"工具"升级为"个人知识伙伴"。AI 不只是一个写作辅助工具，它将主动帮用户建立知识连接、发现思维盲区，最终成为不可替代的思考外脑。\n\n---\n\n以上是续写内容，你可以继续告诉我需要调整的方向',
  '摘要': '**笔记摘要生成完毕：**\n\n📌 **核心主题：** NoteWise 高级笔记应用\n\n**要点提炼：**\n1. 目标用户：知识工作者（学生、PM、开发者、创作者）\n2. 核心差异：编辑体验优先 + AI 原生集成 + 数据自主\n3. V1.0 关键指标：DAU 1000，NPS ≥ 50\n4. 技术栈：Electron + Tiptap + SQLite + OpenAI API\n\n**一句话概括：** 让每个人都拥有一个时刻理解你、帮你思考的智能可靠伙伴。',
  '头脑风暴': '**围绕这个主题的头脑风暴：**\n\n💡 **功能方向**\n• 双链笔记 + 知识图谱可视化\n• 时间胶囊功能（未来的自己写信给现在）\n• 阅读笔记与原文同步高亮\n\n🎯 **增长方向**\n• 学生党笔记模板市场\n• 读书俱乐部共享笔记本\n• 与语雀/Notion 双向同步插件\n\n🤔 **差异化方向**\n• 完全离线的端到端加密笔记\n• 支持手写输入（Apple Pencil）\n• 语音转文字实时笔记',
};

function getResponse(msg: string): string {
  const lower = msg.toLowerCase();
  if (lower.includes('续写') || lower.includes('继续')) return MOCK_RESPONSES['续写'];
  if (lower.includes('摘要') || lower.includes('总结')) return MOCK_RESPONSES['摘要'];
  if (lower.includes('头脑') || lower.includes('brainstorm') || lower.includes('想法')) return MOCK_RESPONSES['头脑风暴'];
  return `收到你的问题："${msg}"\n\n这是一个演示版本，AI 功能将在正式版接入大语言模型后完整开放。\n\n你可以尝试以下指令：\n• 帮我**续写**这段内容\n• 生成这篇笔记的**摘要**\n• 围绕 NoteWise **头脑风暴**`;
}

interface AIPanelProps {
  onClose: () => void;
  noteTitle: string;
}

export default function AIPanel({ onClose, noteTitle }: AIPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: MOCK_RESPONSES.default }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(m => [...m, { role: 'user', content: userMsg }]);
    setLoading(true);
    await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
    setMessages(m => [...m, { role: 'assistant', content: getResponse(userMsg) }]);
    setLoading(false);
  };

  const quickActions = [
    { icon: <FileText size={12} />, label: '生成摘要', prompt: '帮我生成这篇笔记的摘要' },
    { icon: <Wand2 size={12} />, label: '续写内容', prompt: '请帮我续写这段内容' },
    { icon: <Lightbulb size={12} />, label: '头脑风暴', prompt: '围绕这篇笔记头脑风暴' },
    { icon: <RefreshCw size={12} />, label: '润色文字', prompt: '帮我润色优化这段文字的表达' },
  ];

  return (
    <div className="flex flex-col h-full" style={{
      background: 'var(--bg-surface)',
      borderLeft: '0.5px solid var(--border-separator)',
    }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '0.5px solid var(--border-separator)' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-[24px] h-[24px] flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #af52de, #ff2d55)', borderRadius: 'var(--radius-sm)' }}>
            <Bot size={12} className="text-white" />
          </div>
          <div>
            <span className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>AI 助手</span>
            <div className="flex items-center gap-1">
              <div className="w-[6px] h-[6px] rounded-full animate-pulse" style={{ background: 'var(--green)' }} />
              <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>已就绪</span>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="transition-opacity hover:opacity-60" style={{ color: 'var(--text-muted)' }}>
          <X size={16} />
        </button>
      </div>

      {/* Context hint */}
      <div className="px-4 py-2" style={{ background: 'var(--purple-soft)', borderBottom: '0.5px solid var(--border-separator)' }}>
        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          📝 当前笔记：<span style={{ color: 'var(--purple-text)', fontWeight: 500 }}>{noteTitle}</span>
        </span>
      </div>

      {/* Quick actions */}
      <div className="px-3 py-2.5 flex gap-1.5 flex-wrap" style={{ borderBottom: '0.5px solid var(--border-separator)' }}>
        {quickActions.map(a => (
          <button
            key={a.label}
            onClick={() => { setInput(a.prompt); }}
            className="flex items-center gap-1 px-2.5 py-[5px] text-[12px] transition-all"
            style={{
              background: 'var(--bg-input)',
              color: 'var(--text-tertiary)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            {a.icon} {a.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            {msg.role === 'assistant' && (
              <div className="w-[22px] h-[22px] rounded-full flex-shrink-0 flex items-center justify-center mt-0.5"
                style={{ background: 'linear-gradient(135deg, #af52de, #ff2d55)' }}>
                <Sparkles size={9} className="text-white" />
              </div>
            )}
            <div
              className={`max-w-[85%] px-3.5 py-2.5 text-[13px] leading-[1.5] whitespace-pre-wrap`}
              style={msg.role === 'user'
                ? {
                    background: 'var(--accent)',
                    color: 'white',
                    borderRadius: 'var(--radius-lg) var(--radius-lg) 4px var(--radius-lg)',
                  }
                : {
                    background: 'var(--bg-input)',
                    color: 'var(--text-secondary)',
                    borderRadius: 'var(--radius-lg) var(--radius-lg) var(--radius-lg) 4px',
                  }}
              dangerouslySetInnerHTML={{
                __html: msg.content
                  .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  .replace(/\*(.*?)\*/g, '<em>$1</em>')
              }}
            />
          </div>
        ))}
        {loading && (
          <div className="flex gap-2.5">
            <div className="w-[22px] h-[22px] rounded-full flex-shrink-0 flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #af52de, #ff2d55)' }}>
              <Sparkles size={9} className="text-white" />
            </div>
            <div className="px-4 py-3" style={{ background: 'var(--bg-input)', borderRadius: 'var(--radius-lg) var(--radius-lg) var(--radius-lg) 4px' }}>
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-[6px] h-[6px] rounded-full animate-bounce" style={{ background: 'var(--purple)', animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-3 py-3" style={{ borderTop: '0.5px solid var(--border-separator)' }}>
        <div className="flex items-end gap-2 px-3 py-2 transition-all"
          style={{
            background: 'var(--bg-input)',
            border: '0.5px solid transparent',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="问 AI 任何问题…"
            rows={1}
            className="flex-1 bg-transparent outline-none text-[13px] resize-none max-h-20"
            style={{ color: 'var(--text-primary)' }}
          />
          <button
            onClick={send}
            disabled={!input.trim() || loading}
            className="p-[5px] transition-all flex-shrink-0"
            style={input.trim() && !loading
              ? { background: 'var(--purple)', color: 'white', borderRadius: 'var(--radius-sm)' }
              : { color: 'var(--text-muted)', cursor: 'not-allowed' }}
          >
            <Send size={13} />
          </button>
        </div>
        <p className="text-[10px] text-center mt-1.5" style={{ color: 'var(--text-faint)' }}>⏎ 发送 · Shift+⏎ 换行</p>
      </div>
    </div>
  );
}
