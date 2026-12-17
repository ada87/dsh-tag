/**
 * Host smoke test: boots the plugin against a temporary DSH_HOME and exercises
 * the /tags contract without a running dsh.
 */
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const home = mkdtempSync(join(tmpdir(), 'dsh-tag-smoke-'))
process.env.DSH_HOME = home

const { apply } = await import('../lib/index.js')

function makeRequest(method, url, body, options = {}) {
  const chunks = body === undefined ? [] : [Buffer.from(JSON.stringify(body))]
  return {
    method,
    url,
    headers: { host: '127.0.0.1:3099', ...(options.headers ?? {}) },
    socket: { remoteAddress: options.remoteAddress ?? '127.0.0.1' },
    on() {},
    off() {},
    resume() {},
    async *[Symbol.asyncIterator]() {
      for (const chunk of chunks) yield chunk
    },
  }
}

function makeResponse() {
  return {
    statusCode: 0,
    headers: {},
    headersSent: false,
    writableEnded: false,
    body: '',
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value
    },
    writeHead(status, headers = {}) {
      this.statusCode = status
      this.headersSent = true
      for (const [key, value] of Object.entries(headers)) this.headers[key.toLowerCase()] = value
    },
    write(chunk) {
      this.body += chunk
      return true
    },
    end(chunk) {
      if (chunk) this.body += chunk
      this.writableEnded = true
    },
    on() {},
    flushHeaders() {},
  }
}

async function call(route, method, path, body, options) {
  const res = makeResponse()
  await route.handler(makeRequest(method, path, body, options), res)
  return { status: res.statusCode, headers: res.headers, json: res.body ? JSON.parse(res.body) : null }
}

const routes = []
const effects = []
const ctx = {
  webServer: {
    register(route) {
      routes.push(route)
      return () => {}
    },
    getOrigin: () => 'http://127.0.0.1:3099',
  },
  effect(fn, label) {
    effects.push({ label, dispose: fn() })
  },
  get(name) {
    if (name === 'workspaceRegistry') {
      return { list: () => [{ id: 'ws1', path: 'D:/work/demo' }] }
    }
    return undefined
  },
}

