// Make a self-contained snapshot of the active step, including the selected theme.
export async function saveSvg(svg, filename) {
  const copy = svg.cloneNode(true)
  const styles = [
    'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray',
    'stroke-linecap', 'stroke-linejoin', 'font-family', 'font-size', 'font-weight',
    'text-anchor', 'dominant-baseline', 'opacity', 'letter-spacing',
  ]
  const nodes = [svg, ...svg.querySelectorAll('*')]
  const copies = [copy, ...copy.querySelectorAll('*')]
  for (const [i, el] of nodes.entries()) {
    const style = getComputedStyle(el)
    for (const key of styles) copies[i].style.setProperty(key, style.getPropertyValue(key))
    copies[i].removeAttribute('tabindex')
    copies[i].removeAttribute('role')
    if (el.localName !== 'image') continue
    const src = el.getAttribute('href')
    if (src?.startsWith('data:')) continue
    const result = await fetch(src)
    if (!result.ok) throw new Error('Diagram asset unavailable')
    const blob = await result.blob()
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(reader.error)
      reader.readAsDataURL(blob)
    })
    copies[i].setAttribute('href', data)
  }
  const { width, height } = svg.viewBox.baseVal
  copy.setAttribute('width', String(width))
  copy.setAttribute('height', String(height))
  const background = document.createElementNS(svg.namespaceURI, 'rect')
  background.setAttribute('width', '100%')
  background.setAttribute('height', '100%')
  background.setAttribute('fill', getComputedStyle(svg).getPropertyValue('--vp-c-bg').trim())
  copy.prepend(background)
  const data = new XMLSerializer().serializeToString(copy)
  const link = document.createElement('a')
  link.download = filename + '.svg'
  link.href = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml;charset=utf-8' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
