import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { DEFAULT_THEME, THEME_KEY, THEMES } from '../src/theme/themes.ts'

describe('index.html', () => {
  it('knows the same themes and default as the app, so the first paint is right', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    const script = /<script>([\s\S]*?)<\/script>/.exec(html)![1]
    for (const t of THEMES) {
      expect(script).toContain(`'${t.id}'`)
      expect(script).toContain(`${t.id}: '${t.themeColor}'`) // the status bar's colour
    }
    expect(script).toContain(`'${THEME_KEY}'`)
    expect(script).toContain(`: '${DEFAULT_THEME}'`)
  })

  it('is allowed by the Content-Security-Policy, whose hash must match the inline script exactly', () => {
    const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
    const script = /<script>([\s\S]*?)<\/script>/.exec(html)![1]
    const hash = createHash('sha256').update(script).digest('base64')
    const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8')
    const csp = /^\s*Content-Security-Policy: (.*)$/m.exec(headers)![1]
    const scriptSrc = csp.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src '))
    // If this fails after editing the script in index.html, put the new hash in public/_headers.
    expect(scriptSrc).toContain(`'sha256-${hash}'`)
  })
})
