import { useMemo, useState } from 'react';
import { Archive, Check, Mail, MailOpen, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { deleteMessage, updateMessageStatus } from '../../lib/firestoreService';
import { ContactMessage, MessageStatus } from '../../types/portfolio';

export function MessagesManager({ messages }: { messages: ContactMessage[] }) {
  const { refreshAdmin, pushToast } = usePortfolio();
  const [filter, setFilter] = useState<'all' | MessageStatus>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return messages;
    return messages.filter((m) => m.status === filter);
  }, [messages, filter]);

  const handleStatus = async (msg: ContactMessage, status: MessageStatus) => {
    try {
      await updateMessageStatus(msg.id, status);
      await refreshAdmin();
      if (selected?.id === msg.id) {
        setSelected({ ...msg, status });
      }
      pushToast('success', `Message marked as ${status}.`);
    } catch {
      pushToast('error', 'Failed to update message status.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMessage(id);
      await refreshAdmin();
      if (selected?.id === id) setSelected(null);
      pushToast('success', 'Message deleted.');
    } catch {
      pushToast('error', 'Failed to delete message.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Message Management</h1>
          <p className="text-sm text-slate-400 mt-1">
            Review and organize inquiries sent through your public portfolio contact form.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl border border-slate-800 bg-[#0A1024]">
          {(['all', 'unread', 'read', 'archived'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                filter === st ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0A1024] p-12 text-center space-y-2">
          <Mail className="w-7 h-7 text-slate-600 mx-auto" />
          <p className="text-sm text-slate-400">No messages in this view.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0A1024] divide-y divide-slate-800/80 overflow-hidden">
            {filtered.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => setSelected(msg)}
                className={`w-full p-4 text-left space-y-1 transition-colors cursor-pointer ${
                  selected?.id === msg.id ? 'bg-blue-950/40' : 'hover:bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white truncate">
                    {msg.senderName}
                  </span>
                  <span
                    className={`text-[11px] font-medium capitalize ${
                      msg.status === 'unread' ? 'text-cyan-300' : 'text-slate-500'
                    }`}
                  >
                    {msg.status}
                  </span>
                </div>
                <p className="text-xs text-slate-300 truncate">{msg.subject}</p>
                <p className="text-[11px] text-slate-500 truncate">{msg.senderEmail}</p>
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0A1024] p-6">
            {!selected ? (
              <div className="h-full min-h-[240px] flex items-center justify-center text-sm text-slate-500">
                Select a message to read details.
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
                  <div className="space-y-1">
                    <h2 className="font-display text-xl font-semibold text-white">
                      {selected.subject}
                    </h2>
                    <p className="text-xs text-slate-400">
                      From <span className="text-slate-200">{selected.senderName}</span> (
                      {selected.senderEmail})
                      {selected.senderPhone ? ` · ${selected.senderPhone}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {selected.status !== 'read' && (
                      <button
                        type="button"
                        onClick={() => handleStatus(selected, 'read')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs text-slate-200 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Mark Read</span>
                      </button>
                    )}
                    {selected.status === 'read' && (
                      <button
                        type="button"
                        onClick={() => handleStatus(selected, 'unread')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs text-slate-200 cursor-pointer"
                      >
                        <MailOpen className="w-3.5 h-3.5" />
                        <span>Mark Unread</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleStatus(selected, 'archived')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs text-slate-200 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Archive</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(selected.id)}
                      className="p-1.5 rounded-lg border border-slate-700 hover:bg-rose-950/60 text-rose-400 cursor-pointer"
                      aria-label="Delete message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                  {selected.message}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
