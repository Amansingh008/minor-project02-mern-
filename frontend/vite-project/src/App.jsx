import { useState, useEffect, useCallback } from 'react'
import Navbar from './components/Navbar'
import ConfessionForm from './components/ConfessionForm'
import ConfessionCard from './components/ConfessionCard'
import Modal from './components/Modal'
import Toast from './components/Toast'

export default function App() {
  const [user, setUser] = useState(null)
  const [confessions, setConfessions] = useState([])
  const [toast, setToast] = useState(null)
  const [modal, setModal] = useState(null) // { mode: 'edit'|'delete', id, text? }

  /* ──── toast helper ──── */
  const showToast = (msg) => {
    setToast(null)
    setTimeout(() => setToast(msg), 10) // remount to restart timer
  }

  /* ──── auth check ──── */
  useEffect(() => {
    fetch('/auth/user', { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => { if (data.loggedIn) setUser(data) })
      .catch(() => { })
  }, [])

  /* ──── load confessions ──── */
  const loadConfessions = useCallback(async () => {
    try {
      const res = await fetch('/confessions')
      const data = await res.json()
      setConfessions(data)
    } catch {
      showToast('Failed to load confessions.')
    }
  }, [])

  useEffect(() => { loadConfessions() }, [loadConfessions])

  /* ──── new post callback ──── */
  const handlePost = (data, error) => {
    if (error) { showToast(error); return }
    showToast('Confession posted! 🕊️')
    loadConfessions()
  }

  /* ──── reactions ──── */
  const handleReact = async (id, type) => {
    try {
      const res = await fetch(`/confessions/${id}/react`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      })
      if (!res.ok) return
      const updated = await res.json()
      setConfessions((prev) =>
        prev.map((c) => (c._id === id ? { ...c, reactions: updated.reactions } : c))
      )
    } catch { /* ignore */ }
  }

  /* ──── modal handlers ──── */
  const openEdit = (id, text) => setModal({ mode: 'edit', id, text })
  const openDelete = (id) => setModal({ mode: 'delete', id })
  const closeModal = () => setModal(null)

  const handleModalConfirm = async (secret, newText) => {
    const { mode, id } = modal
    try {
      if (mode === 'edit') {
        const res = await fetch(`/confessions/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: newText, secretCode: secret }),
        })
        const data = await res.json()
        if (!res.ok) return { error: data.error }
        showToast('Confession updated ✅')
      } else {
        const res = await fetch(`/confessions/${id}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ secretCode: secret }),
        })
        const data = await res.json()
        if (!res.ok) return { error: data.error }
        showToast('Confession deleted 🗑️')
      }
      closeModal()
      loadConfessions()
      return null
    } catch {
      return { error: 'Something went wrong.' }
    }
  }

  /* ──── render ──── */
  return (
    <>
      <Navbar user={user} />

      <header className="hero">
        <h2>Speak your mind. <span className="gradient-text">Anonymously.</span></h2>
        <p className="hero-sub">Your identity stays hidden. Your words are heard.</p>

        {user ? (
          <ConfessionForm onPost={handlePost} />
        ) : (
          <p className="login-prompt">
            🔑 <a href="/auth/google">Login with Google</a> to post a confession.
          </p>
        )}
      </header>

      <main className="main-content">
        <h3 className="section-title">Latest Confessions</h3>

        {confessions.length > 0 ? (
          <div className="confessions-grid">
            {confessions.map((c) => (
              <ConfessionCard
                key={c._id}
                confession={c}
                onReact={handleReact}
                onEdit={openEdit}
                onDelete={openDelete}
              />
            ))}
          </div>
        ) : (
          <p className="empty-state">No confessions yet. Be the first! 🤫</p>
        )}
      </main>

      {modal && (
        <Modal
          mode={modal.mode}
          initialText={modal.text}
          onClose={closeModal}
          onConfirm={handleModalConfirm}
        />
      )}

      {toast && <Toast key={toast} message={toast} />}

      <footer className="app-footer">
        <p>Built with ❤️ — Anonymous Confession Wall © 2026</p>
      </footer>
    </>
  )
}
