import authentication from '@/connectors/authentication'
import cloudinary from '@/connectors/cloudinary'
import error401 from '@/responses/error401'
import error404 from '@/responses/error404'
import error500 from '@/responses/error500'
import success201 from '@/responses/success201'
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
          return success201({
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
          return error401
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