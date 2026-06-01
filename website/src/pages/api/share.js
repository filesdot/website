import sql from "../../lib/db-edge.js";

export const POST = async ({ request, cookies }) => {
    const sessionCookie = cookies.get("user_session");
    const user = sessionCookie ? JSON.parse(sessionCookie.value) : null;

    // 1. Validasi Autentikasi
    if (!user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    try {
        const data = await request.formData();
        const action = data.get("action");
        const title = data.get("title")?.toString().trim();
        const distro = data.get("distro")?.toString().trim();
        const wm_de = data.get("wm_de")?.toString().trim();
        const wallpaper_url = data.get("wallpaper_url")?.toString().trim();
        const bg_color = data.get("bg_color")?.toString().trim();
        const fg_color = data.get("fg_color")?.toString().trim();
        const accent_color = data.get("accent_color")?.toString().trim();
        const border_color = data.get("border_color")?.toString().trim();
        const description = data.get("description")?.toString().trim() || "";
        const github_url = data.get("github_url")?.toString().trim() || "";

        // 2. Validasi Kelengkapan Field
        if (!title || !distro || !wm_de || !wallpaper_url || !github_url) {
            return new Response(JSON.stringify({ error: "Missing fields" }), { status: 400 });
        }

        // 3. Validasi Format URL Git
        if (!github_url.endsWith(".git")) {
            return new Response(JSON.stringify({ error: "Invalid Git URL" }), { status: 400 });
        }

        // 4. Validasi Sumber Gambar & Ekstensi (Sesuai kode lamamu)
        if (
            !wallpaper_url.startsWith("https://i.ibb.co/") &&
            !wallpaper_url.match(/\.(jpeg|jpg|gif|png)$/)
        ) {
            return new Response(JSON.stringify({ error: "Invalid image URL" }), { status: 400 });
        }

        let insertedId = null;

        // ═══ PROCESS UPDATE ═══
        if (action === "update") {
            const id = data.get("setup_id")?.toString();
            if (!id) {
                return new Response(JSON.stringify({ error: "Missing setup ID" }), { status: 400 });
            }

            const [existing] = await sql`SELECT user_id FROM dotfiles WHERE id = ${parseInt(id)}`;

            // Pastikan data ada dan yang melakukan update adalah pemiliknya
            if (!existing || existing.user_id !== user.id) {
                return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 });
            }

            await sql`UPDATE dotfiles SET title=${title}, distro=${distro}, wm_de=${wm_de}, wallpaper_url=${wallpaper_url}, description=${description}, github_url=${github_url} WHERE id = ${parseInt(id)}`;
            await sql`UPDATE dotfile_themes SET bg_color=${bg_color}, fg_color=${fg_color}, accent_color=${accent_color}, border_color=${border_color} WHERE dotfile_id = ${parseInt(id)}`;
            insertedId = parseInt(id);

            // ═══ PROCESS CREATE ═══
        } else {
            const [row] = await sql`
        INSERT INTO dotfiles (title, distro, wm_de, wallpaper_url, user_id, description, github_url)
        VALUES (${title}, ${distro}, ${wm_de}, ${wallpaper_url}, ${user.id}, ${description}, ${github_url}) RETURNING id
      `;
            await sql`
        INSERT INTO dotfile_themes (dotfile_id, bg_color, fg_color, accent_color, border_color)
        VALUES (${row.id}, ${bg_color}, ${fg_color}, ${accent_color}, ${border_color})
      `;
            insertedId = row.id;
        }

        // Mengembalikan data utuh yang baru dimasukkan/diubah 
        // agar JavaScript di client-side bisa langsung menyuntikkannya ke UI secara instan
        return new Response(
            JSON.stringify({
                success: true,
                action: action === "update" ? "update" : "create",
                data: {
                    id: insertedId,
                    title, distro, wm_de, wallpaper_url, description, github_url,
                    bg_color, fg_color, accent_color, border_color,
                    creator: user.username,
                    vote_score: 0,
                    user_voted: 0
                }
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
        );

    } catch (err) {
        console.error("API CRUD Error:", err);
        return new Response(JSON.stringify({ error: "Internal Server Error" }), { status: 500 });
    }
};