/* ==========================================================================
   WAYSTER LIFE — FRONTEND INTERACTIONS
   ========================================================================== */

(function () {
    'use strict';

    const header = document.getElementById('site-header');
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const mobileClose = document.getElementById('mobile-drawer-close');
    const mobileBackdrop = document.getElementById('mobile-backdrop');

    /* ----------------------------------------------------------------------
       1. Sticky Header Scroll State
       ---------------------------------------------------------------------- */
    function updateHeaderScroll() {
        if (!header) return;
        if (window.scrollY > 24) {
            header.classList.add('is-scrolled');
        } else {
            header.classList.remove('is-scrolled');
        }
    }

    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    updateHeaderScroll();

    /* ----------------------------------------------------------------------
       2. Mobile Navigation Drawer
       ---------------------------------------------------------------------- */
    function openMobileMenu() {
        if (!mobileDrawer || !mobileBackdrop || !mobileToggle) return;
        mobileBackdrop.hidden = false;
        requestAnimationFrame(() => {
            mobileBackdrop.classList.add('is-open');
            mobileDrawer.classList.add('is-open');
        });
        mobileDrawer.setAttribute('aria-hidden', 'false');
        mobileToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
        if (!mobileDrawer || !mobileBackdrop || !mobileToggle) return;
        mobileBackdrop.classList.remove('is-open');
        mobileDrawer.classList.remove('is-open');
        mobileDrawer.setAttribute('aria-hidden', 'true');
        mobileToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        window.setTimeout(() => {
            if (!mobileDrawer.classList.contains('is-open')) {
                mobileBackdrop.hidden = true;
            }
        }, 380);
    }

    if (mobileToggle) {
        mobileToggle.addEventListener('click', openMobileMenu);
    }
    if (mobileClose) {
        mobileClose.addEventListener('click', closeMobileMenu);
    }
    if (mobileBackdrop) {
        mobileBackdrop.addEventListener('click', closeMobileMenu);
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && mobileDrawer && mobileDrawer.classList.contains('is-open')) {
            closeMobileMenu();
        }
    });

    if (mobileDrawer) {
        mobileDrawer.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMobileMenu);
        });
    }

    /* ----------------------------------------------------------------------
       3. Smooth Scrolling & Active Nav State for In-Page Anchor Links
       ---------------------------------------------------------------------- */
    const navAnchors = document.querySelectorAll('.nav-link[href^="#"], .mobile-nav-link[href^="#"]');

    function setActiveNav(targetId) {
        navAnchors.forEach((link) => {
            const isMatch = link.getAttribute('href') === targetId;
            link.classList.toggle('active', isMatch);
            if (isMatch) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (event) => {
            const targetId = anchor.getAttribute('href');
            if (!targetId || targetId === '#') return;

            if (targetId === '#home') {
                event.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setActiveNav('#home');
                return;
            }

            const targetEl = document.querySelector(targetId);
            if (!targetEl) return;

            event.preventDefault();
            const headerOffset = header ? header.offsetHeight + 16 : 80;
            const top = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
            window.scrollTo({ top, behavior: 'smooth' });
            setActiveNav(targetId);
        });
    });

    const trackedSections = ['#bestsellers', '#brand-story', '#contact']
        .map((id) => ({ id, el: document.querySelector(id) }))
        .filter((item) => item.el);

    function updateActiveNavOnScroll() {
        const scrollPos = window.scrollY + (header ? header.offsetHeight + 120 : 180);
        if (window.scrollY < 160) {
            setActiveNav('#home');
            return;
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
            setActiveNav('#contact');
            return;
        }
        let current = '#home';
        for (const item of trackedSections) {
            if (item.el.offsetTop <= scrollPos) {
                current = item.id;
            }
        }
        setActiveNav(current);
    }

    window.addEventListener('scroll', updateActiveNavOnScroll, { passive: true });

    /* ----------------------------------------------------------------------
       4. Scroll Reveal Animations
       ---------------------------------------------------------------------- */
    const revealEls = document.querySelectorAll('.reveal-up');
    if ('IntersectionObserver' in window && revealEls.length > 0) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );

        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    /* ----------------------------------------------------------------------
       5. Testimonial Slider
       ---------------------------------------------------------------------- */
    const track = document.getElementById('testimonial-track');
    const prevBtn = document.getElementById('test-prev');
    const nextBtn = document.getElementById('test-next');
    const dotsContainer = document.getElementById('testimonial-dots');

    if (track && prevBtn && nextBtn && dotsContainer) {
        const slides = Array.from(track.children);
        let currentIndex = 0;

        function getVisibleCount() {
            return window.innerWidth <= 960 ? 1 : 2;
        }

        function getMaxIndex() {
            return Math.max(0, slides.length - getVisibleCount());
        }

        function buildDots() {
            dotsContainer.innerHTML = '';
            const totalPositions = getMaxIndex() + 1;
            if (totalPositions <= 1) {
                dotsContainer.style.display = 'none';
                return;
            }
            dotsContainer.style.display = 'flex';
            for (let i = 0; i < totalPositions; i += 1) {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = 'slider-dot' + (i === currentIndex ? ' is-active' : '');
                dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
                dot.addEventListener('click', () => {
                    currentIndex = i;
                    updateSlider();
                });
                dotsContainer.appendChild(dot);
            }
        }

        function updateSlider() {
            const maxIndex = getMaxIndex();
            if (currentIndex > maxIndex) currentIndex = maxIndex;
            if (currentIndex < 0) currentIndex = 0;

            const gap = 28;
            const slideWidth = slides[0] ? slides[0].getBoundingClientRect().width : 0;
            const offset = currentIndex * (slideWidth + gap);
            track.style.transform = `translateX(-${offset}px)`;

            const dots = dotsContainer.querySelectorAll('.slider-dot');
            dots.forEach((dot, idx) => {
                dot.classList.toggle('is-active', idx === currentIndex);
            });
        }

        prevBtn.addEventListener('click', () => {
            const maxIndex = getMaxIndex();
            currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
            updateSlider();
        });

        nextBtn.addEventListener('click', () => {
            const maxIndex = getMaxIndex();
            currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
            updateSlider();
        });

        window.addEventListener('resize', () => {
            buildDots();
            updateSlider();
        });

        buildDots();
        updateSlider();
    }

    /* ----------------------------------------------------------------------
       6. Contact / Inquiry Form Validation & Feedback
       ---------------------------------------------------------------------- */
    const newsletterForm = document.getElementById('newsletter-form');
    const contactName = document.getElementById('contact-name');
    const contactPhone = document.getElementById('contact-phone');
    const contactEmail = document.getElementById('contact-email');
    const newsletterFeedback = document.getElementById('newsletter-feedback');

    if (newsletterForm && contactName && contactPhone && contactEmail && newsletterFeedback) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        const phoneRegex = /^[0-9+\-\s()]{7,20}$/;

        newsletterForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const nameVal = contactName.value.trim();
            const phoneVal = contactPhone.value.trim();
            const emailVal = contactEmail.value.trim();

            newsletterFeedback.classList.remove('is-error', 'is-success');

            if (!nameVal) {
                newsletterFeedback.textContent = 'Please enter your name.';
                newsletterFeedback.classList.add('is-error');
                contactName.focus();
                return;
            }

            if (!phoneVal || !phoneRegex.test(phoneVal)) {
                newsletterFeedback.textContent = 'Please enter a valid phone number.';
                newsletterFeedback.classList.add('is-error');
                contactPhone.focus();
                return;
            }

            if (!emailVal || !emailRegex.test(emailVal)) {
                newsletterFeedback.textContent = 'Please enter a valid email address (for example, name@example.com).';
                newsletterFeedback.classList.add('is-error');
                contactEmail.focus();
                return;
            }

            newsletterFeedback.textContent = 'Thank you for reaching out to Wayster Life. We will connect with you shortly.';
            newsletterFeedback.classList.add('is-success');
            newsletterForm.reset();
        });
    }

    /* ----------------------------------------------------------------------
       7. Product Quick-View Modal
       ---------------------------------------------------------------------- */
    const modalBackdrop = document.getElementById('product-modal-backdrop');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalImg = document.getElementById('modal-product-img');
    const modalTitle = document.getElementById('modal-product-title');
    const modalPrice = document.getElementById('modal-product-price');
    const modalRating = document.getElementById('modal-product-rating');

    function openProductModal(card) {
        if (!modalBackdrop || !card) return;
        const productName = card.dataset.name || 'Product';
        if (modalImg) {
            modalImg.src = card.dataset.img || '';
            modalImg.alt = productName;
        }
        if (modalTitle) modalTitle.textContent = productName;
        if (modalPrice) modalPrice.textContent = card.dataset.price || '';
        if (modalRating) modalRating.textContent = card.dataset.rating || '';
        modalBackdrop.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    function closeProductModal() {
        if (!modalBackdrop) return;
        modalBackdrop.hidden = true;
        document.body.style.overflow = '';
    }

    document.querySelectorAll('.product-detail-trigger').forEach((trigger) => {
        trigger.addEventListener('click', (event) => {
            event.preventDefault();
            const card = trigger.closest('.product-card');
            openProductModal(card);
        });
    });

    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeProductModal);
    }
    if (modalBackdrop) {
        modalBackdrop.addEventListener('click', (event) => {
            if (event.target === modalBackdrop) closeProductModal();
        });
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modalBackdrop && !modalBackdrop.hidden) {
            closeProductModal();
        }
    });
})();
