import { serveStaticFiles } from './serve-static-files.js'

describe('#serveStaticFiles', () => {
  const server = { route: jest.fn() }

  beforeEach(() => {
    serveStaticFiles.plugin.register(server)
  })

  test('Should register the favicon and assets routes', () => {
    const routes = server.route.mock.calls[0][0]

    expect(routes.map(({ path }) => path)).toEqual([
      '/favicon.ico',
      expect.stringContaining('/{param*}')
    ])
  })

  test('Should respond to favicon requests with 204 and an icon type', () => {
    const [favicon] = server.route.mock.calls[0][0]
    const type = jest.fn().mockReturnValue('response')
    const code = jest.fn().mockReturnValue({ type })
    const h = { response: jest.fn().mockReturnValue({ code }) }

    expect(favicon.handler({}, h)).toBe('response')
    expect(code).toHaveBeenCalledWith(204)
    expect(type).toHaveBeenCalledWith('image/x-icon')
  })
})
