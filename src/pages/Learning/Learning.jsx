import React, { useState, useEffect } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useNotification } from '../../contexts/NotificationContext'
import { useApi } from '../../hooks/useApi'
import { learningAPI } from '../../services/api/learning'
import { 
  Search, 
  Filter, 
  Book, 
  Clock, 
  Users,
  Star,
  PlayCircle,
  MapPin,
  DollarSign,
  Calendar,
  Eye
} from 'lucide-react'
import Loader from '../../components/common/Loader/Loader'

/**
 * Learning Centre Main Page
 * Displays courses with search, filter, and sorting capabilities
 * Handles both logged-in and non-logged-in user views
 */
const Learning = () => {
  const { isAuthenticated, user } = useAuth()
  const { showNotification } = useNotification()
  
  // State management
  const [courses, setCourses] = useState([])
  const [filteredCourses, setFilteredCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    courseType: '',
    category: '',
    level: '',
    price: '',
    duration: '',
    instructor: ''
  })
  const [sortBy, setSortBy] = useState('popular')
  const [showFilters, setShowFilters] = useState(false)

  // API hooks
  const [fetchCoursesApi] = useApi(learningAPI.getCourses)

  /**
   * Fetch courses on component mount
   */
  useEffect(() => {
    loadCourses()
  }, [])

  /**
   * Filter courses when search term, filters, or sort change
   */
  useEffect(() => {
    filterAndSortCourses()
  }, [courses, searchTerm, filters, sortBy])

  /**
   * Load courses from API
   */
  const loadCourses = async () => {
    try {
      const coursesData = await fetchCoursesApi(null, {
        showError: true,
        errorMessage: 'Failed to load courses'
      })
      
      if (coursesData) {
        setCourses(coursesData)
      }
    } catch (error) {
      // Error handled by useApi hook
    } finally {
      setLoading(false)
    }
  }

  /**
   * Filter and sort courses based on current criteria
   */
  const filterAndSortCourses = () => {
    let filtered = [...courses]

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.tags?.some(tag => 
          tag.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }

    // Apply course type filter
    if (filters.courseType) {
      filtered = filtered.filter(course => course.courseType === filters.courseType)
    }

    // Apply category filter
    if (filters.category) {
      filtered = filtered.filter(course => course.category === filters.category)
    }

    // Apply level filter
    if (filters.level) {
      filtered = filtered.filter(course => course.level === filters.level)
    }

    // Apply price filter
    if (filters.price) {
      if (filters.price === 'free') {
        filtered = filtered.filter(course => course.fees === 0)
      } else if (filters.price === 'paid') {
        filtered = filtered.filter(course => course.fees > 0)
      }
    }

    // Apply duration filter
    if (filters.duration) {
      filtered = filtered.filter(course => {
        const courseDuration = parseInt(course.duration)
        const filterDuration = parseInt(filters.duration)
        return courseDuration <= filterDuration
      })
    }

    // Apply instructor filter
    if (filters.instructor) {
      filtered = filtered.filter(course =>
        course.instructor.toLowerCase().includes(filters.instructor.toLowerCase())
      )
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.enrollments - a.enrollments
        case 'rating':
          return b.rating - a.rating
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt)
        case 'price-low':
          return a.fees - b.fees
        case 'price-high':
          return b.fees - a.fees
        case 'duration':
          return a.duration - b.duration
        default:
          return 0
      }
    })

    setFilteredCourses(filtered)
  }

  /**
   * Handle search input change
   */
  const handleSearchChange = (value) => {
    setSearchTerm(value)
  }

  /**
   * Handle filter changes
   */
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }))
  }

  /**
   * Clear all filters
   */
  const clearFilters = () => {
    setFilters({
      courseType: '',
      category: '',
      level: '',
      price: '',
      duration: '',
      instructor: ''
    })
    setSearchTerm('')
  }

  /**
   * Get unique values for filter options
   */
  const getFilterOptions = () => {
    const courseTypes = [...new Set(courses.map(course => course.courseType))].sort()
    const categories = [...new Set(courses.map(course => course.category))].sort()
    const levels = [...new Set(courses.map(course => course.level))].sort()
    const instructors = [...new Set(courses.map(course => course.instructor))].sort()

    return {
      courseTypes,
      categories,
      levels,
      instructors,
      durations: ['1-4', '4-8', '8-12', '12+'],
      prices: ['free', 'paid']
    }
  }

  /**
   * Format price for display
   */
  const formatPrice = (price) => {
    if (price === 0) return 'Free'
    return `₹${price.toLocaleString()}`
  }

  /**
   * Format duration for display
   */
  const formatDuration = (duration) => {
    if (duration < 4) return `${duration} weeks`
    if (duration < 8) return `${duration} weeks`
    return `${duration} weeks`
  }

  /**
   * Render course card component
   */
  const renderCourseCard = (course) => (
    <div key={course.id} className="course-card">
      {/* Course Image */}
      <div className="course-image">
        {course.image ? (
          <img src={course.image} alt={course.title} />
        ) : (
          <div className="image-placeholder">
            <Book size={32} />
          </div>
        )}
        
        {/* Course Type Badge */}
        <div className={`course-type-badge ${course.courseType}`}>
          {course.courseType === 'live' ? 'Live' : 
           course.courseType === 'recorded' ? 'Self-Paced' : 'In-Person'}
        </div>

        {/* Play Button for Recorded Courses */}
        {course.courseType === 'recorded' && (
          <div className="play-overlay">
            <PlayCircle size={32} />
          </div>
        )}
      </div>

      {/* Course Content */}
      <div className="course-content">
        <div className="course-header">
          <h3 className="course-title">{course.title}</h3>
          <div className="course-rating">
            <Star size={14} fill="currentColor" />
            <span>{course.rating}</span>
            <span className="rating-count">({course.reviewCount})</span>
          </div>
        </div>

        <div className="course-instructor">
          By {course.instructor}
        </div>

        <div className="course-description">
          {isAuthenticated ? (
            <p>{course.description}</p>
          ) : (
            <div className="blurred-content">
              <p>{course.description.substring(0, 120)}...</p>
              <div className="blur-overlay">
                <div className="login-prompt">
                  <Eye size={20} />
                  <p>Sign in to view full course details</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Course Meta */}
        <div className="course-meta">
          <div className="meta-item">
            <Clock size={16} />
            <span>{formatDuration(course.duration)}</span>
          </div>
          
          <div className="meta-item">
            <Users size={16} />
            <span>{course.enrollments.toLocaleString()} enrolled</span>
          </div>

          {course.courseType === 'offline' && course.location && (
            <div className="meta-item">
              <MapPin size={16} />
              <span>{course.location}</span>
            </div>
          )}

          {course.nextSession && course.courseType === 'live' && (
            <div className="meta-item">
              <Calendar size={16} />
              <span>Starts {new Date(course.nextSession).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        {/* Course Tags */}
        {course.tags && course.tags.length > 0 && (
          <div className="course-tags">
            {course.tags.slice(0, 3).map((tag, index) => (
              <span key={index} className="tag">
                {tag}
              </span>
            ))}
            {course.tags.length > 3 && (
              <span className="tag-more">+{course.tags.length - 3} more</span>
            )}
          </div>
        )}
      </div>

      {/* Course Footer */}
      <div className="course-footer">
        <div className="course-price">
          <span className="price">{formatPrice(course.fees)}</span>
          {course.originalFees > course.fees && (
            <span className="original-price">₹{course.originalFees.toLocaleString()}</span>
          )}
        </div>
        
        <div className="course-actions">
          {isAuthenticated ? (
            <button className="btn btn-primary btn-small">
              Enroll Now
            </button>
          ) : (
            <button 
              className="btn btn-outline btn-small"
              onClick={() => showNotification('Please sign in to enroll in courses', 'info')}
            >
              Sign In to Enroll
            </button>
          )}
          
          <button className="btn btn-outline btn-small">
            View Details
          </button>
        </div>
      </div>

      {/* Early Bird Badge */}
      {course.earlyBird && (
        <div className="early-bird-badge">
          <span>Early Bird Offer</span>
        </div>
      )}
    </div>
  )

  /**
   * Render search and filter section
   */
  const renderSearchAndFilters = () => {
    const filterOptions = getFilterOptions()

    return (
      <div className="learning-header">
        {/* Search Bar */}
        <div className="search-section">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search courses by title, instructor, or topic..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="search-input"
            />
          </div>
          
          <button
            className={`filter-toggle ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={16} />
            Filters
            {Object.values(filters).some(Boolean) && (
              <span className="filter-count">
                {Object.values(filters).filter(Boolean).length}
              </span>
            )}
          </button>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="duration">Duration</option>
          </select>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="filters-panel">
            <div className="filters-header">
              <h3>Filter Courses</h3>
              <button 
                className="clear-filters"
                onClick={clearFilters}
              >
                Clear All
              </button>
            </div>

            <div className="filters-grid">
              {/* Course Type Filter */}
              <div className="filter-group">
                <label>Course Type</label>
                <select
                  value={filters.courseType}
                  onChange={(e) => handleFilterChange('courseType', e.target.value)}
                >
                  <option value="">All Types</option>
                  {filterOptions.courseTypes.map(type => (
                    <option key={type} value={type}>
                      {type === 'live' ? 'Live Online' : 
                       type === 'recorded' ? 'Self-Paced' : 'In-Person'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Filter */}
              <div className="filter-group">
                <label>Category</label>
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option value="">All Categories</option>
                  {filterOptions.categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Level Filter */}
              <div className="filter-group">
                <label>Level</label>
                <select
                  value={filters.level}
                  onChange={(e) => handleFilterChange('level', e.target.value)}
                >
                  <option value="">All Levels</option>
                  {filterOptions.levels.map(level => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Filter */}
              <div className="filter-group">
                <label>Price</label>
                <select
                  value={filters.price}
                  onChange={(e) => handleFilterChange('price', e.target.value)}
                >
                  <option value="">All Prices</option>
                  <option value="free">Free</option>
                  <option value="paid">Paid</option>
                </select>
              </div>

              {/* Duration Filter */}
              <div className="filter-group">
                <label>Duration (weeks)</label>
                <select
                  value={filters.duration}
                  onChange={(e) => handleFilterChange('duration', e.target.value)}
                >
                  <option value="">Any Duration</option>
                  {filterOptions.durations.map(duration => (
                    <option key={duration} value={duration}>
                      {duration.replace('-', ' - ').replace('+', '+')} weeks
                    </option>
                  ))}
                </select>
              </div>

              {/* Instructor Filter */}
              <div className="filter-group">
                <label>Instructor</label>
                <select
                  value={filters.instructor}
                  onChange={(e) => handleFilterChange('instructor', e.target.value)}
                >
                  <option value="">All Instructors</option>
                  {filterOptions.instructors.map(instructor => (
                    <option key={instructor} value={instructor}>
                      {instructor}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  /**
   * Render courses grid
   */
  const renderCoursesGrid = () => {
    if (loading) {
      return (
        <div className="courses-loading">
          <Loader size="lg" text="Loading courses..." />
        </div>
      )
    }

    if (filteredCourses.length === 0) {
      return (
        <div className="no-courses-found">
          <div className="no-courses-icon">
            <Book size={48} />
          </div>
          <h3>No courses found</h3>
          <p>
            {searchTerm || Object.values(filters).some(Boolean)
              ? 'Try adjusting your search or filters to find more courses.'
              : 'There are currently no courses available matching your criteria.'
            }
          </p>
          {(searchTerm || Object.values(filters).some(Boolean)) && (
            <button 
              className="btn btn-outline"
              onClick={clearFilters}
            >
              Clear Search & Filters
            </button>
          )}
        </div>
      )
    }

    return (
      <div className="courses-grid">
        {filteredCourses.map(renderCourseCard)}
      </div>
    )
  }

  /**
   * Render stats section
   */
  const renderStats = () => (
    <div className="learning-stats">
      <div className="stat-item">
        <span className="stat-number">{courses.length}</span>
        <span className="stat-label">Total Courses</span>
      </div>
      <div className="stat-item">
        <span className="stat-number">
          {courses.filter(course => course.fees === 0).length}
        </span>
        <span className="stat-label">Free Courses</span>
      </div>
      <div className="stat-item">
        <span className="stat-number">
          {[...new Set(courses.map(course => course.instructor))].length}
        </span>
        <span className="stat-label">Expert Instructors</span>
      </div>
      <div className="stat-item">
        <span className="stat-number">
          {courses.reduce((total, course) => total + course.enrollments, 0).toLocaleString()}
        </span>
        <span className="stat-label">Total Enrollments</span>
      </div>
    </div>
  )

  /**
   * Render featured categories
   */
  const renderFeaturedCategories = () => {
    const categories = [
      { name: 'Urban Planning', count: courses.filter(c => c.category === 'Urban Planning').length, icon: '🏙️' },
      { name: 'Sustainable Design', count: courses.filter(c => c.category === 'Sustainable Design').length, icon: '🌱' },
      { name: 'Transportation', count: courses.filter(c => c.category === 'Transportation').length, icon: '🚊' },
      { name: 'GIS & Mapping', count: courses.filter(c => c.category === 'GIS & Mapping').length, icon: '🗺️' },
      { name: 'Heritage Conservation', count: courses.filter(c => c.category === 'Heritage Conservation').length, icon: '🏛️' },
      { name: 'Data Analytics', count: courses.filter(c => c.category === 'Data Analytics').length, icon: '📊' }
    ]

    return (
      <div className="featured-categories">
        <h3>Browse by Category</h3>
        <div className="categories-grid">
          {categories.map((category, index) => (
            <div 
              key={index}
              className="category-card"
              onClick={() => handleFilterChange('category', category.name)}
            >
              <div className="category-icon">{category.icon}</div>
              <div className="category-content">
                <h4>{category.name}</h4>
                <span>{category.count} courses</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="learning-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <h1>Learning Centre</h1>
          <p>Advance your career with expert-led courses in the built environment</p>
        </div>

        {/* Stats */}
        {!loading && courses.length > 0 && renderStats()}

        {/* Featured Categories */}
        {!loading && courses.length > 0 && renderFeaturedCategories()}

        {/* Search and Filters */}
        {renderSearchAndFilters()}

        {/* Courses Grid */}
        {renderCoursesGrid()}

        {/* Login Prompt for Non-Authenticated Users */}
        {!isAuthenticated && (
          <div className="login-promotion">
            <div className="promotion-content">
              <h3>Unlock Full Learning Experience</h3>
              <p>
                Sign in to access complete course details, enroll in programs, 
                track your progress, and earn certificates.
              </p>
              <div className="promotion-actions">
                <button className="btn btn-primary">
                  Sign In
                </button>
                <button className="btn btn-outline">
                  Create Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Learning