import { constants } from 'node:http2'

/**
 * @param {number} statusCode
 */
function statusCodeMessage(statusCode) {
  switch (true) {
    case statusCode === constants.HTTP_STATUS_NOT_FOUND:
      return 'Page not found'
    case statusCode === constants.HTTP_STATUS_FORBIDDEN:
      return 'Forbidden'
    case statusCode === constants.HTTP_STATUS_UNAUTHORIZED:
      return 'Unauthorized'
    case statusCode === constants.HTTP_STATUS_BAD_REQUEST:
      return 'Bad Request'
    default:
      return 'Something went wrong'
  }
}

/**
 * @param {Request} request
 * @param {ResponseToolkit} h
 */
export function catchAll(request, h) {
  const { response } = request

  if (!('isBoom' in response)) {
    return response.header(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'sha256-GUQ5ad8JK5KmEWmROf3LZd9ge94daqNvd8xy9YS1iDw='; img-src 'self'"
    )
  }

  request.logger.error(response?.stack)

  const statusCode = response.output.statusCode
  const errorMessage = statusCodeMessage(statusCode)

  if (request.path?.startsWith('/api')) {
    // Return JSON response for API calls
    return h
      .response({
        statusCode: response.output.statusCode,
        error: response.output.payload.error,
        message: response.message
      })
      .code(response.output.statusCode)
      .type('application/json')
  } else {
    return h
      .view('error/index', {
        pageTitle: errorMessage,
        heading: statusCode,
        message: errorMessage
      })
      .code(statusCode)
  }
}

/**
 * @import { Request, ResponseToolkit } from '@hapi/hapi'
 */
