import { useEffect } from 'react'

export default function RoomLight() {
  useEffect(() => {
    const root = document.documentElement
    const rooms = Array.from(
      document.querySelectorAll<HTMLElement>('[data-room]'),
    )
    if (!rooms.length) return

    let frame = 0

    const update = () => {
      const center = window.innerHeight * 0.45
      let best = 'hero'
      let bestDistance = Number.POSITIVE_INFINITY

      for (const room of rooms) {
        const rect = room.getBoundingClientRect()
        if (rect.bottom < 0 || rect.top > window.innerHeight) continue
        const distance = Math.abs(rect.top + rect.height / 2 - center)
        if (distance < bestDistance) {
          bestDistance = distance
          best = room.dataset.room ?? 'hero'
        }
      }

      if (root.dataset.room !== best) root.dataset.room = best
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        update()
      })
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
      root.removeAttribute('data-room')
    }
  }, [])

  return <div className="room-light" aria-hidden="true" />
}
