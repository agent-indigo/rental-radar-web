import authentication from '@/connectors/authentication'
import error401 from '@/responses/error401'
import error404 from '@/responses/error404'
import error500 from '@/responses/error500'
import success200 from '@/responses/success200'
import success204 from '@/responses/success204'
import inquirySqlModel from '@/models/inquirySqlModel'
import listingSqlModel from '@/models/listingSqlModel'
import RequestParams from '@/types/RequestParams'
import connectToSqlDb from '@/utilities/connectToSqlDb'
import {revalidatePath} from 'next/cache'
import {
  NextRequest,
  NextResponse
} from 'next/server'
export const PATCH = async (
  request: NextRequest,
  {params}: RequestParams
): Promise<NextResponse> => {
  try {
    const session = await authentication.api.getSession({
      headers: request.headers
    })
    if (session) {
      const {id: inquiryId} = await params
      await connectToSqlDb()
      const inquiry = await inquirySqlModel.findByPk(inquiryId)
      if (inquiry) {
        const listing = await listingSqlModel.findByPk(inquiry.getDataValue('listingId'))
        if (listing) {
          const {id: userId} = session.user
          if (inquiry.getDataValue('recipientId') === userId) {
            const {
              name: senderName,
              email: senderEmail
            } = await authentication.api.getUser({
              query: {
                id: inquiry.getDataValue('senderId')
              },
              headers: request.headers
            })
            inquiry.setDataValue(
              'isRead',
              !inquiry.getDataValue('isRead')
            )
            await inquiry.save()
            revalidatePath(
              '/',
              'layout'
            )
            return success200({
              ...inquiry.toJSON(),
              senderName,
              senderEmail,
              listingTitle: listing.getDataValue('title')
            })
          } else {
            return error401
          }
        } else {
          return error404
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
export const DELETE = async (
  request: NextRequest,
  {params}: RequestParams
): Promise<NextResponse> => {
  try {
    const session = await authentication.api.getSession({
      headers: request.headers
    })
    if (session) {
      const {id: inquiryID} = await params
      const inquiry = await inquirySqlModel.findByPk(inquiryID)
      if (inquiry) {
        const listing = await listingSqlModel.findByPk(inquiry.getDataValue('listingId'))
        if (listing) {
          const {id: userId} = session.user
          if (inquiry.getDataValue('recipientId') === userId) {
            await inquiry.destroy()
            revalidatePath(
              '/',
              'layout'
            )
            return success204
          } else {
            return error401
          }
        } else {
          return error404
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