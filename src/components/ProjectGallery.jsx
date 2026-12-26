'use client';

import Image from 'next/image'
import { useRef, useState } from 'react'

export default function ProjectGallery({ images, title }) {
  const trackRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const hasMultipleImages = images.length > 1

  function goToSlide(index) {
    const track = trackRef.current
    if (!track) return
    const nextIndex = Math.max(0, Math.min(index, images.length - 1))
    track.scrollTo({
      left: nextIndex * track.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  function handleKeyDown(event) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      goToSlide(activeIndex + (event.key === 'ArrowRight' ? 1 : -1))
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      goToSlide(event.key === 'Home' ? 0 : images.length - 1)
    }
  }

  const controlClass = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors hover:bg-violet-500/10 disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400'

  return (
    <section
      aria-labelledby="project-gallery-heading"
      aria-roledescription="carousel"
      className="mb-16"
    >
      <div className="flex flex-wrap items-end justify-between gap-5 mb-6">
        <div>
          <h2 id="project-gallery-heading" className="text-2xl sm:text-3xl font-heading font-bold uppercase mb-3" style={{ color: 'var(--text-main)' }}>
            Project Gallery
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Swipe through the screens. Select an image to view it at full size.
          </p>
        </div>
        {hasMultipleImages && (
          <div className="flex items-center gap-3" style={{ color: 'var(--text-main)' }}>
            <button type="button" aria-label="Previous screenshot" disabled={activeIndex === 0} onClick={() => goToSlide(activeIndex - 1)} className={controlClass} style={{ borderColor: 'var(--border)' }}>
              <span aria-hidden="true">←</span>
            </button>
            <span className="font-mono text-xs tabular-nums" role="status" aria-live="polite" aria-atomic="true">
              <span className="sr-only">Screenshot </span>{String(activeIndex + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </span>
            <button type="button" aria-label="Next screenshot" disabled={activeIndex === images.length - 1} onClick={() => goToSlide(activeIndex + 1)} className={controlClass} style={{ borderColor: 'var(--border)' }}>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}
      </div>

      <div
        ref={trackRef}
        role="group"
        aria-label="Project screenshots. Use left and right arrow keys to browse."
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onScroll={event => {
          const track = event.currentTarget
          setActiveIndex(Math.min(images.length - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth))))
        }}
        className="flex overflow-x-auto snap-x snap-mandatory rounded-2xl border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400"
        style={{ backgroundColor: 'var(--card-bg)', borderColor: 'var(--border)' }}
      >
        {images.map((url, index) => (
          <div key={`${url}-${index}`} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${images.length}`} className="w-full shrink-0 snap-start snap-always">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={index === activeIndex ? 0 : -1}
              className="relative flex h-[65vh] min-h-64 max-h-[700px] items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-violet-400"
              aria-label={`View ${title} screenshot ${index + 1} at full size (opens in a new tab)`}
            >
              <Image
                src={url}
                alt={`${title} — screenshot ${index + 1}`}
                fill
                sizes="(min-width: 1280px) 1216px, 100vw"
                className="object-contain p-3 sm:p-6"
              />
            </a>
          </div>
        ))}
      </div>

      {hasMultipleImages && (
        <div className="flex flex-wrap justify-center gap-1 mt-4" role="group" aria-label="Choose a screenshot">
          {images.map((url, index) => (
            <button
              key={`${url}-${index}`}
              type="button"
              aria-label={`Go to screenshot ${index + 1}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => goToSlide(index)}
              className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              <span aria-hidden="true" className={`h-1.5 rounded-full transition-all motion-reduce:transition-none ${index === activeIndex ? 'w-7 bg-violet-400' : 'w-1.5 bg-violet-400/30'}`} />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
