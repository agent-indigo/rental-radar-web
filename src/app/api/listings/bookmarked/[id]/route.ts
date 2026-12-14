import authentication from '@/connectors/authentication'
import error401 from '@/responses/error401'
import error404 from '@/responses/error404'
import error500 from '@/responses/error500'
import success200 from '@/responses/success200'
import success204 from '@/responses/success204'
import bookmarkSqlModel from '@/models/bookmarkSqlModel'
import listingSqlModel from '@/models/listingSqlModel'
import RequestParams from '@/types/RequestParams'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import {
  NextRequest,
  NextResponse
} from 'next/server'
export const DELETE = async (
  request: NextRequest,
  {params}: RequestParams
): Promise<NextResponse> => {
  try {
    const session = await authentication.api.getSession({
      headers: request.headers
    })
    if (session) {
      await connectToSqlDb()
      const bookmark = await bookmarkSqlModel.findOne({
        where: {
          userId: session.user.id,
          listingId: (await params).id
        }
      })
      if (bookmark) {
        const listing = await listingSqlModel.findByPk(bookmark.getDataValue('listingId'))
        if (listing) {
          await bookmark.destroy()
          return success204
        } else {
          return error404
        }
      } else {
        return error404
      }
    } else {
      return error401
    }
  } catch(error: any) {
    return error500(error)
  }
}
export const GET = async (
  request: NextRequest,
  {params}: RequestParams
): Promise<NextResponse> => {
  try {
    const session = await authentication.api.getSession({
      headers: request.headers
    })
    if (session) {
      await connectToSqlDb()
      const bookmark = await bookmarkSqlModel.findOne({
        where: {
          userId: session.user.id,
          listingId: (await params).id
        }
      })
      if (bookmark) {
        const listing = await listingSqlModel.findByPk(bookmark.getDataValue('listingId'))
        return listing ? success200(bookmark.toJSON()) : error404
      } else {
        return error404
      }
    } else {
      return error401
    }
  } catch(error: any) {
    return error500(error)
  }
}