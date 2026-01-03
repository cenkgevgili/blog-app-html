// ========================================
// AUTH SYSTEM (localStorage based)
// ========================================

const AUTH_KEY = 'blog-auth-user';
const REGISTERED_USERS_KEY = 'blog-registered-users';
let pendingOAuthProvider = null;

const providerNames = {
  google: 'Google',
  microsoft: 'Microsoft',
  x: 'X (Twitter)'
};

const providerEmails = {
  google: 'user@gmail.com',
  microsoft: 'user@outlook.com',
  x: 'user@x.com'
};

// Get current user
function getCurrentUser() {
  const stored = localStorage.getItem(AUTH_KEY);
  return stored ? JSON.parse(stored) : null;
}

// Set current user
function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_KEY);
  }
}

// Get registered users
function getRegisteredUsers() {
  const stored = localStorage.getItem(REGISTERED_USERS_KEY);
  return stored ? JSON.parse(stored) : [];
}

// Save registered user
function saveRegisteredUser(user) {
  const users = getRegisteredUsers();
  users.push(user);
  localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
}

// Find registered user by email
function findRegisteredUser(email) {
  const users = getRegisteredUsers();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase());
}

// Logout
function logout() {
  setCurrentUser(null);
  const isInSubfolder = window.location.pathname.includes('/posts/');
  window.location.href = isInSubfolder ? '../index.html' : 'index.html';
}

// Generate UUID
function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Show OAuth confirmation modal
function showOAuthModal(provider) {
  pendingOAuthProvider = provider;
  const modal = document.getElementById('oauthModal');
  const providerNameEl = document.getElementById('providerName');
  const providerEmailEl = document.getElementById('providerEmail');
  
  if (modal && providerNameEl && providerEmailEl) {
    providerNameEl.textContent = providerNames[provider];
    providerEmailEl.textContent = providerEmails[provider];
    modal.style.display = 'flex';
  }
}

// Close OAuth modal
function closeOAuthModal() {
  const modal = document.getElementById('oauthModal');
  if (modal) {
    modal.style.display = 'none';
  }
  pendingOAuthProvider = null;
}

// Confirm OAuth login
function confirmOAuth() {
  if (pendingOAuthProvider === 'google') {
    loginWithGoogle();
  } else if (pendingOAuthProvider === 'microsoft') {
    loginWithMicrosoft();
  } else if (pendingOAuthProvider === 'x') {
    loginWithX();
  }
  closeOAuthModal();
}

// Login with email - validates against registered users
function handleLogin(event) {
  event.preventDefault();
  
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  
  if (!email || !password) {
    showError('Lütfen tüm alanları doldurun');
    return;
  }
  
  // Check if user is registered
  const registeredUser = findRegisteredUser(email);
  
  if (!registeredUser) {
    showError('Bu email ile kayıtlı kullanıcı bulunamadı');
    return;
  }
  
  if (registeredUser.password !== password) {
    showError('Şifre hatalı');
    return;
  }
  
  const user = {
    id: generateId(),
    name: registeredUser.name,
    email: registeredUser.email,
    provider: 'email',
    createdAt: registeredUser.createdAt
  };
  
  setCurrentUser(user);
  redirectToHome();
}

// Register with email - saves to registered users list
function handleRegister(event) {
  event.preventDefault();
  
  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  
  if (!name || !email || !password || !confirmPassword) {
    showError('Lütfen tüm alanları doldurun');
    return;
  }
  
  if (password !== confirmPassword) {
    showError('Şifreler eşleşmiyor');
    return;
  }
  
  if (password.length < 8) {
    showError('Şifre en az 8 karakter olmalı');
    return;
  }
  
  // Check if email already exists
  const existingUser = findRegisteredUser(email);
  if (existingUser) {
    showError('Bu email adresi zaten kayıtlı');
    return;
  }
  
  // Save to registered users
  const registeredUser = {
    email: email,
    password: password,
    name: name,
    createdAt: new Date().toISOString()
  };
  saveRegisteredUser(registeredUser);
  
  // Create and set current user
  const user = {
    id: generateId(),
    name: name,
    email: email,
    provider: 'email',
    createdAt: registeredUser.createdAt
  };
  
  setCurrentUser(user);
  redirectToHome();
}

