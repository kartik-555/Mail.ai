import Image from "next/image";
import { auth, signIn } from "@/auth";
import { MailClient } from "@/components/MailClient";

export default async function Home() {
  const session = await auth();

  if (!session) {
    return (
      <main style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: '#0f1115',
        color: '#fff',
        fontFamily: 'var(--font-geist-sans), sans-serif'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
          width: '60px',
          height: '60px',
          borderRadius: '16px',
          marginBottom: '24px'
        }}></div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '12px', fontWeight: 600 }}>Mail.ai</h1>
        <p style={{ color: '#94a3b8', marginBottom: '40px', fontSize: '1.1rem' }}>AI-Powered Mail Application</p>
        
        <form
          action={async () => {
            "use server"
            await signIn("google")
          }}
        >
          <button type="submit" style={{
            background: '#fff',
            color: '#0f1115',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '12px',
            fontSize: '1rem',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(255, 255, 255, 0.1)',
            transition: 'transform 0.2s'
          }}>
            Sign in with Google
          </button>
        </form>
      </main>
    );
  }

  return <MailClient />;
}
