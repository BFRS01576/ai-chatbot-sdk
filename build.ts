import { execSync } from 'child_process'
import { statSync, readFileSync, writeFileSync } from 'fs'
import { readdir, unlink } from 'fs/promises'

console.log('Generating Tailwind CSS v4...')
execSync('bunx @tailwindcss/cli -i src/styles/input.css -o src/styles/generated-styles.css --minify', {
  stdio: 'inherit',
})

console.log('Bundling with Bun...')
const result = await Bun.build({
  entrypoints: ['src/index.tsx'],
  outdir: 'dist',
  minify: true,
  format: 'iife',
  globalName: 'ChatbotSDK',
  target: 'browser',
  sourcemap: 'none',
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  plugins: [
    {
      name: 'css-text-loader',
      setup(build) {
        build.onLoad({ filter: /\.css$/ }, async (args) => {
          const text = await Bun.file(args.path).text()
          return {
            contents: `export default ${JSON.stringify(text)};`,
            loader: 'js',
          }
        })
      },
    },
  ],
})

if (!result.success) {
  console.error('Build failed:')
  for (const log of result.logs) {
    console.error(log)
  }
  process.exit(1)
}

// Find and rename the output file to chatbot-sdk.js
const files = await readdir('dist')
const jsFile = files.find((f) => f.endsWith('.js') && f !== 'chatbot-sdk.js')
if (jsFile) {
  const content = readFileSync(`dist/${jsFile}`, 'utf-8')
  writeFileSync('dist/chatbot-sdk.js', content)
  await unlink(`dist/${jsFile}`)
}

const size = statSync('dist/chatbot-sdk.js').size
console.log('chatbot-sdk.js built — ' + (size / 1024).toFixed(1) + ' KB')

