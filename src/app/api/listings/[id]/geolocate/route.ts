import error404response from '@/httpResponses/error404response'
import error500response from '@/httpResponses/error500response'
import success200response from '@/httpResponses/success200response'
import listingSqlModel from '@/models/listingSqlModel'
import RequestParams from '@/types/RequestParams'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import {Client} from '@googlemaps/google-maps-services-js'
import {NextResponse} from 'next/server'
export const GET = async ({params}: RequestParams): Promise<NextResponse> => {
  try {
    await connectToSqlDb()
    const listing = await listingSqlModel.findByPk((await params).id)
    if (listing) {
      const {
        street,
        city,
        state,
        zip
      } = listing.toJSON()
      const response = await new Client().geocode({
        params: {
          address: `${street} ${city} ${state} ${zip} USA`,
          key: process.env.PRIVATE_GOOGLE_MAPS_GEOCODING_API_KEY ?? ''
        }
      })
      const {
        data,
        status
      } = response
      const {
        error_message,
        results
      } = data
      return status === 200 ? success200response(results[0].geometry.location) : error500response(new Error(error_message))
    } else {
      return error404response
    }
  } catch(error: any) {
    return error500response(error)
  }
}