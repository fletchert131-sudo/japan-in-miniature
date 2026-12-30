import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {places} from './source/data.js'

const html = readFileSync('site/index.html', 'utf8')
assert.deepEqual(places.map(p => p.key), ['tokyo','fuji','niseko','okinawa'])
assert.ok(!/@(CSS|ART|JS|LICENSE)@/.test(html), 'Unresolved page template')
assert.ok(!/<(?:script|img)\b[^>]*\bsrc\s*=\s*["']https?:/i.test(html), 'External script or image')
const assets = JSON.parse(html.match(/<script>window\.ART=(\{.*?\})<\/script>/s)?.[1] ?? '{}')
for (const place of places) {
  for (const suffix of ['', 'in', 'pm']) {
    const key = place.key + suffix
    const file = readFileSync('art/' + key + '.webp')
    assert.equal(assets[key] === 'data:image/webp;base64,' + file.toString('base64'), true, 'Missing or stale image: ' + key)
  }
}
assert.ok(html.includes(readFileSync('art/Manrope.ttf').toString('base64')), 'Missing font')
console.log('All four destinations and their images passed. SHA256', createHash('sha256').update(html).digest('hex'))
