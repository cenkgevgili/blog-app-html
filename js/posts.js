// ========================================
// USER POSTS SYSTEM
// ========================================

const USER_POSTS_KEY = 'blog-user-posts';

// Get user posts from localStorage
function getUserPosts() {
  const stored = localStorage.getItem(USER_POSTS_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

// Save user posts to localStorage
function saveUserPosts(posts) {
  localStorage.setItem(USER_POSTS_KEY, JSON.stringify(posts));
}

// Update a user post
function updateUserPost(postId, updates) {
  const posts = getUserPosts();
  const index = posts.findIndex(p => p.id === postId);
  
  if (index === -1) return null;
  
  const updatedPost = { ...posts[index], ...updates };
  
  // If title changed, update slug
  if (updates.title && updates.title !== posts[index].title) {
    updatedPost.slug = updates.title
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }
  
  posts[index] = updatedPost;
  saveUserPosts(posts);
  
  return updatedPost;
}

// Delete a user post
function deleteUserPost(postId) {
  const posts = getUserPosts();
  const filtered = posts.filter(p => p.id !== postId);
  
  if (filtered.length === posts.length) return false;
  
  saveUserPosts(filtered);
  return true;
}

// Check if current user can edit a post
function canEditUserPost(post) {
  const user = AuthSystem.getCurrentUser();
  if (!user) return false;
  // Allow edit if authorEmail matches OR if no authorEmail (backward compatibility)
  return post.authorEmail === user.email || !post.authorEmail;
}

// Create post card HTML
function createPostCard(post, index) {
  const tagsHtml = (post.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('');
  const user = AuthSystem.getCurrentUser();
  const canEdit = user && (post.authorEmail === user.email || !post.authorEmail);
  
  const actionsHtml = canEdit ? `
    <div class="card-actions">
      <button class="card-action-btn edit" onclick="event.stopPropagation(); editUserPost('${post.id}')" title="Düzenle">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
      </button>
      <button class="card-action-btn delete" onclick="event.stopPropagation(); showDeletePostModal('${post.id}')" title="Sil">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <line x1="10" y1="11" x2="10" y2="17" />
          <line x1="14" y1="11" x2="14" y2="17" />
        </svg>
      </button>
    </div>
  ` : '';
  
  return `
    <div class="card-wrapper">
      <div class="card animate-fade-in" style="animation-delay: ${index * 100}ms; cursor: pointer;" onclick="viewUserPost('${post.id}')">
        <div class="card-content">
          <div class="tags">
            ${tagsHtml}
          </div>
          <h3 class="card-title">${post.title}</h3>
          <p class="card-excerpt">${post.excerpt}</p>
          <div class="card-meta">
            <div class="meta-info">
              <span class="meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                ${post.date}
              </span>
              <span class="meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                ${post.readTime}
              </span>
              <span class="meta-item">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                ${post.author || 'Anonim'}
              </span>
            </div>
            <svg class="arrow-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="7" y1="17" x2="17" y2="7"></line>
              <polyline points="7 7 17 7 17 17"></polyline>
            </svg>
          </div>
        </div>
        <div class="card-hover-gradient"></div>
      </div>
      ${actionsHtml}
    </div>
  `;
}

// View user post (opens modal or navigates)
function viewUserPost(postId) {
  const posts = getUserPosts();
  const post = posts.find(p => p.id === postId);
  
  if (!post) return;
  
  // Store current post for viewing
  sessionStorage.setItem('viewing-post', JSON.stringify(post));
  
  // Navigate to post viewer
  window.location.href = 'post-viewer.html';
}

// Edit user post from card
function editUserPost(postId) {
  const posts = getUserPosts();
  const post = posts.find(p => p.id === postId);
  
  if (!post) return;
  
  sessionStorage.setItem('editing-post', JSON.stringify(post));
  window.location.href = 'write.html?edit=true';
}

// Delete modal state
let deletePostId = null;

// Show delete modal for post
function showDeletePostModal(postId) {
  deletePostId = postId;
  const modal = document.getElementById('deletePostModal');
  if (modal) {
    modal.classList.add('active');
  }
}

// Hide delete modal
function hideDeletePostModal() {
  deletePostId = null;
  const modal = document.getElementById('deletePostModal');
  if (modal) {
    modal.classList.remove('active');
  }
}

// Confirm delete from modal
function confirmDeletePost() {
  if (deletePostId) {
    deleteUserPost(deletePostId);
    hideDeletePostModal();
    loadUserPosts(); // Refresh the list
  }
}

// Load user posts into container
function loadUserPosts() {
  const container = document.getElementById('userPostsContainer');
  if (!container) return;
  
  const posts = getUserPosts();
  
  if (posts.length === 0) {
    container.style.display = 'none';
    return;
  }
  
  container.style.display = 'grid';
  container.innerHTML = posts.map((post, i) => createPostCard(post, i)).join('');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
  loadUserPosts();
  
  // Setup delete modal events
  const modal = document.getElementById('deletePostModal');
  if (modal) {
    // Close on overlay click
    modal.addEventListener('click', function(e) {
      if (e.target === this) hideDeletePostModal();
    });
    
    // Close on ESC key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') hideDeletePostModal();
    });
  }
});
