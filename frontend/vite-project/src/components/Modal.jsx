import { useState } from 'react'

export default function Modal({ mode, onClose, onConfirm, initialText }) {
    const [secret, setSecret] = useState('')
    const [text, setText] = useState(initialText || '')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const isEdit = mode === 'edit'

    const handleConfirm = async () => {
        if (!secret) { setError('Secret code is required.'); return }
        if (isEdit && !text.trim()) { setError('Confession text cannot be empty.'); return }

        setLoading(true)
        setError('')
        const result = await onConfirm(secret, isEdit ? text.trim() : null)
        if (result?.error) {
            setError(result.error)
            setLoading(false)
        }
        // on success the parent closes the modal
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !isEdit) {
            e.preventDefault()
            handleConfirm()
        }
    }

    return (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
            <div className="modal-card">
                <button className="modal-close" onClick={onClose}>&times;</button>
                <h3>{isEdit ? 'Edit Confession' : 'Delete Confession'}</h3>

                <input
                    type="password"
                    className="modal-input"
                    placeholder="Your secret code"
                    value={secret}
                    onChange={(e) => setSecret(e.target.value)}
                    onKeyDown={handleKeyDown}
                    autoFocus
                />

                {isEdit && (
                    <textarea
                        className="modal-textarea"
                        placeholder="New confession text…"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                )}

                <p className="modal-error">{error}</p>

                <div className="modal-actions">
                    <button className="btn btn-primary" onClick={handleConfirm} disabled={loading}>
                        {loading ? <span className="spinner" /> : 'Confirm'}
                    </button>
                    <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
                </div>
            </div>
        </div>
    )
}
