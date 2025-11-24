import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { useNotification } from '../../../contexts/NotificationContext'
import { validateLoginForm } from '../../../utils/validators'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'
import SocialAuth from '../SocialAuth/SocialAuth'
import Loader from '../../common/Loader/Loader'

/**
 * Login Component with Email/Password and Social Authentication
 * Handles OTP flow for first-time users and redirects appropriately
 */
const Login = () => {
  const { login, isAuthenticated, requestOTP, verifyOTP } = useAuth()
  const { showNotification } = useNotification()
  const navigate = useNavigate()
  const location = useLocation()

  // State management
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [otpStep, setOtpStep] = useState(false) // Track if we're in OTP verification step
  const [otpData, setOtpData] = useState({
    email: '',
    otp: ''
  })

  /**
   * Redirect if already authenticated
   */
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/dashboard'
      navigate(from, { replace: true })
    }
  }, [isAuthenticated, navigate, location])

  /**
   * Handle input changes for form fields
   */
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }))
    }
  }

  /**
   * Handle OTP input change
   */
  const handleOtpChange = (value) => {
    setOtpData(prev => ({
      ...prev,
      otp: value
    }))
  }

  /**
   * Handle form submission for email/password login
   */
  const handleSubmit = async (event) => {
    event.preventDefault()
    
    // Validate form
    const { errors: validationErrors, isValid } = validateLoginForm(formData)
    
    if (!isValid) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    
    try {
      // Attempt login
      const result = await login(formData.email, formData.password)
      
      if (result.success) {
        showNotification('Login successful!', 'success')
        
        // Redirect based on user's previous location or default to dashboard
        const from = location.state?.from?.pathname || '/dashboard'
        navigate(from, { replace: true })
      } else {
        // Check if this is a first-time user requiring OTP
        if (result.error?.includes('OTP') || result.error?.includes('verify')) {
          await handleFirstTimeUser(formData.email)
        } else {
          showNotification(result.error || 'Login failed', 'error')
        }
      }
    } catch (error) {
      showNotification('An unexpected error occurred', 'error')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Handle first-time user OTP flow
   */
  const handleFirstTimeUser = async (email) => {
    try {
      // Request OTP
      const otpResult = await requestOTP(email)
      
      if (otpResult.success) {
        setOtpData(prev => ({ ...prev, email }))
        setOtpStep(true)
        showNotification('OTP sent to your email', 'success')
      } else {
        showNotification(otpResult.error || 'Failed to send OTP', 'error')
      }
    } catch (error) {
      showNotification('Failed to send OTP', 'error')
    }
  }

  /**
   * Handle OTP verification
   */
  const handleOtpVerify = async (event) => {
    event.preventDefault()
    
    if (!otpData.otp || otpData.otp.length !== 6) {
      showNotification('Please enter a valid 6-digit OTP', 'error')
      return
    }

    setLoading(true)
    
    try {
      const result = await verifyOTP(otpData.email, otpData.otp)
      
      if (result.success) {
        showNotification('Email verified successfully!', 'success')
        
        // Redirect to profile completion for first-time users
        navigate('/dashboard/profile', { 
          state: { 
            firstTime: true,
            from: location.state?.from 
          } 
        })
      } else {
        showNotification(result.error || 'OTP verification failed', 'error')
      }
    } catch (error) {
      showNotification('OTP verification failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Resend OTP
   */
  const handleResendOtp = async () => {
    try {
      const result = await requestOTP(otpData.email)
      
      if (result.success) {
        showNotification('OTP resent to your email', 'success')
      } else {
        showNotification(result.error || 'Failed to resend OTP', 'error')
      }
    } catch (error) {
      showNotification('Failed to resend OTP', 'error')
    }
  }

  /**
   * Toggle password visibility
   */
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  // If in OTP verification step, show OTP form
  if (otpStep) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Verify Your Email</h1>
            <p>Enter the 6-digit code sent to {otpData.email}</p>
          </div>

          <form onSubmit={handleOtpVerify} className="auth-form">
            <div className="form-group">
              <label htmlFor="otp" className="form-label">
                OTP Code
              </label>
              <input
                id="otp"
                type="text"
                maxLength="6"
                placeholder="Enter 6-digit code"
                value={otpData.otp}
                onChange={(e) => handleOtpChange(e.target.value)}
                className="form-input text-center"
                style={{ letterSpacing: '0.5em', fontSize: '1.25rem' }}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || !otpData.otp || otpData.otp.length !== 6}
              className="btn btn-primary w-full"
            >
              {loading ? <Loader size="sm" /> : 'Verify OTP'}
            </button>
          </form>

          <div className="auth-footer">
            <p>
              Didn't receive the code?{' '}
              <button
                type="button"
                onClick={handleResendOtp}
                className="text-link"
                disabled={loading}
              >
                Resend OTP
              </button>
            </p>
            
            <button
              type="button"
              onClick={() => setOtpStep(false)}
              className="text-link"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Main login form
  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Welcome Back</h1>
          <p>Sign in to your Planning Insights account</p>
        </div>

        {/* Social Authentication */}
        <SocialAuth />

        <div className="auth-divider">
          <span>Or continue with email</span>
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <div className="input-with-icon">
              <Mail size={20} className="input-icon" />
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className={`form-input ${errors.email ? 'error' : ''}`}
                required
              />
            </div>
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <div className="input-with-icon">
              <Lock size={20} className="input-icon" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className={`form-input ${errors.password ? 'error' : ''}`}
                required
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="password-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <div className="form-options">
            <Link to="/forgot-password" className="text-link">
              Forgot your password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? <Loader size="sm" /> : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            <Link to="/signup" className="text-link">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login