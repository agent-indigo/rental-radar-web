import authentication from '@/connectors/authentication'
import error500 from '@/responses/error500'
import success200 from '@/responses/success200'
import amenitySqlModel from '@/models/amenitySqlModel'
import imageUrlSqlModel from '@/models/imageUrlSqlModel'
import listingSqlModel from '@/models/listingSqlModel'
import Listing from '@/types/Listing'
import {
  NextRequest,
  NextResponse
} from 'next/server'
import {Op} from 'sequelize'
export const GET = async (request: NextRequest): Promise<NextResponse> => {
  try {
    const {searchParams} = new URL(request.url)
    const keywords = searchParams.get('keywords')?.trim() ?? ''
    const type = searchParams.get('type') ?? 'All'
    const page = searchParams.get('page') ?? '1'
    const listings = await listingSqlModel.findAll({
      where: {
        type, [
          Op.or
        ]: [{
          title: {[
            Op.iLike
          ]: `%${keywords}%`
        }}, {
          description: {[
            Op.iLike
          ]: `%${keywords}%`
        }}, {
          city: {[
            Op.iLike
          ]: `%${keywords}%`
        }}, {
          state: {[
            Op.iLike
          ]: `%${keywords}%`
        }}]
      },
      offset: (parseInt(page) - 1) * 6,
      limit: 6
    }).then((results): Promise<Listing[]> => Promise.all(results.map(async (result): Promise<Listing> => {
      const listingId = result.getDataValue('id')
      const {
        name: ownerName,
        email: ownerEmail
      } = await authentication.api.getUser({
        query: {
          id: result.getDataValue('ownerId')
        },
        headers: request.headers
      })
      return {
        ...result.toJSON(),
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
    })))
    return success200({
      listings,
      total: listings.length
    })
  } catch(error: any) {
    return error500(error)
  }
}