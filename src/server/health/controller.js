/**
 * A generic health-check endpoint. Used by the platform to check if the service is up and handling requests.
 * @satisfies {Partial<ServerRoute>}
 */
import { constants } from 'node:http2'

export const healthController = {
  handler(_request, h) {
    return h.response({ message: 'success' }).code(constants.HTTP_STATUS_OK)
  }
}

/**
 * @import { ServerRoute } from '@hapi/hapi'
 */
