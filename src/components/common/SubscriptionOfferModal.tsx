import { useState } from 'react';
import { Check, Clock, ShieldCheck, Tag, X } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';

interface SubscriptionOfferModalProps {
  open: boolean;
  onClose: () => void;
  lockedByExpiry?: boolean;
}

export function formatTrialCountdown(ms: number): string {
  if (ms <= 0) return '0h 0m';
  const totalMinutes = Math.floor(ms / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  return `${hours}h ${mins}m`;
}

export function SubscriptionOfferModal({
  open,
  onClose,
  lockedByExpiry = false,
}: SubscriptionOfferModalProps) {
  const {
    subscription,
    trialRemainingMs,
    upgradeSubscription,
    simulateTrialExpiry,
    restartTwoDayDemo,
    logout,
  } = useWorkspace();

  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');
  const [promoInput, setPromoInput] = useState('LAUNCH40');
  const [promoApplied, setPromoApplied] = useState(true);

  if (!open && !lockedByExpiry) return null;

  const isPromoValid = promoApplied && promoInput.trim().toUpperCase() === 'LAUNCH40';
  const baseProPrice = billingCycle === 'annual' ? 24 : 32;
  const finalProPrice = isPromoValid ? Math.round(baseProPrice * 0.6) : baseProPrice;
  const baseEntPrice = billingCycle === 'annual' ? 59 : 79;
  const finalEntPrice = isPromoValid ? Math.round(baseEntPrice * 0.75) : baseEntPrice;

  const handleActivate = (plan: 'PRO' | 'ENTERPRISE') => {
    upgradeSubscription(plan, billingCycle, isPromoValid ? 'LAUNCH40' : undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="offer-modal-title"
        className="w-full max-w-3xl max-h-[92vh] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-5 bg-slate-900 text-white flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="text-xs font-semibold text-amber-300">
              {lockedByExpiry
                ? 'Your 2-Day Free Demo Has Ended'
                : '2-Day Free Demo · Launch Upgrade Offer'}
            </div>
            <h2
              id="offer-modal-title"
              className="font-display text-xl font-bold text-white mt-1"
            >
              {lockedByExpiry
                ? 'Choose a Plan to Continue Using Shipmark'
                : 'Lock In 40% Off Before Your 48-Hour Demo Ends'}
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              {lockedByExpiry
                ? 'All your projects, issues, QA suites, and audit logs are safely preserved. Activate a plan below to resume immediately.'
                : `Time remaining in your 2-day free demo: ${formatTrialCountdown(trialRemainingMs)}. Upgrade now and keep every project, role portal, and setting uninterrupted.`}
            </p>
          </div>
          {!lockedByExpiry && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close upgrade modal"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Controls Strip: Billing Cycle + Promo Code */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  billingCycle === 'annual'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Annual (Save 25%)
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Monthly
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value.toUpperCase());
                    setPromoApplied(false);
                  }}
                  placeholder="Promo code"
                  className="pl-8 pr-2.5 py-1.5 text-xs font-mono uppercase bg-white border border-slate-300 rounded-md w-36"
                />
              </div>
              <button
                type="button"
                onClick={() => setPromoApplied(true)}
                className="px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer whitespace-nowrap"
              >
                {isPromoValid ? '40% Applied' : 'Apply Offer'}
              </button>
            </div>
          </div>

          {/* 2 Paid Plan Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Pro Team Plan */}
            <div className="p-5 bg-white border-2 border-blue-600 rounded-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-blue-700">Pro Team Plan</span>
                  <span className="font-mono font-semibold text-emerald-700">
                    {isPromoValid ? '40% OFF OFFER' : 'MOST POPULAR'}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                    ${finalProPrice}
                  </span>
                  {isPromoValid && (
                    <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                      ${baseProPrice}
                    </span>
                  )}
                  <span className="text-xs text-slate-500">/ seat / mo</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Everything needed for growing engineering, QA, and release teams.
                </p>

                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  {[
                    'Unlimited Projects, Sprints & Issue Queues',
                    'Full Admin, Manager & User Role Interfaces',
                    'Real-time Bug & Release Readiness Dashboards',
                    'Automated Audit Logs (365-day retention + CSV)',
                    'Slack / Webhook Critical Bug Alerts',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleActivate('PRO')}
                className="mt-6 w-full py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                Activate Pro Team Plan (${finalProPrice}/seat)
              </button>
            </div>

            {/* Enterprise Scale Plan */}
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">Enterprise Scale</span>
                  <span className="font-mono text-slate-500">SOC-2 READY</span>
                </div>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                    ${finalEntPrice}
                  </span>
                  {isPromoValid && (
                    <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                      ${baseEntPrice}
                    </span>
                  )}
                  <span className="text-xs text-slate-500">/ seat / mo</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Dedicated compliance, SSO governance, and custom release SLAs.
                </p>

                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  {[
                    'Everything in Pro Team + Unlimited Seats',
                    '730-Day Immutable Audit Compliance Vault',
                    'SAML SSO, SCIM Provisioning & Custom RBAC',
                    'Dedicated OpenAPI 3.0 Sandbox & Rate Quotas',
                    'Priority Release Engineering Support (24/7)',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-slate-700 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleActivate('ENTERPRISE')}
                className="mt-6 w-full py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
              >
                Activate Enterprise Plan (${finalEntPrice}/seat)
              </button>
            </div>
          </div>

          {/* Demo Testing Utility Footer */}
          <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
            <div className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Current status:{' '}
              <strong className="text-slate-900">
                {subscription.plan === 'TRIAL_2_DAY'
                  ? `2-Day Free Demo (${formatTrialCountdown(trialRemainingMs)} left)`
                  : `${subscription.plan} Plan Active`}
              </strong>
            </div>

            <div className="flex items-center gap-3">
              {!lockedByExpiry && subscription.plan === 'TRIAL_2_DAY' && (
                <button
                  type="button"
                  onClick={simulateTrialExpiry}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 underline cursor-pointer"
                >
                  <Clock className="w-3 h-3" />
                  Preview Day-3 Paywall
                </button>
              )}
              {lockedByExpiry && (
                <>
                  <button
                    type="button"
                    onClick={restartTwoDayDemo}
                    className="text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
                  >
                    Reset 48h Demo
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
