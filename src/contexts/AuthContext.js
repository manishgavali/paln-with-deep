import React, { createContext, useContext, useState, useEffect } from 'react'
import { authAPI } from '../services/api/auth'

const AuthContext = createContext()

// Enable a development mock for OAuth flow when VITE_MOCK_OAUTH=true
const USE_MOCK_OAUTH = import.meta.env.VITE_MOCK_OAUTH === 'true'

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('authToken')
      if (token) {
        const userData = await authAPI.getCurrentUser()
        setUser(userData)
        setIsAuthenticated(true)
      }
    } catch (error) {
      console.error('Auth check failed:', error)
      localStorage.removeItem('authToken')
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({ email, password })
      const { token, user } = response
      
      localStorage.setItem('authToken', token)
      setUser(user)
      setIsAuthenticated(true)
      
      return { success: true, user }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed' 
      }
    }
  }

  const signup = async (userData) => {
    try {
      const response = await authAPI.signup(userData)
      return { success: true, data: response }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Signup failed' 
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('authToken')
    setUser(null)
    setIsAuthenticated(false)
  }

  /**
   * Social login flow.
   * If `token` is provided (e.g. after redirect/callback) it will exchange it for a session.
   * Otherwise it will redirect the browser to the backend provider OAuth endpoint.
   */
  const socialLogin = async (provider, token) => {
    try {
      // If we're running with a dev mock, short-circuit and set a fake session
      if (USE_MOCK_OAUTH) {
        const mockUser = {
          id: 'mock-user-1',
          name: 'Mock User',
          email: 'mock.user@example.com',
          provider
        }

        // If a token was provided in the callback, accept it; otherwise generate a mock token
        const mockToken = token || 'mock-oauth-token-12345'
        localStorage.setItem('authToken', mockToken)
        setUser(mockUser)
        setIsAuthenticated(true)
        return { success: true, user: mockUser }
      }

      // If token provided, exchange it via API
      if (token) {
        const response = await authAPI.socialLogin(provider, token)
        if (response?.token) {
          localStorage.setItem('authToken', response.token)
          setUser(response.user || null)
          setIsAuthenticated(true)
          return { success: true, user: response.user }
        }
        return { success: false, error: response?.message || 'Social login failed' }
      }

      // No token: redirect to backend OAuth entrypoint
      const base = import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/?$/, '') || 'http://localhost:3000'
      window.location.href = `${base}/auth/${provider}`
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Social login error' }
    }
  }

  const requestOTP = async (email) => {
    try {
      await authAPI.requestOTP(email)
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'OTP request failed' 
      }
    }
  }

  const verifyOTP = async (email, otp) => {
    try {
      const response = await authAPI.verifyOTP(email, otp)
      return { success: true, data: response }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'OTP verification failed' 
      }
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    signup,
    socialLogin,
    logout,
    requestOTP,
    verifyOTP,
    checkAuthStatus
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}