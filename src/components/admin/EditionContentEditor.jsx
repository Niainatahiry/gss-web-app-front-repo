import { useEffect, useMemo, useRef, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import TiptapImage from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import { Placeholder } from '@tiptap/extensions'
import {
  Bold,
  Code2,
  Columns3,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  ImageIcon,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListPlus,
  Pencil,
  Redo2,
  Rows3,
  Table2,
  Trash2,
  Undo2,
  Unlink,
} from 'lucide-react'
import { Button } from './AdminUI'
import { Label } from './ui/label'
import { cn } from '../../lib/cn'
import editorContentStyles from './contentStyles'
import descriptionStyles from '../product/descriptionStyles'
import { useImageUpload } from './useImageUpload'
import { Video, VideoSource } from './tiptap/videoNode'

const EMPTY_HTML = '<p></p>'

const INCLUDES_SNIPPET = `
<p><strong>Cette édition comprend :</strong></p>
<ul>
  <li>Jeu de base</li>
  <li>Contenu bonus à remplacer</li>
  <li>Contenu bonus à remplacer</li>
</ul>
`.trim()

const COMPARISON_SNIPPET = `
<table>
  <tbody>
    <tr>
      <th></th>
      <th>Standard</th>
      <th>Édition avancée</th>
    </tr>
    <tr>
      <td>Jeu de base</td>
      <td>✓</td>
      <td>✓</td>
    </tr>
    <tr>
      <td>Personnages supplémentaires</td>
      <td>—</td>
      <td>✓</td>
    </tr>
    <tr>
      <td>Contenu bonus</td>
      <td>—</td>
      <td>✓</td>
    </tr>
  </tbody>
</table>
`.trim()

/** An empty TipTap document serializes to "<p></p>"; store null instead. */
function normalizeHtml(html) {
  const value = String(html ?? '').trim()

  return value === EMPTY_HTML ? '' : value
}

/**
 * Removes executable markup before injecting the raw HTML into the preview.
 * The backend sanitizer is the real guard; this avoids running an old,
 * unsanitized row in the administrator's browser.
 */
function previewHtml(html) {
  if (!html) return ''

  const document = new DOMParser().parseFromString(html, 'text/html')

  document.querySelectorAll('script, iframe, object, embed, style, form, input, button').forEach((node) => node.remove())

  document.querySelectorAll('*').forEach((element) => {
    for (const attribute of [...element.attributes]) {
      const name = attribute.name.toLowerCase()
      const value = attribute.value.trim().toLowerCase()

      if (name.startsWith('on') || value.startsWith('javascript:')) {
        element.removeAttribute(attribute.name)
      }
    }
  })

  return document.body.innerHTML
}

function ToolButton({ active = false, label, children, ...props }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      aria-pressed={active || undefined}
      className={cn('h-8 w-8 rounded-control', active && 'bg-slate-200 text-slate-900')}
      {...props}
    >
      {children}
    </Button>
  )
}

function ToolbarDivider() {
  return <span className="mx-1 h-5 w-px bg-admin-border" aria-hidden="true" />
}

function ModeButton({ active, onClick, icon, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1 rounded-control px-2 py-1 font-body text-xs font-medium transition-colors',
        active ? 'bg-admin-card text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
      )}
    >
      {icon}
      {children}
    </button>
  )
}

/**
 * Rich editor for CatalogItem.editionContent.
 *
 * The stored value is still plain HTML (the storefront renders it with
 * dangerouslySetInnerHTML), but administrators get a constrained toolbar,
 * ready-made snippets and a live preview instead of a raw HTML textarea.
 */
