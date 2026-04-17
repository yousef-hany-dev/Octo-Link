/* pricing.js - The Quantum Interactions */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Filtering & Load More Logic
    const filterBtns = document.querySelectorAll('.filter-btn-price');
    const categories = document.querySelectorAll('.pricing-category');
    const loadMoreBtn = document.getElementById('loadMorePricesBtn');
    
    let currentFilter = 'all';
    let visibleCount = 3;
    const increment = 3;

    function renderCards() {
        let visibleInCurrentFilter = 0;
        
        categories.forEach(category => {
            const catData = category.getAttribute('data-category');
            
            if (currentFilter === 'all' || catData === currentFilter || catData === 'premium') {
                if (visibleInCurrentFilter < visibleCount) {
                    category.style.display = 'block';
                    // Trigger animation reflow
                    category.style.animation = 'none';
                    void category.offsetWidth;
                    category.style.animation = 'fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards';
                    visibleInCurrentFilter++;
                } else {
                    category.style.display = 'none';
                }
            } else {
                category.style.display = 'none';
            }
        });

        // Toggle Load More button visibility
        const totalMatching = Array.from(categories).filter(c => {
            const d = c.getAttribute('data-category');
            return currentFilter === 'all' || d === currentFilter || d === 'premium';
        }).length;

        if (loadMoreBtn) {
            if (visibleInCurrentFilter >= totalMatching) {
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = 'inline-block';
            }
        }
    }

    renderCards();

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter');
            visibleCount = 3; 
            renderCards();
        });
    });

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            visibleCount += increment;
            renderCards();
        });
    }

    // 2. Quantum Physics & Sparkle Engine
    const wrappers = document.querySelectorAll('.card-wrapper');

    wrappers.forEach(wrapper => {
        const glowLayer = wrapper.querySelector('.glow-layer');
        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;
        let isHovered = false;
        let sparkleInterval;

        wrapper.addEventListener('mouseenter', () => {
            isHovered = true;
            wrapper.style.transition = 'none'; 
            
            // Start particle spawn on hover
            sparkleInterval = setInterval(() => {
                createSparkle(wrapper, glowLayer);
            }, 100); // 10 sparkles per second
        });

        wrapper.addEventListener('mousemove', e => {
            const rect = wrapper.getBoundingClientRect();
            const x = e.clientX - rect.left; 
            const y = e.clientY - rect.top;  
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            targetX = ((y - centerY) / centerY) * -5; 
            targetY = ((x - centerX) / centerX) * 5;
        });

        wrapper.addEventListener('mouseleave', () => {
            isHovered = false;
            targetX = 0;
            targetY = 0;
            wrapper.style.transition = 'transform 0.4s ease, box-shadow 0.4s ease';
            clearInterval(sparkleInterval);
        });

        function createSparkle(card, container) {
            const sparkle = document.createElement('div');
            sparkle.classList.add('sparkle');
            
            // Random position within the card
            const rect = card.getBoundingClientRect();
            const x = Math.random() * rect.width;
            
            // Usually we want sparkles to originate near the bottom and float up
            const y = (Math.random() * 50) + (rect.height - 50); 
            
            sparkle.style.left = `${x}px`;
            sparkle.style.top = `${y}px`;
            
            // Random size
            const size = Math.random() * 4 + 1;
            sparkle.style.width = `${size}px`;
            sparkle.style.height = `${size}px`;

            container.appendChild(sparkle);

            setTimeout(() => {
                if(container.contains(sparkle)) {
                    sparkle.remove();
                }
            }, 1500); // Wait for CSS animation to finish
        }

        // LERP Animation Loop
        function animate() {
            currentX += (targetX - currentX) * 0.1;
            currentY += (targetY - currentY) * 0.1;
            
            let scale = 1;
            if (isHovered) {
                scale = wrapper.classList.contains('legendary') ? 1.04 : 1.02;
            }

            if (Math.abs(currentX) > 0.01 || Math.abs(currentY) > 0.01 || isHovered) {
                wrapper.style.transform = `perspective(1200px) rotateX(${currentX}deg) rotateY(${currentY}deg) scale(${scale})`;
            }

            requestAnimationFrame(animate);
        }
        animate(); 
    });
});
