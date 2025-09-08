document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.getElementById('sidebar');
    const sidebarState = localStorage.getItem('sidebarState');
    
    if (sidebarState === 'collapsed') {
      sidebar.classList.add('collapsed');
    }
  
    function toggleSidebar() {
      if (sidebar.classList.contains('collapsed')) {
        sidebar.classList.remove('collapsed');
        localStorage.setItem('sidebarState', 'expanded');
      } else {
        sidebar.classList.add('collapsed');
        localStorage.setItem('sidebarState', 'collapsed');
      }
    }
  
    document.querySelector('.icon-btn').addEventListener('click', toggleSidebar);
  });
  

// Function to toggle paragraph visibility and save status to local storage
function toggleParagraph() {
    const paragraph = document.getElementById('popupParagraph');
    const isVisible = localStorage.getItem('paragraphVisible') == 'true';
  
    if (isVisible) {
      paragraph.style.display = 'none';
      localStorage.setItem('paragraphVisible', 'false');
    } else {
      paragraph.style.display = 'block';
      localStorage.setItem('paragraphVisible', 'true');
    }
  
    // Hide the paragraph after 10 seconds
    setTimeout(() => {
      paragraph.style.display = 'none';
      localStorage.setItem('paragraphVisible', 'false');
    }, 5000);
  }
  
  // Check the initial status from local storage on page load
  window.onload = () => {
    if (localStorage.getItem('paragraphVisible') === 'true') {
      document.getElementById('popupParagraph').style.display = 'block';
    }
    
    // Set interval to toggle paragraph every 10 seconds
    setInterval(toggleParagraph, 10000);
  };
  