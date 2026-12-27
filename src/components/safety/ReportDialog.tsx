import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Flag, ShieldAlert, Ban } from 'lucide-react';
import { REPORT_REASONS, type ReportTargetType } from '@/lib/moderation';
import { useUserSafety } from '@/hooks/useUserSafety';

export interface ReportTarget {
  targetType: ReportTargetType;
  targetId: string;
  reportedUserId?: string | null;
  displayLabel?: string;
  preview?: string;
}

interface ReportDialogProps {
  target: ReportTarget | null;
  onClose: () => void;
  allowBlockOption?: boolean;
}

export function ReportDialog({ target, onClose, allowBlockOption = true }: ReportDialogProps) {
  const { reportContent, blockUser, isReporting, isBlocked } = useUserSafety();
  const [reason, setReason] = useState<string>(REPORT_REASONS[0].id);
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(false);

  const handleClose = () => {
    setReason(REPORT_REASONS[0].id);
    setDetails('');
    setAlsoBlock(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!target) return;
    const reasonObj = REPORT_REASONS.find((r) => r.id === reason);
    await reportContent({
      targetType: target.targetType,
      targetId: target.targetId,
      reportedUserId: target.reportedUserId,
      reason: reasonObj?.label || reason,
      details,
      preview: target.preview,
    });
    if (alsoBlock && target.reportedUserId) {
      blockUser(target.reportedUserId, target.displayLabel);
    }
    handleClose();
  };

  const canBlock =
    allowBlockOption &&
    !!target?.reportedUserId &&
    !isBlocked(target.reportedUserId);

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Flag className="w-4 h-4 text-destructive" />
            Report {target?.targetType === 'user' ? 'User' : 'Content'}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Help keep LunchLit safe and respectful. Reports are reviewed by our moderation team.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {target?.preview && (
            <div className="p-2.5 rounded-lg bg-secondary/60 border border-border text-xs text-muted-foreground line-clamp-2 italic">
              "{target.preview}"
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-xs font-semibold">Reason for report</Label>
            <div className="flex flex-wrap gap-1.5">
              {REPORT_REASONS.map((r) => (
                <Badge
                  key={r.id}
                  variant={reason === r.id ? 'default' : 'outline'}
                  className={`cursor-pointer text-xs py-1 px-2.5 transition-colors ${
                    reason === r.id
                      ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                      : 'hover:bg-secondary'
                  }`}
                  onClick={() => setReason(r.id)}
                >
                  {r.label}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="report-details" className="text-xs font-semibold">
              Additional details (optional)
            </Label>
            <Textarea
              id="report-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share any context that helps moderators review this quickly..."
              maxLength={500}
              rows={3}
              className="text-xs"
            />
          </div>

          {canBlock && (
            <label className="flex items-center gap-2.5 p-2.5 rounded-lg border border-border bg-secondary/30 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={alsoBlock}
                onChange={(e) => setAlsoBlock(e.target.checked)}
                className="rounded border-border"
              />
              <Ban className="w-3.5 h-3.5 text-destructive shrink-0" />
              <span>
                Also block <strong>{target?.displayLabel || 'this user'}</strong> so I no longer see their posts or messages.
              </span>
            </label>
          )}

          <div className="flex items-start gap-2 text-[11px] text-muted-foreground bg-primary/5 border border-primary/15 rounded-lg p-2.5">
            <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span>
              If someone is in immediate danger, please contact a trusted adult, school counselor, or call/text <strong>988</strong> (US).
            </span>
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="destructive"
              size="sm"
              disabled={isReporting}
              className="gap-1.5"
            >
              <Flag className="w-3.5 h-3.5" />
              {isReporting ? 'Submitting...' : 'Submit Report'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
