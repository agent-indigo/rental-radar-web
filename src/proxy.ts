import authentication from '@/connectors/authentication'
import {NextMiddlewareResult} from 'next/dist/server/web/types'
import {
  NextProxy,
  NextRequest,
  NextResponse,
  ProxyConfig
} from 'next/server'
export const proxy: NextProxy = async (request: NextRequest): Promise<NextMiddlewareResult> => {
  const {
    headers,
    url
  } = request
  return await authentication.api.getSession({
    headers
  }) ? NextResponse.next() : NextResponse.redirect(new URL(
    '/',
    url
  ))
}
export const config: ProxyConfig = {
  matcher: [
    '/inquiries',
    '/listings/my',
    '/listings/new',
    '/listings/:id/edit',
    '/listings/:id/images/add',
    '/listings/:id/images/delete'
  ]
}