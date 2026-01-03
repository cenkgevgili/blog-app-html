// Reading Progress
function updateReadingProgress() {
  const article = document.querySelector('.post-content');
  if (!article) return;
  
  const progressBar = document.getElementById('readingProgress');
  const articleTop = article.offsetTop;
  const articleHeight = article.offsetHeight;
  const windowHeight = window.innerHeight;
  const scrollY = window.scrollY;
  
  const progress = Math.min(
    Math.max((scrollY - articleTop + windowHeight * 0.3) / articleHeight, 0),
    1
  );
  
  progressBar.style.width = `${progress * 100}%`;
}

// Share Post
function sharePost() {
  const title = document.querySelector('.post-title').textContent;
  const url = window.location.href;
  
  if (navigator.share) {
    navigator.share({
      title: title,
      url: url
    }).catch(() => {
      copyToClipboard(url);
    });
  } else {
    copyToClipboard(url);
  }
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    alert('Link kopyalandı!');
  }).catch(() => {
    // Fallback
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    alert('Link kopyalandı!');
  });
}

// Event Listeners
window.addEventListener('scroll', updateReadingProgress);
window.addEventListener('resize', updateReadingProgress);
document.addEventListener('DOMContentLoaded', updateReadingProgress);
