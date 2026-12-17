import error404 from '@/responses/error404'
import error500 from '@/responses/error500'
import success200 from '@/responses/success200'
import listingSqlModel from '@/models/listingSqlModel'
import UrlVars from '@/types/UrlVars'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import {Client} from '@googlemaps/google-maps-services-js'
import {NextResponse} from 'next/server'
export const GET = async ({urlVars}: UrlVars): Promise<NextResponse> => {
  try {
    await connectToSqlDb()
    const listing = await listingSqlModel.findByPk((await urlVars).id)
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
          key: process.env.GOOGLE_MAPS_COORDINATION_KEY ?? ''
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
      return status === 200 ? success200(results[0].geometry.location) : error500(new Error(error_message))
    } else {
      return error404
    }
  } catch(error: any) {
    return error500(error)
  }
}