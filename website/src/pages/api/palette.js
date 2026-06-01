import Vibrant from 'node-vibrant';

export const GET = async ({ request }) => {
    try {
        const url = new URL(request.url);
        const imageUrl = url.searchParams.get('url');

        if (!imageUrl) {
            return new Response(
                JSON.stringify({ success: false, error: 'Parameter URL gambar tidak ditemukan' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Ekstrak warna dominan langsung menggunakan buffer stream dari URL gambar ImgBB
        const palette = await Vibrant.from(imageUrl).getPalette();

        // Pemetaan warna ke format skema ricing Anda (BG, FG, Accent, Border)
        // Disertai fallback hex code jika ada tone warna spesifik yang gagal diekstrak
        const extractedPalette = {
            bg: palette.DarkMuted ? palette.DarkMuted.getHex() : (palette.DarkVibrant ? palette.DarkVibrant.getHex() : '#1e1e2e'),
            fg: palette.LightVibrant ? palette.LightVibrant.getHex() : (palette.LightMuted ? palette.LightMuted.getHex() : '#cdd6f4'),
            accent: palette.Vibrant ? palette.Vibrant.getHex() : (palette.ProcessedSwatches.Accent ? palette.ProcessedSwatches.Accent.getHex() : '#cba6f7'),
            border: palette.Muted ? palette.Muted.getHex() : '#313244'
        };

        return new Response(
            JSON.stringify({ success: true, palette: extractedPalette }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );

    } catch (error) {
        console.error('Error extracting palette server-side:', error);

        // Jika API vibrant gagal (masalah network stream), kembalikan palet default tema gelap yang elegan
        return new Response(
            JSON.stringify({
                success: true,
                fallback: true,
                palette: { bg: '#16161e', fg: '#a9b1d6', accent: '#7aa2f7', border: '#3b4261' }
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
    }
};