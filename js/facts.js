// Fun Facts slider functionality
// Handles card slider, navigation, and animations

import { factsAPI } from './api.js';

let facts = [];
let currentIndex = 0;
let autoSlideInterval = null;

// Initialize facts section
export function initFacts() {
    console.log('Initializing facts module...');
    
    // Setup event listeners
    setupFactsListeners();
    
    // Also use event delegation as backup
    setupEventDelegation();
    
    // Load facts
    loadFacts();
}

// Event delegation for facts buttons (backup method)
function setupEventDelegation() {
    // Use event delegation on the facts container
    const factsContainer = document.querySelector('.facts-container');
    if (factsContainer) {
        factsContainer.addEventListener('click', (e) => {
            // Handle clicks on buttons or icons inside buttons
            let button = e.target.closest('button');
            if (!button) {
                const icon = e.target.closest('i');
                if (icon) {
                    button = icon.closest('button');
                }
            }
            
            if (!button || !button.id) return;
            
            const id = button.id;
            console.log('Button clicked via delegation:', id);
            
            e.preventDefault();
            e.stopPropagation();
            
            switch(id) {
                case 'prev-fact':
                    showPreviousFact();
                    break;
                case 'next-fact':
                    showNextFact();
                    break;
            }
        });
        
        // Handle indicator clicks
        document.addEventListener('click', (e) => {
            const indicator = e.target.closest('.indicator');
            if (indicator) {
                e.preventDefault();
                e.stopPropagation();
                const index = parseInt(indicator.getAttribute('data-index'));
                if (!isNaN(index)) {
                    currentIndex = index;
                    scrollToFact(index);
                    updateIndicators();
                    resetAutoSlide();
                }
            }
        });
        
        console.log('Event delegation set up for facts container');
    } else {
        console.error('Facts container not found for event delegation!');
    }
}

// Setup facts event listeners
function setupFactsListeners() {
    try {
        // Previous button
        const prevBtn = document.getElementById('prev-fact');
        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showPreviousFact();
            });
            console.log('Previous fact button listener attached');
        } else {
            console.warn('Previous fact button not found');
        }
        
        // Next button
        const nextBtn = document.getElementById('next-fact');
        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showNextFact();
            });
            console.log('Next fact button listener attached');
        } else {
            console.warn('Next fact button not found');
        }
    
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            const factsSection = document.getElementById('fun-facts');
            if (factsSection && factsSection.classList.contains('active')) {
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    showPreviousFact();
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    showNextFact();
                }
            }
        });
        
        // Touch/swipe support
        let touchStartX = 0;
        let touchEndX = 0;
        
        const slider = document.getElementById('facts-slider');
        if (slider) {
            slider.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].screenX;
            });
            
            slider.addEventListener('touchend', (e) => {
                touchEndX = e.changedTouches[0].screenX;
                handleSwipe();
            });
        }
        
        function handleSwipe() {
            if (touchEndX < touchStartX - 50) {
                showNextFact();
            }
            if (touchEndX > touchStartX + 50) {
                showPreviousFact();
            }
        }
    } catch (error) {
        console.error('Error setting up facts listeners:', error);
    }
}

// Load fun facts (now generates unlimited facts)
async function loadFacts() {
    try {
        const factsData = await factsAPI.getFacts();
        facts = factsData;
        
        if (facts.length > 0) {
            displayFacts();
            createIndicators();
            startAutoSlide();
        } else {
            // Generate a fact if none exist
            try {
                const newFact = await factsAPI.generateFact();
                facts = [newFact];
                displayFacts();
                createIndicators();
                startAutoSlide();
            } catch (error) {
                showNoFactsMessage();
            }
        }
    } catch (error) {
        console.error('Error loading facts:', error);
        showNoFactsMessage();
    }
}

// Generate and add a new fact
export async function generateNewFact() {
    try {
        const newFact = await factsAPI.generateFact();
        facts.push(newFact);
        displayFacts();
        createIndicators();
        currentIndex = facts.length - 1;
        scrollToFact(currentIndex);
        updateIndicators();
        resetAutoSlide();
        console.log('New fact generated and added!');
    } catch (error) {
        console.error('Error generating new fact:', error);
    }
}

