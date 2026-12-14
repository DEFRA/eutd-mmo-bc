import tls from 'node:tls'

import { secureContext } from './secure-context.js'

const cert = '-----BEGIN CERTIFICATE-----\nmock\n-----END CERTIFICATE-----'

describe('#secureContext', () => {
  const originalCreateSecureContext = tls.createSecureContext
  const originalEnv = process.env
  let server
  let addCACert

  beforeEach(() => {
    addCACert = jest.fn()
    tls.createSecureContext = jest
      .fn()
      .mockReturnValue({ context: { addCACert } })
    server = {
      decorate: jest.fn(),
      logger: { info: jest.fn() }
    }
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    tls.createSecureContext = originalCreateSecureContext
    process.env = originalEnv
  })

  test('Should add TRUSTSTORE_ certs to the secure context', () => {
    process.env.TRUSTSTORE_TEST = Buffer.from(cert).toString('base64')

    secureContext.plugin.register(server)
    const result = tls.createSecureContext()

    expect(addCACert).toHaveBeenCalledWith(cert)
    expect(result.context.addCACert).toBe(addCACert)
    expect(server.logger.info).not.toHaveBeenCalled()
  })

  test('Should log when no TRUSTSTORE_ certs are found', () => {
    for (const key of Object.keys(process.env)) {
      if (key.startsWith('TRUSTSTORE_')) {
        delete process.env[key]
      }
    }

    secureContext.plugin.register(server)
    tls.createSecureContext()

    expect(addCACert).not.toHaveBeenCalled()
    expect(server.logger.info).toHaveBeenCalledWith(
      'Could not find any TRUSTSTORE_ certificates'
    )
  })

  test('Should decorate the server with the secure context', () => {
    secureContext.plugin.register(server)

    expect(server.decorate).toHaveBeenCalledWith(
      'server',
      'secureContext',
      tls.createSecureContext,
      { apply: true }
    )
  })
})
