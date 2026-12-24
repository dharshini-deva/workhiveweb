import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CalendarClock, Plus, RefreshCw, Repeat } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { createReminder, fetchEmployeeReminders } from '../../services/employeeService';
import { getApiErrorMessage } from '../../services/apiClient';
import type { Reminder } from '../../types';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/FormFields';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, ListSkeleton } from '../../components/ui/States';
import { formatDate, formatTime, getDayLabel, getTodayIso } from '../../utils/format';

const DAYS = [
  { id: 1, label: 'M' },
  { id: 2, label: 'T' },
  { id: 3, label: 'W' },
  { id: 4, label: 'T' },
  { id: 5, label: 'F' },
  { id: 6, label: 'S' },
  { id: 7, label: 'S' },
];

export default function EmployeeSchedulePage() {
  const { user } = useAuth();
  const toast = useToast();

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(getTodayIso());
  const [endDate, setEndDate] = useState(getTodayIso());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [dayId, setDayId] = useState<number>(0);
  const [repeatEveryday, setRepeatEveryday] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEmployeeReminders(user.id);
      setReminders(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim()) {
      toast.error('Reminder title is required');
      return;
    }

    setSubmitting(true);
    try {
      const res = await createReminder({
        user_id: Number(user.id),
        title: title.trim(),
        description: description.trim(),
        start_date: startDate,
        end_date: endDate || startDate,
        start_time: `${startTime}:00`,
        end_time: `${endTime}:00`,
        day_id: dayId,
        repeat_everyday: repeatEveryday ? 1 : 0,
      });
      if (res.success) {
        toast.success('Reminder created', res.message);
        setOpen(false);
        setTitle('');
        setDescription('');
        setDayId(0);
        setRepeatEveryday(false);
        load();
      } else {
        toast.error('Failed to create reminder', res.message);
      }
    } catch (err) {
      toast.error('Failed to create reminder', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedule & Reminders"
        description="Manage meetings, standups, and recurring reminders."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={load} isLoading={loading} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
              Refresh
            </Button>
            <Button size="sm" onClick={() => setOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
              Add Reminder
            </Button>
          </>
        }
      />

      {loading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : reminders.length === 0 ? (
        <EmptyState
          icon={<CalendarClock className="h-6 w-6" />}
          title="No reminders scheduled"
          description="Create your first reminder to organize your day."
          action={
            <Button size="sm" onClick={() => setOpen(true)} leftIcon={<Plus className="h-4 w-4" />}>
              Add Reminder
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reminders.map((r) => {
            const dayLabel = getDayLabel(r.day_id);
            const repeats = Number(r.repeat_everyday) === 1;
            return (
              <Card key={r.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900">{r.title}</h3>
                  {repeats && (
                    <Badge variant="amber" className="gap-1">
                      <Repeat className="h-3 w-3" /> Daily
                    </Badge>
                  )}
                </div>
                {r.description && <p className="text-sm text-slate-600">{r.description}</p>}
                <div className="space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <p>
                    <strong className="text-slate-700">{formatDate(r.start_date)}</strong>
                    {r.end_date && r.end_date !== r.start_date ? ` → ${formatDate(r.end_date)}` : ''}
                  </p>
                  <p>
                    {formatTime(r.start_time)} – {formatTime(r.end_time)}
                    {dayLabel ? ` • ${dayLabel}` : ''}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Reminder"
        description="Schedule a one-time or recurring reminder."
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" form="add-reminder-form" isLoading={submitting}>
              Create Reminder
            </Button>
          </>
        }
      >
        <form id="add-reminder-form" onSubmit={handleCreate} className="space-y-4">
          <Input label="Title" placeholder="e.g. Daily Standup" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <Textarea label="Description" placeholder="Notes or agenda..." value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
            <Input label="Start Time" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
            <Input label="End Time" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
          </div>
          <div>
            <span className="block text-sm font-medium text-slate-700">Select Day (optional)</span>
            <div className="mt-2 flex gap-2">
              {DAYS.map((day) => (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => setDayId((prev) => (prev === day.id ? 0 : day.id))}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold transition ${
                    dayId === day.id
                      ? 'bg-[#FDB913] text-slate-950'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {day.label}
                </button>
              ))}
            </div>
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={repeatEveryday}
              onChange={(e) => setRepeatEveryday(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#FDB913] focus:ring-[#FDB913]"
            />
            Repeat every day
          </label>
        </form>
      </Modal>
    </div>
  );
}
