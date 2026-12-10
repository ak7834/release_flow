import { Clock, Sparkles } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { formatTrialCountdown } from './SubscriptionOfferModal';

interface TrialStatusBannerProps {
  onOpenOffer: () => void;
}

export function TrialStatusBanner({ onOpenOffer }: TrialStatusBannerProps) {
  const { subscription, trialRemainingMs } = useWorkspace();

  if (subscription.plan !== 'TRIAL_2_DAY') {
    return null;
  }

  return (
    <div className="bg-slate-900 text-slate-100 border-b border-slate-800 px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span className="font-semibold text-white">2-Day Free Demo Active</span>
        <span className="text-slate-500">·</span>
        <span className="font-mono text-amber-300 tabular-nums">
          {formatTrialCountdown(trialRemainingMs)} remaining
        </span>
        <span className="hidden sm:inline text-slate-400">
          — Upgrade before trial ends with code <strong className="font-mono text-white">LAUNCH40</strong> for 40% off.
        </span>
      </div>

      <button
        type="button"
        onClick={onOpenOffer}
        className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <Sparkles className="w-3 h-3" />
        Claim 40% Offer & Upgrade
      </button>
    </div>
  );
}
