import {
  FunctionComponent,
  ReactElement
} from 'react'
import {Metadata} from 'next'
import {headers} from 'next/headers'
import FeaturedListings from '@/components/FeaturedListings'
import SearchListingsForm from '@/components/SearchListingsForm'
import Listings from '@/components/Listings'
import authentication from '@/connectors/authentication'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import listingSqlModel from '@/models/listingSqlModel'
import amenitySqlModel from '@/models/amenitySqlModel'
import imageUrlSqlModel from '@/models/imageUrlSqlModel'
import Listing from '@/types/Listing'
export const metadata: Metadata = {
  title: 'All Listings'
}
const ListingsPage: FunctionComponent<any> = async ({searchParams}): Promise<ReactElement> => {
  const {
    page = 1,
    size = 6
  } = await searchParams
  await connectToSqlDb()
  return (
    <>
      <section className='bg-blue-700 py-4'>
        <div className='max-w-7xl mx-auto px-4 flex flex-col items-start sm:px-6 lg:px-8'>
          <SearchListingsForm/>
        </div>
      </section>
      <FeaturedListings/>
      <Listings
        listings={await listingSqlModel.findAll({
          offset: (parseInt(page.toString() ?? '1') - 1) * size,
          limit: size
        }).then((listings): Promise<Listing[]> => Promise.all(listings.map(async (listing): Promise<Listing> => {
          const listingId: string | undefined = listing.getDataValue('id')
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
            imageUrls: await imageUrlSqlModel.findAll({
              where: {
                listingId
              }
            }).then((imageUrls): string[] => imageUrls.map((imageUrl): string => imageUrl.getDataValue('imageUrl')))
          }
        })))}
        total={await listingSqlModel.count()}
        page={page}
        size={size}
      />
    </>
  )
}
export default ListingsPage