'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCheck,
  Inbox,
  Mail,
  MailOpen,
  Reply,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/common/components/public/ui/badge';
import { Button } from '@/common/components/public/ui/button';
import { contactApi } from '../services/contact.service';

export const InboxPage = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'all' | 'unread' | 'replied'>('all');

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['admin-contact-messages'],
    queryFn: contactApi.getAll,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: 'unread' | 'read' | 'replied' | 'archived';
    }) => contactApi.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contact-messages'] });
      toast.success('Status pesan diperbarui');
    },
    onError: () => toast.error('Gagal memperbarui status pesan'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => contactApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contact-messages'] });
      toast.success('Pesan dihapus');
    },
    onError: () => toast.error('Gagal menghapus pesan'),
  });

  const filtered = messages.filter((msg) => {
    if (filter === 'all') return true;
    return msg.status === filter;
  });

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Pesan Masuk Portfolio
          </h1>
          <p className="text-sm text-slate-500">
            Kelola pesan langsung yang dikirim pengunjung melalui halaman Kontak web portfolio.
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
          {(
            [
              { id: 'all', label: `Semua (${messages.length})` },
              { id: 'unread', label: `Belum Dibaca (${unreadCount})` },
              { id: 'replied', label: 'Dibalas' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === item.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Inbox className="mb-3 h-10 w-10 text-slate-300" />
          <p className="text-sm font-medium text-slate-700">
            Belum ada pesan masuk
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Pesan dari form kontak di web portfolio akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-2xl border bg-white p-5 shadow-xs transition ${
                msg.status === 'unread'
                  ? 'border-indigo-300 bg-indigo-50/20'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {msg.name}
                    </h3>
                    <Badge
                      variant="outline"
                      className={
                        msg.status === 'unread'
                          ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                          : msg.status === 'replied'
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-50 text-slate-600'
                      }
                    >
                      {msg.status}
                    </Badge>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-slate-500">
                    <Mail size={12} />
                    {msg.email}
                  </p>
                </div>

                <span className="font-mono text-[11px] text-slate-400">
                  {new Date(msg.createdAt).toLocaleString('id-ID')}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm leading-relaxed text-slate-700">
                {msg.message}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild size="sm" variant="outline" className="text-xs">
                    <a
                      href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: Pesan Portfolio - ${msg.name}`)}`}
                      onClick={() =>
                        updateMutation.mutate({ id: msg.id, status: 'replied' })
                      }
                    >
                      <Reply size={13} className="mr-1.5" />
                      Balas via Email
                    </a>
                  </Button>
                  {msg.status === 'unread' && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateMutation.mutate({ id: msg.id, status: 'read' })
                      }
                      className="text-xs"
                    >
                      <MailOpen size={13} className="mr-1.5" />
                      Tandai Dibaca
                    </Button>
                  )}
                  {msg.status !== 'replied' && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        updateMutation.mutate({ id: msg.id, status: 'replied' })
                      }
                      className="text-xs"
                    >
                      <CheckCheck size={13} className="mr-1.5 text-emerald-600" />
                      Tandai Dibalas
                    </Button>
                  )}
                </div>

                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => deleteMutation.mutate(msg.id)}
                  className="text-red-500 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
