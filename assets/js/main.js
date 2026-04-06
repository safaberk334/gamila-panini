/* ============================================================
   GAMILA PANINI — GOLDEN FLAME
   main.js — Premium interactions & animations
   ============================================================ */

(function () {
    'use strict';

    /* ========== CONSOLE BRANDING ========== */
    console.log(
        '%c GAMILA PANINI %c Golden Flame ',
        'background:#D4A84B;color:#0C0A08;padding:6px 12px;font-family:serif;font-size:14px;font-weight:700;',
        'background:#0C0A08;color:#D4A84B;padding:6px 12px;font-family:serif;font-size:14px;'
    );
    console.log('%cFresco Grigliato • Lecco', 'color:#8A7E72;font-family:serif;font-size:11px;');

    /* ========== PRELOADER ========== */
    window.addEventListener('load', function () {
        const preloader = document.getElementById('preloader');
        if (preloader) {
            setTimeout(function () {
                preloader.classList.add('loaded');
                setTimeout(function () {
                    preloader.style.display = 'none';
                }, 600);
            }, 2000);
        }
    });

    /* ========== GOLD FLOATING PARTICLES (Hero) ========== */
    function createGoldParticles() {
        const container = document.getElementById('heroParticles');
        if (!container) return;

        const particleCount = 35;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'gold-particle';

            const size = Math.random() * 3 + 1.5;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.bottom = -(Math.random() * 20) + '%';
            particle.style.animationDuration = (Math.random() * 10 + 12) + 's';
            particle.style.animationDelay = (Math.random() * 15) + 's';
            particle.style.opacity = 0;

            container.appendChild(particle);
        }
    }

    createGoldParticles();

    /* ========== NAVBAR SCROLL ========== */
    const navbar = document.getElementById('mainNavbar');

    function handleNavbarScroll() {
        if (!navbar) return;
        if (window.scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    handleNavbarScroll();

    /* ========== BACK TO TOP ========== */
    const backToTopBtn = document.getElementById('backToTop');

    function handleBackToTop() {
        if (!backToTopBtn) return;
        if (window.scrollY > 600) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }

    window.addEventListener('scroll', handleBackToTop, { passive: true });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ========== ACTIVE NAV LINK ON SCROLL ========== */
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link:not(.nav-link-cta)');

    function setActiveNav() {
        const scrollPos = window.scrollY + 200;

        sections.forEach(function (section) {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPos >= top && scrollPos < top + height) {
                navLinks.forEach(function (link) {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', setActiveNav, { passive: true });

    /* ========== SMOOTH SCROLL ========== */
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = navbar ? navbar.offsetHeight + 20 : 80;
                const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({ top: top, behavior: 'smooth' });
            }

            // Close mobile nav
            const navCollapse = document.getElementById('navbarNav');
            if (navCollapse && navCollapse.classList.contains('show')) {
                const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) bsCollapse.hide();
            }
        });
    });

    /* ========== INTERSECTION OBSERVER — REVEAL ANIMATIONS ========== */
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    // Slower reveal for Golden Flame — more graceful
                    const delay = entry.target.style.transitionDelay || '0s';
                    entry.target.style.transitionDelay = delay;
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -60px 0px'
        });

        revealElements.forEach(function (el) {
            revealObserver.observe(el);
        });
    } else {
        // Fallback: show everything
        revealElements.forEach(function (el) {
            el.classList.add('revealed');
        });
    }

    /* ========== LAZY LOADING IMAGES ========== */
    if ('IntersectionObserver' in window) {
        const lazyImages = document.querySelectorAll('img[loading="lazy"]');
        const imageObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '100px'
        });

        lazyImages.forEach(function (img) {
            imageObserver.observe(img);
        });
    }

    /* ========== GALLERY LIGHTBOX ========== */
    const galleryItems = document.querySelectorAll('.gallery-item');
    const galleryModalImg = document.getElementById('galleryModalImg');

    galleryItems.forEach(function (item) {
        item.addEventListener('click', function () {
            const imgSrc = this.getAttribute('data-img');
            if (galleryModalImg && imgSrc) {
                galleryModalImg.src = imgSrc;
            }
        });
    });

    /* ========== MENU CATEGORY TABS ========== */
    const menuTabs = document.querySelectorAll('.menu-tab');
    const menuCards = document.querySelectorAll('.menu-card');

    menuTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            const category = this.getAttribute('data-category');

            // Update active tab
            menuTabs.forEach(function (t) {
                t.classList.remove('active');
            });
            this.classList.add('active');

            // Filter cards with fade animation
            menuCards.forEach(function (card) {
                if (card.getAttribute('data-category') === category) {
                    card.style.display = '';
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    requestAnimationFrame(function () {
                        requestAnimationFrame(function () {
                            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                            card.style.opacity = '1';
                            card.style.transform = 'translateY(0)';
                        });
                    });
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    /* ========== 3D TILT EFFECT ON MENU CARDS ========== */
    function initTiltEffect() {
        const cards = document.querySelectorAll('.menu-card');

        cards.forEach(function (card) {
            // Add glow element
            const glow = document.createElement('div');
            glow.className = 'tilt-glow';
            card.style.position = 'relative';
            card.appendChild(glow);

            card.addEventListener('mousemove', function (e) {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                // Max 8deg — more subtle for premium feel
                const rotateX = ((y - centerY) / centerY) * -8;
                const rotateY = ((x - centerX) / centerX) * 8;

                card.style.transform = 'perspective(800px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) scale(1.02)';

                // Golden light reflection following cursor
                const gradientX = (x / rect.width) * 100;
                const gradientY = (y / rect.height) * 100;
                glow.style.background = 'radial-gradient(circle at ' + gradientX + '% ' + gradientY + '%, rgba(212,168,75,0.12) 0%, transparent 60%)';
            });

            card.addEventListener('mouseleave', function () {
                card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
                card.style.transition = 'transform 0.5s ease';
                glow.style.background = 'transparent';
            });

            card.addEventListener('mouseenter', function () {
                card.style.transition = 'transform 0.15s ease';
            });
        });
    }

    initTiltEffect();

    /* ========== PARALLAX EFFECT ========== */
    function handleParallax() {
        const scrolled = window.scrollY;
        const heroBg = document.querySelector('.hero-bg');

        if (heroBg && scrolled < window.innerHeight) {
            heroBg.style.transform = 'translateY(' + (scrolled * 0.15) + 'px)';
        }
    }

    window.addEventListener('scroll', handleParallax, { passive: true });

})();
