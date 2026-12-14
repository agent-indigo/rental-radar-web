import {
  FunctionComponent,
  ReactElement
} from 'react'
import {Metadata} from 'next'
import {
  notFound,
  unauthorized
} from 'next/navigation'
import {headers} from 'next/headers'
import authentication from '@/connectors/authentication'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import DeleteImagesForm from '@/components/DeleteImagesForm'
import listingSqlModel from '@/models/listingSqlModel'
import amenitySqlModel from '@/models/amenitySqlModel'
import imageUrlSqlModel from '@/models/imageUrlSqlModel'
import Listing from '@/types/Listing'
import imageIdSqlModel from '@/models/imageIdSqlModel'
export const metadata: Metadata = {
  title: 'Delete Images'
}
const DeleteImagesPage: FunctionComponent<any> = async ({params}): Promise<ReactElement> => {
  const {id: listingId} = await params
  await connectToSqlDb()
  const listing = await listingSqlModel.findByPk(listingId).then(async (listing): Promise<Listing | null> => {
    if (listing) {
      const {
        name: ownerName,
        email: ownerEmail
      } = await authentication.api.getUser({
        query: {
          id: listing.getDataValue('ownerId')
        },
        headers: await headers()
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
        imageIds: await imageIdSqlModel.findAll({
          where: {
            listingId
          }
        }).then((imageIds): string[] => imageIds.map((imageId): string => imageId.getDataValue('imageId'))),
        imageUrls: await imageUrlSqlModel.findAll({
          where: {
            listingId
          }
        }).then((imageUrls): string[] => imageUrls.map((imageUrl): string => imageUrl.getDataValue('imageUrl')))
      }
    } else {
      return null
    }
  })
  if (!listing) {
    notFound()
  } else if (listing.ownerId !== (await authentication.api.getSession({
    headers: await headers()
  }))?.user.id) {
    unauthorized()
  }
  return (
    <section className='bg-blue-50'>
      <div className='container m-auto max-w-2xl py-24'>
        <div className='bg-white px-6 py-8 mb-4 shadow-md rounded-md border m-4 md:m-0'>
          <DeleteImagesForm listing={listing}/>
        </div>
      </div>
    </section>
  )
}
export default DeleteImagesPage