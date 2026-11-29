import {
  FunctionComponent,
  ReactElement
} from 'react'
import {headers} from 'next/headers'
import FeaturedListingCard from '@/components/FeaturedListingCard'
import authentication from '@/connectors/authentication'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import listingSqlModel from '@/models/listingSqlModel'
import amenitySqlModel from '@/models/amenitySqlModel'
import imageUrlSqlModel from '@/models/imageUrlSqlModel'
import Listing from '@/types/Listing'
const FeaturedListings: FunctionComponent = async (): Promise<ReactElement | null> => {
  await connectToSqlDb()
  const listings = await listingSqlModel.findAll({
    where: {
      isFeatured: true
    }
  }).then((listings): Promise<Listing[]> => Promise.all(listings.map(async (listing): Promise<Listing> => {
    const id = listing.getDataValue('id')
    const {
      name,
      email
    } = await authentication.api.getUser({
      query: {
        id: listing.getDataValue('ownerId')
      },
      headers: await headers()
    })
    return {
      ...listing.toJSON(),
      ownerName: name,
      ownerEmail: email,
      amenities: await amenitySqlModel.findAll({
        where: {
          listingId: id
        }
      }).then((amenities): string[] => amenities.map((amenity): string => amenity.getDataValue('amenity'))),
      imageUrls: await imageUrlSqlModel.findAll({
        where: {
          listingId: id
        }
      }).then((imageUrls): string[] => imageUrls.map((imageUrl): string => imageUrl.getDataValue('imageUrl')))
    }
  })))
  return listings.length > 0 ? (
    <section className='bg-blue-50 px-4 pt-6 pb-10'>
      <div className='container-xl lg:container m-auto'>
        <h2 className='text-3xl font-bold text-blue-500 mb-6 text-center'>
          Featured Listings
        </h2>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          {listings.length === 0 ? (
            <p>
              No listings are currently designated as featured.
            </p>
          ) : listings.map((listing): ReactElement => (
            <FeaturedListingCard
              key={listing.id}
              listing={listing}
            />
          ))}
        </div>
      </div>
    </section>
  ) : null
}
export default FeaturedListings