import {NextResponse} from 'next/server'
const error404: NextResponse = new NextResponse(
  undefined, {
    status: 404
  }
)
export default error404