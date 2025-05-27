"use client";

import Link from "next/link";

const LandingPage = () => {
  return (
    <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '50px' }}>
      <h1>Welcome to Our Landing Page</h1>
      <div style={{ display: 'flex', gap: '20px' }}>
        <Link href="/login">
          <button style={{ padding: '10px 20px', backgroundColor: '#051f20', color: '#ffffff', border: 'none', borderRadius: '5px' }}>
            Login
          </button>
        </Link>
        <Link href="/signup">
          <button style={{ padding: '10px 20px', backgroundColor: '#051f20', color: '#ffffff', border: 'none', borderRadius: '5px' }}>
            Registreer
          </button>
        </Link>
      </div>
    </main>
  );
};

export default LandingPage;