import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

/* If any component ever throws while rendering, show a
   dark diagnostic card instead of a white void. */
class CrashBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { err: null }
  }
  static getDerivedStateFromError(err) {
    return { err }
  }
  render() {
    if (!this.state.err) return this.props.children
    return (
      <div
        style={{
          minHeight: '100vh',
          background: '#080808',
          color: '#f5f5f5',
          fontFamily: 'monospace',
          display: 'grid',
          placeItems: 'center',
          padding: 24,
        }}
      >
        <div style={{ maxWidth: 560 }}>
          <p style={{ letterSpacing: '0.25em', fontSize: 11 }}>
            [ STICKFORGE — RENDER CRASH ]
          </p>
          <pre
            style={{
              marginTop: 16,
              whiteSpace: 'pre-wrap',
              fontSize: 12,
              color: '#a0a0a0',
            }}
          >
            {String(this.state.err.message)}
          </pre>
          <p
            style={{
              marginTop: 16,
              fontSize: 12,
              color: '#a0a0a0',
            }}
          >
            Run npm run build — it prints the exact file
            and line of the broken module.
          </p>
        </div>
      </div>
    )
  }
}

ReactDOM.createRoot(
  document.getElementById('root'),
).render(
  <React.StrictMode>
    <CrashBoundary>
      <App />
    </CrashBoundary>
  </React.StrictMode>,
)
