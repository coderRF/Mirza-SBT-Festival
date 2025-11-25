import { generateCryptoAnimation } from './animations.js';
import { initializeMenu } from './menu.js';
import { initializeNewsletter } from './newsletter.js';
import { WalletManager } from './wallet.js';

// Load environment variables
const CONFIG = {
    APP_NAME: import.meta.env.VITE_APP_NAME || 'MIRZA Ecosystem',
    APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
    ENABLE_TESTNET: import.meta.env.VITE_ENABLE_TESTNET === 'true',
    ENABLE_ANALYTICS: import.meta.env.VITE_ENABLE_ANALYTICS === 'true'
};

class MIRZAEcosystem {
    constructor() {
        this.walletManager = null;
        this.initialized = false;
        this.config = CONFIG;
    }

    async initialize() {
        if (this.initialized) return;

        console.log(`Initializing ${this.config.APP_NAME} v${this.config.APP_VERSION}`);

        // Initialize all modules
        generateCryptoAnimation();
        initializeMenu();
        initializeNewsletter();
        
        // Initialize wallet manager
        this.walletManager = new WalletManager();
        await this.walletManager.initialize();
        
        // Initialize analytics if enabled
        if (this.config.ENABLE_ANALYTICS) {
            this.initializeAnalytics();
        }
        
        this.initialized = true;
        console.log('MIRZA Ecosystem initialized successfully');
    }

    initializeAnalytics() {
        // Google Analytics or other analytics initialization
        const gaId = import.meta.env.VITE_GOOGLE_ANALYTICS_ID;
        if (gaId) {
            console.log('Analytics initialized with ID:', gaId);
            // Add analytics code here
        }
    }

    getWalletManager() {
        return this.walletManager;
    }

    getConfig() {
        return this.config;
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.mirzaEcosystem = new MIRZAEcosystem();
    window.mirzaEcosystem.initialize();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MIRZAEcosystem;
}