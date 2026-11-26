/**
 * Styles partagés par les contrôles de formulaire (input, textarea, select).
 * Centralisés ici : un seul endroit à modifier pour que les trois contrôles
 * gardent exactement le même look.
 */
export const controlClass = [
  'w-full rounded-control border border-admin-border bg-admin-card px-3 py-2',
  'font-body text-sm text-slate-900 shadow-sm outline-none transition-colors',
  'placeholder:text-slate-400',
  'focus-visible:border-admin-ring focus-visible:ring-2 focus-visible:ring-admin-ring/25',
  'disabled:cursor-not-allowed disabled:bg-admin-muted disabled:opacity-70',
].join(' ')
