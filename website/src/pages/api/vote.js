import sql from '../../lib/db-edge.js';

export const POST = async ({ request, cookies }) => {
    const sessionCookie = cookies.get('user_session');
    if (!sessionCookie) return new Response("Unauthorized", { status: 401 });

    const user = JSON.parse(sessionCookie.value);
    const { dotfile_id, direction } = await request.json(); // direction: 1 atau -1

    try {
        // Upsert logic: Jika klik upvote dua kali, status vote akan dihapus
        await sql`
      INSERT INTO votes (user_id, dotfile_id, vote_type)
      VALUES (${user.id}, ${dotfile_id}, ${direction})
      ON CONFLICT (user_id, dotfile_id)
      DO UPDATE SET vote_type = CASE 
        WHEN votes.vote_type = EXCLUDED.vote_type THEN NULL 
        ELSE EXCLUDED.vote_type 
      END
    `;

        // Bersihkan entri jika di-unvote (NULL)
        await sql`DELETE FROM votes WHERE vote_type IS NULL`;

        return new Response(JSON.stringify({ success: true }), { status: 200 });
    } catch (err) {
        return new Response(err.message, { status: 500 });
    }
};