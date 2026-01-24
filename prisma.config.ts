import { defineConfig } from '@prisma/config';
import 'dotenv/config'; // <--- THIS IS THE MISSING MAGIC LINE

export default defineConfig({
  datasource: {
    url: process.env.DATABASE_URL
  }
});