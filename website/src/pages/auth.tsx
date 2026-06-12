import { authClient } from '../lib/auth';

export function Auth() {

  // Fungsi pemicu saat tombol buatanmu diklik
  const handleGitHubSignIn = async () => {
    try {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: window.location.origin, 
      });
    } catch (error) {
      console.error("GitHub sign-in error:", error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="wm-titlebar">
          <div className="wm-titlebar__dots">
            <a href="/" className="dot dot--red" />
            <a href="/" className="dot dot--yellow" />
            <a href="/" className="dot dot--green" />
          </div>
          <span className="wm-titlebar__text">dotfiles@qzz:~$</span>
        </div>
        <div className="auth-body" style={{ padding: '20px', textAlign: 'center' }}>
          <p style={{ marginBottom: '15px' }}>Sistem memerlukan otentikasi kunci akses:</p>
          <div style={{ display: 'flex', justifyContent: 'center', width: '100%', padding: '20px' }}>
  <button 
    onClick={handleGitHubSignIn}
    className="brutalist-button"
    style={{ 
      // Tata Letak Konten
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      gap: '12px',
      
      // Ukuran & Bentuk Kotak Sempurna
      width: '240px',
      height: '160px',
      borderRadius: '0px', // Sudut tajam kotak mati
      padding: '15px', 
      
      // Desain Visual Brutalist Kustom
      backgroundColor: '#c4c4c4ff',       // Warna kuning neon terang yang mencolok
      color: '#000000',                  // Teks hitam pekat
      border: '4px solid #000000',       // Border hitam sangat tebal
      fontWeight: '900',                 // Teks super tebal
      fontSize: '13px',
      letterSpacing: '1px',
      cursor: 'pointer', 
      
      // Efek Bayangan Blok 3D Kaku
      boxShadow: '8px 8px 0px #000000',
      
      // Animasi Transisi Halus
      transition: 'all 0.15s ease-in-out',
    }}
    // --- PENAMBAHAN EFEK DINAMIS JAVASCRIPT INLINE ---
    onMouseEnter={(e) => {
      e.currentTarget.style.backgroundColor = '#5cff33ff'; // Berubah jadi merah muda neon saat disorot
      e.currentTarget.style.color = '#FFFFFF';           // Teks berubah jadi putih
      e.currentTarget.style.boxShadow = '12px 12px 0px #000000'; // Bayangan memanjang
      e.currentTarget.style.transform = 'translate(-4px, -4px)';  // Tombol seolah terangkat naik
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.backgroundColor = '#f8f8f8ff'; // Kembali ke kuning
      e.currentTarget.style.color = '#000000';
      e.currentTarget.style.boxShadow = '8px 8px 0px #000000';
      e.currentTarget.style.transform = 'translate(0px, 0px)';
    }}
    onMouseDown={(e) => {
      e.currentTarget.style.boxShadow = '0px 0px 0px #000000'; // Bayangan hilang saat ditekan
      e.currentTarget.style.transform = 'translate(8px, 8px)';   // Tombol amblas mengikuti arah bayangan
    }}
    onMouseUp={(e) => {
      e.currentTarget.style.boxShadow = '12px 12px 0px #000000';
      e.currentTarget.style.transform = 'translate(-4px, -4px)';
    }}
  >
    {/* Perbaikan xmlns SVG yang sebelumnya terpotong */}
    <svg 
      style={{ width: '55px', height: '55px', transition: 'transform 0.15s' }} 
      xmlns="http://w3.org" 
      fill="currentColor" 
      className="bi bi-github" 
      viewBox="0 0 16 16"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"/>
    </svg>
    <span>[ LOGIN WITH GITHUB ]</span>
  </button>
</div>


        </div>
      </div>
    </div>
  );
}