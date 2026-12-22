// Compatibility entry point for cached pages.
(() => {
  const script = document.createElement('script')
  script.src = new URL('gallery.js', document.currentScript.src).href
  document.head.appendChild(script)
})()
