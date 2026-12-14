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
  secret: process.env.BETTER_AUTH_SECRET ?? 'd3v310pm3nt@uth3nt!c@t!0n53cr3tn0t53cur3@@11n3v3ru53!npr0duct!0n3v3r!!!',
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_AUTH_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_AUTH_SECRET ?? ''
    }
  }
})
export default authentication