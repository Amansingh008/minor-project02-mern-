import { useState } from 'react'

export default function ConfessionForm({ onPost }) {
    const [text, setText] = useState('')
    const [secretCode, setSecretCode] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!text.trim()) return
        if (secretCode.length < 4) {
            onPost(null, 'Secret code must be at least 4 characters.')
            return
        }

        setLoading(true)
        try {
            const res = await fetch('/confessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ text: text.trim(), secretCode }),
            })
            const data = await res.json()
            if (!res.ok) {
                onPost(null, data.error || 'Failed to post.')
                return
            }
            setText('')
            setSecretCode('')
            onPost(data)
        } catch {
            onPost(null, 'Network error.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form className="confession-form" onSubmit={handleSubmit}>
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type your confession…"
                maxLength={1000}
                required
            />
            <div className="form-row">
                <input
                    type="password"
                    value={secretCode}
                    onChange={(e) => setSecretCode(e.target.value)}
                    placeholder="Secret code (min 4 chars)"
                    minLength={4}
                    required
                />
                <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? <span className="spinner" /> : 'Confess 🕊️'}
                </button>
            </div>
            <p className="hint">🔒 Remember your secret code — you'll need it to edit or delete.</p>
        </form>
    )
}
