import { serve } from 'bun'

const port = process.env.PORT || 3000

serve({
  port,
  async fetch(request) {
    const url = new URL(request.url)
    let pathname = url.pathname

    // Default to test.html
    if (pathname === '/') {
      pathname = '/test.html'
    }

    // Serve static files
    const file = Bun.file('.' + pathname)
    
    if (await file.exists()) {
      return new Response(file)
    }

    return new Response('Not Found', { status: 404 })
  },
})

console.log(`🚀 Server running at http://localhost:${port}`)
console.log(`📄 Open http://localhost:${port}/test.html to test the SDK`)

