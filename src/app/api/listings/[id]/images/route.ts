import authentication from '@/connectors/authentication'
import cloudinary from '@/connectors/cloudinary'
import error401response from '@/httpResponses/error401response'
import error404response from '@/httpResponses/error404response'
import error500response from '@/httpResponses/error500response'
import success200response from '@/httpResponses/success200response'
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
export const POST = async (
  request: NextRequest,
  {params}: RequestParams
): Promise<NextResponse> => {
  try {
    const session = await authentication.api.getSession({
      headers: request.headers
    })
    if (session) {
      const {id: listingId} = await params
      await connectToSqlDb()
      const listing = await listingSqlModel.findByPk(listingId)
      if (listingId && listing) {
        const {id: userId} = session.user
        if (listing.getDataValue('ownerId') === userId) {
          await Promise.all((await request.formData()).getAll('files').map(async (file): Promise<void> => {
            if (file instanceof File) {
              const {
                secure_url: imageUrl,
                public_id: imageId
              } = await cloudinary.uploader.upload(
                `data:image/png;base64,${Buffer.from(new Uint8Array(await file.arrayBuffer())).toString('base64')}`, {
                  folder: process.env.CLOUDINARY_FOLDER_NAME ?? 'RentalRadar'
                }
              )
              await imageUrlSqlModel.create({
                listingId,
                imageUrl
              })
              await imageIdSqlModel.create({
                listingId,
                imageId
              })
            }
          }))
          const {
            name: ownerName,
            email: ownerEmail
          } = await authentication.api.getUser({
            query: {
              id: listing.getDataValue('ownerId')
            },
            headers: request.headers
          })
          revalidatePath(
            '/',
            'layout'
          )
          return success200response({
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