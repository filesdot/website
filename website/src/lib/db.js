import postgres from 'postgres';

// Mengambil URL database dari environment variable secara aman
const connectionString = process.env.DATABASE_URL || import.meta.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("Waduh beb, DATABASE_URL belum diatur di Environment Variables!");
}

// Inisialisasi koneksi database
const sql = postgres(connectionString, {
    ssl: 'require',
    max: 1 // Diatur 1 agar hemat koneksi di serverless Cloudflare
});

export default sql;