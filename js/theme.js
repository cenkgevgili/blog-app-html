// Theme Management
const themes = ['light', 'dark', 'rose', 'ocean', 'forest'];
let currentThemeIndex = 0;

// Initialize theme from localStorage
function initTheme() {
  const savedTheme = localStorage.getItem('blog-theme');
  if (savedTheme && themes.includes(savedTheme)) {
    currentThemeIndex = themes.indexOf(savedTheme);
    applyTheme(savedTheme);
  }
}

// Apply theme to document
function applyTheme(theme) {
  // Remove all theme classes
  themes.forEach(t => document.documentElement.classList.remove(t));
  
  // Add new theme class (except for light which is default)
  if (theme !== 'light') {
    document.documentElement.classList.add(theme);
  }
  
  // Save to localStorage
  localStorage.setItem('blog-theme', theme);
}

// Toggle through themes
function toggleTheme() {
  currentThemeIndex = (currentThemeIndex + 1) % themes.length;
  const newTheme = themes[currentThemeIndex];
  applyTheme(newTheme);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initTheme);
