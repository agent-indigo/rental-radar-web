import authentication from '@/connectors/authentication'
import error401 from '@/responses/error401'
import error500 from '@/responses/error500'
import success200 from '@/responses/success200'
import inquirySqlModel from '@/models/inquirySqlModel'
import {
  NextRequest,
  NextResponse
} from 'next/server'
export const GET = async (request: NextRequest): Promise<NextResponse> => {
  try {
    const session = await authentication.api.getSession({
      headers: request.headers
    })
    if (session) {
      const {
        id: recipientId,
        image: imageUrl
      } = session.user
      return success200({
        imageUrl,
        unreadInquiriesCount: await inquirySqlModel.count({
          where: {
            recipientId,
            isRead: false
          }
        })
      })
    } else {
      return error401
    }
  } catch (error: any) {
    return error500(error)
  }
}