// Display facts in slider
function displayFacts() {
    const slider = document.getElementById('facts-slider');
    if (!slider) return;
    
    slider.innerHTML = facts.map((fact, index) => `
        <div class="fact-card ${index === currentIndex ? 'active' : ''}" data-index="${index}">
            <div class="fact-icon">
                <i class="fas fa-${getFactIcon(fact.category)}"></i>
            </div>
            <p class="fact-text">${fact.fact_text}</p>
            <span class="fact-category">${fact.category || 'general'}</span>
        </div>
    `).join('');
    
    // Scroll to current fact
    scrollToFact(currentIndex);
    updateIndicators();
}

// Get icon based on category
function getFactIcon(category) {
    const iconMap = {
        'history': 'history',
        'statistics': 'chart-bar',
        'trivia': 'lightbulb',
        'security': 'shield-alt',
        'concepts': 'brain',
        'performance': 'tachometer-alt'
    };
    
    return iconMap[category?.toLowerCase()] || 'star';
}

// Make functions globally available
window.showPreviousFact = showPreviousFact;
window.showNextFact = showNextFact;
window.generateNewFact = generateNewFact;

// Show previous fact
function showPreviousFact() {
    if (facts.length === 0) return;
    
    currentIndex = (currentIndex - 1 + facts.length) % facts.length;
    scrollToFact(currentIndex);
    updateIndicators();
    resetAutoSlide();
}

// Show next fact
function showNextFact() {
    if (facts.length === 0) return;
    
    currentIndex = (currentIndex + 1) % facts.length;
    scrollToFact(currentIndex);
    updateIndicators();
    resetAutoSlide();
}

// Scroll to specific fact
function scrollToFact(index) {
    const slider = document.getElementById('facts-slider');
    if (!slider) return;
    
    const cards = slider.querySelectorAll('.fact-card');
    if (cards[index]) {
        cards[index].scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'center'
        });
    }
    
    // Update active class
    cards.forEach((card, i) => {
        if (i === index) {
            card.classList.add('active');
        } else {
            card.classList.remove('active');
        }
    });
}

// Create indicator dots
function createIndicators() {
    const indicatorsContainer = document.getElementById('slider-indicators');
    if (!indicatorsContainer) return;
    
    indicatorsContainer.innerHTML = facts.map((_, index) => `
        <span class="indicator ${index === currentIndex ? 'active' : ''}" data-index="${index}"></span>
    `).join('');
    
    // Add click listeners
    indicatorsContainer.querySelectorAll('.indicator').forEach(indicator => {
        indicator.addEventListener('click', () => {
            const index = parseInt(indicator.getAttribute('data-index'));
            currentIndex = index;
            scrollToFact(index);
            updateIndicators();
            resetAutoSlide();
        });
    });
}

// Update indicator active state
function updateIndicators() {
    const indicators = document.querySelectorAll('.indicator');
    indicators.forEach((indicator, index) => {
        if (index === currentIndex) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    });
}

// Start auto-slide
function startAutoSlide() {
    if (facts.length <= 1) return;
    
    autoSlideInterval = setInterval(() => {
        showNextFact();
    }, 5000); // Change fact every 5 seconds
}

// Reset auto-slide timer
function resetAutoSlide() {
    if (autoSlideInterval) {
        clearInterval(autoSlideInterval);
    }
    startAutoSlide();
}

// Show no facts message
function showNoFactsMessage() {
    const slider = document.getElementById('facts-slider');
    if (slider) {
        slider.innerHTML = `
            <div class="fact-card" style="min-width: 100%; text-align: center;">
                <div class="fact-icon">
                    <i class="fas fa-info-circle"></i>
                </div>
                <p class="fact-text">No fun facts available at the moment. Check back later!</p>
            </div>
        `;
    }
}

