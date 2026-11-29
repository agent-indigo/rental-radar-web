import {
  FunctionComponent,
  ReactElement
} from 'react'
import {Metadata} from 'next'
import {headers} from 'next/headers'
import ListingCard from '@/components/ListingCard'
import BookmarkButton from '@/components/BookmarkButton'
import authentication from '@/connectors/authentication'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import listingSqlModel from '@/models/listingSqlModel'
import amenitySqlModel from '@/models/amenitySqlModel'
import imageUrlSqlModel from '@/models/imageUrlSqlModel'
import bookmarkSqlModel from '@/models/bookmarkSqlModel'
import Listing from '@/types/Listing'
export const metadata: Metadata = {
  title: 'My Bookmarks'
}
const MyBookmarksPage: FunctionComponent = async (): Promise<ReactElement> => {
  await connectToSqlDb()
  const myBookmarks = await bookmarkSqlModel.findAll({
    where: {
      userId: (await authentication.api.getSession({
        headers: await headers()
      }))!.user.id
    }
  }).then((bookmarks): Promise<Listing[]> => Promise.all(bookmarks.map(async (bookmark): Promise<Listing> => {
    const listing = await listingSqlModel.findByPk(bookmark.getDataValue('listingId'))
    const listingId = listing?.getDataValue('id')
    const {
      name: ownerName,
      email: ownerEmail
    } = await authentication.api.getUser({
      query: {
        id: listing!.getDataValue('ownerId')
      },
      headers: await headers()
    })
    return {
      ...listing!.toJSON(),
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
  return (
    <section className='px-4 py-6'>
      <div className='container-xl lg:container m-auto px-4 py-6'>
        <h1 className='text-2xl mb-4'>
          My Bookmarked Listings
        </h1>
        {myBookmarks.length === 0 ? (
          <p>
            You have not bookmarked any listings.
          </p>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            {myBookmarks.map((listing): ReactElement => (
              <div key={listing.id}>
                <ListingCard listing={listing}/>
                <div className='my-2'/>
                <BookmarkButton listing={listing}/>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
export default MyBookmarksPage