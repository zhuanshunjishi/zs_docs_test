import { onMounted, onUnmounted } from 'vue'

const tableSelector = '.vp-doc .specification-table'
const dragThreshold = 6
const scrollableClass = 'specification-table-scrollable'
const draggingClass = 'specification-table-dragging'

function findTable(target) {
  return target instanceof Element ? target.closest(tableSelector) : null
}

export function useSpecificationTableDrag() {
  let gesture
  let draggedTable

  function clearGesture() {
    const previous = gesture
    gesture = null
    if (!previous?.dragging) return

    const { table, pointerId } = previous
    table.classList.remove(draggingClass)
    if (table.hasPointerCapture(pointerId)) table.releasePointerCapture(pointerId)
  }

  function updateCursor(event) {
    if (event.pointerType !== 'mouse') return
    const table = findTable(event.target)
    if (table) table.classList.toggle(scrollableClass, table.scrollWidth > table.clientWidth)
  }

  function startGesture(event) {
    draggedTable = null
    if (event.pointerType !== 'mouse' || !event.isPrimary || event.button !== 0) return

    clearGesture()
    const table = findTable(event.target)
    if (!table || table.scrollWidth <= table.clientWidth) return

    const bounds = table.getBoundingClientRect()
    // The scrollbar remains available for native dragging.
    if (event.clientY >= bounds.top + table.clientTop + table.clientHeight) return

    gesture = {
      table,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
    }
  }

  function moveGesture(event) {
    if (gesture?.pointerId !== event.pointerId) return
    const { table, x, y } = gesture
    if (!table.isConnected || !(event.buttons & 1)) {
      clearGesture()
      return
    }

    const offsetX = event.clientX - x
    const offsetY = event.clientY - y
    if (!gesture.dragging) {
      if (Math.max(Math.abs(offsetX), Math.abs(offsetY)) < dragThreshold) return
      if (Math.abs(offsetX) <= Math.abs(offsetY)) {
        clearGesture()
        return
      }

      gesture.dragging = true
      table.classList.add(draggingClass)
      table.setPointerCapture(event.pointerId)
      const selection = document.getSelection()
      if (selection && !selection.isCollapsed && table.contains(selection.anchorNode)) {
        selection.removeAllRanges()
      }
    }

    event.preventDefault()
    table.scrollLeft -= offsetX
    gesture.x = event.clientX
  }

  function endGesture(event) {
    if (gesture?.pointerId !== event.pointerId) return
    if (event.type === 'pointerup' && gesture.dragging) draggedTable = gesture.table
    clearGesture()
  }

  function preventNativeDrag(event) {
    if (gesture?.table.contains(event.target)) event.preventDefault()
  }

  function preventDragClick(event) {
    if (!draggedTable || event.detail === 0) return
    const table = draggedTable
    draggedTable = null
    if (table.contains(event.target)) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  const events = {
    pointerover: updateCursor,
    pointerdown: startGesture,
    pointermove: moveGesture,
    pointerup: endGesture,
    pointercancel: endGesture,
    lostpointercapture: endGesture,
    dragstart: preventNativeDrag,
    click: preventDragClick,
  }

  onMounted(() => {
    for (const [event, handler] of Object.entries(events)) {
      document.addEventListener(event, handler, true)
    }
    window.addEventListener('blur', clearGesture)
  })

  onUnmounted(() => {
    clearGesture()
    for (const [event, handler] of Object.entries(events)) {
      document.removeEventListener(event, handler, true)
    }
    window.removeEventListener('blur', clearGesture)
  })
}
