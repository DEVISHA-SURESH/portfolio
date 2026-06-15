document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 2. Typewriter Effect
    const typewriterElement = document.getElementById('typewriter');
    const words = [
        'scalable web applications.',
        'high-fidelity user interfaces.',
        'gorgeous digital experiences.',
        'clean & optimized code.'
    ];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
        const currentWord = words[wordIndex];
        if (isDeleting) {
            typewriterElement.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50;
        } else {
            typewriterElement.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 100;
        }

        if (!isDeleting && charIndex === currentWord.length) {
            typingSpeed = 2000; // Pause at the end of the word
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typingSpeed = 500; // Pause before typing next word
        }

        setTimeout(type, typingSpeed);
    }
    
    if (typewriterElement) {
        type();
    }

    // 3. Light / Dark Theme Toggler
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const htmlElement = document.documentElement;

    // Check saved theme or system preferences
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme) {
        htmlElement.setAttribute('data-theme', savedTheme);
    } else {
        htmlElement.setAttribute('data-theme', systemPrefersDark ? 'dark' : 'light');
    }

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Dynamic re-run of Lucide icon initialization if necessary
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    });

    // 4. Shrinking Header Fallback for non-supporting browsers
    const mainHeader = document.getElementById('mainHeader');
    const supportsHeaderAnimation = CSS.supports && CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');
    
    if (!supportsHeaderAnimation && mainHeader) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                mainHeader.classList.add('header-shrunk');
            } else {
                mainHeader.classList.remove('header-shrunk');
            }
        });
    }

    // 5. Custom Cursor Follower
    const cursor = document.getElementById('customCursor');
    const cursorDot = document.getElementById('customCursorDot');
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    if (!isTouchDevice && cursor && cursorDot) {
        // Show cursors on mousemove
        document.addEventListener('mousemove', (e) => {
            cursor.style.opacity = '1';
            cursorDot.style.opacity = '1';
            
            // Cursor outer wrapper with delay for smooth follow effect
            cursor.animate({
                left: `${e.clientX}px`,
                top: `${e.clientY}px`
            }, { duration: 150, fill: 'forwards' });

            // Inner dot responds instantly
            cursorDot.style.left = `${e.clientX}px`;
            cursorDot.style.top = `${e.clientY}px`;
        });

        // Hide cursor when leaving document
        document.addEventListener('mouseleave', () => {
            cursor.style.opacity = '0';
            cursorDot.style.opacity = '0';
        });

        // Toggle hover effect on interactive elements
        const interactiveSelectors = 'a, button, input, textarea, .project-card, .filter-btn, .social-icon-link';
        document.querySelectorAll(interactiveSelectors).forEach(el => {
            el.addEventListener('mouseenter', () => {
                document.body.classList.add('cursor-hover');
            });
            el.addEventListener('mouseleave', () => {
                document.body.classList.remove('cursor-hover');
            });
        });
    }

    // 6. Mobile Navigation Menu Toggle
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            const isExpanded = mobileMenuToggle.getAttribute('aria-expanded') === 'true';
            mobileMenuToggle.setAttribute('aria-expanded', !isExpanded);
            mobileMenuToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close mobile menu when clicking nav links
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenuToggle.setAttribute('aria-expanded', 'false');
                mobileMenuToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // 7. Scroll Reveal (IntersectionObserver Fallback)
    const scrollRevealElements = document.querySelectorAll('.scroll-reveal');
    const supportsViewTimeline = CSS.supports && CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

    if (supportsViewTimeline) {
        // Let native CSS animations take over
        scrollRevealElements.forEach(el => el.classList.add('animated-native'));
    } else {
        // Fallback to Intersection Observer
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Unobserve once revealed to keep performance high
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px'
        });

        scrollRevealElements.forEach(el => {
            revealObserver.observe(el);
        });
    }

    // 8. Active Nav Link on Scroll
    const sections = document.querySelectorAll('section');
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

    // 9. Projects Grid Filtering
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    const projectsGrid = document.getElementById('projectsGrid');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const filterValue = e.target.getAttribute('data-filter');

            // Toggle active filter button state
            filterButtons.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            e.target.classList.add('active');
            e.target.setAttribute('aria-selected', 'true');

            // Smooth fade filter animation
            if (projectsGrid) {
                projectsGrid.style.opacity = '0';
                setTimeout(() => {
                    projectCards.forEach(card => {
                        const cardCategory = card.getAttribute('data-category');
                        if (filterValue === 'all' || cardCategory === filterValue) {
                            card.style.display = 'flex';
                        } else {
                            card.style.display = 'none';
                        }
                    });
                    projectsGrid.style.opacity = '1';
                }, 300);
            }
        });
    });

    // 10. Contact Form Validation and Submission Simulation
    const contactForm = document.getElementById('contactForm');
    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const subjectInput = document.getElementById('contactSubject');
    const messageInput = document.getElementById('contactMessage');
    const formFeedbackAlert = document.getElementById('formFeedbackAlert');
    const formFeedbackText = document.getElementById('formFeedbackText');

    function showError(input, errorElementId) {
        const group = input.parentElement;
        group.classList.add('has-error');
        const err = document.getElementById(errorElementId);
        if (err) err.style.display = 'block';
    }

    function clearErrors() {
        document.querySelectorAll('.form-group').forEach(group => {
            group.classList.remove('has-error');
        });
        document.querySelectorAll('.form-error-msg').forEach(msg => {
            msg.style.display = 'none';
        });
    }

    function validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            clearErrors();
            
            let isValid = true;

            // Name validation
            if (!nameInput.value.trim()) {
                showError(nameInput, 'contactNameError');
                isValid = false;
            }

            // Email validation
            if (!emailInput.value.trim() || !validateEmail(emailInput.value.trim())) {
                showError(emailInput, 'contactEmailError');
                isValid = false;
            }

            // Subject validation
            if (!subjectInput.value.trim()) {
                showError(subjectInput, 'contactSubjectError');
                isValid = false;
            }

            // Message validation
            if (!messageInput.value.trim()) {
                showError(messageInput, 'contactMessageError');
                isValid = false;
            }

            if (isValid) {
                const submitBtn = document.getElementById('contactSubmitBtn');
                const originalText = submitBtn.innerHTML;
                
                // Simulate loading state
                submitBtn.disabled = true;
                submitBtn.innerHTML = `<span>Sending...</span><i data-lucide="loader" class="animate-spin"></i>`;
                if (typeof lucide !== 'undefined') lucide.createIcons();

                setTimeout(() => {
                    // Success Simulation
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalText;
                    if (typeof lucide !== 'undefined') lucide.createIcons();

                    formFeedbackAlert.className = 'form-feedback-alert success';
                    formFeedbackText.textContent = 'Thank you! Your message has been sent successfully. I will get back to you shortly.';
                    contactForm.reset();

                    // Hide success message after 5 seconds
                    setTimeout(() => {
                        formFeedbackAlert.style.display = 'none';
                    }, 5000);
                }, 1500);
            }
        });
    }
});
