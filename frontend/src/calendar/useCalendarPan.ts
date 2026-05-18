import { useEffect } from 'react'
import type { RefObject } from 'react'

const PAN_IGNORE = 'button, a, input, select, textarea, label, [draggable], [data-no-pan]'

export function useCalendarPan(
  containerRef: RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  useEffect(() => {
    const el = containerRef.current
    if (!el || !enabled) return

    let active = false
    let pointerId = -1
    let originX = 0
    let originY = 0
    let scrollLeft = 0
    let scrollTop = 0

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      const target = event.target as HTMLElement
      if (target.closest(PAN_IGNORE)) return

      active = true
      pointerId = event.pointerId
      originX = event.clientX
      originY = event.clientY
      scrollLeft = el.scrollLeft
      scrollTop = el.scrollTop
      el.setPointerCapture(pointerId)
      el.classList.add('calendar-scroll--panning')
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!active || event.pointerId !== pointerId) return
      el.scrollLeft = scrollLeft - (event.clientX - originX)
      el.scrollTop = scrollTop - (event.clientY - originY)
    }

    const endPan = (event: PointerEvent) => {
      if (!active || event.pointerId !== pointerId) return
      active = false
      el.classList.remove('calendar-scroll--panning')
      if (el.hasPointerCapture(pointerId)) {
        el.releasePointerCapture(pointerId)
      }
    }

    el.addEventListener('pointerdown', onPointerDown)
    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerup', endPan)
    el.addEventListener('pointercancel', endPan)

    return () => {
      el.removeEventListener('pointerdown', onPointerDown)
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerup', endPan)
      el.removeEventListener('pointercancel', endPan)
      el.classList.remove('calendar-scroll--panning')
    }
  }, [containerRef, enabled])
}
