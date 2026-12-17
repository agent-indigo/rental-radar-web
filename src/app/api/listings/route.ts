import authentication from '@/connectors/authentication'
import cloudinary from '@/connectors/cloudinary'
import error401 from '@/responses/error401'
import error500 from '@/responses/error500'
import success200 from '@/responses/success200'
import amenitySqlModel from '@/models/amenitySqlModel'
import imageIdSqlModel from '@/models/imageIdSqlModel'
import imageUrlSqlModel from '@/models/imageUrlSqlModel'
import listingSqlModel from '@/models/listingSqlModel'
import Amenity from '@/types/Amenity'
import ImageId from '@/types/ImageId'
import ImageUrl from '@/types/ImageUrl'
import Listing from '@/types/Listing'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import {revalidatePath} from 'next/cache'
import {
  NextRequest,
  NextResponse
} from 'next/server'
import {Model} from 'sequelize'
export const POST = async (request: NextRequest): Promise<NextResponse> => {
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
      const formData = await request.formData()
      const amenities = formData.getAll('amenities').map((amenity): string => amenity.valueOf().toString())
      const imageUrls: string[] = []
      const imageIds: string[] = []
      await Promise.all(formData.getAll('files').map(async (file): Promise<void> => {
        if (file instanceof File) {
          const {
            secure_url,
            public_id
          } = await cloudinary.uploader.upload(
            `data:image/png;base64,${Buffer.from(new Uint8Array(await file.arrayBuffer())).toString('base64')}`, {
              folder: process.env.CLOUDINARY_FOLDER_NAME ?? 'RentalRadar'
            }
          )
          imageUrls.push(secure_url)
          imageIds.push(public_id)
        }
      }))
      await connectToSqlDb()
      const listing = await listingSqlModel.create({
        ownerId,
        title: formData.get('title')!.valueOf().toString(),
        type: formData.get('type')!.valueOf().toString(),
        description: formData.get('description')!.valueOf().toString(),
        street: formData.get('street')!.valueOf().toString(),
        city: formData.get('city')!.valueOf().toString(),
        state: formData.get('state')!.valueOf().toString(),
        zip: formData.get('zip')!.valueOf().toString(),
        beds: parseInt(formData.get('beds')!.valueOf().toString()),
        baths: parseInt(formData.get('baths')!.valueOf().toString()),
        sqft: parseInt(formData.get('sqft')!.valueOf().toString()),
        nightlyRate: parseInt(formData.get('nightlyRate')?.valueOf().toString() ?? ''),
        weeklyRate: parseInt(formData.get('weeklyRate')?.valueOf().toString() ?? ''),
        monthlyRate: parseInt(formData.get('monthlyRate')?.valueOf().toString() ?? ''),
        ownerPhone: formData.get('ownerPhone')?.valueOf().toString(),
        isFeatured: false
      })
      const listingId = listing.getDataValue('id')
      if (listingId) {
        await Promise.all(amenities.map(async (amenity): Promise<Model<Amenity>> => await amenitySqlModel.create({
          listingId,
          amenity
        })))
        await Promise.all(imageUrls.map(async (imageUrl): Promise<Model<ImageUrl>> => await imageUrlSqlModel.create({
          listingId,
          imageUrl
        })))
        await Promise.all(imageIds.map(async (imageId): Promise<Model<ImageId>> => await imageIdSqlModel.create({
          listingId,
          imageId
        })))
      }
      revalidatePath(
        '/',
        'layout'
      )
      return success200({
        ...listing.toJSON(),
        amenities,
        imageUrls,
        ownerName,
        ownerEmail
      })
    } else {
      return error401
    }
  } catch(error: any) {
    return error500(error)
  }
}
export const GET = async (request: NextRequest): Promise<NextResponse> => {
  try {
    const page = new URL(request.url).searchParams.get('page') ?? '1'
    await connectToSqlDb()
    return success200({
      listings: await listingSqlModel.findAll({
        offset: (parseInt(page) - 1) * 6,
        limit: 6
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
      }))),
      total: await listingSqlModel.count()
    })
  } catch(error: any) {
    return error500(error)
  }
}