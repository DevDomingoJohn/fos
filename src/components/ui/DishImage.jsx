import { useEffect, useState } from 'react'

const gradients = [
  'from-[#e6d3b3] to-[#c9a27a]',
  'from-[#d9c9a8] to-[#a8b59a]',
  'from-[#e8c4a8] to-[#c98a6b]',
  'from-[#cfd6c2] to-[#8fa08a]',
  'from-[#ead9c0] to-[#b99b74]',
]

function hashIndex(value = '') {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) % 997
  return hash % gradients.length
}

export default function DishImage({ src, alt, name = '', className = '' }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  if (!src || failed) {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${
          gradients[hashIndex(name)]
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-display text-6xl font-semibold text-ink/25">
          {name.trim().charAt(0) || 'f'}
        </span>
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.2em] text-ink/40">
          photo soon
        </span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  )
}
