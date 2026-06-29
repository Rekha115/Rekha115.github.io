/**
 * Rekha H Rathore - Portfolio JavaScript File
 * Senior Frontend & UI/UX Script Architecture
 * Handles Animations, Interactions, Custom Particles, and Controls
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check if device is touch-enabled
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    // Initialize all modules
    initPreloader();
    if (!isTouchDevice) initCustomCursor();
    initScrollProgressBar();
    initNavbar();
    initBackgroundParticles();
    initTypingEffect();
    initScrollReveal();
    initProjectFilters();
    initCard3DTilt(isTouchDevice);
    initContactForm();
    initRippleEffect();
});

/* ==========================================================================
   1. Preloader Module
   ========================================================================== */
function initPreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;

    window.addEventListener('load', () => {
        setTimeout(() => {
            preloader.style.opacity = '0';
            preloader.style.visibility = 'hidden';
            document.body.style.overflowY = 'auto';
        }, 600); // Small delay for visual satisfaction
    });
}

/* ==========================================================================
   2. Custom Cursor Module
   ========================================================================== */
function initCustomCursor() {
    const cursor = document.getElementById('customCursor');
    const dot = document.getElementById('customCursorDot');
    if (!cursor || !dot) return;

    let cursorX = 0, cursorY = 0; // Current positions
    let targetX = 0, targetY = 0; // Mouse positions
    const speed = 0.15; // Interpolation speed factor

    document.addEventListener('mousemove', (e) => {
        targetX = e.clientX;
        targetY = e.clientY;

        // Immediate position for center dot
        dot.style.left = `${targetX}px`;
        dot.style.top = `${targetY}px`;
    });

    // Interpolation loops for lag effect on outer circle
    function animateCursor() {
        const dx = targetX - cursorX;
        const dy = targetY - cursorY;

        cursorX += dx * speed;
        cursorY += dy * speed;

        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;

        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover states for links and buttons
    const interactiveElements = document.querySelectorAll('a, button, input, textarea, .filter-btn, .project-card, .cert-card');

    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            cursor.classList.add('hovered');
            dot.classList.add('hovered');
        });

        el.addEventListener('mouseleave', () => {
            cursor.classList.remove('hovered');
            dot.classList.remove('hovered');
        });
    });
}

/* ==========================================================================
   3. Scroll Progress Bar Module
   ========================================================================== */
function initScrollProgressBar() {
    const progressBar = document.getElementById('scrollProgressBar');
    if (!progressBar) return;

    window.addEventListener('scroll', () => {
        const totalScrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (totalScrollHeight <= 0) return;

        const scrollPercent = (window.pageYOffset / totalScrollHeight) * 100;
        progressBar.style.width = `${scrollPercent}%`;
    });
}

/* ==========================================================================
   4. Navbar & Menu Module
   ========================================================================== */
function initNavbar() {
    const header = document.getElementById('navbarHeader');
    const hamburger = document.getElementById('hamburgerMenu');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');

    if (!header) return;

    // Header scroll background modification
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile Hamburger Menu toggles
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu on navigation click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // Active link highlighting via Scroll Spy (Intersection Observer)
    const observerOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px', // Trigger when section occupies the active viewport portion
        threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        sectionObserver.observe(section);
    });
}

/* ==========================================================================
   5. Interactive Canvas Particles Module
   ========================================================================== */
