import authentication from '@/connectors/authentication'
import cloudinary from '@/connectors/cloudinary'
import error401response from '@/httpResponses/error401response'
import error404response from '@/httpResponses/error404response'
import error500response from '@/httpResponses/error500response'
import success201response from '@/httpResponses/success201response'
import amenitySqlModel from '@/models/amenitySqlModel'
import imageIdSqlModel from '@/models/imageIdSqlModel'
import imageUrlSqlModel from '@/models/imageUrlSqlModel'
import listingSqlModel from '@/models/listingSqlModel'
import RequestParams from '@/types/RequestParams'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import {revalidatePath} from 'next/cache'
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
      const {
        id: listingId,
        imageId
      } = await params
      await connectToSqlDb()
      const listing = await listingSqlModel.findByPk(listingId)
      if (listing) {
        const {
          id: userId,
          name: ownerName,
          email: ownerEmail
        } = session.user
        if (listing.getDataValue('ownerId') === userId) {
          await imageUrlSqlModel.findAll({
            where: {
              listingId
            }
          }).then((imageUrls): Promise<void[]> => Promise.all((imageUrls.map(async (imageUrl): Promise<void> => {
            if (imageUrl.getDataValue('imageUrl').includes(imageId)) await imageUrl.destroy()
          }))))
          await imageIdSqlModel.destroy({
            where: {
              listingId,
              imageId
            }
          })
          await cloudinary.uploader.destroy(imageId)
          revalidatePath(
            '/',
            'layout'
          )
          return success201response({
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
          })
        } else {
          return error401response
        }
      } else {
        return error404response
      }
    } else {
      return error401response
    }
  } catch(error: any) {
    return error500response(error)
  }
}