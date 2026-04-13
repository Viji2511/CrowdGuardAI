import { useState } from 'react'
import axios from 'axios'
import { useCrowdStore } from '../store/crowdStore'

const QUICK_QUERIES = [
  "Show high-risk areas",
  "Which zone needs immediate response?",
  "Predicted risk in 15 minutes?",
  "Is hill steps safe now?",
]

export function NLPQuery() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const { nlpHistory, addNlpMessage } = useCrowdStore()

  const send = async (q) => {
    const query = q || input
    if (!query.trim()) return
    setInput('')
    setLoading(true)
    addNlpMessage({ role: 'user', text: query })
    try {
      const { data } = await axios.post('/api/nlp/query', { query })
      addNlpMessage({ role: 'ai', text: data.answer })
    } catch {
      addNlpMessage({ role: 'ai', text: 'NLP engine unavailable. Check Groq API key.' })
    }
    setLoading(false)
  }

  return (
    <div className="p-4 border-b border-gray-800 flex flex-col">
      <h2 className="text-sm font-semibold text-gray-300 mb-3">Commander NLP Interface</h2>
      <div className="flex flex-wrap gap-1 mb-3">
        {QUICK_QUERIES.map(q => (
          <button key={q} onClick={() => send(q)}
            className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-2 py-1 rounded border border-gray-700">
            {q}
          </button>
        ))}
      </div>
      <div className="bg-gray-900 rounded p-2 h-32 overflow-y-auto mb-2 space-y-1">
        {nlpHistory.map((m, i) => (
          <div key={i} className={`text-xs ${m.role === 'user' ? 'text-blue-300' : 'text-green-300'}`}>
            <span className="text-gray-500">{m.role === 'user' ? '▶ CMD: ' : '◀ AI: '}</span>{m.text}
          </div>
        ))}
        {loading && <div className="text-xs text-gray-500 animate-pulse">Analyzing...</div>}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about crowd conditions..."
          className="flex-1 text-xs bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-600 outline-none focus:border-blue-500"
        />
        <button onClick={() => send()} className="text-xs bg-blue-600 hover:bg-blue-500 px-3 py-2 rounded text-white font-medium">
          Ask
        </button>
      </div>
    </div>
  )
}