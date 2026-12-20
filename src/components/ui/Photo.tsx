import { useState } from 'react'
import { imageUrl } from '../../lib/images'

interface Props {
  path: string
  alt: string
  className?: string
  eager?: boolean
}

/** Fotografia con caricamento differito e comparsa morbida. */
export function Photo({ path, alt, className = '', eager = false }: Props) {
  const [loaded, setLoaded] = useState(false)
  if (!path) return null
  return (
    <img
      src={imageUrl(path)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={`bg-sand object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  )
}
