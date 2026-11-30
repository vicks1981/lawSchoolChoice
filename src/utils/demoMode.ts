export function detectDemoMode(search?: string): boolean {
  const query =
    search !== undefined
      ? search
      : typeof window !== 'undefined'
      ? window.location.search
      : '';
  const val = new URLSearchParams(query).get('demo');
  return val === 'true' || val === '1';
}

export const IS_DEMO_MODE = detectDemoMode();

export function getDisplayFirstName(candidateName?: string): string {
  const trimmed = (candidateName || '').trim();
  if (!trimmed) return 'Applicant';
  return trimmed.split(/\s+/)[0] || 'Applicant';
}
