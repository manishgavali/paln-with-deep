import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { useNotification } from '../../../contexts/NotificationContext'
import { Menu, X, User, LogOut, Settings } from 'lucide-react'

/**
 * Main Header component with navigation and user menu
 * Responsive design with mobile hamburger menu
 */
const Header = () => {
  const { user, isAuthenticated, logout } = useAuth()
  const { showNotification } = useNotification()
  const location = useLocation()
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)

  /**
   * Handle user logout
   * Shows confirmation and redirects to home
   */
  const handleLogout = () => {
    logout()
    showNotification('Logged out successfully', 'success')
    navigate('/')
    setIsUserMenuOpen(false)
  }

  /**
   * Toggle mobile navigation menu
   */
  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  /**
   * Toggle user dropdown menu
   */
  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen)
  }

  /**
   * Navigation items configuration
   */
  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/jobs', label: 'Jobs' },
    { path: '/learning', label: 'Learning' },
    { path: '/publishing', label: 'Publishing' },
    { path: '/news', label: 'Newsroom' },
    { path: '/forum', label: 'Forum' }
  ]

  /**
   * Check if current path matches navigation item
   */
  const isActivePath = (path) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Logo */}
          <div className="logo">
            <Link to="/" className="logo-link">
              <span className="logo-text">Planning Insights</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="desktop-nav">
            <ul className="nav-list">
              {navItems.map((item) => (
                <li key={item.path} className="nav-item">
                  <Link
                    to={item.path}
                    className={`nav-link ${isActivePath(item.path) ? 'active' : ''}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* User Actions */}
          <div className="user-actions">
            {isAuthenticated ? (
              // Authenticated User Menu
              <div className="user-menu">
                <button
                  className="user-menu-button"
                  onClick={toggleUserMenu}
                  aria-label="User menu"
                >
                  <User size={20} />
                  <span className="user-name">
                    {user?.uniqueCode && `${user.uniqueCode} | `}
                    {user?.firstName}
                  </span>
                </button>

                {isUserMenuOpen && (
                  <div className="user-dropdown">
                    <Link
                      to="/dashboard"
                      className="dropdown-item"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <User size={16} />
                      Dashboard
                    </Link>
                    <Link
                      to="/dashboard/profile"
                      className="dropdown-item"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <Settings size={16} />
                      Profile Settings
                    </Link>
                    <hr className="dropdown-divider" />
                    <button
                      className="dropdown-item logout-button"
                      onClick={handleLogout}
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Login/Signup Buttons
              <div className="auth-buttons">
                <Link to="/login" className="btn btn-outline">
                  Login
                </Link>
                <Link to="/signup" className="btn btn-primary">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className="mobile-menu-toggle"
              onClick={toggleMobileMenu}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <nav className="mobile-nav">
            <ul className="mobile-nav-list">
              {navItems.map((item) => (
                <li key={item.path} className="mobile-nav-item">
                  <Link
                    to={item.path}
                    className={`mobile-nav-link ${isActivePath(item.path) ? 'active' : ''}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {!isAuthenticated && (
                <>
                  <li className="mobile-nav-item">
                    <Link
                      to="/login"
                      className="mobile-nav-link"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Login
                    </Link>
                  </li>
                  <li className="mobile-nav-item">
                    <Link
                      to="/signup"
                      className="mobile-nav-link"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>
        )}
      </div>

      {/* Overlay for closing menus */}
      {(isMobileMenuOpen || isUserMenuOpen) && (
        <div
          className="overlay"
          onClick={() => {
            setIsMobileMenuOpen(false)
            setIsUserMenuOpen(false)
          }}
        />
      )}
    </header>
  )
}

export default Header