import {
  randomUUID,
  UUID
} from 'crypto'
import {betterAuth} from 'better-auth'
import {admin} from 'better-auth/plugins'
import {nextCookies} from 'better-auth/next-js'
import {Pool} from 'pg'
const authentication = betterAuth({
  advanced: {
    database: {
      generateId: (): UUID => randomUUID()
    }
  },
  baseURL: `http${process.env.NODE_ENV === 'development' ? '' : 's'}://${process.env.VERCEL_URL ?? 'localhost:3000'}`,
  database: new Pool({
    database: process.env.SQL_DB_NAME ?? 'RentalRadar',
    user: process.env.SQL_DB_USER ?? 'postgres',
    password: process.env.SQL_DB_PW ?? '',
    host: process.env.SQL_DB_HOST ?? 'localhost',
    port: parseInt(process.env.SQL_DB_PORT ?? '5432'),
    ssl: true
  }),
  plugins: [
    admin(),
    nextCookies()
  ],
  secret: process.env.AUTH_SECRET ?? 'd3v3l0pm3nt53cr3tk3yn0t53cur3@t@11n3v3ru53!npr0duct!0n3v3r!!!',
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? ''
    }
  }
})
export default authentication