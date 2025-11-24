import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../contexts/NotificationContext';
import { useApi } from '../../hooks/useApi';
import { newsroomAPI } from '../../services/api/newsroom';
import {
  Search,
  Filter,
  Calendar,
  User,
  Eye,
  MessageSquare,
  ThumbsUp,
  Bookmark,
  Share2,
  Plus,
  TrendingUp,
  Clock
} from 'lucide-react';
import Loader from '../../components/common/Loader/Loader';

/**
 * Newsroom Main Page
 * Displays articles, blogs, and editorial content with filtering and search
 */
const News = () => {
  const { user, isAuthenticated } = useAuth();
  const { showNotification } = useNotification();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [activeCategory, setActiveCategory] = useState('all');

  // API hooks
  const [fetchArticlesApi] = useApi(newsroomAPI.getArticles);

  /**
   * Load articles on component mount
   */
  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      const articlesData = await fetchArticlesApi(null, {
        showError: true,
        errorMessage: 'Failed to load articles'
      });

      if (articlesData) {
        setArticles(articlesData);
      }
    } catch (error) {
      // Error handled by useApi hook
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filter and sort articles
   */
  const getFilteredArticles = () => {
    let filtered = [...articles];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.author?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply category filter
    if (activeCategory !== 'all') {
      filtered = filtered.filter(article => 
        article.category === activeCategory
      );
    }

    // Apply content type filter
    if (filter !== 'all') {
      filtered = filtered.filter(article => article.type === filter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'latest':
          return new Date(b.publishedAt) - new Date(a.publishedAt);
        case 'popular':
          return (b.views || 0) - (a.views || 0);
        case 'trending':
          return (b.engagementScore || 0) - (a.engagementScore || 0);
        case 'comments':
          return (b.commentCount || 0) - (a.commentCount || 0);
        default:
          return 0;
      }
    });

    return filtered;
  };

  /**
   * Get unique categories from articles
   */
  const getCategories = () => {
    const categories = [...new Set(articles.map(article => article.category))];
    return ['all', ...categories].filter(Boolean);
  };

  /**
   * Format date for display
   */
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  /**
   * Format relative time
   */
  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return formatDate(dateString);
  };

  /**
   * Handle article sharing
   */
  const handleShare = async (article) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: `/news/articles/${article.id}`,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(`${window.location.origin}/news/articles/${article.id}`).then(() => {
        showNotification('Link copied to clipboard', 'success');
      });
    }
  };

  const filteredArticles = getFilteredArticles();
  const categories = getCategories();

  return (
    <div className="news-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-text">
              <h1>Newsroom</h1>
              <p>
                Stay updated with the latest insights, research, and discussions 
                in the built environment sector
              </p>
            </div>
            {isAuthenticated && (
              <Link to="/news/submit" className="btn btn-primary btn-large">
                <Plus size={20} />
                Write Article
              </Link>
            )}
          </div>
        </div>

        {/* Featured Articles */}
        {!loading && articles.length > 0 && (
          <FeaturedArticles articles={articles.slice(0, 3)} />
        )}

        {/* Categories Navigation */}
        <div className="categories-nav">
          <div className="categories-list">
            {categories.map(category => (
              <button
                key={category}
                className={`category-btn ${activeCategory === category ? 'active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category === 'all' ? 'All Topics' : category}
              </button>
            ))}
          </div>
        </div>

        {/* Search and Filter */}
        <div className="search-filter-section">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-options">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Content</option>
              <option value="article">Articles</option>
              <option value="blog">Blog Posts</option>
              <option value="news">News</option>
              <option value="opinion">Opinion</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="latest">Latest</option>
              <option value="popular">Most Popular</option>
              <option value="trending">Trending</option>
              <option value="comments">Most Comments</option>
            </select>
          </div>
        </div>

        {/* Articles Grid */}
        <div className="content-area">
          {loading ? (
            <div className="loading-state">
              <Loader size="lg" text="Loading articles..." />
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="empty-state">
              <Search size={48} />
              <h3>No Articles Found</h3>
              <p>No articles match your search criteria.</p>
              <button 
                className="btn btn-outline"
                onClick={() => {
                  setSearchTerm('');
                  setFilter('all');
                  setActiveCategory('all');
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="articles-grid">
              {filteredArticles.map(article => (
                <ArticleCard 
                  key={article.id} 
                  article={article} 
                  onShare={handleShare}
                  formatDate={formatDate}
                  formatRelativeTime={formatRelativeTime}
                />
              ))}
            </div>
          )}
        </div>

        {/* Newsletter Signup */}
        {!loading && (
          <NewsletterSignup />
        )}
      </div>
    </div>
  );
};

/**
 * Featured Articles Component
 */
const FeaturedArticles = ({ articles }) => {
  const [currentFeatured, setCurrentFeatured] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeatured(prev => (prev + 1) % articles.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [articles.length]);

  const featuredArticle = articles[currentFeatured];

  if (!featuredArticle) return null;

  return (
    <div className="featured-articles">
      <div className="featured-slider">
        <div className="featured-article">
          <div 
            className="featured-image"
            style={{ backgroundImage: `url(${featuredArticle.image})` }}
          >
            <div className="featured-overlay">
              <div className="featured-content">
                <span className="featured-badge">Featured</span>
                <h2>{featuredArticle.title}</h2>
                <p>{featuredArticle.excerpt}</p>
                <div className="featured-meta">
                  <span className="author">
                    <User size={14} />
                    {featuredArticle.author?.name}
                  </span>
                  <span className="date">
                    <Calendar size={14} />
                    {new Date(featuredArticle.publishedAt).toLocaleDateString()}
                  </span>
                  <span className="views">
                    <Eye size={14} />
                    {featuredArticle.views} views
                  </span>
                </div>
                <Link 
                  to={`/news/articles/${featuredArticle.id}`}
                  className="btn btn-primary"
                >
                  Read More
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="featured-nav">
          {articles.map((_, index) => (
            <button
              key={index}
              className={`nav-dot ${index === currentFeatured ? 'active' : ''}`}
              onClick={() => setCurrentFeatured(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * Article Card Component
 */
const ArticleCard = ({ article, onShare, formatDate, formatRelativeTime }) => {
  const { isAuthenticated } = useAuth();
  const { showNotification } = useNotification();

  const handleBookmark = () => {
    if (!isAuthenticated) {
      showNotification('Please sign in to save articles', 'info');
      return;
    }
    // Implement bookmark functionality
    showNotification('Article saved to bookmarks', 'success');
  };

  const handleLike = () => {
    if (!isAuthenticated) {
      showNotification('Please sign in to like articles', 'info');
      return;
    }
    // Implement like functionality
    showNotification('Article liked', 'success');
  };

  return (
    <div className="article-card">
      <div className="article-image">
        <img src={article.image} alt={article.title} />
        <div className="article-type">{article.type}</div>
      </div>

      <div className="article-content">
        <div className="article-header">
          <div className="article-category">{article.category}</div>
          <div className="article-actions">
            <button
              onClick={() => onShare(article)}
              className="icon-button"
              title="Share article"
            >
              <Share2 size={16} />
            </button>
            <button
              onClick={handleBookmark}
              className="icon-button"
              title="Save article"
            >
              <Bookmark size={16} />
            </button>
          </div>
        </div>

        <h3>
          <Link to={`/news/articles/${article.id}`}>
            {article.title}
          </Link>
        </h3>

        <p className="article-excerpt">{article.excerpt}</p>

        <div className="article-meta">
          <div className="author-info">
            <img 
              src={article.author?.avatar} 
              alt={article.author?.name}
              className="author-avatar"
            />
            <div className="author-details">
              <span className="author-name">{article.author?.name}</span>
              <span className="publish-date">
                {formatRelativeTime(article.publishedAt)}
              </span>
            </div>
          </div>

          <div className="engagement-stats">
            <div className="stat">
              <Eye size={14} />
              <span>{article.views}</span>
            </div>
            <div className="stat">
              <MessageSquare size={14} />
              <span>{article.commentCount}</span>
            </div>
            <div className="stat">
              <ThumbsUp size={14} />
              <span>{article.likeCount}</span>
            </div>
          </div>
        </div>

        <div className="article-footer">
          <div className="article-tags">
            {article.tags?.slice(0, 3).map((tag, index) => (
              <span key={index} className="tag">
                {tag}
              </span>
            ))}
          </div>
          <button
            onClick={handleLike}
            className={`like-button ${article.liked ? 'liked' : ''}`}
          >
            <ThumbsUp size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Newsletter Signup Component
 */
const NewsletterSignup = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;

    // Implement newsletter subscription
    setSubscribed(true);
    setEmail('');
  };

  if (subscribed) {
    return (
      <div className="newsletter-signup success">
        <div className="newsletter-content">
          <h3>🎉 Successfully Subscribed!</h3>
          <p>Thank you for subscribing to our newsletter. You'll receive the latest updates directly in your inbox.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="newsletter-signup">
      <div className="newsletter-content">
        <div className="newsletter-text">
          <h3>Stay Informed</h3>
          <p>Get the latest articles, research updates, and industry insights delivered to your inbox.</p>
        </div>
        <form onSubmit={handleSubscribe} className="newsletter-form">
          <div className="input-group">
            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="newsletter-input"
              required
            />
            <button type="submit" className="btn btn-primary">
              Subscribe
            </button>
          </div>
          <p className="newsletter-note">
            No spam. Unsubscribe at any time.
          </p>
        </form>
      </div>
    </div>
  );
};

export default News;