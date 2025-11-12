export default function Home() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>
          LINE Dify Webhook
        </h1>
        <p style={{ color: '#666', marginBottom: '2rem' }}>
          LINE Bot integrated with Dify API
        </p>
        <div style={{
          display: 'inline-block',
          padding: '0.5rem 1rem',
          backgroundColor: '#10b981',
          color: 'white',
          borderRadius: '0.5rem',
          fontSize: '0.875rem'
        }}>
          ✓ Webhook is active
        </div>
        <p style={{ marginTop: '2rem', fontSize: '0.875rem', color: '#999' }}>
          Webhook endpoint: <code>/api/line/webhook</code>
        </p>
      </div>
    </div>
  )
}
