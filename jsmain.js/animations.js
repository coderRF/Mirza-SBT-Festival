export function generateCryptoAnimation() {
    const cryptoAnimation = document.querySelector('.crypto-animation');
    const colors = ['#00f0f0', '#00ff00', '#ffd700', '#ffffff', '#ff1493'];
    
    // Generate floating crypto elements
    for (let i = 0; i < 15; i++) {
        const element = document.createElement('div');
        element.className = 'crypto-element';
        element.style.width = Math.random() * 40 + 10 + 'px';
        element.style.height = element.style.width;
        element.style.left = Math.random() * 100 + '%';
        element.style.top = Math.random() * 100 + '%';
        element.style.background = `radial-gradient(circle, ${colors[Math.floor(Math.random() * colors.length)]} 0%, transparent 70%)`;
        element.style.animationDelay = Math.random() * 15 + 's';
        element.style.animationDuration = (Math.random() * 10 + 10) + 's';
        cryptoAnimation.appendChild(element);
    }
    
    // Generate data streams
    for (let i = 0; i < 8; i++) {
        const stream = document.createElement('div');
        stream.className = 'data-stream';
        stream.style.left = Math.random() * 100 + '%';
        stream.style.animationDelay = Math.random() * 4 + 's';
        stream.style.animationDuration = (Math.random() * 2 + 3) + 's';
        cryptoAnimation.appendChild(stream);
    }
    
    // Generate particles
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
        cryptoAnimation.appendChild(particle);
    }
}