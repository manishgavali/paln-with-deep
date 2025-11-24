import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { useNotification } from '../../../contexts/NotificationContext'
import { validateSignupForm } from '../../../utils/validators'
import { validatePassword } from '../../../utils/helpers'
import { Eye, EyeOff, Mail, Lock, User, Check, X } from 'lucide-react'
import SocialAuth from '../SocialAuth/SocialAuth'
import Loader from '../../common/Loader/Loader'

/**
 * Signup Component with form validation and password strength checking
 * Handles user registration and OTP verification flow
 */
const Signup = () => {
  const { signup, isAuthenticated, requestOTP, verifyOTP } = useAuth()
  const { showNotification } = useNotification()
  const navigate = useNavigate()

  // State management
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState({ isValid: false, messages: [] })
  const [otpStep, setOtpStep] = useState(false)
  const [otp, setOtp] = useState('')

  /**
   * Redirect if already authenticated
   */
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isAuthenticated, navigate])

  /**
   * Handle input changes and validate in real-time
   */
  const handleInputChange = (field, value) => {
    const newFormData = {
      ...formData,
      [field]: value
    }
    
    setFormData(newFormData)

    // Clear specific error
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }))
    }

    // Validate password strength in real-time
    if (field === 'password') {
      setPasswordStrength(validatePassword(value))
    }

    // Clear confirm password error if passwords match
    if ((field === 'password' || field === 'confirmPassword') && 
        newFormData.password === newFormData.confirmPassword && 
        errors.confirmPassword) {
      setErrors(prev => ({
        ...prev,
        confirmPassword: ''
      }))
    }
  }

  /**
   * Handle form submission
   */
  const handleSubmit = async (event) => {
    event.preventDefault()
    
    // Validate form
    const { errors: validationErrors, isValid } = validateSignupForm(formData)
    
    if (!isValid) {
      setErrors(validationErrors)
      return
    }

    // Check password strength
    if (!passwordStrength.isValid) {
      showNotification('Please choose a stronger password', 'error')
      return
    }

    setLoading(true)

    try {
      // Send OTP for verification
      const otpResult = await requestOTP(formData.email)
      
      if (otpResult.success) {
        setOtpStep(true)
        showNotification('OTP sent to your email for verification', 'success')
      } else {
        showNotification(otpResult.error || 'Failed to send OTP', 'error')
      }
    } catch (error) {
      showNotification('Failed to send OTP', 'error')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Handle OTP verification and user registration
   */
  const handleOtpVerify = async (event) => {
    event.preventDefault()
    
    if (!otp || otp.length !== 6) {
      showNotification('Please enter a valid 6-digit OTP', 'error')
      return
    }

    setLoading(true)

    try {
      // Verify OTP first
      const otpResult = await verifyOTP(formData.email, otp)
      
      if (otpResult.success) {
        // OTP verified, now create user account
        const { confirmPassword, agreeToTerms, ...signupData } = formData
        const signupResult = await signup(signupData)
        
        if (signupResult.success) {
          showNotification('Account created successfully! Please complete your profile.', 'success')
          navigate('/dashboard/profile', { 
            state: { firstTime: true } 
          })
        } else {
          showNotification(signupResult.error || 'Registration failed', 'error')
          setOtpStep(false) // Go back to form if registration fails
        }
      } else {
        showNotification(otpResult.error || 'OTP verification failed', 'error')
      }
    } catch (error) {
      showNotification('Registration failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Resend OTP
   */
  const handleResendOtp = async () => {
    try {
      const result = await requestOTP(formData.email)
      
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
  const togglePasswordVisibility = (field) => {
    if (field === 'password') {
      setShowPassword(!showPassword)
    } else {
      setShowConfirmPassword(!showConfirmPassword)
    }
  }

  /**
   * Password requirement indicator component
   */
  const PasswordRequirement = ({ met, children }) => (
    <div className={`password-requirement ${met ? 'met' : 'unmet'}`}>
      {met ? <Check size={16} /> : <X size={16} />}
      <span>{children}</span>
    </div>
  )

  // OTP Verification Step
  if (otpStep) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Verify Your Email</h1>
            <p>Enter the 6-digit code sent to {formData.email}</p>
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
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="form-input text-center"
                style={{ letterSpacing: '0.5em', fontSize: '1.25rem' }}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || !otp || otp.length !== 6}
              className="btn btn-primary w-full"
            >
              {loading ? <Loader size="sm" /> : 'Create Account'}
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
              Back to Sign Up
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Main Signup Form
  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Create Your Account</h1>
          <p>Join Planning Insights to access all features</p>
        </div>

        {/* Social Authentication */}
        <SocialAuth />

        <div className="auth-divider">
          <span>Or sign up with email</span>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          {/* Name Fields */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName" className="form-label">
                First Name
              </label>
              <div className="input-with-icon">
                <User size={20} className="input-icon" />
                <input
                  id="firstName"
                  type="text"
                  placeholder="Enter your first name"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className={`form-input ${errors.firstName ? 'error' : ''}`}
                  required
                />
              </div>
              {errors.firstName && <span className="error-message">{errors.firstName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="lastName" className="form-label">
                Last Name
              </label>
              <div className="input-with-icon">
                <User size={20} className="input-icon" />
                <input
                  id="lastName"
                  type="text"
                  placeholder="Enter your last name"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className={`form-input ${errors.lastName ? 'error' : ''}`}
                  required
                />
              </div>
              {errors.lastName && <span className="error-message">{errors.lastName}</span>}
            </div>
          </div>

          {/* Email Field */}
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

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <div className="input-with-icon">
              <Lock size={20} className="input-icon" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className={`form-input ${errors.password ? 'error' : ''}`}
                required
              />
              <button
                type="button"
                onClick={() => togglePasswordVisibility('password')}
                className="password-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            
            {/* Password Strength Indicator */}
            {formData.password && (
              <div className="password-strength">
                <div className="password-requirements">
                  <PasswordRequirement met={passwordStrength.isValid}>
                    Strong password
                  </PasswordRequirement>
                  {passwordStrength.messages.map((message, index) => (
                    <PasswordRequirement key={index} met={false}>
                      {message}
                    </PasswordRequirement>
                  ))}
                </div>
              </div>
            )}
            
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          {/* Confirm Password Field */}
          <div className="form-group">
            <label htmlFor="confirmPassword" className="form-label">
              Confirm Password
            </label>
            <div className="input-with-icon">
              <Lock size={20} className="input-icon" />
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                required
              />
              <button
                type="button"
                onClick={() => togglePasswordVisibility('confirmPassword')}
                className="password-toggle"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div>

          {/* Terms Agreement */}
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.agreeToTerms}
                onChange={(e) => handleInputChange('agreeToTerms', e.target.checked)}
                className="checkbox-input"
              />
              <span className="checkbox-custom"></span>
              <span className="checkbox-text">
                I agree to the{' '}
                <Link to="/terms" className="text-link">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-link">
                  Privacy Policy
                </Link>
              </span>
            </label>
            {errors.agreeToTerms && <span className="error-message">{errors.agreeToTerms}</span>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full"
          >
            {loading ? <Loader size="sm" /> : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="text-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Signup