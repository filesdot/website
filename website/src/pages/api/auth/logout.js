export const GET = async ({ cookies }) => {
    // Hapus cookie session dengan masa kadaluarsa instan
    cookies.delete('user_session', { path: '/' });

    // Balikkan user ke halaman utama setelah keluar
    return new Response(null, {
        status: 302,
        headers: { 'Location': '/' }
    });
};