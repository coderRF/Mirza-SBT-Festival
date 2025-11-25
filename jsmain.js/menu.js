export function initializeMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const sideMenu = document.getElementById('sideMenu');
    const mainContainer = document.getElementById('mainContainer');
    const menuLinks = document.querySelectorAll('.menu-link');
    
    menuToggle.addEventListener('click', function() {
        sideMenu.classList.toggle('active');
        menuToggle.classList.toggle('active');
        mainContainer.classList.toggle('menu-open');
    });
    
    menuLinks.forEach(link => {
        link.addEventListener('click', function() {
            sideMenu.classList.remove('active');
            menuToggle.classList.remove('active');
            mainContainer.classList.remove('menu-open');
        });
    });
    
    document.addEventListener('click', function(event) {
        const isClickInsideMenu = sideMenu.contains(event.target);
        const isClickOnToggle = menuToggle.contains(event.target);
        
        if (!isClickInsideMenu && !isClickOnToggle && sideMenu.classList.contains('active')) {
            sideMenu.classList.remove('active');
            menuToggle.classList.remove('active');
            mainContainer.classList.remove('menu-open');
        }
    });
    
    // Search functionality
    const searchInput = document.querySelector('.menu-search-input');
    const searchButton = document.querySelector('.menu-search-button');
    
    const performSearch = () => {
        const searchTerm = searchInput.value.trim();
        if (searchTerm) {
            alert(`Searching for: ${searchTerm}\n\nThis would normally search the MIRZA ecosystem for relevant content.`);
            searchInput.value = '';
        }
    };
    
    searchButton.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performSearch();
    });
    
    // Set active navigation link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.menu-link');
    
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}