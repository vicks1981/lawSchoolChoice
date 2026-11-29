export function detectDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  const val = new URLSearchParams(window.location.search).get('demo');
  return val === 'true' || val === '1';
}

export const IS_DEMO_MODE = detectDemoMode();

export function anonymizeDemoCopy(text: string): string {
  if (!IS_DEMO_MODE) return text;
  return text
    .replace(/Moravian University/g, 'your university')
    .replace(/Prioritize Moravian Cumulative GPA/g, 'Prioritize Cumulative Undergraduate GPA')
    .replace(/her Moravian Political Science/g, 'your Political Science')
    .replace(/her Moravian/g, 'your undergraduate')
    .replace(/at Moravian\b/g, 'in undergrad')
    .replace(/\bMoravian\b/g, 'undergraduate')
    .replace(/\bher\b/g, 'your');
}