function initBackgroundParticles() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    let mouse = {
        x: null,
        y: null,
        radius: 120 // Repulsion radius
    };

    // Keep track of cursor coordinates
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Handle Resize
    function setCanvasDimensions() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    setCanvasDimensions();
    window.addEventListener('resize', () => {
        setCanvasDimensions();
        initParticles();
    });

    // Particle Blueprints
    class Particle {
        constructor(x, y, directionX, directionY, size, color) {
            this.x = x;
            this.y = y;
            this.directionX = directionX;
            this.directionY = directionY;
            this.size = size;
            this.color = color;
            this.originalSize = size;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        update() {
            // Screen boundaries wrap
            if (this.x > canvas.width || this.x < 0) {
                this.directionX = -this.directionX;
            }
            if (this.y > canvas.height || this.y < 0) {
                this.directionY = -this.directionY;
            }

            // Repulsion Physics from Mouse
            if (mouse.x !== null && mouse.y !== null) {
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    // Move away
                    const forceX = (dx / distance) * force * 4;
                    const forceY = (dy / distance) * force * 4;

                    this.x -= forceX;
                    this.y -= forceY;
                }
            }

            // Normal Motion
            this.x += this.directionX;
            this.y += this.directionY;

            this.draw();
        }
    }

    // Populate particles grid
    function initParticles() {
        particlesArray = [];
        // Scale particle quantity with screen space to prevent lag on wide screen
        const numberOfParticles = Math.min((canvas.width * canvas.height) / 12000, 100);

        const colors = [
            'rgba(124, 58, 237, 0.15)', // Light translucent purple
            'rgba(6, 182, 212, 0.15)',  // Light translucent cyan
            'rgba(59, 130, 246, 0.1)'    // Light translucent blue
        ];

        for (let i = 0; i < numberOfParticles; i++) {
            let size = (Math.random() * 2.5) + 1;
            let x = (Math.random() * ((canvas.width - size * 2) - (size * 2)) + size * 2);
            let y = (Math.random() * ((canvas.height - size * 2) - (size * 2)) + size * 2);

            // Slow, modern velocities
            let directionX = (Math.random() * 0.4) - 0.2;
            let directionY = (Math.random() * 0.4) - 0.2;
            let color = colors[Math.floor(Math.random() * colors.length)];

            particlesArray.push(new Particle(x, y, directionX, directionY, size, color));
        }
    }

    // Animation Loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < particlesArray.length; i++) {
            particlesArray[i].update();
        }

        // Draw connection strings if close enough
        connectNodes();

        requestAnimationFrame(animate);
    }

    // Draw connection lines
    function connectNodes() {
        let opacityValue = 1;
        const maxDist = 120;
        for (let a = 0; a < particlesArray.length; a++) {
            for (let b = a; b < particlesArray.length; b++) {
                let dx = particlesArray[a].x - particlesArray[b].x;
                let dy = particlesArray[a].y - particlesArray[b].y;
                let dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDist) {
                    opacityValue = 1 - (dist / maxDist);
                    ctx.strokeStyle = `rgba(124, 58, 237, ${opacityValue * 0.08})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
                    ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    initParticles();
    animate();
}

/* ==========================================================================
   6. Typing Animation Effect Module
   ========================================================================== */
function initTypingEffect() {
    const typingSpan = document.getElementById('typingText');
    if (!typingSpan) return;

    const words = ["Frontend Developer", "UI/UX Designer", "CS Engineer"];
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
        const currentWord = words[wordIndex];

        if (isDeleting) {
            typingSpan.textContent = currentWord.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50; // Deletes faster
        } else {
            typingSpan.textContent = currentWord.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 120; // Natural typing speed
        }

        // Handle states transition
        if (!isDeleting && charIndex === currentWord.length) {
            typingSpeed = 2000; // Pause at complete word
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            typingSpeed = 500; // Pause before typing next word
        }

        setTimeout(type, typingSpeed);
    }

    setTimeout(type, 1000);
}

/* ==========================================================================
   7. Scroll Reveal & Skill Progress Activation Module
   ========================================================================== */
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const backToTopBtn = document.getElementById('backToTopBtn');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target); // Reveal once
            }
        });
    }, {
        root: null,
        rootMargin: '0px 0px -10% 0px',
        threshold: 0.1
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // Scroll to top button display handler
    window.addEventListener('scroll', () => {
        if (window.scrollY > 600) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

/* ==========================================================================
   8. Project Filtering Module
   ========================================================================== */
function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('[data-category]');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active states
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');



                // Hide and reveal with smooth scale shifts
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0) scale(1)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px) scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 400);
                }
            });
        });
    });
}

/* ==========================================================================
   9. 3D Project Card Tilt Module
   ========================================================================== */
function initCard3DTilt(isTouch) {
    if (isTouch) return; // Disable 3D tilt effects on touchscreens

    const cards = document.querySelectorAll('.project-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const cardRect = card.getBoundingClientRect();

            // Calculate mouse positions relative to center of the card
            const mouseX = e.clientX - cardRect.left;
            const mouseY = e.clientY - cardRect.top;

            const centerX = cardRect.width / 2;
            const centerY = cardRect.height / 2;

            // Max rotation degrees
            const maxRotateX = 8;
            const maxRotateY = 8;

            const rotateX = ((centerY - mouseY) / centerY) * maxRotateX;
            const rotateY = ((mouseX - centerX) / centerX) * maxRotateY;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
        });
    });
}

/* ==========================================================================
   10. Contact Form Submissions Module
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('portfolioContactForm');
    const feedback = document.getElementById('formFeedbackStatus');
    const submitBtn = document.getElementById('btnSubmitContact');

    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Change button state
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.innerHTML = `<span>Sending...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;
        submitBtn.style.pointerEvents = 'none';

        // Simulate secure async endpoint call
        setTimeout(() => {
            const nameVal = document.getElementById('contactName').value.trim();
            const emailVal = document.getElementById('contactEmail').value.trim();

            if (nameVal && emailVal) {
                feedback.textContent = `Thank you, ${nameVal}! Your message has been sent successfully.`;
                feedback.className = 'form-feedback-status success';
                form.reset();
            } else {
                feedback.textContent = 'Oops! Please verify that all input fields are completed.';
                feedback.className = 'form-feedback-status error';
            }


            // Reset button state
            submitBtn.innerHTML = originalBtnText;
            submitBtn.style.pointerEvents = 'auto';

            // Clear message status after 5s
            setTimeout(() => {
                feedback.style.opacity = '0';
                setTimeout(() => {
                    feedback.className = 'form-feedback-status';
                    feedback.style.opacity = '1';
                }, 400);
            }, 5000);
        }, 1500);
    });
}

/* ==========================================================================
   11. Interactive Button Ripple Effect Module
   ========================================================================== */
function initRippleEffect() {
    const rippleButtons = document.querySelectorAll('.ripple-effect');

    rippleButtons.forEach(button => {
        button.addEventListener('click', function (e) {
            // Get click coordinate relative to button container
            const rect = button.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;

            this.appendChild(ripple);

            // Clean up node after animation ends
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
    });
}


