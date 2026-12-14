import {NextResponse} from 'next/server'
const success204: NextResponse = new NextResponse(
  undefined, {
    status: 204
  }
)
export default success204