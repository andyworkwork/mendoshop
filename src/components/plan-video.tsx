'use client'

/** `preload="none"`: el video no se descarga hasta que alguien toca reproducir. Al empezar uno, se pausan los demás. */
export function PlanVideo({ name, label }: { name: string; label: string }) {
  return (
    <video
      className="home-video"
      src={`/video/${name}.mp4`}
      poster={`/video/${name}.webp`}
      width={720}
      height={1280}
      controls
      playsInline
      preload="none"
      aria-label={label}
      onPlay={(e) => {
        const current = e.currentTarget
        document.querySelectorAll('video').forEach((v) => {
          if (v !== current) v.pause()
        })
      }}
    />
  )
}
