import { Link } from 'react-router-dom'

function ProductBreadcrumb({ item, family }) {
  return (
    <nav aria-label="Fil d'Ariane" className="mb-5 flex flex-wrap items-center gap-2 font-body text-xs text-white/40">
      <Link to="/" className="transition-colors hover:text-white">Accueil</Link>
      <span aria-hidden="true">/</span>
      <Link to="/search" className="transition-colors hover:text-white">Catalogue</Link>
      {family && (
        <>
          <span aria-hidden="true">/</span>
          <Link to={family.url} className="transition-colors hover:text-white">{family.name}</Link>
        </>
      )}
      {item && (
        <>
          <span aria-hidden="true">/</span>
          <span className="text-white/70">{item.name}</span>
        </>
      )}
    </nav>
  )
}

export default ProductBreadcrumb
