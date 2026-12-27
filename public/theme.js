// Blocking in the head, so it runs before the first paint. No imports, key and values must match useTheme.ts
try {
  const theme = localStorage.getItem('haeusle:theme')
  if (theme === 'light' || theme === 'dark') {
    document.documentElement.dataset.theme = theme
    for (const meta of document.querySelectorAll('meta[name="color-scheme"]')) {
      meta.content = theme
    }
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.media = meta.dataset.theme === theme ? 'all' : 'not all'
    }
  }
} catch {
  // Blocked site data: the page follows the device
}
