import { GoogleIcon } from './GoogleIcon'

export default function Navbar({ user }) {
    return (
        <nav className="navbar">
            <div className="nav-brand">
                <span className="nav-icon">🤫</span>
                <h1>Confession Wall</h1>
            </div>

            <div>
                {user ? (
                    <div className="user-info">
                        {user.photo && <img src={user.photo} alt="avatar" className="avatar" referrerPolicy="no-referrer" />}
                        <span className="user-name">{user.displayName}</span>
                        <a href="/auth/logout" className="btn btn-logout">Logout</a>
                    </div>
                ) : (
                    <a href="/auth/google" className="btn btn-google">
                        <GoogleIcon />
                        Login with Google
                    </a>
                )}
            </div>
        </nav>
    )
}
