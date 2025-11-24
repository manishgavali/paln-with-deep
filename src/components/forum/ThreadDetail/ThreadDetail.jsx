import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { useNotification } from '../../../contexts/NotificationContext';
import { useApi } from '../../../hooks/useApi';
import { forumAPI } from '../../../services/api/forum';
import {
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Flag,
  Bookmark,
  User,
  Clock,
  Eye,
  Send,
  MoreVertical,
  Edit,
  Trash2,
  Reply
} from 'lucide-react';
import Loader from '../../common/Loader/Loader';
import Modal from '../../common/Modal/Modal';

/**
 * Thread Detail Component
 * Displays individual forum thread with comments and interactions
 * Supports nested replies, voting, and moderation
 */
const ThreadDetail = () => {
  const { threadId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showNotification } = useNotification();

  // State management
  const [thread, setThread] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState(null);
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState('');

  // API hooks
  const [fetchThreadApi] = useApi(forumAPI.getThread);
  const [fetchCommentsApi] = useApi(forumAPI.getThreadComments);
  const [addCommentApi] = useApi(forumAPI.addComment);
  const [voteApi] = useApi(forumAPI.vote);
  const [deleteCommentApi] = useApi(forumAPI.deleteComment);
  const [updateCommentApi] = useApi(forumAPI.updateComment);

  /**
   * Load thread and comments data
   */
  useEffect(() => {
    loadThreadData();
  }, [threadId]);

  /**
   * Load thread and comments
   */
  const loadThreadData = async () => {
    try {
      setLoading(true);
      const [threadData, commentsData] = await Promise.all([
        fetchThreadApi(threadId),
        fetchCommentsApi(threadId)
      ]);

      if (threadData) {
        setThread(threadData);
      }
      if (commentsData) {
        setComments(commentsData);
      }
    } catch (error) {
      showNotification('Failed to load thread', 'error');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle adding a new comment
   */
  const handleAddComment = async () => {
    if (!commentText.trim()) {
      showNotification('Please enter a comment', 'error');
      return;
    }

    try {
      const newComment = await addCommentApi({
        threadId,
        content: commentText,
        isAnonymous: false
      });

      if (newComment) {
        setComments(prev => [newComment, ...prev]);
        setCommentText('');
        showNotification('Comment added successfully', 'success');
        
        // Update thread comment count
        setThread(prev => ({
          ...prev,
          commentCount: prev.commentCount + 1
        }));
      }
    } catch (error) {
      // Error handled by useApi hook
    }
  };

  /**
   * Handle adding a reply to a comment
   */
  const handleAddReply = async (parentCommentId) => {
    if (!replyText.trim()) {
      showNotification('Please enter a reply', 'error');
      return;
    }

    try {
      const newReply = await addCommentApi({
        threadId,
        content: replyText,
        parentId: parentCommentId,
        isAnonymous: false
      });

      if (newReply) {
        // Add reply to the parent comment
        setComments(prev => 
          prev.map(comment => 
            comment.id === parentCommentId
              ? { ...comment, replies: [...(comment.replies || []), newReply] }
              : comment
          )
        );
        setReplyText('');
        setReplyingTo(null);
        showNotification('Reply added successfully', 'success');
      }
    } catch (error) {
      // Error handled by useApi hook
    }
  };

  /**
   * Handle voting on thread or comment
   */
  const handleVote = async (itemId, type, voteType) => {
    if (!isAuthenticated) {
      showNotification('Please sign in to vote', 'error');
      return;
    }

    try {
      const result = await voteApi({
        itemId,
        itemType: type,
        voteType
      });

      if (result) {
        // Update local state based on vote type and item type
        if (type === 'thread') {
          setThread(prev => ({
            ...prev,
            upvotes: result.upvotes,
            downvotes: result.downvotes,
            userVote: result.userVote
          }));
        } else {
          setComments(prev =>
            prev.map(comment => {
              if (comment.id === itemId) {
                return {
                  ...comment,
                  upvotes: result.upvotes,
                  downvotes: result.downvotes,
                  userVote: result.userVote
                };
              }
              
              // Check replies
              if (comment.replies) {
                return {
                  ...comment,
                  replies: comment.replies.map(reply =>
                    reply.id === itemId
                      ? {
                          ...reply,
                          upvotes: result.upvotes,
                          downvotes: result.downvotes,
                          userVote: result.userVote
                        }
                      : reply
                  )
                };
              }
              
              return comment;
            })
          );
        }
      }
    } catch (error) {
      // Error handled by useApi hook
    }
  };

  /**
   * Handle comment deletion
   */
  const handleDeleteComment = async () => {
    if (!commentToDelete) return;

    try {
      const result = await deleteCommentApi(commentToDelete);

      if (result) {
        // Remove comment from state
        setComments(prev => 
          prev.filter(comment => comment.id !== commentToDelete)
        );
        setShowDeleteModal(false);
        setCommentToDelete(null);
        showNotification('Comment deleted successfully', 'success');
        
        // Update thread comment count
        setThread(prev => ({
          ...prev,
          commentCount: prev.commentCount - 1
        }));
      }
    } catch (error) {
      // Error handled by useApi hook
    }
  };

  /**
   * Handle comment editing
   */
  const handleEditComment = async () => {
    if (!editingComment || !editText.trim()) return;

    try {
      const updatedComment = await updateCommentApi({
        commentId: editingComment.id,
        content: editText
      });

      if (updatedComment) {
        // Update comment in state
        setComments(prev =>
          prev.map(comment =>
            comment.id === editingComment.id
              ? { ...comment, content: editText, edited: true }
              : comment
          )
        );
        setEditingComment(null);
        setEditText('');
        showNotification('Comment updated successfully', 'success');
      }
    } catch (error) {
      // Error handled by useApi hook
    }
  };

  /**
   * Handle comment reporting
   */
  const handleReportComment = (commentId) => {
    showNotification('Comment reported for moderation', 'info');
    // In a real app, this would call an API to report the comment
  };

  /**
   * Format relative time
   */
  const formatRelativeTime = (date) => {
    const now = new Date();
    const diffMs = now - new Date(date);
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return new Date(date).toLocaleDateString();
  };

  /**
   * Render comment component recursively for nested replies
   */
  const renderComment = (comment, depth = 0) => {
    const isOwner = user && comment.author.id === user.id;
    const canModerate = user && (user.role === 'moderator' || user.role === 'admin');

    return (
      <div 
        className={`comment ${depth > 0 ? 'comment-reply' : ''}`}
        style={{ marginLeft: depth > 0 ? `${depth * 2}rem` : '0' }}
      >
        <div className="comment-header">
          <div className="comment-author">
            {comment.author.profilePicture ? (
              <img 
                src={comment.author.profilePicture} 
                alt={comment.author.name}
                className="author-avatar"
              />
            ) : (
              <div className="author-avatar placeholder">
                <User size={16} />
              </div>
            )}
            <div className="author-info">
              <span className="author-name">
                {comment.isAnonymous ? 'Anonymous' : comment.author.name}
              </span>
              {comment.author.uniqueCode && !comment.isAnonymous && (
                <span className="author-code">{comment.author.uniqueCode}</span>
              )}
              <span className="comment-time">
                {formatRelativeTime(comment.createdAt)}
                {comment.edited && ' • Edited'}
              </span>
            </div>
          </div>

          {(isOwner || canModerate) && (
            <div className="comment-actions">
              <div className="dropdown">
                <button className="icon-button">
                  <MoreVertical size={16} />
                </button>
                <div className="dropdown-menu">
                  {isOwner && (
                    <>
                      <button 
                        className="dropdown-item"
                        onClick={() => {
                          setEditingComment(comment);
                          setEditText(comment.content);
                        }}
                      >
                        <Edit size={14} />
                        Edit
                      </button>
                      <button 
                        className="dropdown-item text-danger"
                        onClick={() => {
                          setCommentToDelete(comment.id);
                          setShowDeleteModal(true);
                        }}
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </>
                  )}
                  {canModerate && !isOwner && (
                    <button 
                      className="dropdown-item text-danger"
                      onClick={() => handleReportComment(comment.id)}
                    >
                      <Flag size={14} />
                      Remove as Moderator
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="comment-content">
          {editingComment?.id === comment.id ? (
            <div className="comment-edit">
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="form-textarea"
                rows="3"
              />
              <div className="edit-actions">
                <button 
                  className="btn btn-primary btn-small"
                  onClick={handleEditComment}
                >
                  Save
                </button>
                <button 
                  className="btn btn-outline btn-small"
                  onClick={() => setEditingComment(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <p>{comment.content}</p>
          )}
        </div>

        <div className="comment-footer">
          <div className="vote-buttons">
            <button
              className={`vote-btn upvote ${comment.userVote === 'up' ? 'active' : ''}`}
              onClick={() => handleVote(comment.id, 'comment', 'up')}
              disabled={!isAuthenticated}
            >
              <ThumbsUp size={16} />
              <span>{comment.upvotes}</span>
            </button>
            <button
              className={`vote-btn downvote ${comment.userVote === 'down' ? 'active' : ''}`}
              onClick={() => handleVote(comment.id, 'comment', 'down')}
              disabled={!isAuthenticated}
            >
              <ThumbsDown size={16} />
              <span>{comment.downvotes}</span>
            </button>
          </div>

          <button
            className="reply-btn"
            onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
          >
            <Reply size={16} />
            Reply
          </button>

          {!isOwner && (
            <button
              className="report-btn"
              onClick={() => handleReportComment(comment.id)}
            >
              <Flag size={16} />
              Report
            </button>
          )}
        </div>

        {/* Reply input */}
        {replyingTo === comment.id && (
          <div className="reply-input">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write your reply..."
              className="form-textarea"
              rows="3"
            />
            <div className="reply-actions">
              <button 
                className="btn btn-primary btn-small"
                onClick={() => handleAddReply(comment.id)}
              >
                <Send size={14} />
                Post Reply
              </button>
              <button 
                className="btn btn-outline btn-small"
                onClick={() => {
                  setReplyingTo(null);
                  setReplyText('');
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Nested replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="comment-replies">
            {comment.replies.map(reply => 
              renderComment(reply, depth + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="thread-detail-loading">
        <Loader size="lg" text="Loading thread..." />
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="thread-not-found">
        <div className="not-found-content">
          <h2>Thread Not Found</h2>
          <p>The thread you're looking for doesn't exist or has been removed.</p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/forum')}
          >
            Back to Forum
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="thread-detail-page">
      <div className="container">
        {/* Thread Header */}
        <div className="thread-header">
          <div className="thread-meta">
            <span className="forum-badge">{thread.forum.name}</span>
            <span className="thread-time">
              Posted {formatRelativeTime(thread.createdAt)}
            </span>
            {thread.isAnonymous ? (
              <span className="anonymous-badge">Anonymous</span>
            ) : (
              <span className="author-badge">
                by {thread.author.name} {thread.author.uniqueCode && `(${thread.author.uniqueCode})`}
              </span>
            )}
          </div>

          <h1 className="thread-title">{thread.title}</h1>

          <div className="thread-stats">
            <div className="stat">
              <Eye size={16} />
              <span>{thread.viewCount} views</span>
            </div>
            <div className="stat">
              <MessageSquare size={16} />
              <span>{thread.commentCount} comments</span>
            </div>
            <div className="stat">
              <Clock size={16} />
              <span>{formatRelativeTime(thread.lastActivity)}</span>
            </div>
          </div>
        </div>

        {/* Thread Content */}
        <div className="thread-content">
          <div className="content-section">
            <p>{thread.content}</p>
            
            {thread.media && thread.media.length > 0 && (
              <div className="thread-media">
                {thread.media.map((media, index) => (
                  <div key={index} className="media-item">
                    <img src={media.url} alt={media.alt} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Thread Actions */}
          <div className="thread-actions">
            <div className="vote-section">
              <button
                className={`vote-btn upvote large ${thread.userVote === 'up' ? 'active' : ''}`}
                onClick={() => handleVote(thread.id, 'thread', 'up')}
                disabled={!isAuthenticated}
              >
                <ThumbsUp size={20} />
                <span>{thread.upvotes}</span>
              </button>
              <button
                className={`vote-btn downvote large ${thread.userVote === 'down' ? 'active' : ''}`}
                onClick={() => handleVote(thread.id, 'thread', 'down')}
                disabled={!isAuthenticated}
              >
                <ThumbsDown size={20} />
                <span>{thread.downvotes}</span>
              </button>
            </div>

            <div className="action-buttons">
              <button className="action-btn">
                <Bookmark size={18} />
                Save
              </button>
              <button className="action-btn">
                <Share2 size={18} />
                Share
              </button>
              {!thread.isAnonymous && user && thread.author.id !== user.id && (
                <button className="action-btn">
                  <Flag size={18} />
                  Report
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <div className="comments-section">
          <div className="comments-header">
            <h2>Comments ({thread.commentCount})</h2>
          </div>

          {/* Add Comment */}
          {isAuthenticated ? (
            <div className="add-comment">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add your comment..."
                className="form-textarea"
                rows="4"
              />
              <div className="comment-actions">
                <button 
                  className="btn btn-primary"
                  onClick={handleAddComment}
                  disabled={!commentText.trim()}
                >
                  <Send size={16} />
                  Post Comment
                </button>
              </div>
            </div>
          ) : (
            <div className="login-prompt">
              <p>Please sign in to join the discussion.</p>
              <button 
                className="btn btn-primary"
                onClick={() => navigate('/login')}
              >
                Sign In
              </button>
            </div>
          )}

          {/* Comments List */}
          <div className="comments-list">
            {comments.length === 0 ? (
              <div className="no-comments">
                <MessageSquare size={48} />
                <h3>No comments yet</h3>
                <p>Be the first to share your thoughts!</p>
              </div>
            ) : (
              comments.map(comment => renderComment(comment))
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Comment"
        size="sm"
      >
        <div className="delete-modal-content">
          <p>Are you sure you want to delete this comment? This action cannot be undone.</p>
          <div className="modal-actions">
            <button 
              className="btn btn-danger"
              onClick={handleDeleteComment}
            >
              Delete
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ThreadDetail;