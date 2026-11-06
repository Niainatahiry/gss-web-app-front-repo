export const REGION_OPTIONS = [
  { value: 'REGION_FREE', label: 'Region Free' },
  { value: 'EU', label: 'Europe' },
  { value: 'EEA', label: 'European Economic Area' },
  { value: 'NA', label: 'North America' },
  { value: 'LATAM', label: 'Latin America' },
  { value: 'APAC', label: 'Asia-Pacific' },
  { value: 'MENA', label: 'Middle East & North Africa' },
  { value: 'AFRICA', label: 'Africa' },
  { value: 'OCEANIA', label: 'Oceania' },
  { value: 'RU_CIS', label: 'Russia & CIS' },
  { value: 'ROW', label: 'Rest of the World' },
  { value: 'OTHER', label: 'Other' },
]

export function regionLabel(code) {
  return REGION_OPTIONS.find((region) => region.value === code)?.label ?? code ?? '—'
}
