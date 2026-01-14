// Direct button fix - ensures all buttons work immediately
// This file adds global event handlers that work regardless of module loading

(function() {
    'use strict';
    
    console.log('Button fix module loading...');
    
    // Wait for DOM to be ready
    function initButtons() {
        console.log('Initializing button handlers...');
        
        // Global click handler for all buttons
        document.addEventListener('click', function(e) {
            // Find the button that was clicked (even if icon was clicked)
            let button = e.target;
            while (button && button.tagName !== 'BUTTON' && button.tagName !== 'A') {
                button = button.parentElement;
            }
            
            if (!button) return;
            
            const id = button.id;
            const className = button.className || '';
            const dataSection = button.getAttribute('data-section');
            
            console.log('Click detected on:', {
                id: id,
                className: className,
                dataSection: dataSection,
                tagName: button.tagName
            });
            
            // Handle navigation links
            if (button.tagName === 'A' && dataSection) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Navigating to:', dataSection);
                
                // Hide all sections
                document.querySelectorAll('.section').forEach(section => {
                    section.classList.remove('active');
                });
                
                // Show target section
                const targetSection = document.getElementById(dataSection);
                if (targetSection) {
                    targetSection.classList.add('active');
                }
                
                // Update nav links
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('data-section') === dataSection) {
                        link.classList.add('active');
                    }
                });
                return;
            }
            
            // Handle buttons by ID
            if (id) {
                e.preventDefault();
                e.stopPropagation();
                
                switch(id) {
                    case 'generate-question':
                        console.log('Generate question button clicked!');
                        // Call the function if it exists
                        if (window.generateAIQuestion) {
                            window.generateAIQuestion();
                        } else {
                            alert('Generate question function not loaded yet. Please wait a moment and try again.');
                        }
                        break;
                        
                    case 'submit-answer':
                        console.log('Submit answer button clicked!');
                        if (window.handleSubmitAnswer) {
                            window.handleSubmitAnswer();
                        }
                        break;
                        
                    case 'next-question':
                        console.log('Next question button clicked!');
                        if (window.loadDailyQuestion) {
                            window.loadDailyQuestion();
                        }
                        break;
                        
                    case 'hint-btn':
                        console.log('Hint button clicked!');
                        if (window.showHint) {
                            window.showHint();
                        }
                        break;
                        
                    case 'format-btn':
                        console.log('Format button clicked!');
                        if (window.formatSQL) {
                            window.formatSQL();
                        }
                        break;
                        
                    case 'clear-btn':
                        console.log('Clear button clicked!');
                        if (window.clearEditor) {
                            window.clearEditor();
                        }
                        break;
                        
                    case 'prev-fact':
                        console.log('Previous fact button clicked!');
                        if (window.showPreviousFact) {
                            window.showPreviousFact();
                        }
                        break;
                        
                    case 'next-fact':
                        console.log('Next fact button clicked!');
                        if (window.showNextFact) {
                            window.showNextFact();
                        }
                        break;
                        
                    case 'generate-fact':
                        e.preventDefault();
                        console.log('Generate fact button clicked!');
                        if (window.generateNewFact) {
                            window.generateNewFact();
                        } else {
                            alert('Generate fact function not loaded yet. Please wait a moment and try again.');
                        }
                        break;
                        
                    case 'submit-problem':
                        console.log('Submit problem button clicked!');
                        if (window.handleSubmitSolution) {
                            window.handleSubmitSolution();
                        }
                        break;
                        
                    case 'show-solution':
                        console.log('Show solution button clicked!');
                        if (window.showSolution) {
                            window.showSolution();
                        }
                        break;
                }
                
                // Handle filter buttons
                if (className.includes('filter-btn')) {
                    const difficulty = button.getAttribute('data-difficulty');
                    console.log('Filter button clicked:', difficulty);
                    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                    button.classList.add('active');
                    if (window.filterProblems) {
                        window.filterProblems(difficulty);
                    }
                }
            }
        });
        
        console.log('Global button handler attached!');
    }
    
    // Initialize immediately if DOM is ready, otherwise wait
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initButtons);
    } else {
        initButtons();
    }
    
    // Also try after a short delay to catch late-loading elements
    setTimeout(initButtons, 100);
    setTimeout(initButtons, 500);
    
})();

