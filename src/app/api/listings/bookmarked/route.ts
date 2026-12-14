import authentication from '@/connectors/authentication'
import error401 from '@/responses/error401'
import error404 from '@/responses/error404'
import error500 from '@/responses/error500'
import success200 from '@/responses/success200'
import amenitySqlModel from '@/models/amenitySqlModel'
import bookmarkSqlModel from '@/models/bookmarkSqlModel'
import imageUrlSqlModel from '@/models/imageUrlSqlModel'
import listingSqlModel from '@/models/listingSqlModel'
import Bookmark from '@/types/Bookmark'
import Listing from '@/types/Listing'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import {
  NextRequest,
  NextResponse
} from 'next/server'
export const POST = async (request: NextRequest): Promise<NextResponse> => {
  try {
    const session = await authentication.api.getSession({
      headers: request.headers
    })
    if (session) {
      const {listingId}: Bookmark = await request.json()
      await connectToSqlDb()
      const listing = await listingSqlModel.findByPk(listingId)
      return listing ? success200(await bookmarkSqlModel.create({
        userId: session.user.id,
        listingId
      }).then((bookmark): Bookmark => bookmark.toJSON())) : error404
    } else {
      return error401
    }
  } catch(error: any) {
    return error500(error)
  }
}
export const GET = async (request: NextRequest): Promise<NextResponse> => {
  try {
    const session = await authentication.api.getSession({
      headers: request.headers
    })
    if (session) {
      await connectToSqlDb()
      return success200(await bookmarkSqlModel.findAll({
        where: {
          userId: session.user.id
        }
      }).then((bookmarks): Promise<Listing[]> => Promise.all(bookmarks.map(async (bookmark): Promise<Listing> => {
        const listing = await listingSqlModel.findByPk(bookmark.getDataValue('listingId'))
        const listingId: string | undefined = listing?.getDataValue('id')
        const {
          name: ownerName,
          email: ownerEmail
        } = await authentication.api.getUser({
          query: {
            id: listing!.getDataValue('ownerId')
          },
          headers: request.headers
        })
        return {
          ...listing!.toJSON(),
          ownerName,
          ownerEmail,
          amenities: await amenitySqlModel.findAll({
            where: {
              listingId
            }
          }).then((amenities): string[] => amenities.map((amenity): string => amenity.getDataValue('amenity'))),
          imageUrls: await imageUrlSqlModel.findAll({
            where: {
              listingId
            }
          }).then((imageUrls): string[] => imageUrls.map((imageUrl): string => imageUrl.getDataValue('imageUrl')))
        }
      }))))
    } else {
      return error401
    }
  } catch(error: any) {
    return error500(error)
  }
}