import authentication from '@/connectors/authentication'
import error500 from '@/responses/error500'
import success200 from '@/responses/success200'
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
    await connectToSqlDb()
    return success200(await listingSqlModel.findAll({
      where: {
        isFeatured: true
      }
    }).then((listings): Promise<Listing[]> => Promise.all(listings.map(async (listing): Promise<Listing> => {
      const listingId = listing.getDataValue('id')
      const {
        name: ownerName,
        email: ownerEmail
      } = await authentication.api.getUser({
        query: {
          id: listing.getDataValue('ownerId')
        },
        headers: request.headers
      })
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
  } catch(error: any) {
    return error500(error)
  }
}