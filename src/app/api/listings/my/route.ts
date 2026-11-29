import authentication from '@/connectors/authentication'
import error401response from '@/httpResponses/error401response'
import error500response from '@/httpResponses/error500response'
import success200response from '@/httpResponses/success200response'
import amenitySqlModel from '@/models/amenitySqlModel'
import imageUrlSqlModel from '@/models/imageUrlSqlModel'
import listingSqlModel from '@/models/listingSqlModel'
import Listing from '@/types/Listing'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import {
  NextRequest,
  NextResponse
} from 'next/server'
export const GET = async (request: NextRequest): Promise<NextResponse> => {
  try {
    const session = await authentication.api.getSession({
      headers: request.headers
    })
    if (session) {
      const {
        id: ownerId,
        name: ownerName,
        email: ownerEmail
      } = session.user
      await connectToSqlDb()
      return success200response(await listingSqlModel.findAll({
        where: {
          ownerId
        }
      }).then((listings): Promise<Listing[]> => Promise.all(listings.map(async (listing): Promise<Listing> => {
        const listingId = listing.getDataValue('id')
        return {
          ...listing.toJSON(),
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
      return error401response
    }
  } catch(error: any) {
    return error500response(error)
  }
}