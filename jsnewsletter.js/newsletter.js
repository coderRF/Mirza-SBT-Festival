// Load environment variables
const EMAILJS_CONFIG = {
    PUBLIC_KEY: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "WsD-SJn",
    SERVICE_ID: import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_t",
    TEMPLATE_SUBSCRIBE: import.meta.env.VITE_EMAILJS_TEMPLATE_ID_SUBSCRIBE || "template_",
    TEMPLATE_NOTIFY: import.meta.env.VITE_EMAILJS_TEMPLATE_ID_NOTIFY || "template_"
};

export function initializeNewsletter() {
    const newsletterForm = document.getElementById('newsletter-form');
    const newsletterMessage = document.getElementById('newsletter-message');
    const buttonSpinner = document.getElementById('button-spinner');
    
    if (!newsletterForm) return;
    
    // Initialize EmailJS
    (function() {
        if (typeof emailjs !== 'undefined') {
            emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
        }
    })();
    
    newsletterForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('newsletter-name').value;
        const email = document.getElementById('newsletter-email').value;
        
        // Validate email
        if (!isValidEmail(email)) {
            showMessage('Please enter a valid email address.', 'error');
            return;
        }
        
        // Show loading state
        newsletterForm.querySelector('.button-text').textContent = 'SUBSCRIBING...';
        buttonSpinner.classList.add('active');
        newsletterForm.querySelector('button').disabled = true;
        
        const templateParams = {
            name: name,
            email: email,
            to_email: email,
            date: new Date().toLocaleDateString(),
            app_name: import.meta.env.VITE_APP_NAME || 'MIRZA Ecosystem'
        };
        
        if (typeof emailjs !== 'undefined') {
            emailjs.send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_SUBSCRIBE, templateParams)
                .then(function(response) {
                    console.log('Auto-reply sent successfully!', response.status, response.text);
                    return emailjs.send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_NOTIFY, {
                        name: name,
                        email: email,
                        date: new Date().toLocaleDateString(),
                        time: new Date().toLocaleTimeString(),
                        app_name: import.meta.env.VITE_APP_NAME || 'MIRZA Ecosystem'
                    });
                })
                .then(function(response) {
                    console.log('Admin notification sent successfully!', response.status, response.text);
                    showMessage('Thank you for subscribing! Check your email for confirmation.', 'success');
                    newsletterForm.reset();
                    
                    // Track newsletter subscription
                    trackNewsletterSubscription();
                })
                .catch(function(error) {
                    console.error('Error sending email:', error);
                    showMessage('Sorry, there was an error. Please try again later.', 'error');
                })
                .finally(function() {
                    newsletterForm.querySelector('.button-text').textContent = 'SUBSCRIBE NOW';
                    buttonSpinner.classList.remove('active');
                    newsletterForm.querySelector('button').disabled = false;
                });
        } else {
            showMessage('Email service not available. Please try again later.', 'error');
            newsletterForm.querySelector('.button-text').textContent = 'SUBSCRIBE NOW';
            buttonSpinner.classList.remove('active');
            newsletterForm.querySelector('button').disabled = false;
        }
    });
    
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    function showMessage(text, type) {
        if (!newsletterMessage) return;
        
        newsletterMessage.textContent = text;
        newsletterMessage.className = 'newsletter-message ' + type;
        newsletterMessage.style.display = 'block';
        
        setTimeout(function() {
            newsletterMessage.style.display = 'none';
        }, 5000);
    }
    
    function trackNewsletterSubscription() {
        // Track newsletter subscription for analytics
        if (typeof gtag !== 'undefined') {
            gtag('event', 'newsletter_subscription', {
                'event_category': 'engagement',
                'event_label': 'newsletter'
            });
        }
    }
}