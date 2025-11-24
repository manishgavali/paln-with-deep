import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useNotification } from '../../contexts/NotificationContext'
import { Search, ArrowRight, Users, Book, FileText, MessageSquare, Briefcase } from 'lucide-react'

/**
 * Homepage Component
 * Main landing page with platform overview and featured content
 * Includes engagement nudges for non-logged-in users
 */
const Home = () => {
  const { isAuthenticated, user } = useAuth()
  const { showNotification } = useNotification()
  const [showLoginNudge, setShowLoginNudge] = useState(false)

  /**
   * Show login nudge popup after 10 seconds for non-logged-in users
   */
  useEffect(() => {
    if (!isAuthenticated) {
      const nudgeTimer = setTimeout(() => {
        setShowLoginNudge(true)
      }, 10000) // 10 seconds

      // Repeat every 10 minutes
      const repeatTimer = setInterval(() => {
        setShowLoginNudge(true)
      }, 600000) // 10 minutes

      return () => {
        clearTimeout(nudgeTimer)
        clearInterval(repeatTimer)
      }
    }
  }, [isAuthenticated])

  /**
   * Handle login nudge close
   */
  const handleNudgeClose = () => {
    setShowLoginNudge(false)
  }

  /**
   * Platform features data
   */
  const platformFeatures = [
    {
      icon: Briefcase,
      title: 'Job Portal',
      description: 'Find opportunities in the built environment sector with AI-powered matching',
      path: '/jobs',
      color: '#2563eb'
    },
    {
      icon: Book,
      title: 'Learning Centre',
      description: 'Advance your skills with courses, certifications, and live workshops',
      path: '/learning',
      color: '#059669'
    },
    {
      icon: FileText,
      title: 'Publishing House',
      description: 'Share your research and access academic publications',
      path: '/publishing',
      color: '#dc2626'
    },
    {
      icon: MessageSquare,
      title: 'Newsroom',
      description: 'Stay updated with industry news and share your insights',
      path: '/news',
      color: '#7c3aed'
    },
    {
      icon: Users,
      title: 'Discussion Forum',
      description: 'Connect with professionals and discuss industry trends',
      path: '/forum',
      color: '#ea580c'
    }
  ]

  /**
   * Featured jobs data (would come from API in real implementation)
   */
  const featuredJobs = [
    {
      id: 1,
      title: 'Urban Planner',
      company: 'City Development Authority',
      location: 'New Delhi, India',
      type: 'Full-time',
      deadline: '2024-03-15'
    },
    {
      id: 2,
      title: 'Sustainability Consultant',
      company: 'GreenBuild Solutions',
      location: 'Bangalore, India',
      type: 'Contract',
      deadline: '2024-03-20'
    },
    {
      id: 3,
      title: 'Transportation Engineer',
      company: 'Metro Infrastructure Ltd',
      location: 'Mumbai, India',
      type: 'Full-time',
      deadline: '2024-03-25'
    }
  ]

  /**
   * Featured courses data
   */
  const featuredCourses = [
    {
      id: 1,
      title: 'Smart City Planning',
      instructor: 'Dr. Priya Sharma',
      duration: '6 weeks',
      students: 1247,
      rating: 4.8
    },
    {
      id: 2,
      title: 'Sustainable Architecture',
      instructor: 'Prof. Rajesh Kumar',
      duration: '8 weeks',
      students: 893,
      rating: 4.6
    },
    {
      id: 3,
      title: 'Urban Data Analytics',
      instructor: 'Dr. Anjali Patel',
      duration: '4 weeks',
      students: 567,
      rating: 4.9
    }
  ]

  return (
    <div className="homepage">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title">
                Connect, Learn, and Grow in the{' '}
                <span className="text-gradient">Built Environment</span>
              </h1>
              <p className="hero-description">
                Join India's premier platform for urban planning professionals. 
                Access jobs, courses, research publications, and connect with industry experts.
              </p>
              
              <div className="hero-actions">
                {isAuthenticated ? (
                  <Link to="/dashboard" className="btn btn-primary btn-large">
                    Go to Dashboard
                    <ArrowRight size={20} />
                  </Link>
                ) : (
                  <>
                    <Link to="/signup" className="btn btn-primary btn-large">
                      Get Started Free
                      <ArrowRight size={20} />
                    </Link>
                    <Link to="/login" className="btn btn-outline btn-large">
                      Sign In
                    </Link>
                  </>
                )}
              </div>

              {/* Platform Stats */}
              <div className="hero-stats">
                <div className="stat">
                  <strong>10,000+</strong>
                  <span>Professionals</span>
                </div>
                <div className="stat">
                  <strong>2,500+</strong>
                  <span>Job Opportunities</span>
                </div>
                <div className="stat">
                  <strong>500+</strong>
                  <span>Courses</span>
                </div>
                <div className="stat">
                  <strong>200+</strong>
                  <span>Publications</span>
                </div>
              </div>
            </div>

            {/* Hero Visual (placeholder for illustration) */}
            <div className="hero-visual">
              <div className="visual-placeholder">
                <div className="floating-card card-1">
                  <Briefcase size={24} />
                  <span>Job Portal</span>
                </div>
                <div className="floating-card card-2">
                  <Book size={24} />
                  <span>Learning</span>
                </div>
                <div className="floating-card card-3">
                  <Users size={24} />
                  <span>Community</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Everything You Need in One Platform</h2>
            <p>Comprehensive tools and resources for built environment professionals</p>
          </div>

          <div className="features-grid">
            {platformFeatures.map((feature, index) => {
              const IconComponent = feature.icon
              
              return (
                <Link 
                  key={index} 
                  to={feature.path} 
                  className="feature-card"
                >
                  <div 
                    className="feature-icon"
                    style={{ backgroundColor: `${feature.color}15` }}
                  >
                    <IconComponent size={32} color={feature.color} />
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <div className="feature-link">
                    Explore <ArrowRight size={16} />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="jobs-section">
        <div className="container">
          <div className="section-header">
            <h2>Latest Job Opportunities</h2>
            <p>Discover your next career move in urban planning and development</p>
          </div>

          <div className="jobs-grid">
            {featuredJobs.map((job) => (
              <div key={job.id} className="job-card">
                <div className="job-header">
                  <h3>{job.title}</h3>
                  <span className="job-type">{job.type}</span>
                </div>
                <div className="job-company">{job.company}</div>
                <div className="job-location">{job.location}</div>
                <div className="job-deadline">
                  Apply before: {new Date(job.deadline).toLocaleDateString()}
                </div>
                <div className="job-actions">
                  {isAuthenticated ? (
                    <Link to={`/jobs/${job.id}`} className="btn btn-outline btn-small">
                      View Details
                    </Link>
                  ) : (
                    <Link to="/login" className="btn btn-primary btn-small">
                      Login to Apply
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="section-footer">
            <Link to="/jobs" className="btn btn-outline">
              View All Jobs
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="courses-section">
        <div className="container">
          <div className="section-header">
            <h2>Popular Courses</h2>
            <p>Enhance your skills with our curated learning programs</p>
          </div>

          <div className="courses-grid">
            {featuredCourses.map((course) => (
              <div key={course.id} className="course-card">
                <div className="course-image">
                  {/* Placeholder for course image */}
                  <div className="image-placeholder"></div>
                </div>
                <div className="course-content">
                  <h3>{course.title}</h3>
                  <div className="course-instructor">By {course.instructor}</div>
                  <div className="course-meta">
                    <span>{course.duration}</span>
                    <span>•</span>
                    <span>{course.students.toLocaleString()} students</span>
                    <span>•</span>
                    <span>⭐ {course.rating}</span>
                  </div>
                  <div className="course-actions">
                    {isAuthenticated ? (
                      <Link to={`/learning/courses/${course.id}`} className="btn btn-primary btn-small">
                        Enroll Now
                      </Link>
                    ) : (
                      <Link to="/login" className="btn btn-outline btn-small">
                        Login to Enroll
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="section-footer">
            <Link to="/learning" className="btn btn-outline">
              Browse All Courses
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Advance Your Career?</h2>
            <p>Join thousands of professionals already using Planning Insights</p>
            {!isAuthenticated && (
              <div className="cta-actions">
                <Link to="/signup" className="btn btn-primary btn-large">
                  Create Free Account
                </Link>
                <Link to="/login" className="btn btn-outline btn-large">
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Login Nudge Modal */}
      {showLoginNudge && !isAuthenticated && (
        <div className="nudge-overlay">
          <div className="nudge-modal">
            <div className="nudge-content">
              <h3>Join the Community</h3>
              <p>Sign in to access all features including job applications, courses, and discussions.</p>
              <div className="nudge-actions">
                <Link to="/login" className="btn btn-primary" onClick={handleNudgeClose}>
                  Sign In
                </Link>
                <Link to="/signup" className="btn btn-outline" onClick={handleNudgeClose}>
                  Create Account
                </Link>
                <button 
                  className="nudge-close" 
                  onClick={handleNudgeClose}
                  aria-label="Close"
                >
                  Maybe later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Home