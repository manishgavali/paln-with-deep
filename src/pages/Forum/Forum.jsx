import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../contexts/NotificationContext';
import { useApi } from '../../hooks/useApi';
import { forumAPI } from '../../services/api/forum';
import {
  Search,
  Filter,
  Plus,
  Users,
  MessageSquare,
  Eye,
  Clock,
  TrendingUp,
  Bookmark,
  ThumbsUp,
  Share2,
  Tag,
  User,
  Calendar
} from 'lucide-react';
import Loader from '../../components/common/Loader/Loader';

/**
 * Discussion Forum Main Page
 * Displays forums, threads, and community discussions with filtering and search
 */
const Forum = () => {
  const { user, isAuthenticated } = useAuth();
  const { showNotification } = useNotification();

  const [forums, setForums] = useState([]);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [selectedForum, setSelectedForum] = useState(null);

  // API hooks
  const [fetchForumsApi] = useApi(forumAPI.getForums);
  const [fetchThreadsApi] = useApi(forumAPI.getThreads);

  /**
   * Load forums and threads on component mount
   */
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    try {
      const [forumsData, threadsData] = await Promise.all([
        fetchForumsApi(null, {
          showError: true,
          errorMessage: 'Failed to load forums'
        }),
        fetchThreadsApi(null, {
          showError: true,
          errorMessage: 'Failed to load threads'
        })
      ]);

      setForums(forumsData || []);
      setThreads(threadsData || []);
    } catch (error) {
      // Error handled by useApi hook
    } finally {
      setLoading(false);
    }
  };

  /**
   * Filter and sort threads
   */
  const getFilteredThreads = () => {
    let filtered = [...threads];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(thread =>
        thread.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        thread.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        thread.author?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        thread.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply forum filter
    if (selectedForum) {
      filtered = filtered.filter(thread => thread.forumId === selectedForum.id);
    }

    // Apply status filter
    if (activeFilter !== 'all') {
      switch (activeFilter) {
        case 'unanswered':
          filtered = filtered.filter(thread => thread.answerCount === 0);
          break;
        case 'solved':
          filtered = filtered.filter(thread => thread.isSolved);
          break;
        case 'popular':
          filtered = filtered.filter(thread => thread.viewCount > 100);
          break;
        case 'trending':
          filtered = filtered.filter(thread => thread.engagementScore > 50);
          break;
        default:
          break;
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'latest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'popular':
          return b.viewCount - a.viewCount;
        case 'trending':
          return b.engagementScore - a.engagementScore;
        case 'comments':
          return b.commentCount - a.commentCount;
        case 'votes':
          return b.voteCount - a.voteCount;
        default:
          return 0;
      }
    });

    return filtered;
  };

  /**
   * Format relative time
   */
  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  /**
   * Handle thread like
   */
  const handleLikeThread = async (threadId) => {
    if (!isAuthenticated) {
      showNotification('Please sign in to like threads', 'info');
      return;
    }
    // Implement like functionality
    showNotification('Thread liked', 'success');
  };

  /**
   * Handle thread bookmark
   */
  const handleBookmarkThread = async (threadId) => {
    if (!isAuthenticated) {
      showNotification('Please sign in to save threads', 'info');
      return;
    }
    // Implement bookmark functionality
    showNotification('Thread saved to bookmarks', 'success');
  };

  const filteredThreads = getFilteredThreads();

  return (
    <div className="forum-page">
      <div className="container">
        {/* Page Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="header-text">
              <h1>Discussion Forum</h1>
              <p>
                Join the conversation, ask questions, and share knowledge with 
                the built environment community
              </p>
            </div>
            {isAuthenticated && (
              <Link to="/forum/create" className="btn btn-primary btn-large">
                <Plus size={20} />
                New Thread
              </Link>
            )}
          </div>
        </div>

        {/* Forum Stats */}
        {!loading && (
          <div className="forum-stats">
            <div className="stat-card">
              <div className="stat-icon">
                <MessageSquare size={24} />
              </div>
              <div className="stat-content">
                <div className="stat-number">{threads.length}</div>
                <div className="stat-label">Total Threads</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <Users size={24} />
              </div>
              <div className="stat-content">
                <div className="stat-number">
                  {[...new Set(threads.map(t => t.author?.id))].length}
                </div>
                <div className="stat-label">Active Members</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <Eye size={24} />
              </div>
              <div className="stat-content">
                <div className="stat-number">
                  {threads.reduce((sum, thread) => sum + (thread.viewCount || 0), 0)}
                </div>
                <div className="stat-label">Total Views</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <TrendingUp size={24} />
              </div>
              <div className="stat-content">
                <div className="stat-number">
                  {threads.filter(t => t.answerCount > 0).length}
                </div>
                <div className="stat-label">Solved Threads</div>
              </div>
            </div>
          </div>
        )}

        <div className="forum-layout">
          {/* Forums Sidebar */}
          <div className="forums-sidebar">
            <div className="sidebar-card">
              <h3>Forums</h3>
              <div className="forums-list">
                <button
                  className={`forum-item ${!selectedForum ? 'active' : ''}`}
                  onClick={() => setSelectedForum(null)}
                >
                  <MessageSquare size={18} />
                  <span>All Forums</span>
                  <span className="thread-count">{threads.length}</span>
                </button>
                {forums.map(forum => (
                  <button
                    key={forum.id}
                    className={`forum-item ${selectedForum?.id === forum.id ? 'active' : ''}`}
                    onClick={() => setSelectedForum(forum)}
                  >
                    <Tag size={18} />
                    <span>{forum.name}</span>
                    <span className="thread-count">{forum.threadCount}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Popular Tags */}
            <div className="sidebar-card">
              <h3>Popular Tags</h3>
              <div className="tags-list">
                {getPopularTags().map(tag => (
                  <button
                    key={tag.name}
                    className="tag-button"
                    onClick={() => setSearchTerm(tag.name)}
                  >
                    <span className="tag-name">{tag.name}</span>
                    <span className="tag-count">{tag.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="forum-main">
            {/* Search and Filter */}
            <div className="forum-controls">
              <div className="search-bar">
                <Search size={20} />
                <input
                  type="text"
                  placeholder="Search discussions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>

              <div className="filter-controls">
                <div className="filter-buttons">
                  <button
                    className={`filter-btn ${activeFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('all')}
                  >
                    All
                  </button>
                  <button
                    className={`filter-btn ${activeFilter === 'unanswered' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('unanswered')}
                  >
                    Unanswered
                  </button>
                  <button
                    className={`filter-btn ${activeFilter === 'solved' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('solved')}
                  >
                    Solved
                  </button>
                  <button
                    className={`filter-btn ${activeFilter === 'popular' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('popular')}
                  >
                    Popular
                  </button>
                  <button
                    className={`filter-btn ${activeFilter === 'trending' ? 'active' : ''}`}
                    onClick={() => setActiveFilter('trending')}
                  >
                    Trending
                  </button>
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="sort-select"
                >
                  <option value="latest">Latest</option>
                  <option value="popular">Most Popular</option>
                  <option value="trending">Trending</option>
                  <option value="comments">Most Comments</option>
                  <option value="votes">Most Votes</option>
                </select>
              </div>
            </div>

            {/* Threads List */}
            <div className="threads-list">
              {loading ? (
                <div className="loading-state">
                  <Loader size="lg" text="Loading discussions..." />
                </div>
              ) : filteredThreads.length === 0 ? (
                <div className="empty-state">
                  <MessageSquare size={48} />
                  <h3>No Threads Found</h3>
                  <p>
                    {searchTerm || selectedForum || activeFilter !== 'all'
                      ? 'No threads match your search criteria.'
                      : 'No threads have been created yet.'
                    }
                  </p>
                  {isAuthenticated && (
                    <Link to="/forum/create" className="btn btn-primary">
                      Start a Discussion
                    </Link>
                  )}
                </div>
              ) : (
                filteredThreads.map(thread => (
                  <ThreadCard
                    key={thread.id}
                    thread={thread}
                    onLike={handleLikeThread}
                    onBookmark={handleBookmarkThread}
                    formatRelativeTime={formatRelativeTime}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /**
   * Get popular tags from threads
   */
  function getPopularTags() {
    const tagCounts = {};
    threads.forEach(thread => {
      thread.tags?.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });

    return Object.entries(tagCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }
};

/**
 * Thread Card Component
 */
const ThreadCard = ({ thread, onLike, onBookmark, formatRelativeTime }) => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="thread-card">
      <div className="thread-votes">
        <button
          onClick={() => onLike(thread.id)}
          className={`vote-button ${thread.liked ? 'liked' : ''}`}
          disabled={!isAuthenticated}
        >
          <ThumbsUp size={16} />
        </button>
        <div className="vote-count">{thread.voteCount || 0}</div>
      </div>

      <div className="thread-content">
        <div className="thread-header">
          <h3>
            <Link to={`/forum/threads/${thread.id}`}>
              {thread.title}
            </Link>
            {thread.isSolved && (
              <span className="solved-badge">Solved</span>
            )}
            {thread.isPinned && (
              <span className="pinned-badge">Pinned</span>
            )}
          </h3>
          <div className="thread-actions">
            <button
              onClick={() => onBookmark(thread.id)}
              className="icon-button"
              title="Save thread"
              disabled={!isAuthenticated}
            >
              <Bookmark size={16} />
            </button>
            <button className="icon-button" title="Share thread">
              <Share2 size={16} />
            </button>
          </div>
        </div>

        <div className="thread-excerpt">
          {thread.content.substring(0, 200)}...
        </div>

        <div className="thread-meta">
          <div className="author-info">
            <img 
              src={thread.author?.avatar} 
              alt={thread.author?.name}
              className="author-avatar"
            />
            <div className="author-details">
              <span className="author-name">{thread.author?.name}</span>
              <span className="post-time">
                {formatRelativeTime(thread.createdAt)}
              </span>
            </div>
          </div>

          <div className="thread-stats">
            <div className="stat">
              <Eye size={14} />
              <span>{thread.viewCount}</span>
            </div>
            <div className="stat">
              <MessageSquare size={14} />
              <span>{thread.commentCount}</span>
            </div>
            <div className="stat">
              <Clock size={14} />
              <span>{formatRelativeTime(thread.lastActivity)}</span>
            </div>
          </div>
        </div>

        {thread.tags && thread.tags.length > 0 && (
          <div className="thread-tags">
            {thread.tags.map((tag, index) => (
              <span key={index} className="tag">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Forum;