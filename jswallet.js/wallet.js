// Load environment variables
const CONTRACT_ADDRESSES = {
    SBT: import.meta.env.VITE_SBT_CONTRACT_ADDRESS || "****",
    TOKEN: import.meta.env.VITE_TOKEN_CONTRACT_ADDRESS,
    STAKING: import.meta.env.VITE_STAKING_CONTRACT_ADDRESS
};

const NETWORK_CONFIGS = {
    SEPOLIA: {
        chainId: "0xaa36a7",
        chainName: "Sepolia Testnet",
        nativeCurrency: {
            name: "Sepolia Ether",
            symbol: "ETH",
            decimals: 18
        },
        rpcUrls: [import.meta.env.VITE_SEPOLIA_RPC_URL || "https://eth-sepolia.g.alchemy.com/v2/demo"],
        blockExplorerUrls: ["https://sepolia.etherscan.io"]
    }
};

const MIRZA_TOKEN = {
    address: CONTRACT_ADDRESSES.TOKEN || CONTRACT_ADDRESSES.SBT,
    symbol: 'MIRZA',
    decimals: 18,
    image: 'https://i.ibb.co/zH0cmJ4S/mirzalogo.png'
};

export class WalletManager {
    constructor() {
        this.provider = null;
        this.signer = null;
        this.userAddress = null;
        this.isConnected = false;
        this.SEPOLIA_CHAIN_ID = "0xaa36a7";
        this.SEPOLIA_CONFIG = NETWORK_CONFIGS.SEPOLIA;
        this.contracts = CONTRACT_ADDRESSES;
    }

    initialize() {
        this.bindEvents();
        return this.checkExistingConnection();
    }

