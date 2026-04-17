import type { SafetyStatus } from '@/types/brief';

export function safetyBadgeStyle(status: SafetyStatus) {
  switch (status) {
    case 'safe':
      return 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
    case 'review-needed':
      return 'border-amber-500/40 bg-amber-500/10 text-amber-300';
    case 'escalate':
      return 'border-red-500/40 bg-red-500/10 text-red-300';
  }
}

export function safetyLabel(status: SafetyStatus): string {
  switch (status) {
    case 'safe':
      return 'Safe to share';
    case 'review-needed':
      return 'Needs clinician review';
    case 'escalate':
      return 'Escalate';
  }
}
