import { neon } from '@neondatabase/serverless';

// Mengambil database URL dari .env kamu
const databaseUrl = import.meta.env.DATABASE_URL || process.env.DATABASE_URL;

if (!databaseUrl) {
    throw new Error("DATABASE_URL tidak ditemukan di file .env kamu, beb!");
}

// Inisialisasi koneksi via HTTP fetch (kebal Cloudflare Isolation)
const sqlEdge = neon(databaseUrl);

export default sqlEdge;