    bindEvents() {
        const connectBtn = document.getElementById('homeConnectWalletBtn');
        const disconnectBtn = document.getElementById('homeDisconnectBtn');
        const addTokenBtn = document.getElementById('homeAddTokenBtn');
        const lockConnectBtn = document.getElementById('lockConnectWalletBtn');
        
        if (connectBtn) {
            connectBtn.addEventListener('click', () => this.connectWallet());
        }
        if (disconnectBtn) {
            disconnectBtn.addEventListener('click', () => this.disconnectWallet());
        }
        if (addTokenBtn) {
            addTokenBtn.addEventListener('click', () => this.addTokenToWallet());
        }
        if (lockConnectBtn) {
            lockConnectBtn.addEventListener('click', () => this.connectWallet());
        }
        
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                this.handleAccountsChanged(accounts);
            });
            
            window.ethereum.on('chainChanged', (chainId) => {
                this.handleChainChanged(chainId);
            });
        }
    }

    async checkExistingConnection() {
        const savedConnection = localStorage.getItem('mirza_wallet_connected');
        const savedAddress = localStorage.getItem('mirza_wallet_address');
        
        if (savedConnection === 'true' && savedAddress && window.ethereum) {
            try {
                const accounts = await window.ethereum.request({ 
                    method: 'eth_accounts' 
                });
                
                if (accounts.length > 0 && accounts[0].toLowerCase() === savedAddress.toLowerCase()) {
                    await this.connectWallet(true);
                    return true;
                }
            } catch (error) {
                console.log('Auto-connection failed:', error);
                this.clearStorage();
            }
        }
        return false;
    }

    async connectWallet(silent = false) {
        if (!window.ethereum) {
            if (!silent) this.showMessage('Please install MetaMask to connect your wallet.', 'error');
            return false;
        }
        
        try {
            this.showLoading(true);
            
            const networkOk = await this.ensureSepoliaNetwork();
            if (!networkOk) {
                if (!silent) this.showMessage('Please switch to Sepolia network to continue.', 'error');
                this.showLoading(false);
                return false;
            }
            
            const accounts = await window.ethereum.request({ 
                method: 'eth_requestAccounts' 
            });
            
            if (accounts.length === 0) {
                throw new Error('No accounts found');
            }
            
            this.userAddress = accounts[0];
            this.provider = new ethers.providers.Web3Provider(window.ethereum);
            this.signer = this.provider.getSigner();
            this.isConnected = true;
            
            this.saveConnectionState();
            this.updateUI();
            this.hideLockScreen();
            
            // Track connection in analytics
            this.trackWalletConnection();
            
            if (!silent) {
                this.showMessage('Wallet connected successfully!', 'success');
            }
            
            return true;
            
        } catch (error) {
            console.error('Connection error:', error);
            if (!silent) this.showMessage('Failed to connect wallet', 'error');
            this.showLoading(false);
            return false;
        }
    }

    async ensureSepoliaNetwork() {
        if (!window.ethereum) return false;
        
        try {
            const chainId = await window.ethereum.request({ method: 'eth_chainId' });
            
            if (chainId !== this.SEPOLIA_CHAIN_ID) {
                return await this.switchToSepolia();
            }
            
            return true;
        } catch (error) {
            console.error('Network check error:', error);
            return false;
        }
    }

    async switchToSepolia() {
        try {
            await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: this.SEPOLIA_CHAIN_ID }],
            });
            return true;
        } catch (switchError) {
            if (switchError.code === 4902) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [this.SEPOLIA_CONFIG],
                    });
                    return true;
                } catch (addError) {
                    console.error('Error adding Sepolia network:', addError);
                    return false;
                }
            }
            return false;
        }
    }

    disconnectWallet() {
        this.provider = null;
        this.signer = null;
        this.userAddress = null;
        this.isConnected = false;
        
        this.clearStorage();
        this.updateUI();
        this.showLockScreen();
        
        this.showMessage('Wallet disconnected', 'info');
    }

    async addTokenToWallet() {
        if (!window.ethereum) {
            alert('Please install MetaMask to add tokens.');
            return;
        }
        
        try {
            await window.ethereum.request({
                method: 'wallet_watchAsset',
                params: {
                    type: 'ERC20',
                    options: MIRZA_TOKEN,
                },
            });
            
            this.showMessage('MIRZA token added to wallet!', 'success');
        } catch (error) {
            console.error('Error adding token:', error);
            this.showMessage('Failed to add token', 'error');
        }
    }

    handleAccountsChanged(accounts) {
        if (accounts.length === 0) {
            this.disconnectWallet();
        } else {
            this.userAddress = accounts[0];
            this.saveConnectionState();
            this.updateUI();
            this.showMessage('Account changed', 'info');
        }
    }

    handleChainChanged(chainId) {
        if (chainId !== this.SEPOLIA_CHAIN_ID) {
            this.showMessage('Please switch back to Sepolia network', 'warning');
        } else {
            location.reload();
        }
    }

    saveConnectionState() {
        localStorage.setItem('mirza_wallet_connected', 'true');
        localStorage.setItem('mirza_wallet_address', this.userAddress);
        localStorage.setItem('mirza_wallet_network', 'sepolia');
    }

    clearStorage() {
        localStorage.removeItem('mirza_wallet_connected');
        localStorage.removeItem('mirza_wallet_address');
        localStorage.removeItem('mirza_wallet_network');
    }

    updateUI() {
        const connectBtn = document.getElementById('homeConnectWalletBtn');
        const walletInfo = document.getElementById('homeWalletInfo');
        const shortAddress = document.getElementById('homeShortAddress');
        const networkInfo = document.getElementById('homeNetworkInfo');
        
        if (this.isConnected && this.userAddress) {
            if (connectBtn) {
                connectBtn.innerHTML = '<span class="btn-text">CONNECTED</span>';
                connectBtn.classList.add('connected');
                connectBtn.disabled = true;
            }
            
            if (walletInfo) walletInfo.style.display = 'block';
            if (shortAddress) shortAddress.textContent = this.shortAddress(this.userAddress);
            if (networkInfo) networkInfo.textContent = 'Sepolia Testnet';
            
        } else {
            if (connectBtn) {
                connectBtn.innerHTML = '<span class="btn-text">CONNECT WALLET</span>';
                connectBtn.classList.remove('connected');
                connectBtn.disabled = false;
            }
            
            if (walletInfo) walletInfo.style.display = 'none';
        }
        
        this.showLoading(false);
    }

    showLoading(show) {
        const connectBtn = document.getElementById('homeConnectWalletBtn');
        const spinner = document.getElementById('homeBtnSpinner');
        const lockConnectBtn = document.getElementById('lockConnectWalletBtn');
        const lockSpinner = document.getElementById('lockButtonSpinner');
        
        if (connectBtn && spinner) {
            if (show) {
                connectBtn.innerHTML = '<span class="btn-text">CONNECTING...</span>';
                spinner.style.display = 'block';
                connectBtn.disabled = true;
            } else {
                if (!this.isConnected) {
                    connectBtn.innerHTML = '<span class="btn-text">CONNECT WALLET</span>';
                }
                spinner.style.display = 'none';
            }
        }
        
        if (lockConnectBtn && lockSpinner) {
            if (show) {
                lockConnectBtn.innerHTML = '<span class="button-text">CONNECTING...</span>';
                lockSpinner.classList.add('active');
                lockConnectBtn.disabled = true;
            } else {
                if (!this.isConnected) {
                    lockConnectBtn.innerHTML = '<span class="button-text">CONNECT WALLET</span>';
                }
                lockSpinner.classList.remove('active');
            }
        }
    }

    showLockScreen() {
        const lockScreen = document.getElementById('lockScreen');
        if (lockScreen) lockScreen.classList.remove('hidden');
    }

    hideLockScreen() {
        const lockScreen = document.getElementById('lockScreen');
        if (lockScreen) lockScreen.classList.add('hidden');
    }

    showMessage(message, type = 'info') {
        console.log(`${type.toUpperCase()}: ${message}`);
        // Implement toast notification here
    }

    trackWalletConnection() {
        // Track wallet connection for analytics
        if (typeof gtag !== 'undefined') {
            gtag('event', 'wallet_connected', {
                'event_category': 'wallet',
                'event_label': 'metamask'
            });
        }
    }

    shortAddress(address) {
        if (!address) return "—";
        return address.slice(0, 6) + "..." + address.slice(-4);
    }

    getWalletState() {
        return {
            isConnected: this.isConnected,
            address: this.userAddress,
            provider: this.provider,
            signer: this.signer,
            contracts: this.contracts
        };
    }
}