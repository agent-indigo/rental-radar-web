import authentication from '@/connectors/authentication'
import {NextMiddlewareResult} from 'next/dist/server/web/types'
import {
  NextProxy,
  NextRequest,
  NextResponse,
  ProxyConfig
} from 'next/server'
export const proxy: NextProxy = async (request: NextRequest): Promise<NextMiddlewareResult> => await authentication.api.getSession({
  headers: request.headers
}) ? NextResponse.next() : NextResponse.redirect(new URL(
  '/',
  request.url
))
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