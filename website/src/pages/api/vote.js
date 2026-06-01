import sql from "../../lib/db-edge.js";

export const POST = async ({ request, cookies }) => {
  const sessionCookie = cookies.get("user_session");
  const user = sessionCookie ? JSON.parse(sessionCookie.value) : null;

  if (!user) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  try {
    const { dotfile_id, direction } = await request.json();
    if (!dotfile_id || ![1, -1, 0].includes(direction)) {
      return new Response(JSON.stringify({ error: "Invalid data" }), { status: 400 });
    }

    // Hapus vote lama user pada item ini jika ada
    await sql`DELETE FROM votes WHERE dotfile_id = ${dotfile_id} AND user_id = ${user.id}`;

    // Masukkan vote baru jika arahnya bukan netral (0)
    if (direction !== 0) {
      await sql`INSERT INTO votes (dotfile_id, user_id, vote_type) VALUES (${dotfile_id}, ${user.id}, ${direction})`;
    }

    // Ambil akumulasi skor terbaru dari DB
    const [scoreRow] = await sql`SELECT COALESCE(SUM(vote_type), 0) as total FROM votes WHERE dotfile_id = ${dotfile_id}`;

    return new Response(
      JSON.stringify({
        success: true,
        newScore: parseInt(scoreRow.total),
        userVoted: direction
      }),
      { status: 200 }
    );
  } catch (err) {
    console.error("API Vote Error:", err);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
  }
};