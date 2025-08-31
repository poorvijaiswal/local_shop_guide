class ShoppingGuideApp {
    constructor() {
        this.currentQuery = '';
        this.baseURL = 'http://localhost:5000';
        this.init();
    }

    init() {
        this.bindEvents();
        this.animateCards();
        
        // Test backend connection on startup
        this.testBackendConnection().then(isConnected => {
            if (!isConnected) {
                console.warn('Backend server may not be running');
                // Optionally show a warning to the user
                this.showConnectionWarning();
            }
        });
    }

    bindEvents() {
        // Search functionality
        const searchBtn = document.getElementById('searchBtn');
        const searchInput = document.getElementById('searchInput');
        const regenerateBtn = document.getElementById('regenerateBtn');

        searchBtn.addEventListener('click', () => this.handleSearch());
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch();
        });

        regenerateBtn.addEventListener('click', () => this.regenerateResults());

        // Category cards
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => this.handleCategoryClick(card));
        });

        // Quick action buttons
        document.querySelectorAll('.quick-action-btn').forEach(btn => {
            btn.addEventListener('click', () => this.handleQuickAction(btn));
        });
    }

    animateCards() {
        const cards = document.querySelectorAll('.category-card');
        cards.forEach((card, index) => {
            card.style.animation = `fadeInUp 0.8s ease ${index * 0.1 + 0.6}s both`;
        });
    }

    async handleSearch() {
        const searchInput = document.getElementById('searchInput');
        const query = searchInput.value.trim();
        
        if (!query) return;

        this.currentQuery = query;
        await this.sendQuery(query);
    }

    async handleCategoryClick(card) {
        const category = card.dataset.category;
        let query = '';

        switch(category) {
            case 'fashion':
                query = 'Best fashion stores and boutiques in my city with latest trends';
                break;
            case 'electronics':
                query = 'Top electronics stores for gadgets, phones and computers';
                break;
            case 'food':
                query = 'Popular street food vendors and local delicacies';
                break;
            case 'handicrafts':
                query = 'Local handicraft shops and artisan markets';
                break;
        }

        this.currentQuery = query;
        document.getElementById('searchInput').value = query;
        await this.sendQuery(query);
    }

    async handleQuickAction(btn) {
        const query = btn.dataset.query;
        this.currentQuery = query;
        document.getElementById('searchInput').value = query;
        await this.sendQuery(query);
    }

    async sendQuery(query) {
        this.showLoading();
        this.showChatSection();

        try {
            console.log('Sending query to backend:', query);
            
            const response = await fetch(`${this.baseURL}/ask`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ query: query })
            });

            console.log('Response status:', response.status);
            console.log('Response headers:', response.headers);

            if (!response.ok) {
                // Try to get error details from response
                let errorDetails = `HTTP ${response.status}`;
                try {
                    const errorData = await response.json();
                    errorDetails = errorData.error || errorData.message || errorDetails;
                    console.error('Server error details:', errorData);
                } catch (e) {
                    // If response is not JSON, get text
                    try {
                        const errorText = await response.text();
                        errorDetails = errorText || errorDetails;
                        console.error('Server error text:', errorText);
                    } catch (e2) {
                        console.error('Could not read error response:', e2);
                    }
                }
                throw new Error(`Server Error (${response.status}): ${errorDetails}`);
            }

            const data = await response.json();
            console.log('Received data:', data);
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            if (!data.response) {
                throw new Error('No response received from AI service');
            }
            
            this.displayResults(query, data.response);
        } catch (error) {
            console.error('Detailed error information:', error);
            
            let userFriendlyMessage = 'Sorry, there was an error processing your request.';
            
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                userFriendlyMessage = 'Unable to connect to the server. Please check if the backend is running on port 5000.';
            } else if (error.message.includes('500')) {
                userFriendlyMessage = 'Server error occurred. This might be due to:\n• Invalid or missing Gemini API key\n• API quota exceeded\n• Server configuration issue\n\nPlease check the server logs for more details.';
            } else if (error.message.includes('404')) {
                userFriendlyMessage = 'API endpoint not found. Please check if the backend server is running correctly.';
            } else if (error.message.includes('CORS')) {
                userFriendlyMessage = 'Cross-origin request blocked. Please ensure CORS is properly configured on the backend.';
            } else if (error.message) {
                userFriendlyMessage = error.message;
            }
            
            this.displayError(userFriendlyMessage);
        } finally {
            this.hideLoading();
        }
    }

    async regenerateResults() {
        if (this.currentQuery) {
            await this.sendQuery(this.currentQuery);
        }
    }

    showChatSection() {
        const chatSection = document.getElementById('chatSection');
        chatSection.style.display = 'block';
        chatSection.scrollIntoView({ behavior: 'smooth' });
    }

    showLoading() {
        document.getElementById('loading').style.display = 'block';
    }

    hideLoading() {
        document.getElementById('loading').style.display = 'none';
    }

    displayResults(query, response) {
        const chatContainer = document.getElementById('chatContainer');
        
        // Add user message
        const userMessage = this.createUserMessage(query);
        chatContainer.appendChild(userMessage);

        // Add AI response
        const aiMessage = this.createAIMessage(response);
        chatContainer.appendChild(aiMessage);

        // Scroll to bottom
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    createUserMessage(query) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user-message';
        messageDiv.innerHTML = `<strong>You:</strong> ${query}`;
        return messageDiv;
    }

    createAIMessage(response) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message ai-message';
        
        // Enhanced parsing for better shop extraction
        const shops = this.parseShopsFromResponse(response);
        const { mainText, additionalTips } = this.parseMainContentAndTips(response);
        
        let content = '<div class="ai-response-content">';
        
        // Add main AI response text (cleaned up)
        if (mainText) {
            content += `<div class="ai-main-text">${this.formatMainText(mainText)}</div>`;
        }
        
        // Add shop cards if found
        if (shops.length > 0) {
            content += '<div class="shops-section">';
            content += '<h4 class="shops-title"><i class="fas fa-store"></i> Recommended Places</h4>';
            content += this.createShopCards(shops);
            content += '</div>';
        }
        
        // Add additional tips if found
        if (additionalTips) {
            content += `<div class="tips-section">${this.formatAdditionalTips(additionalTips)}</div>`;
        }
        
        content += '</div>';
        messageDiv.innerHTML = content;
        
        // Add animation to the message
        setTimeout(() => {
            messageDiv.classList.add('message-animated');
        }, 100);
        
        return messageDiv;
    }

    parseShopsFromResponse(response) {
        const shops = [];
        const lines = response.split('\n');
        let currentShop = {};
        let inShopSection = false;
        
        for (let line of lines) {
            line = line.trim();
            
            // Skip empty lines
            if (!line) continue;
            
            // Check for shop names (marked with ** or numbered)
            if (line.match(/^\*\*.*\*\*$/) || line.match(/^\d+\.\s*\*\*.*\*\*/) || line.match(/^\*\*\d+\./)) {
                // Save previous shop if exists
                if (currentShop.name) {
                    shops.push(currentShop);
                }
                
                // Start new shop
                currentShop = {
                    name: line.replace(/\*\*/g, '').replace(/^\d+\.\s*/, '').trim(),
                    location: '',
                    description: '',
                    tags: []
                };
                inShopSection = true;
            }
            // Look for location information
            else if (line.toLowerCase().includes('location:') && currentShop.name) {
                currentShop.location = line.replace(/location:/i, '').trim();
            }
            // Look for description
            else if (line.toLowerCase().includes('description:') && currentShop.name) {
                currentShop.description = line.replace(/description:/i, '').trim();
            }
            // Handle other shop details
            else if (inShopSection && currentShop.name && line.length > 20) {
                // If we don't have a description yet, use this line
                if (!currentShop.description) {
                    currentShop.description = line;
                } else {
                    // Add to description if it seems relevant
                    currentShop.description += ' ' + line;
                }
            }
            // Check if we've moved past shops section
            else if (line.toLowerCase().includes('additional tips') || 
                     line.toLowerCase().includes('best time') ||
                     line.toLowerCase().includes('tips:')) {
                inShopSection = false;
            }
        }
        
        // Add the last shop
        if (currentShop.name) {
            shops.push(currentShop);
        }
        
        // Clean up and enhance shop data
        return shops.map(shop => this.enhanceShopData(shop));
    }

    enhanceShopData(shop) {
        // Extract price information
        const priceMatch = shop.description.match(/₹[\d,]+-[\d,]+|₹[\d,]+|\$\d+-\d+/g);
        shop.priceRange = priceMatch ? priceMatch[0] : '';
        
        // Extract tags/specialties
        const tagWords = ['famous for', 'known for', 'specializes in', 'offers'];
        for (let tagWord of tagWords) {
            if (shop.description.toLowerCase().includes(tagWord)) {
                const index = shop.description.toLowerCase().indexOf(tagWord);
                const afterTag = shop.description.substring(index).split('.')[0];
                shop.tags.push(afterTag.replace(tagWord, '').trim());
            }
        }
        
        // Clean up description - remove redundant location info
        shop.description = shop.description
            .replace(/Location:.*?(?=\.|$)/gi, '')
            .replace(/Description:.*?(?=\.|$)/gi, '')
            .trim();
        
        return shop;
    }

    parseMainContentAndTips(response) {
        const lines = response.split('\n');
        let mainText = '';
        let additionalTips = '';
        let inTipsSection = false;
        let inShopsSection = false;
        
        for (let line of lines) {
            line = line.trim();
            if (!line) continue;
            
            // Check for shop sections
            if (line.match(/^\*\*.*\*\*$/) || line.match(/^\d+\.\s*\*\*/)) {
                inShopsSection = true;
                continue;
            }
            
            // Check for tips section
            if (line.toLowerCase().includes('additional tips') || 
                line.toLowerCase().includes('tips:') ||
                line.toLowerCase().includes('best time to visit')) {
                inTipsSection = true;
                inShopsSection = false;
                if (line.toLowerCase().includes('tips')) {
                    additionalTips += `<h4><i class="fas fa-lightbulb"></i> ${line}</h4>`;
                    continue;
                }
            }
            
            // Collect content based on section
            if (inTipsSection) {
                additionalTips += line + '\n';
            } else if (!inShopsSection && line.length > 10) {
                mainText += line + '\n';
            }
        }
        
        return { mainText: mainText.trim(), additionalTips: additionalTips.trim() };
    }

    formatMainText(text) {
        if (!text) return '';
        
        return `<div class="ai-intro">
            <i class="fas fa-robot"></i>
            <span>${text}</span>
        </div>`;
    }

    formatAdditionalTips(tips) {
        if (!tips) return '';
        
        // Split tips into bullet points
        const tipLines = tips.split('\n').filter(line => line.trim());
        let formattedTips = '<div class="tips-container">';
        
        tipLines.forEach(tip => {
            if (tip.includes('•') || tip.includes('-') || tip.includes('*')) {
                formattedTips += `<div class="tip-item"><i class="fas fa-check-circle"></i> ${tip.replace(/[•\-*]\s*/, '')}</div>`;
            } else if (tip.length > 5) {
                formattedTips += `<div class="tip-item"><i class="fas fa-info-circle"></i> ${tip}</div>`;
            }
        });
        
        formattedTips += '</div>';
        return formattedTips;
    }

    createShopCards(shops) {
        let cardsHTML = '<div class="shop-cards">';
        
        shops.forEach((shop, index) => {
            const animationDelay = index * 0.1;
            cardsHTML += `
                <div class="shop-card" style="animation-delay: ${animationDelay}s">
                    <div class="shop-header">
                        <div class="shop-name">
                            <i class="fas fa-store"></i>
                            ${shop.name}
                        </div>
                        ${shop.priceRange ? `<div class="price-range">${shop.priceRange}</div>` : ''}
                    </div>
                    
                    ${shop.location ? `
                        <div class="shop-location">
                            <i class="fas fa-map-marker-alt"></i> 
                            ${shop.location}
                        </div>
                    ` : ''}
                    
                    <div class="shop-description">
                        ${this.formatDescription(shop.description)}
                    </div>
                    
                    ${shop.tags.length > 0 ? `
                        <div class="shop-tags">
                            ${shop.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                        </div>
                    ` : ''}
                    
                    <div class="shop-actions">
                        <button class="action-btn primary" onclick="this.openMaps('${shop.name} ${shop.location}')">
                            <i class="fas fa-directions"></i> Directions
                        </button>
                        <button class="action-btn secondary" onclick="this.shareShop('${shop.name}')">
                            <i class="fas fa-share"></i> Share
                        </button>
                    </div>
                </div>
            `;
        });
        
        cardsHTML += '</div>';
        return cardsHTML;
    }

    formatDescription(description) {
        if (!description) return 'No description available.';
        
        // Split long descriptions into paragraphs
        const sentences = description.split('.').filter(s => s.trim().length > 10);
        if (sentences.length > 2) {
            const firstPart = sentences.slice(0, 2).join('.') + '.';
            const remaining = sentences.slice(2).join('.') + '.';
            
            return `
                <div class="description-main">${firstPart}</div>
                <div class="description-extra" style="display: none;">${remaining}</div>
                <button class="read-more-btn" onclick="this.toggleDescription(this)">
                    <i class="fas fa-chevron-down"></i> Read more
                </button>
            `;
        }
        
        return `<div class="description-main">${description}</div>`;
    }

    // Add a method to test backend connectivity
    async testBackendConnection() {
        try {
            const response = await fetch(`${this.baseURL}/health`);
            if (response.ok) {
                const data = await response.json();
                console.log('Backend health check:', data);
                return true;
            } else {
                console.error('Backend health check failed:', response.status);
                return false;
            }
        } catch (error) {
            console.error('Backend connection test failed:', error);
            return false;
        }
    }

    showConnectionWarning() {
        // Create a subtle warning banner
        const warningBanner = document.createElement('div');
        warningBanner.style.cssText = `
            position: fixed;
            top: 80px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(231, 76, 60, 0.9);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 5px;
            font-size: 0.9rem;
            z-index: 1001;
            backdrop-filter: blur(10px);
        `;
        warningBanner.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Backend server not detected. Please start the Flask server.';
        document.body.appendChild(warningBanner);
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (warningBanner.parentNode) {
                warningBanner.parentNode.removeChild(warningBanner);
            }
        }, 5000);
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ShoppingGuideApp();
});

// Add global functions for shop actions
window.openMaps = function(query) {
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
    window.open(mapsUrl, '_blank');
};

window.shareShop = function(shopName) {
    if (navigator.share) {
        navigator.share({
            title: 'Shop Recommendation',
            text: `Check out this shop: ${shopName}`,
            url: window.location.href
        });
    } else {
        // Fallback for browsers that don't support Web Share API
        navigator.clipboard.writeText(`Check out this shop: ${shopName}`);
        alert('Shop info copied to clipboard!');
    }
};

window.toggleDescription = function(button) {
    const extraDiv = button.parentNode.querySelector('.description-extra');
    const icon = button.querySelector('i');
    
    if (extraDiv.style.display === 'none') {
        extraDiv.style.display = 'block';
        button.innerHTML = '<i class="fas fa-chevron-up"></i> Read less';
    } else {
        extraDiv.style.display = 'none';
        button.innerHTML = '<i class="fas fa-chevron-down"></i> Read more';
    }
};
