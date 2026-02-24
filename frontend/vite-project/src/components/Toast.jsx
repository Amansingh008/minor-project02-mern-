import { useEffect, useState } from 'react'

export default function Toast({ message }) {
    const [visible, setVisible] = useState(true)

    useEffect(() => {
        const timer = setTimeout(() => setVisible(false), 2800)
        return () => clearTimeout(timer)
    }, [])

    if (!visible) return null
    return (
        <div className="toast-container">
            <div className="toast">{message}</div>
        </div>
    )
}
