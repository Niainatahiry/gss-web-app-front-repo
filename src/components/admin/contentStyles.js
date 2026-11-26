/**
 * Typography of the edition HTML editor (light admin theme).
 *
 * Mirrors the tags allowed by the backend DescriptionSanitizer so what the
 * administrator types looks close to the storefront rendering. The live
 * preview reuses `descriptionStyles` from the product components.
 */
const editorContentStyles = [
  'min-h-[200px] px-3 py-2 font-body text-sm leading-relaxed text-slate-800 outline-none',
  '[&_p]:mb-2',
  '[&_h1]:mt-4 [&_h1]:mb-2 [&_h1]:font-heading [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:text-slate-900',
  '[&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-slate-900',
  '[&_h3]:mt-3 [&_h3]:mb-1 [&_h3]:font-heading [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-900',
  '[&_ul]:mb-2 [&_ul]:list-disc [&_ul]:pl-5',
  '[&_ol]:mb-2 [&_ol]:list-decimal [&_ol]:pl-5',
  '[&_li]:mb-1',
  '[&_strong]:font-semibold',
  '[&_em]:italic',
  '[&_a]:text-blue-600 [&_a]:underline [&_a]:underline-offset-2',
  '[&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-slate-500',
  '[&_img]:my-2 [&_img]:max-w-full [&_img]:rounded-control',
  '[&_video]:my-2 [&_video]:max-w-full [&_video]:rounded-control',
  '[&_table]:my-3 [&_table]:w-full [&_table]:border-collapse',
  '[&_th]:min-w-[90px] [&_th]:border [&_th]:border-slate-300 [&_th]:bg-slate-100 [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_th]:font-semibold',
  '[&_td]:min-w-[90px] [&_td]:border [&_td]:border-slate-300 [&_td]:px-2 [&_td]:py-1 [&_td]:align-top',
  // Table column resize handles are disabled; keep the selected cell visible.
  '[&_.selectedCell]:relative [&_.selectedCell]:after:pointer-events-none [&_.selectedCell]:after:absolute [&_.selectedCell]:after:inset-0 [&_.selectedCell]:after:bg-blue-500/10',
  // Placeholder when the editor is empty.
  '[&_.is-editor-empty:first-child::before]:pointer-events-none [&_.is-editor-empty:first-child::before]:float-left [&_.is-editor-empty:first-child::before]:h-0 [&_.is-editor-empty:first-child::before]:text-slate-400 [&_.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]',
].join(' ')

export default editorContentStyles
