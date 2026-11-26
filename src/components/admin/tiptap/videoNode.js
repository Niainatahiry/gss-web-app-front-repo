import { Node, mergeAttributes } from '@tiptap/core'

/**
 * Minimal TipTap nodes for the <video><source> markup found in Steam edition
 * blocks. StarterKit does not know those tags, so without these nodes an
 * administrator opening an imported edition would silently lose its videos.
 */
export const VideoSource = Node.create({
  name: 'videoSource',
  atom: true,
  selectable: false,
  draggable: false,

  addAttributes() {
    return {
      src: { default: null },
      type: { default: null },
    }
  },

  parseHTML() {
    return [{ tag: 'video source' }, { tag: 'source' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['source', mergeAttributes(HTMLAttributes)]
  },
})

export const Video = Node.create({
  name: 'video',
  group: 'block',
  content: 'videoSource*',
  draggable: true,

  addAttributes() {
    return {
      poster: { default: null },
      width: { default: null },
      height: { default: null },
      autoplay: { default: null },
      muted: { default: null },
      loop: { default: null },
      playsinline: { default: null },
      preload: { default: null },
    }
  },

  parseHTML() {
    return [{ tag: 'video' }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['video', mergeAttributes(HTMLAttributes), 0]
  },
})