try {
  await apply(ctx)
  assert.equal(routes.length, 1, 'one prefix route')
  assert.equal(routes[0].kind, 'prefix')
  assert.equal(routes[0].path, '/tags')
  assert.equal(routes[0].auth, 'anonymous', 'dsh 0.3 route registration keeps reads public')
  const route = routes[0]

  {
    const response = await call(route, 'GET', '/tags')
    assert.equal(response.status, 200)
    assert.equal(response.json.tags.length, 4, 'business defaults seeded')
    assert.deepEqual(response.json.tags.map(tag => tag.id), ['design', 'code', 'ops', 'temp'])
    assert.deepEqual(response.json.sessions, {})
    assert.deepEqual(response.json.workspaces, [])
    assert.equal(response.json.version, 4)
    assert.deepEqual(response.json.reads, {}, 'nothing is read before a Session is touched')
    assert.deepEqual(response.json.settings, { filterPlacement: 'bar', showFilter: true }, 'the filter bar is on by default')
  }

  {
    const response = await call(route, 'PUT', '/tags/reads/s1', { readAt: 0, unread: true, at: 500 })
    assert.equal(response.status, 200)
    assert.deepEqual(response.json.read, { readAt: 0, unread: true, at: 500 })
    assert.equal(response.json.snapshot.reads.s1.unread, true)
    const older = await call(route, 'POST', '/tags/reads', {
      sessions: { s1: { readAt: 100, unread: false, at: 400 } },
    })
    assert.equal(older.json.reads.s1.unread, true, 'an older device cannot clear a newer mark')
    const newer = await call(route, 'POST', '/tags/reads', {
      sessions: { s1: { readAt: 900, unread: false, at: 900 } },
    })
    assert.deepEqual(newer.json.reads.s1, { readAt: 900, unread: false, at: 900 })
  }

  {
    const menu = await call(route, 'PATCH', '/tags/settings', { filterPlacement: 'menu' })
    assert.equal(menu.status, 200)
    assert.deepEqual(menu.json.snapshot.settings, { filterPlacement: 'menu', showFilter: true })

    const hidden = await call(route, 'PATCH', '/tags/settings', { filterPlacement: 'hidden' })
    assert.deepEqual(hidden.json.snapshot.settings, { filterPlacement: 'hidden', showFilter: false })

    const legacyOn = await call(route, 'PATCH', '/tags/settings', { showFilter: true })
    assert.deepEqual(legacyOn.json.snapshot.settings, { filterPlacement: 'bar', showFilter: true }, 'old clients turn the bar back on')

    const legacyOff = await call(route, 'PATCH', '/tags/settings', { showFilter: false })
    assert.deepEqual(legacyOff.json.snapshot.settings, { filterPlacement: 'hidden', showFilter: false })

    const reread = await call(route, 'GET', '/tags')
    assert.deepEqual(reread.json.settings, { filterPlacement: 'hidden', showFilter: false }, 'the setting survives a fresh read')
  }

  {
    const response = await call(route, 'PATCH', '/tags/settings', { filterPlacement: 'sidebar' })
    assert.equal(response.status, 400, 'filterPlacement must be bar, menu or hidden')
    assert.equal(response.json.error.code, 'bad-settings')
  }

  {
    const response = await call(route, 'PATCH', '/tags/settings', { showFilter: 'no' })
    assert.equal(response.status, 400, 'showFilter must be a boolean')
    assert.equal(response.json.error.code, 'bad-settings')
  }

  let created
  {
    const response = await call(route, 'POST', '/tags', { label: '会议', color: 'amber' })
    assert.equal(response.status, 201)
    created = response.json.tag
    assert.match(created.id, /^tag_/)
    assert.equal(response.json.snapshot.tags.length, 5)
  }

  {
    const response = await call(route, 'POST', '/tags', { label: '重复颜色', color: 'amber' })
    assert.equal(response.status, 409, 'a color can only belong to one tag')
    assert.equal(response.json.error.code, 'color-in-use')
  }

  {
    const response = await call(route, 'PATCH', `/tags/${created.id}`, { order: 1 })
    assert.equal(response.status, 200)
    const reread = await call(route, 'GET', '/tags')
    assert.equal(reread.json.tags[0].id, created.id, 'snapshots follow the stored order')
  }

  {
    const response = await call(route, 'PUT', '/tags/sessions/s1', { tagId: 'design' })
    assert.equal(response.status, 200)
    assert.equal(response.json.snapshot.sessions.s1, 'design')
  }

  {
    const response = await call(route, 'PUT', '/tags/sessions/s1', { tagId: 'code' })
    assert.equal(response.status, 200)
    assert.equal(response.json.snapshot.sessions.s1, 'code', 'a new tag replaces the old one')
  }

  {
    const response = await call(route, 'PUT', '/tags/workspaces/ws1', { tagId: 'code' })
    assert.equal(response.status, 200)
    assert.deepEqual(response.json.snapshot.workspaces, [{ id: 'ws1', path: 'D:/work/demo', tagId: 'code' }])
  }

  {
    const response = await call(route, 'PATCH', `/tags/${created.id}`, { label: '会议2', color: 'pink' })
    assert.equal(response.status, 200)
    assert.equal(response.json.tag.label, '会议2')
    assert.equal(response.json.tag.color, 'pink')
  }

  {
    await call(route, 'PUT', '/tags/sessions/s2', { tagId: created.id })
    const response = await call(route, 'DELETE', `/tags/${created.id}`)
    assert.equal(response.status, 200)
    assert.equal(response.json.snapshot.sessions.s2, undefined, 'deleting a tag clears its assignment')
    assert.equal(response.json.snapshot.tags.length, 4)
  }

  {
    const response = await call(route, 'PUT', '/tags/sessions/s1', { tagId: null })
    assert.equal(response.status, 200)
    assert.equal(response.json.snapshot.sessions.s1, undefined, 'null clears the target')
  }

  {
    const response = await call(route, 'PUT', '/tags/sessions/s1', { tagId: 'missing' })
    assert.equal(response.status, 400)
  }

  {
    const response = await call(route, 'PUT', '/tags/sessions/s1', {})
    assert.equal(response.status, 400, 'tagId is required')
  }

  {
    const response = await call(route, 'GET', '/tags/health')
    assert.equal(response.status, 200)
    assert.deepEqual(response.json.features, { sessions: true, workspaces: true, reads: true })
  }

  {
    const response = await call(route, 'POST', '/tags', { label: 'x', color: 'green' }, { remoteAddress: '10.0.0.9' })
    assert.equal(response.status, 401, 'remote mutation without an origin is rejected')
  }

  {
    const response = await call(
      route,
      'PUT',
      '/tags/sessions/s3',
      { tagId: 'design' },
      { remoteAddress: '10.0.0.9', headers: { origin: 'http://127.0.0.1:3099' } },
    )
    assert.equal(response.status, 200, 'a same-origin remote mutation is accepted')
  }

  {
    const response = await call(route, 'GET', '/tags', undefined, { headers: { origin: 'https://evil.example' } })
    assert.equal(response.status, 403, 'cross-origin read is rejected')
  }

  {
    const state = JSON.parse(readFileSync(join(home, 'state', 'dsh-tag.json'), 'utf8'))
    assert.equal(state.tags.length, 4, 'state file persisted')
    assert.equal(state.workspaces.ws1.tagId, 'code')
    assert.equal(state.sessions.s1, undefined)
    assert.equal(state.settings.showFilter, false, 'settings persist with the state')
    assert.equal(state.settings.filterPlacement, 'hidden', 'the placement persists with the state')
  }

  {
    const modernRoutes = []
    const modernEffects = []
    let admitted = 0
    const modernCtx = {
      webServer: {
        register(route) {
          modernRoutes.push(route)
          return () => {}
        },
        getOrigin: () => 'http://127.0.0.1:3099',
      },
      effect(fn, label) {
        modernEffects.push({ label, dispose: fn() })
      },
      get(name) {
        if (name === 'workspaceRegistry') return { list: () => [] }
        return undefined
      },
      inject(deps, callback) {
        assert.deepEqual(deps, ['connection', 'connection.authentication'])
        callback({
          get(name) {
            if (name !== 'connection') return undefined
            return {
              admit() {
                admitted += 1
                return { peer: {} }
              },
            }
          },
        })
        return Promise.resolve()
      },
    }
    await apply(modernCtx)
    assert.equal(modernRoutes.length, 1)
    assert.equal(modernRoutes[0].auth, 'anonymous')
    const response = await call(
      modernRoutes[0],
      'PUT',
      '/tags/sessions/modern',
      { tagId: 'design' },
      { remoteAddress: '10.0.0.9' },
    )
    assert.equal(response.status, 200, 'remote write uses the injected modern connection')
    assert.ok(admitted > 0, 'connection.admit was called through the modern resolver')
    for (const item of modernEffects) item.dispose?.()
  }

  console.log('dsh-tag host smoke: ok')
} finally {
  rmSync(home, { recursive: true, force: true })
}
