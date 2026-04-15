import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { useCrowdStore } from '../store/crowdStore'

const QUICK = [
  'Which zone needs immediate evacuation?',
  'Is hill steps safe right now?',
  'Predicted risk in 15 minutes?',
  'Team status summary',
]

export function NLPQuery() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const { nlpHistory, addNlpMessage } = useCrowdStore()
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [nlpHistory])

  const send = async (q) => {
    const query = (q || input).trim()
    if (!query) return
    setInput('')
    setLoading(true)
    addNlpMessage({ role: 'user', text: query })
    
    try {
      const { data } = await axios.post('/api/nlp/query', { query })
      addNlpMessage({ 
        role: 'ai', 
        text: data.answer,
        model: data.model || 'LLaMA 3.1 (Groq)' 
      })
    } catch {
      addNlpMessage({ role: 'ai', text: 'Intelligence engine offline. Check Groq API connectivity.' })
    }
    setLoading(false)
  }

  return (
    <div style={{ padding: '16px', borderBottom: '1px solid var(--border)', background: 'linear-gradient(180deg, #fff, #f8fafc)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <div style={{ 
          width: '24px', height: '24px', borderRadius: '6px', background: 'var(--blue)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px'
        }}>🤖</div>
        <h2 style={{ fontSize: '13px', fontWeight: '800', color: 'var(--text)', letterSpacing: '0.2px' }}>
          NLP COMMANDER
        </h2>
        <div style={{ 
          marginLeft: 'auto', padding: '2px 8px', borderRadius: '4px', background: '#f0fdf4', 
          color: '#16a34a', fontSize: '10px', fontWeight: '700', border: '1px solid #86efac' 
        }}>LLaMA 3.1 ACTIVE</div>
      </div>

      <div style={{
        background: '#ffffff', border: '1px solid var(--border)',
        borderRadius: '12px', padding: '12px',
        height: '220px', overflowY: 'auto', marginBottom: '12px',
        display: 'flex', flexDirection: 'column', gap: '10px',
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
      }}>
        {nlpHistory.length === 0 && (
          <div style={{ color: 'var(--text3)', fontSize: '11px', textAlign: 'center', paddingTop: '70px' }}>
            Enter a natural language query to command the system...
          </div>
        )}
        {nlpHistory.map((m, i) => (
          <div key={i} style={{ 
            display: 'flex', flexDirection: 'column', 
            alignItems: m.role === 'user' ? 'flex-end' : 'flex-start' 
          }}>
            <div style={{
              maxWidth: '90%', padding: '8px 12px', borderRadius: m.role === 'user' ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
              fontSize: '11.5px', lineHeight: '1.6',
              background: m.role === 'user' ? 'var(--blue)' : '#f1f5f9',
              color: m.role === 'user' ? 'white' : 'var(--text)',
              border: m.role === 'user' ? 'none' : '1px solid #e2e8f0',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              {m.text}
            </div>
            {m.model && (
              <div style={{ fontSize: '9px', color: 'var(--text3)', marginTop: '3px', fontWeight: '600' }}>
                 ⚡ {m.model} · Response &lt; 1s
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: '6px', padding: '6px', alignItems: 'center' }}>
            <div className="dot-pulse"></div>
            <span style={{ fontSize: '11px', color: 'var(--text3)', fontWeight: '600' }}>Processing Intelligence...</span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
        {QUICK.map(q => (
          <button key={q} onClick={() => send(q)} style={{
            fontSize: '10px', padding: '5px 10px', borderRadius: '6px',
            border: '1px solid #e2e8f0', background: 'white',
            color: '#475569', cursor: 'pointer', transition: 'all .2s',
            fontWeight: '600',
          }}
            onMouseEnter={e => { e.target.style.background = '#eff6ff'; e.target.style.color = 'var(--blue)'; e.target.style.borderColor = '#bfdbfe' }}
            onMouseLeave={e => { e.target.style.background = 'white'; e.target.style.color = '#475569'; e.target.style.borderColor = '#e2e8f0' }}>
            {q}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '8px', position: 'relative' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask commander..."
          style={{
            flex: 1, fontSize: '12px', padding: '10px 14px',
            border: '2px solid #e2e8f0', borderRadius: '10px',
            outline: 'none', transition: 'all .2s', background: 'white',
            boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
          }}
          onFocus={e => e.target.style.borderColor = 'var(--blue)'}
          onBlur={e => e.target.style.borderColor = '#e2e8f0'}
        />
        <button onClick={() => send()} style={{
          padding: '0 18px', background: 'var(--blue)', color: 'white',
          border: 'none', borderRadius: '10px', cursor: 'pointer',
          fontSize: '12px', fontWeight: '800', transition: 'all .2s',
          boxShadow: '0 4px 6px rgba(37,99,235,0.2)'
        }}
          onMouseEnter={e => { e.target.style.transform = 'translateY(-1px)'; e.target.style.background = 'var(--blue-dark)' }}
          onMouseLeave={e => { e.target.style.transform = 'none'; e.target.style.background = 'var(--blue)' }}>
          SEND
        </button>
      </div>

      <style>{`
        .dot-pulse {
          position: relative; width: 6px; height: 6px; border-radius: 5px;
          background-color: var(--blue); color: var(--blue);
          animation: dotPulse 1.5s infinite linear;
        }
        @keyframes dotPulse {
          0% { box-shadow: 9999px 0 0 -5px var(--blue); }
          30% { box-shadow: 9999px 0 0 2px var(--blue); }
          60%, 100% { box-shadow: 9999px 0 0 -5px var(--blue); }
        }
      `}</style>
    </div>
  )
}
