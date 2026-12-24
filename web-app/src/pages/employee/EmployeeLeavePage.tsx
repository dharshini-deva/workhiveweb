import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarOff, Send } from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useToast } from '../../store/ToastContext';
import { submitLeaveRequest } from '../../services/employeeService';
import { getApiErrorMessage } from '../../services/apiClient';
import { PageHeader, Card } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/FormFields';
import { calculateDaysDuration, getTodayIso } from '../../utils/format';

const LEAVE_TYPES = ['Casual Leave', 'Medical Leave', 'Sick Leave', 'Annual Leave', 'Emergency Leave'];

export default function EmployeeLeavePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [leaveType, setLeaveType] = useState('Casual Leave');
  const [startDate, setStartDate] = useState(getTodayIso());
  const [endDate, setEndDate] = useState(getTodayIso());
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const duration = useMemo(() => calculateDaysDuration(startDate, endDate), [startDate, endDate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!startDate || !endDate) {
      toast.error('Start and end dates are required');
      return;
    }
    if (!duration) {
      toast.error('End date must be on or after the start date');
      return;
    }
    if (!reason.trim()) {
      toast.error('Please provide a reason for your leave');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitLeaveRequest({
        user_id: user.id,
        leave_type: leaveType,
        start_date: startDate,
        end_date: endDate,
        duration,
        reason: reason.trim(),
      });
      if (res.success) {
        toast.success('Leave request submitted', 'HR will review your request shortly.');
        setReason('');
        navigate('/employee');
      } else {
        toast.error('Submission failed', res.message);
      }
    } catch (err) {
      toast.error('Submission failed', getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Leave Request"
        description="Submit a new leave request directly to HR for approval."
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl bg-[#FFFBEB] p-3.5 ring-1 ring-[#FDB913]/25">
            <CalendarOff className="h-5 w-5 text-[#B47C00]" />
            <p className="text-sm text-slate-700">
              Calculated duration: <strong className="text-slate-900">{duration || 'Invalid date range'}</strong>
            </p>
          </div>

          <Select
            label="Leave Type"
            value={leaveType}
            onChange={(e) => setLeaveType(e.target.value)}
            options={LEAVE_TYPES.map((t) => ({ value: t, label: t }))}
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </div>

          <Textarea
            label="Reason"
            placeholder="Describe the reason for your leave request..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            required
          />

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={() => navigate('/employee')}>
              Cancel
            </Button>
            <Button type="submit" isLoading={submitting} leftIcon={<Send className="h-4 w-4" />}>
              Submit Request
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
