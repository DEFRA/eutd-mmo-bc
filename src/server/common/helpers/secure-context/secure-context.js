import tls from 'node:tls'

import { getTrustStoreCerts } from '~/src/server/common/helpers/secure-context/get-trust-store-certs.js'

/**
 * @satisfies {ServerRegisterPluginObject<void>}
 */
export const secureContext = {
  plugin: {
    name: 'secure-context',
    register(server) {
      const originalCreateSecureContext = tls.createSecureContext

      tls.createSecureContext = function (options = {}) {
        const trustStoreCerts = getTrustStoreCerts(process.env)

        if (!trustStoreCerts.length) {
          server.logger.info('Could not find any TRUSTSTORE_ certificates')
        }

        const newSecureContext = originalCreateSecureContext(options)

        trustStoreCerts.forEach((cert) => {
          newSecureContext.context.addCACert(cert)
        })

        return newSecureContext
      }

      server.decorate('server', 'secureContext', tls.createSecureContext, {
        apply: true
      })
    }
  }
}

/**
 * @import { ServerRegisterPluginObject } from '@hapi/hapi'
 */