// OAuth logins (mock)
function loginWithGoogle() {
  const user = {
    id: generateId(),
    name: 'Google Kullanıcı',
    email: 'user@gmail.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=google',
    provider: 'google',
    createdAt: new Date().toISOString()
  };
  setCurrentUser(user);
  redirectToHome();
}

function loginWithMicrosoft() {
  const user = {
    id: generateId(),
    name: 'Microsoft Kullanıcı',
    email: 'user@outlook.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=microsoft',
    provider: 'microsoft',
    createdAt: new Date().toISOString()
  };
  setCurrentUser(user);
  redirectToHome();
}

function loginWithX() {
  const user = {
    id: generateId(),
    name: 'X Kullanıcı',
    email: 'user@x.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=twitter',
    provider: 'x',
    createdAt: new Date().toISOString()
  };
  setCurrentUser(user);
  redirectToHome();
}

// Redirect helper
function redirectToHome() {
  const isInSubfolder = window.location.pathname.includes('/posts/');
  window.location.href = isInSubfolder ? '../index.html' : 'index.html';
}

// Show error message
function showError(message) {
  const errorEl = document.getElementById('error-message');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.style.display = 'block';
  }
}

// Check password requirements
function checkPassword() {
  const password = document.getElementById('password').value;
  
  const reqLength = document.getElementById('req-length');
  const reqUpper = document.getElementById('req-upper');
  const reqNumber = document.getElementById('req-number');
  
  if (reqLength) {
    reqLength.classList.toggle('met', password.length >= 8);
  }
  if (reqUpper) {
    reqUpper.classList.toggle('met', /[A-Z]/.test(password));
  }
  if (reqNumber) {
    reqNumber.classList.toggle('met', /[0-9]/.test(password));
  }
}

// Update navbar based on auth state
function updateNavbar() {
  const user = getCurrentUser();
  const authContainer = document.getElementById('authContainer');
  
  if (!authContainer) return;
  
  const isInSubfolder = window.location.pathname.includes('/posts/');
  const pathPrefix = isInSubfolder ? '../' : '';
  
  if (user) {
    const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    authContainer.innerHTML = `
      <div class="user-menu">
        <button class="user-avatar" onclick="toggleUserMenu()">
          ${user.avatar ? `<img src="${user.avatar}" alt="${user.name}">` : initials}
        </button>
        <div class="user-dropdown" id="userDropdown">
          <div class="user-info">
            <div class="user-info-name">${user.name}</div>
            <div class="user-info-email">${user.email}</div>
          </div>
          <a href="${pathPrefix}profile.html" class="user-dropdown-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            Profil
          </a>
          <a href="${pathPrefix}write.html" class="user-dropdown-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Yazı Yaz
          </a>
          <button class="user-dropdown-item danger" onclick="logout()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Çıkış Yap
          </button>
        </div>
      </div>
    `;
  } else {
    authContainer.innerHTML = `
      <div class="auth-buttons">
        <a href="${pathPrefix}login.html" class="btn-ghost">Giriş</a>
        <a href="${pathPrefix}register.html" class="btn-primary">Kayıt Ol</a>
      </div>
    `;
  }
}

// Toggle user dropdown
function toggleUserMenu() {
  const dropdown = document.getElementById('userDropdown');
  if (dropdown) {
    dropdown.classList.toggle('open');
  }
}

// Close dropdown when clicking outside
document.addEventListener('click', function(e) {
  const userMenu = document.querySelector('.user-menu');
  const dropdown = document.getElementById('userDropdown');
  
  if (userMenu && dropdown && !userMenu.contains(e.target)) {
    dropdown.classList.remove('open');
  }
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', updateNavbar);

// AuthSystem object for external access
const AuthSystem = {
  getCurrentUser,
  setCurrentUser,
  logout,
  loginWithGoogle,
  loginWithMicrosoft,
  loginWithX,
  loginWithEmail: handleLogin,
  registerWithEmail: handleRegister
};
