import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL

const pool = new Pool({
    connectionString,
    ssl: {
        rejectUnauthorized: false
    }
})

const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

const connectDB = async () => {
    try {
        // Simple query to test connection
        await prisma.$queryRaw`SELECT 1` 
        console.log(`\nPostgreSQL connected successfully!!`)
    } catch (error) {
        console.log("PostgreSQL Connection Error:", error)
        process.exit(1)
    }
}

export default connectDB
export { prisma }