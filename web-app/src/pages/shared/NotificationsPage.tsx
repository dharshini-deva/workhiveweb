import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, RefreshCw, Search } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { fetchNotifications } from '../../services/notificationService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { NotificationItem } from '../../types';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/FormFields';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatDateTime } from '../../utils/format';
import { useDebounce } from '../../hooks/useDebounce';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const debouncedQuery = useDebounce(query, 200);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNotifications(user.id);
      setItems(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return items.filter((n) => {
      if (filter === 'unread' && n.is_read === 1) return false;
      if (!q) return true;
      return n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q);
    });
  }, [items, debouncedQuery, filter]);

  const unreadCount = useMemo(() => items.filter((n) => n.is_read === 0).length, [items]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description={`${items.length} total • ${unreadCount} unread`}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={load}
            isLoading={loading}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Refresh
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="Search notifications..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
          containerClassName="w-full sm:max-w-xs"
        />
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {(['all', 'unread'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === tab
                  ? 'bg-[#FDB913] text-slate-950'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title="No notifications"
          description={
            filter === 'unread'
              ? 'You are all caught up on unread alerts.'
              : 'Updates on leaves, tasks, and approvals will appear here.'
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card
              key={item.id}
              className={`flex items-start gap-4 transition ${
                item.is_read === 0 ? 'border-[#FDB913]/45 bg-[#FFFBEB]/40' : ''
              }`}
            >
              <Avatar src={item.profile_image} name={item.title} size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  <div className="flex items-center gap-2">
                    {item.is_read === 0 && <Badge variant="amber">New</Badge>}
                    <span className="text-xs text-slate-500">{formatDateTime(item.created_at)}</span>
                  </div>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.message}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
