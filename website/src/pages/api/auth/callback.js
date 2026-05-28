import sqlEdge from '../../../lib/db-edge.js';

export const GET = async ({ request, cookies }) => {
    const url = new URL(request.url);
    const code = url.searchParams.get('code');

    if (!code) {
        return new Response('No code provided from GitHub', { status: 400 });
    }

    const clientId = import.meta.env.GITHUB_CLIENT_ID || process.env.GITHUB_CLIENT_ID;
    const clientSecret = import.meta.env.GITHUB_CLIENT_SECRET || process.env.GITHUB_CLIENT_SECRET;

    try {
        // 1. Tukar Code dengan Access Token
        const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                client_id: clientId,
                client_secret: clientSecret,
                code: code,
            }),
        });

        const tokenData = await tokenResponse.json();
        const accessToken = tokenData.access_token;

        if (!accessToken) {
            return new Response(`Gagal dapet token. Alasan GitHub: ${tokenData.error_description || tokenData.error || 'Not Found'}`, { status: 401 });
        }

        // 2. Ambil data profil dari GitHub API
        const userResponse = await fetch('https://api.github.com/user', {
            headers: {
                'Authorization': `token ${accessToken}`,
                'User-Agent': 'Astro-App',
            },
        });

        const userData = await userResponse.json();

        // 3. SIMPAN KE DB MENGGUNAKAN DRIVER HTTP EDGE
        let dbUser;
        try {
            const results = await sqlEdge`
        INSERT INTO users (github_id, username, avatar_url)
        VALUES (${userData.id}, ${userData.login}, ${userData.avatar_url})
        ON CONFLICT (github_id) 
        DO UPDATE SET username = ${userData.login}, avatar_url = ${userData.avatar_url}
        RETURNING id, username, avatar_url
      `;
            dbUser = results[0];
        } catch (dbError) {
            console.error("Gagal nyimpen ke database Neon:", dbError);
            return new Response(`Crash saat simpan ke Database Neon! Detil: ${dbError.message}`, { status: 500 });
        }

        // 4. Pasang Sesi Login ke Cookie
        const userSession = {
            id: dbUser.id,
            username: dbUser.username,
            avatar: dbUser.avatar_url,
        };

        cookies.set('user_session', JSON.stringify(userSession), {
            path: '/',
            maxAge: 60 * 60 * 24 * 7, // 7 hari
        });

        // 5. Redirect balik ke beranda
        return new Response(null, {
            status: 302,
            headers: {
                'Location': new URL('/', request.url).toString(),
            },
        });

    } catch (error) {
        console.error('OAuth General Error:', error);
        return new Response(`Authentication internal error: ${error.message}`, { status: 500 });
    }
};