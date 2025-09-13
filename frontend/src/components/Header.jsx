import { useAuth } from '../context/AuthContext'

const Header = () => {
  const { user, logout } = useAuth()

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          Feature Voting System
        </div>
        <div className="user-info">
          <span>Welcome, {user?.username}</span>
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header