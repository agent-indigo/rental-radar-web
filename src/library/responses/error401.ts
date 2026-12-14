import {NextResponse} from 'next/server'
const error401: NextResponse = new NextResponse(
  undefined, {
    status: 401
  }
)
export default error401