function EditionContentEditor({
  value = '',
  onChange,
  label = "Contenu de l'édition",
  hint,
  disabled = false,
}) {
  const [mode, setMode] = useState('visual')
  const [draft, setDraft] = useState(value ?? '')
  const fileInputRef = useRef(null)
  const { uploading, error, upload } = useImageUpload()

  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  // Keep the textarea in sync with the editor without feeding every keystroke
  // back into TipTap (which would move the cursor).
  useEffect(() => {
    setDraft(value ?? '')
  }, [value])

  const editor = useEditor({
    editable: !disabled,
    // Toolbar active states rely on a re-render after each transaction.
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: {
            rel: 'nofollow noopener noreferrer',
            target: '_blank',
          },
        },
      }),
      TiptapImage.configure({ inline: false, allowBase64: false }),
      TableKit,
      Video,
      VideoSource,
      Placeholder.configure({
        placeholder: "Décrivez ce que contient cette édition (liste, tableau comparatif, bannière)…",
      }),
    ],
    content: value || '',
    editorProps: {
      attributes: {
        class: editorContentStyles,
        'aria-label': label,
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChangeRef.current?.(normalizeHtml(instance.getHTML()))
    },
  })

  useEffect(() => {
    if (!editor) return

    editor.setEditable(!disabled)
  }, [disabled, editor])

  useEffect(() => {
    if (!editor || mode !== 'visual') return

    if (normalizeHtml(value) !== normalizeHtml(editor.getHTML())) {
      editor.commands.setContent(value || '', { emitUpdate: false })
    }
  }, [editor, mode, value])

  const preview = useMemo(() => previewHtml(value), [value])

  function insertHtml(html) {
    if (!editor) return

    setMode('visual')
    editor.chain().focus().insertContent(html).run()
  }

  function editLink() {
    if (!editor) return

    const previous = editor.getAttributes('link').href ?? ''
    const href = window.prompt('Adresse du lien (https://…)', previous)

    if (href === null) return

    const chain = editor.chain().focus().extendMarkRange('link')

    if (href.trim() === '') {
      chain.unsetLink().run()

      return
    }

    chain.setLink({ href: href.trim() }).run()
  }

  function insertImageUrl() {
    if (!editor) return

    const url = window.prompt('Adresse de l’image (https://… ou /uploads/…)')

    if (!url || url.trim() === '') return

    setMode('visual')
    editor.chain().focus().setImage({ src: url.trim() }).run()
  }

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file || !editor) return

    const url = await upload(file)

    if (!url) return

    setMode('visual')
    editor.chain().focus().setImage({ src: url, alt: file.name }).run()
  }

  const inTable = editor?.isActive('table') ?? false

  return (
    <div className="block">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <Label className="mb-0">{label}</Label>
        <div className="inline-flex items-center rounded-control border border-admin-border bg-admin-muted p-0.5">
          <ModeButton
            active={mode === 'visual'}
            onClick={() => setMode('visual')}
            icon={<Pencil size={12} />}
          >
            Éditeur
          </ModeButton>
          <ModeButton
            active={mode === 'html'}
            onClick={() => setMode('html')}
            icon={<Code2 size={12} />}
          >
            HTML
          </ModeButton>
        </div>
      </div>

      <div className="rounded-control border border-admin-border bg-admin-card shadow-sm focus-within:border-admin-ring focus-within:ring-2 focus-within:ring-admin-ring/25">
        <div className={mode === 'visual' ? 'block' : 'hidden'}>
            <div className="flex flex-wrap items-center gap-0.5 rounded-t-control border-b border-admin-border bg-admin-muted/50 px-2 py-1.5">
              <ToolButton
                label="Annuler"
                disabled={!editor?.can().undo()}
                onClick={() => editor?.chain().focus().undo().run()}
              >
                <Undo2 size={16} />
              </ToolButton>
              <ToolButton
                label="Rétablir"
                disabled={!editor?.can().redo()}
                onClick={() => editor?.chain().focus().redo().run()}
              >
                <Redo2 size={16} />
              </ToolButton>

              <ToolbarDivider />

              <ToolButton
                label="Titre 1"
                active={editor?.isActive('heading', { level: 1 })}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
              >
                <Heading1 size={16} />
              </ToolButton>
              <ToolButton
                label="Titre 2"
                active={editor?.isActive('heading', { level: 2 })}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
              >
                <Heading2 size={16} />
              </ToolButton>
              <ToolButton
                label="Titre 3"
                active={editor?.isActive('heading', { level: 3 })}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
              >
                <Heading3 size={16} />
              </ToolButton>

              <ToolbarDivider />

              <ToolButton
                label="Gras"
                active={editor?.isActive('bold')}
                onClick={() => editor?.chain().focus().toggleBold().run()}
              >
                <Bold size={16} />
              </ToolButton>
              <ToolButton
                label="Italique"
                active={editor?.isActive('italic')}
                onClick={() => editor?.chain().focus().toggleItalic().run()}
              >
                <Italic size={16} />
              </ToolButton>

              <ToolbarDivider />

              <ToolButton
                label="Liste à puces"
                active={editor?.isActive('bulletList')}
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
              >
                <List size={16} />
              </ToolButton>
              <ToolButton
                label="Liste numérotée"
                active={editor?.isActive('orderedList')}
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
              >
                <ListOrdered size={16} />
              </ToolButton>

              <ToolbarDivider />

              <ToolButton
                label="Ajouter ou modifier un lien"
                active={editor?.isActive('link')}
                onClick={editLink}
              >
                <Link2 size={16} />
              </ToolButton>
              <ToolButton
                label="Retirer le lien"
                disabled={!editor?.isActive('link')}
                onClick={() => editor?.chain().focus().unsetLink().run()}
              >
                <Unlink size={16} />
              </ToolButton>

              <ToolbarDivider />

              <ToolButton
                label="Insérer une image (upload)"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus size={16} />
              </ToolButton>
              <ToolButton label="Insérer une image par URL" disabled={uploading} onClick={insertImageUrl}>
                <ImageIcon size={16} />
              </ToolButton>

              <ToolbarDivider />

              <ToolButton
                label="Insérer un tableau comparatif"
                onClick={() => insertHtml(COMPARISON_SNIPPET)}
              >
                <Table2 size={16} />
              </ToolButton>
              <ToolButton
                label="Ajouter une ligne"
                disabled={!inTable}
                onClick={() => editor?.chain().focus().addRowAfter().run()}
              >
                <Rows3 size={16} />
              </ToolButton>
              <ToolButton
                label="Ajouter une colonne"
                disabled={!inTable}
                onClick={() => editor?.chain().focus().addColumnAfter().run()}
              >
                <Columns3 size={16} />
              </ToolButton>
              <ToolButton
                label="Supprimer le tableau"
                disabled={!inTable}
                onClick={() => editor?.chain().focus().deleteTable().run()}
              >
                <Trash2 size={16} />
              </ToolButton>

              <ToolbarDivider />

              <ToolButton
                label="Insérer la liste « Cette édition comprend »"
                onClick={() => insertHtml(INCLUDES_SNIPPET)}
              >
                <ListPlus size={16} />
              </ToolButton>
            </div>

            <EditorContent editor={editor} />
        </div>
        {mode === 'html' && (
          <textarea
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value)
              onChange?.(event.target.value)
            }}
            spellCheck={false}
            disabled={disabled}
            aria-label={`${label} (HTML)`}
            className="min-h-[200px] w-full resize-y rounded-control bg-admin-card px-3 py-2 font-mono text-xs leading-relaxed text-slate-800 outline-none"
          />
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />

      {uploading && (
        <span className="mt-1 block font-body text-xs text-slate-500">Import de l’image…</span>
      )}
      {error && <span className="mt-1 block font-body text-xs text-red-600">{error}</span>}

      <div className="mt-2 rounded-control border border-slate-800 bg-tertiary-550 p-4">
        <p className="mb-2 flex items-center gap-1.5 font-body text-[11px] font-semibold uppercase tracking-wide text-white/50">
          <Eye size={12} />
          Aperçu (rendu boutique)
        </p>
        {preview ? (
          <div className={descriptionStyles} dangerouslySetInnerHTML={{ __html: preview }} />
        ) : (
          <p className="font-body text-sm text-white/40">
            Aucun contenu. Utilisez les modèles de la barre d’outils pour commencer.
          </p>
        )}
      </div>

      {hint && <span className="mt-1 block font-body text-xs text-slate-400">{hint}</span>}
    </div>
  )
}

export default EditionContentEditor
