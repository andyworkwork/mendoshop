/** `preload="none"`: el video no se descarga hasta que alguien toca reproducir. */
export function HomeVideoSection() {
  return (
    <section id="por-que-vender" className="scroll-mt-24">
      <h2 className="home-heading mb-8 text-center">¿Por qué vender en Mendoshop?</h2>
      <video
        className="home-video"
        src="/video/por-que-vender-v1.mp4"
        poster="/video/por-que-vender-v1.webp"
        width={720}
        height={1280}
        controls
        playsInline
        preload="none"
        aria-label="Video: por qué vender en Mendoshop"
      />
    </section>
  )
}
