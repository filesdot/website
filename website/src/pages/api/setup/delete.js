import sqlEdge from '../../../lib/db-edge.js';

export const POST = async ({ request, cookies }) => {
    // Cek sesi login user
    const sessionCookie = cookies.get('user_session');
    if (!sessionCookie) {
        return new Response(JSON.stringify({ error: 'Harus login dulu, beb!' }), { status: 401 });
    }

    const user = JSON.parse(sessionCookie.value);

    try {
        const { id } = await request.json();

        // Pastikan user hanya bisa menghapus dotfile miliknya sendiri (Proteksi Keamanan)
        const [target] = await sqlEdge`SELECT user_id FROM dotfiles WHERE id = ${id}`;

        if (!target || target.user_id !== user.id) {
            return new Response(JSON.stringify({ error: 'Ini bukan punya kamu, dilarang maling!' }), { status: 403 });
        }

        // Hapus data di tabel anak (dotfile_themes) terlebih dahulu karena foreign key
        await sqlEdge`DELETE FROM dotfile_themes WHERE dotfile_id = ${id}`;
        // Baru hapus di tabel induk
        await sqlEdge`DELETE FROM dotfiles WHERE id = ${id}`;

        return new Response(JSON.stringify({ success: true }), { status: 200 });
    } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
};