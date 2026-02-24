import { useState } from 'react'

export default function ConfessionCard({ confession, onReact, onEdit, onDelete }) {
    const { _id, text, reactions, createdAt } = confession
    const [pulsing, setPulsing] = useState(null)

    const handleReact = async (type) => {
        setPulsing(type)
        await onReact(_id, type)
        setTimeout(() => setPulsing(null), 350)
    }

    return (
        <article className="confession-card">
            <p className="card-text">{text}</p>
            <span className="card-time">{new Date(createdAt).toLocaleString()}</span>

            <div className="reactions-bar">
                {[
                    { type: 'like', emoji: '👍' },
                    { type: 'love', emoji: '❤️' },
                    { type: 'laugh', emoji: '😂' },
                ].map(({ type, emoji }) => (
                    <button
                        key={type}
                        className={`reaction-btn${pulsing === type ? ' pulse' : ''}`}
                        onClick={() => handleReact(type)}
                    >
                        {emoji} <span className="count">{reactions[type]}</span>
                    </button>
                ))}
            </div>

            <div className="card-actions">
                <button onClick={() => onEdit(_id, text)}>✏️ Edit</button>
                <button className="btn-delete" onClick={() => onDelete(_id)}>🗑️ Delete</button>
            </div>
        </article>
    )
}
