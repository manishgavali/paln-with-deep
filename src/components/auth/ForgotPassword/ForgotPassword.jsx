import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { useNotification } from '../../../contexts/NotificationContext'
import { validateEmail } from '../../../utils/helpers'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import Loader from '../../common/Loader/Loader'

/**
 * Forgot Password Component
 * Handles password reset flow with OTP verification
 * Supports email-based password recovery
 */
const ForgotPassword = () => {
  const { forgotPassword, resetPassword, verifyOTP } = useAuth()
  const { showNotification } = useNotification()

  // State management for different steps
  const [step, setStep] = useState('email') // email -> otp -> reset -> success
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [errors, setErrors] = useState({})

  /**
   * Handle email submission for password reset
   */
  const handleEmailSubmit = async (event) => {
    event.preventDefault()
    
    // Validate email
    if (!formData.email.trim()) {
      setErrors({ email: 'Email is required' })
      return
    }
    
    if (!validateEmail(formData.email)) {
      setErrors({ email: 'Please enter a valid email address' })
      return
    }

    setLoading(true)

    try {
      const result = await forgotPassword(formData.email)
      
      if (result.success) {
        showNotification('Password reset OTP sent to your email', 'success')
        setStep('otp')
      } else {
        showNotification(result.error || 'Failed to send reset OTP', 'error')
      }
    } catch (error) {
      showNotification('Failed to send reset OTP', 'error')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Handle OTP verification
   */
  const handleOtpSubmit = async (event) => {
    event.preventDefault()
    
    if (!formData.otp || formData.otp.length !== 6) {
      setErrors({ otp: 'Please enter a valid 6-digit OTP' })
      return
    }

    setLoading(true)

    try {
      const result = await verifyOTP(formData.email, formData.otp)
      
      if (result.success) {
        showNotification('OTP verified successfully', 'success')
        setStep('reset')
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
   * Handle password reset
   */
  const handlePasswordReset = async (event) => {
    event.preventDefault()
    
    // Validate passwords
    const validationErrors = {}
    
    if (!formData.newPassword) {
      validationErrors.newPassword = 'New password is required'
    } else if (formData.newPassword.length < 8) {
      validationErrors.newPassword = 'Password must be at least 8 characters'
    }
    
    if (!formData.confirmPassword) {
      validationErrors.confirmPassword = 'Please confirm your password'
    } else if (formData.newPassword !== formData.confirmPassword) {
      validationErrors.confirmPassword = 'Passwords do not match'
    }
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)

    try {
      // In a real implementation, we would use a reset token
      const result = await resetPassword('reset-token', formData.newPassword)
      
      if (result.success) {
        showNotification('Password reset successfully!', 'success')
        setStep('success')
      } else {
        showNotification(result.error || 'Password reset failed', 'error')
      }
    } catch (error) {
      showNotification('Password reset failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Handle input changes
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
   * Resend OTP
   */
  const handleResendOtp = async () => {
    try {
      const result = await forgotPassword(formData.email)
      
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
   * Render email input step
   */
  const renderEmailStep = () => (
    <>
      <div className="auth-header">
        <h1>Reset Your Password</h1>
        <p>Enter your email address and we'll send you an OTP to reset your password.</p>
      </div>

      <form onSubmit={handleEmailSubmit} className="auth-form">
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

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full"
        >
          {loading ? <Loader size="sm" /> : 'Send Reset OTP'}
        </button>
      </form>

      <div className="auth-footer">
        <Link to="/login" className="text-link with-icon">
          <ArrowLeft size={16} />
          Back to Login
        </Link>
      </div>
    </>
  )

  /**
   * Render OTP verification step
   */
  const renderOtpStep = () => (
    <>
      <div className="auth-header">
        <h1>Verify Your Identity</h1>
        <p>Enter the 6-digit code sent to {formData.email}</p>
      </div>

      <form onSubmit={handleOtpSubmit} className="auth-form">
        <div className="form-group">
          <label htmlFor="otp" className="form-label">
            OTP Code
          </label>
          <input
            id="otp"
            type="text"
            maxLength="6"
            placeholder="Enter 6-digit code"
            value={formData.otp}
            onChange={(e) => handleInputChange('otp', e.target.value.replace(/\D/g, ''))}
            className={`form-input text-center ${errors.otp ? 'error' : ''}`}
            style={{ letterSpacing: '0.5em', fontSize: '1.25rem' }}
            required
          />
          {errors.otp && <span className="error-message">{errors.otp}</span>}
        </div>

        <button
          type="submit"
          disabled={loading || !formData.otp || formData.otp.length !== 6}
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
          onClick={() => setStep('email')}
          className="text-link with-icon"
        >
          <ArrowLeft size={16} />
          Use different email
        </button>
      </div>
    </>
  )

  /**
   * Render password reset step
   */
  const renderResetStep = () => (
    <>
      <div className="auth-header">
        <h1>Create New Password</h1>
        <p>Enter your new password below.</p>
      </div>

      <form onSubmit={handlePasswordReset} className="auth-form">
        <div className="form-group">
          <label htmlFor="newPassword" className="form-label">
            New Password
          </label>
          <input
            id="newPassword"
            type="password"
            placeholder="Enter new password"
            value={formData.newPassword}
            onChange={(e) => handleInputChange('newPassword', e.target.value)}
            className={`form-input ${errors.newPassword ? 'error' : ''}`}
            required
          />
          {errors.newPassword && <span className="error-message">{errors.newPassword}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="confirmPassword" className="form-label">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            placeholder="Confirm new password"
            value={formData.confirmPassword}
            onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
            className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
            required
          />
          {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full"
        >
          {loading ? <Loader size="sm" /> : 'Reset Password'}
        </button>
      </form>

      <div className="auth-footer">
        <button
          type="button"
          onClick={() => setStep('otp')}
          className="text-link with-icon"
        >
          <ArrowLeft size={16} />
          Back to OTP verification
        </button>
      </div>
    </>
  )

  /**
   * Render success step
   */
  const renderSuccessStep = () => (
    <>
      <div className="auth-header text-center">
        <div className="success-icon">
          <CheckCircle size={48} />
        </div>
        <h1>Password Reset Successful</h1>
        <p>Your password has been reset successfully. You can now log in with your new password.</p>
      </div>

      <div className="auth-actions">
        <Link to="/login" className="btn btn-primary w-full">
          Continue to Login
        </Link>
      </div>

      <div className="auth-footer text-center">
        <p>
          Having trouble?{' '}
          <Link to="/contact" className="text-link">
            Contact Support
          </Link>
        </p>
      </div>
    </>
  )

  return (
    <div className="auth-container">
      <div className="auth-card">
        {step === 'email' && renderEmailStep()}
        {step === 'otp' && renderOtpStep()}
        {step === 'reset' && renderResetStep()}
        {step === 'success' && renderSuccessStep()}
      </div>
    </div>
  )
}

export default ForgotPassword