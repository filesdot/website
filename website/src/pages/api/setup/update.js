import sql from '../../../lib/db-edge.js';

export async function POST({ request, redirect, cookies }) {
    const sessionCookie = cookies.get('user_session');
    if (!sessionCookie) return redirect('/?error=unauthorized');

    let user;
    try { user = JSON.parse(sessionCookie.value); } catch { return redirect('/?error=unauthorized'); }

    try {
        const data = await request.formData();
        const id = data.get('setup_id')?.toString();
        const title = data.get('title')?.toString().trim();
        const distro = data.get('distro')?.toString().trim();
        const wm_de = data.get('wm_de')?.toString().trim();
        const bg_color = data.get('bg_color')?.toString().trim();
        const fg_color = data.get('fg_color')?.toString().trim();
        const accent_color = data.get('accent_color')?.toString().trim();
        const border_color = data.get('border_color')?.toString().trim();

        if (!id || !title || !distro || !wm_de) {
            return redirect('/?error=missing_fields');
        }

        // Verify ownership
        const [existing] = await sql`SELECT user_id FROM dotfiles WHERE id = ${parseInt(id)}`;
        if (!existing || existing.user_id !== user.id) {
            return redirect('/?error=unauthorized');
        }

        // Update dotfiles
        await sql`
      UPDATE dotfiles
      SET title = ${title}, distro = ${distro}, wm_de = ${wm_de}
      WHERE id = ${parseInt(id)}
    `;

        // Update themes
        await sql`
      UPDATE dotfile_themes
      SET bg_color = ${bg_color}, fg_color = ${fg_color}, accent_color = ${accent_color}, border_color = ${border_color}
      WHERE dotfile_id = ${parseInt(id)}
    `;

        return redirect(`/profile/${user.username}?saved=1`);
    } catch (err) {
        console.error('Update error:', err);
        return redirect('/?error=save_failed');
    }
}