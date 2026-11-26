import { cn } from '../../lib/cn'

/**
 * Header navigation item. One recipe for every control in the nav row — the
 * anchor links and the Browse dropdown trigger — so the row cannot drift into
 * two hover languages.
 *
 * Navigation is a ghost surface: the label is white/90 at rest and goes full
 * white over a faint white wash on hover. It never takes the yellow action
 * accent, which belongs to the search CTA in the same bar.
 *
 * Renders an <a> when `href` is passed, otherwise a <button>. `active` keeps
 * the hover finish applied while a panel controlled by this item is open.
 */
function navItemClass({ active = false, className } = {}) {
  return cn(
    'inline-flex h-11 items-center justify-center gap-2 rounded-control px-4',
    'font-body text-base font-semibold',
    'text-white/90 transition-colors duration-200 ease-material',
    'hover:bg-white/5 hover:text-white',
    'active:bg-white/10',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary',
    'focus-visible:ring-offset-2 focus-visible:ring-offset-primary',
    active && 'bg-white/5 text-white',
    className
  )
}

function NavItem({ href, active = false, className, ...props }) {
  const classes = navItemClass({ active, className })

  if (href) {
    return <a href={href} className={classes} {...props} />
  }

  return <button type="button" className={classes} {...props} />
}

export default NavItem
