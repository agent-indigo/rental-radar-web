import {NextResponse} from 'next/server'
const success200 = (data: object): NextResponse => new NextResponse(
  JSON.stringify(data), {
    status: 200
  }
)
export default success200