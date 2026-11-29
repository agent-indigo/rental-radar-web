import authentication from '@/connectors/authentication'
import cloudinary from '@/connectors/cloudinary'
import error401response from '@/httpResponses/error401response'
import error404response from '@/httpResponses/error404response'
import error500response from '@/httpResponses/error500response'
import success200response from '@/httpResponses/success200response'
import success201response from '@/httpResponses/success201response'
import success204response from '@/httpResponses/success204response'
import amenitySqlModel from '@/models/amenitySqlModel'
import imageIdSqlModel from '@/models/imageIdSqlModel'
import imageUrlSqlModel from '@/models/imageUrlSqlModel'
import listingSqlModel from '@/models/listingSqlModel'
import Amenity from '@/types/Amenity'
import Listing from '@/types/Listing'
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
      const {id: listingId} = await params
      await connectToSqlDb()
      const listing = await listingSqlModel.findByPk(listingId)
      if (listing) {
        const {id: userId} = session.user
        if (listing.getDataValue('ownerId') === userId) {
          await imageIdSqlModel.findAll({
            where: {
              listingId
            }
          }).then((imageIds): Promise<void[]> => Promise.all(imageIds.map(async (imageId): Promise<void> => await cloudinary.uploader.destroy(imageId.getDataValue('imageId')))))
          await listing.destroy()
          revalidatePath(
            '/',
            'layout'
          )
          return success204response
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
export const PATCH = async (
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
          const {
            title,
            type,
            description,
            street,
            city,
            state,
            zip,
            beds,
            baths,
            sqft,
            amenities,
            nightlyRate,
            weeklyRate,
            monthlyRate,
            ownerPhone
          }: Partial<Listing> = await request.json()
          const changes: Partial<Listing> = {}
          if (title !== undefined) changes.title = title
          if (type !== undefined) changes.type = type
          if (description !== undefined) changes.description = description
          if (street !== undefined) changes.street = street
          if (city !== undefined) changes.city = city
          if (state !== undefined) changes.state = state
          if (zip !== undefined) changes.zip = zip
          if (beds !== undefined) changes.beds = beds
          if (baths !== undefined) changes.baths = baths
          if (sqft !== undefined) changes.sqft = sqft
          if (nightlyRate !== undefined) changes.nightlyRate = nightlyRate
          if (weeklyRate !== undefined) changes.weeklyRate = weeklyRate
          if (monthlyRate !== undefined) changes.monthlyRate = monthlyRate
          if (ownerPhone !== undefined) changes.ownerPhone = ownerPhone
          const {
            name: ownerName,
            email: ownerEmail
          } = await authentication.api.getUser({
            query: {
              id: listing.getDataValue('ownerId')
            },
            headers: request.headers
          })
          await listing.sequelize.transaction(async (transaction): Promise<void> => {
            await listing.update(
              changes, {
                transaction
              }
            )
            if (amenities !== undefined) {
              await amenitySqlModel.destroy({
                where: {
                  listingId
                },
                transaction
              })
              await amenitySqlModel.bulkCreate(amenities.map((amenity): Amenity => ({
                listingId,
                amenity
              })), {
                transaction
              })
            }
          })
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
export const GET = async (
  request: NextRequest,
  {params}: RequestParams
): Promise<NextResponse> => {
  try {
    const {id: listingId} = await params
    await connectToSqlDb()
    const listing = await listingSqlModel.findByPk(listingId)
    if (listing) {
      const {
        name,
        email
      } = await authentication.api.getUser({
        query: {
          id: listing.getDataValue('ownerId')
        },
        headers: request.headers
      })
      return success200response({
        ...listing.toJSON(),
        ownerName: name,
        ownerEmail: email,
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
      return error404response
    }
  } catch(error: any) {
    return error500response(error)
  }
}