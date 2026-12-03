/* ==========================================================================
   WAYSTER LIFE — FRONTEND INTERACTIONS
   ========================================================================== */

(function () {
    'use strict';

    const products = Array.isArray(window.WAYSTER_PRODUCTS) ? window.WAYSTER_PRODUCTS : [];
    const franchises = Array.isArray(window.WAYSTER_FRANCHISES) ? window.WAYSTER_FRANCHISES : [];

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
        header.classList.toggle('is-scrolled', window.scrollY > 24);
    }

    if (header) {
        window.addEventListener('scroll', updateHeaderScroll, { passive: true });
        updateHeaderScroll();
    }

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

    if (mobileToggle) mobileToggle.addEventListener('click', openMobileMenu);
    if (mobileClose) mobileClose.addEventListener('click', closeMobileMenu);
    if (mobileBackdrop) mobileBackdrop.addEventListener('click', closeMobileMenu);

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
        if (!navAnchors.length) return;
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

    const trackedSections = ['#bestsellers', '#brand-story', '#franchise', '#contact']
        .map((id) => ({ id, el: document.querySelector(id) }))
        .filter((item) => item.el);

    if (trackedSections.length > 0) {
        window.addEventListener(
            'scroll',
            () => {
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
            },
            { passive: true }
        );
    }

    /* ----------------------------------------------------------------------
       4. Hero 4-Slide Banner Slider
       ---------------------------------------------------------------------- */
    const heroSlider = document.getElementById('hero-slider');
    if (heroSlider) {
        const heroSlides = Array.from(heroSlider.querySelectorAll('.hero-slide'));
        const heroDots = Array.from(heroSlider.querySelectorAll('.hero-dot'));
        const heroPrev = document.getElementById('hero-prev');
        const heroNext = document.getElementById('hero-next');
        let heroIndex = 0;
        let heroTimer = null;

        function goToHeroSlide(nextIdx) {
            if (!heroSlides.length) return;
            heroIndex = (nextIdx + heroSlides.length) % heroSlides.length;

            heroSlides.forEach((slide, idx) => {
                const active = idx === heroIndex;
                slide.classList.toggle('is-active', active);
                slide.setAttribute('aria-hidden', active ? 'false' : 'true');
            });

            heroDots.forEach((dot, idx) => {
                dot.classList.toggle('is-active', idx === heroIndex);
            });
        }

        function startHeroAutoplay() {
            stopHeroAutoplay();
            heroTimer = window.setInterval(() => {
                goToHeroSlide(heroIndex + 1);
            }, 5500);
        }

        function stopHeroAutoplay() {
            if (heroTimer) {
                window.clearInterval(heroTimer);
                heroTimer = null;
            }
        }

        if (heroPrev) {
            heroPrev.addEventListener('click', () => {
                goToHeroSlide(heroIndex - 1);
                startHeroAutoplay();
            });
        }

        if (heroNext) {
            heroNext.addEventListener('click', () => {
                goToHeroSlide(heroIndex + 1);
                startHeroAutoplay();
            });
        }

        heroDots.forEach((dot) => {
            dot.addEventListener('click', () => {
                const targetSlide = Number(dot.dataset.slide || 0);
                goToHeroSlide(targetSlide);
                startHeroAutoplay();
            });
        });

        heroSlider.addEventListener('mouseenter', stopHeroAutoplay);
        heroSlider.addEventListener('mouseleave', startHeroAutoplay);
        heroSlider.addEventListener('focusin', stopHeroAutoplay);
        heroSlider.addEventListener('focusout', startHeroAutoplay);

        goToHeroSlide(0);
        startHeroAutoplay();
    }

    /* ----------------------------------------------------------------------
       5. Scroll Reveal Animations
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
       6. Reusable Horizontal Card Slider Factory (Testimonials & Franchise)
       ---------------------------------------------------------------------- */
    function initCardSlider({ trackEl, prevBtn, nextBtn, dotsEl, dotClass, gapPx, getVisibleCount, autoplayMs }) {
        if (!trackEl || !prevBtn || !nextBtn || !dotsEl) return;
        const slides = Array.from(trackEl.children);
        if (!slides.length) return;

        let currentIndex = 0;
        let timer = null;

        function getMaxIndex() {
            return Math.max(0, slides.length - getVisibleCount());
        }

        function buildDots() {
            dotsEl.innerHTML = '';
            const totalPositions = getMaxIndex() + 1;
            if (totalPositions <= 1) {
                dotsEl.style.display = 'none';
                return;
            }
            dotsEl.style.display = 'flex';
            for (let i = 0; i < totalPositions; i += 1) {
                const dot = document.createElement('button');
                dot.type = 'button';
                dot.className = dotClass + (i === currentIndex ? ' is-active' : '');
                dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
                dot.addEventListener('click', () => {
                    currentIndex = i;
                    update();
                    restartAutoplay();
                });
                dotsEl.appendChild(dot);
            }
        }

        function update() {
            const maxIndex = getMaxIndex();
            if (currentIndex > maxIndex) currentIndex = maxIndex;
            if (currentIndex < 0) currentIndex = 0;

            const slideWidth = slides[0] ? slides[0].getBoundingClientRect().width : 0;
            const offset = currentIndex * (slideWidth + gapPx);
            trackEl.style.transform = `translateX(-${offset}px)`;

            dotsEl.querySelectorAll('.' + dotClass).forEach((dot, idx) => {
                dot.classList.toggle('is-active', idx === currentIndex);
            });
        }

        function startAutoplay() {
            if (!autoplayMs) return;
            stopAutoplay();
            timer = window.setInterval(() => {
                const maxIndex = getMaxIndex();
                currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
                update();
            }, autoplayMs);
        }

        function stopAutoplay() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        function restartAutoplay() {
            if (autoplayMs) startAutoplay();
        }

        prevBtn.addEventListener('click', () => {
            const maxIndex = getMaxIndex();
            currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
            update();
            restartAutoplay();
        });

        nextBtn.addEventListener('click', () => {
            const maxIndex = getMaxIndex();
            currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
            update();
            restartAutoplay();
        });

        const viewport = trackEl.parentElement;
        if (viewport && autoplayMs) {
            viewport.addEventListener('mouseenter', stopAutoplay);
            viewport.addEventListener('mouseleave', startAutoplay);
        }

        window.addEventListener('resize', () => {
            buildDots();
            update();
        });

        buildDots();
        update();
        startAutoplay();
    }

    initCardSlider({
        trackEl: document.getElementById('testimonial-track'),
        prevBtn: document.getElementById('test-prev'),
        nextBtn: document.getElementById('test-next'),
        dotsEl: document.getElementById('testimonial-dots'),
        dotClass: 'slider-dot',
        gapPx: 28,
        getVisibleCount: () => (window.innerWidth <= 960 ? 1 : 2),
        autoplayMs: 0
    });

    /* ----------------------------------------------------------------------
       7. Franchise Directory (City-Wise Tabs & Image-Free Cards)
       ---------------------------------------------------------------------- */
    const franchiseTabsEl = document.getElementById('franchise-tabs');
    const franchiseGridEl = document.getElementById('franchise-grid');
    const franchiseEmptyEl = document.getElementById('franchise-empty');

    if (franchiseTabsEl && franchiseGridEl) {
        const cities = ['All Locations'];
        franchises.forEach((item) => {
            if (item.city && !cities.includes(item.city)) {
                cities.push(item.city);
            }
        });

        let activeCity = 'All Locations';

        function renderFranchiseCards(city) {
            const list =
                city === 'All Locations'
                    ? franchises
                    : franchises.filter((item) => item.city === city);

            if (!list.length) {
                franchiseGridEl.innerHTML = '';
                if (franchiseEmptyEl) franchiseEmptyEl.hidden = false;
                return;
            }

            if (franchiseEmptyEl) franchiseEmptyEl.hidden = true;
            franchiseGridEl.innerHTML = list
                .map(
                    (item) => `
                <article class="franchise-card" data-franchise-id="${item.id}">
                    <h3 class="franchise-name">${item.locationName}</h3>
                    <div class="franchise-meta-list">
                        <div class="franchise-meta-item">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                <circle cx="12" cy="10" r="3"/>
                            </svg>
                            <span>${item.address}</span>
                        </div>
                        ${
                            item.phone
                                ? `<div class="franchise-meta-item">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                                    </svg>
                                    <a href="tel:${item.phone.replace(/[^+\d]/g, '')}">${item.phone}</a>
                                </div>`
                                : ''
                        }
                        ${
                            item.email
                                ? `<div class="franchise-meta-item">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                                        <polyline points="22,6 12,13 2,6"/>
                                    </svg>
                                    <a href="mailto:${item.email}">${item.email}</a>
                                </div>`
                                : ''
                        }
                    </div>
                </article>`
                )
                .join('');
        }

        function renderFranchiseTabs() {
            franchiseTabsEl.innerHTML = cities
                .map(
                    (city) => `
                <button type="button" class="franchise-tab${city === activeCity ? ' is-active' : ''}" role="tab" aria-selected="${city === activeCity ? 'true' : 'false'}" data-city="${city}">
                    ${city}
                </button>`
                )
                .join('');

            franchiseTabsEl.querySelectorAll('.franchise-tab').forEach((btn) => {
                btn.addEventListener('click', () => {
                    activeCity = btn.dataset.city || 'All Locations';
                    franchiseTabsEl.querySelectorAll('.franchise-tab').forEach((b) => {
                        const isMatch = b === btn;
                        b.classList.toggle('is-active', isMatch);
                        b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
                    });
                    renderFranchiseCards(activeCity);
                });
            });
        }

        renderFranchiseTabs();
        renderFranchiseCards(activeCity);
    }

    /* ----------------------------------------------------------------------
       8. Product Catalog Page Renderer (product.html)
       ---------------------------------------------------------------------- */
    const allProductsGrid = document.getElementById('all-products-grid');
    const catalogFilters = document.getElementById('catalog-filters');

    function renderCatalogProducts(category) {
        if (!allProductsGrid) return;
        const filtered =
            !category || category === 'all'
                ? products
                : products.filter((p) => p.category === category);

        allProductsGrid.innerHTML = filtered
            .map(
                (p) => `
            <article class="product-card" data-slug="${p.slug}" data-name="${p.name}" data-price="${p.price}" data-rating="${p.rating}" data-img="${p.image}">
                <a href="#product-details" class="product-media product-detail-trigger">
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                </a>
                <div class="product-info">
                    <div class="product-meta">
                        <span class="product-rating" aria-label="Rated ${p.rating}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </svg>
                            <span>${p.rating}</span>
                        </span>
                        <span class="product-price">${p.price}</span>
                    </div>
                    <h3 class="product-title">
                        <a href="#product-details" class="product-detail-trigger">${p.name}</a>
                    </h3>
                    <div class="product-actions">
                        <button type="button" class="btn btn-outline btn-sm product-detail-trigger">View Details</button>
                        <a href="purchase.html?product=${encodeURIComponent(p.slug)}" class="btn btn-primary btn-sm">Purchase</a>
                    </div>
                </div>
            </article>`
            )
            .join('');
    }

    if (allProductsGrid) {
        const params = new URLSearchParams(window.location.search);
        const initialCat = params.get('category') || 'all';
        renderCatalogProducts(initialCat);

        if (catalogFilters) {
            const filterBtns = Array.from(catalogFilters.querySelectorAll('.filter-pill'));
            filterBtns.forEach((btn) => {
                btn.classList.toggle('is-active', btn.dataset.category === initialCat);
                btn.addEventListener('click', () => {
                    const selected = btn.dataset.category || 'all';
                    filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
                    renderCatalogProducts(selected);
                });
            });
        }
    } else if (products.length > 0) {
        // Sync static homepage product cards from shared WAYSTER_PRODUCTS data
        document.querySelectorAll('.product-card[data-slug]').forEach((card) => {
            const match = products.find((p) => p.slug === card.dataset.slug);
            if (!match) return;
            card.dataset.name = match.name;
            card.dataset.price = match.price;
            card.dataset.rating = match.rating;
            card.dataset.img = match.image;

            const imgEl = card.querySelector('.product-media img');
            const titleEl = card.querySelector('.product-title a');
            const priceEl = card.querySelector('.product-price');
            const ratingEl = card.querySelector('.product-rating span');
            const purchaseLink = card.querySelector('.product-actions a.btn-primary');

            if (imgEl) {
                imgEl.src = match.image;
                imgEl.alt = match.name;
            }
            if (titleEl) titleEl.textContent = match.name;
            if (priceEl) priceEl.textContent = match.price;
            if (ratingEl) ratingEl.textContent = match.rating;
            if (purchaseLink) purchaseLink.href = `purchase.html?product=${encodeURIComponent(match.slug)}`;
        });
    }

    /* ----------------------------------------------------------------------
       9. Product Quick-View Modal (index.html & product.html)
       ---------------------------------------------------------------------- */
    const modalBackdrop = document.getElementById('product-modal-backdrop');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalImg = document.getElementById('modal-product-img');
    const modalTitle = document.getElementById('modal-product-title');
    const modalPrice = document.getElementById('modal-product-price');
    const modalRating = document.getElementById('modal-product-rating');
    const modalDesc = document.getElementById('modal-product-desc');
    const modalPurchaseBtn = document.getElementById('modal-purchase-btn');

    function openProductModal(card) {
        if (!modalBackdrop || !card) return;
        const slug = card.dataset.slug || '';
        const catalogMatch = products.find((p) => p.slug === slug);
        const productName = (catalogMatch && catalogMatch.name) || card.dataset.name || 'Product';
        const productPrice = (catalogMatch && catalogMatch.price) || card.dataset.price || '';
        const productRating = (catalogMatch && catalogMatch.rating) || card.dataset.rating || '';
        const productImg = (catalogMatch && catalogMatch.image) || card.dataset.img || '';
        const productDescription =
            (catalogMatch && catalogMatch.description) ||
            'Crafted with pure botanical ingredients to support your everyday herbal wellness routine.';

        if (modalImg) {
            modalImg.src = productImg;
            modalImg.alt = productName;
        }
        if (modalTitle) modalTitle.textContent = productName;
        if (modalPrice) modalPrice.textContent = productPrice;
        if (modalRating) modalRating.textContent = productRating;
        if (modalDesc) modalDesc.textContent = productDescription;
        if (modalPurchaseBtn) {
            modalPurchaseBtn.href = slug ? `purchase.html?product=${encodeURIComponent(slug)}` : 'purchase.html';
        }

        modalBackdrop.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    function closeProductModal() {
        if (!modalBackdrop) return;
        modalBackdrop.hidden = true;
        document.body.style.overflow = '';
    }

    document.addEventListener('click', (event) => {
        const trigger = event.target.closest('.product-detail-trigger');
        if (!trigger) return;
        event.preventDefault();
        const card = trigger.closest('.product-card');
        openProductModal(card);
    });

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeProductModal);
    if (modalBackdrop) {
        modalBackdrop.addEventListener('click', (event) => {
            if (event.target === modalBackdrop) closeProductModal();
        });
    }

    /* ----------------------------------------------------------------------
       10. Stay Connected Contact Form Validation (index.html)
       ---------------------------------------------------------------------- */
    const newsletterForm = document.getElementById('newsletter-form');
    const contactName = document.getElementById('contact-name');
    const contactPhone = document.getElementById('contact-phone');
    const contactEmail = document.getElementById('contact-email');
    const newsletterFeedback = document.getElementById('newsletter-feedback');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneRegex = /^[0-9+\-\s()]{7,20}$/;

    if (newsletterForm && contactName && contactPhone && contactEmail && newsletterFeedback) {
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

            newsletterFeedback.textContent =
                'Thank you for reaching out to Wayster Life. We will connect with you shortly.';
            newsletterFeedback.classList.add('is-success');
            newsletterForm.reset();
        });
    }

    /* ----------------------------------------------------------------------
       11. Purchase Page Product Details + Registration Form Logic (purchase.html)
       ---------------------------------------------------------------------- */
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        const productCardBox = document.getElementById('purchase-product-card');
        const productEmptyBox = document.getElementById('purchase-product-empty');
        const productImgEl = document.getElementById('purchase-product-img');
        const productCatEl = document.getElementById('purchase-product-category');
        const productNameEl = document.getElementById('purchase-product-name');
        const productDescEl = document.getElementById('purchase-product-desc');
        const productPriceEl = document.getElementById('purchase-product-price');

        const urlParams = new URLSearchParams(window.location.search);
        const requestedSlug = urlParams.get('product');
        const selectedProduct = requestedSlug ? products.find((p) => p.slug === requestedSlug) : null;

        if (selectedProduct && productCardBox) {
            if (productImgEl) {
                productImgEl.src = selectedProduct.image;
                productImgEl.alt = selectedProduct.name;
            }
            if (productCatEl) productCatEl.textContent = selectedProduct.category;
            if (productNameEl) productNameEl.textContent = selectedProduct.name;
            if (productDescEl) productDescEl.textContent = selectedProduct.description;
            if (productPriceEl) productPriceEl.textContent = selectedProduct.price;
            productCardBox.hidden = false;
            if (productEmptyBox) productEmptyBox.hidden = true;
        } else {
            if (productCardBox) productCardBox.hidden = true;
            if (productEmptyBox) productEmptyBox.hidden = false;
        }

        const refInput = document.getElementById('reg-ref-id');
        const fullNameInput = document.getElementById('reg-name');
        const phoneInput = document.getElementById('reg-phone');
        const emailInput = document.getElementById('reg-email');
        const aadhaarInput = document.getElementById('reg-aadhaar');
        const panInput = document.getElementById('reg-pan');
        const nomineeInput = document.getElementById('reg-nominee');
        const relationInput = document.getElementById('reg-relation');
        const bankAcInput = document.getElementById('reg-bank-ac');
        const ifscInput = document.getElementById('reg-ifsc');
        const bankNameInput = document.getElementById('reg-bank-name');
        const passwordInput = document.getElementById('reg-password');
        const confirmPasswordInput = document.getElementById('reg-confirm-password');
        const statusBox = document.getElementById('purchase-status');

        registerForm.querySelectorAll('.password-toggle-btn').forEach((toggleBtn) => {
            toggleBtn.addEventListener('click', () => {
                const targetId = toggleBtn.getAttribute('data-target');
                const input = targetId ? document.getElementById(targetId) : null;
                if (!input) return;

                const isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                toggleBtn.setAttribute('aria-pressed', String(isPassword));
                toggleBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');

                const eyeOff = toggleBtn.querySelector('.icon-eye-off');
                const eye = toggleBtn.querySelector('.icon-eye');
                if (eyeOff) eyeOff.hidden = isPassword;
                if (eye) eye.hidden = !isPassword;
            });
        });

        function showRegisterStatus(message, type) {
            if (!statusBox) return;
            statusBox.textContent = message;
            statusBox.className = `purchase-status ${type}`;
            statusBox.hidden = false;
        }

        registerForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const refVal = refInput.value.trim();
            const nameVal = fullNameInput.value.trim();
            const phoneVal = phoneInput.value.trim();
            const emailVal = emailInput.value.trim();
            const aadhaarVal = aadhaarInput.value.trim();
            const panVal = panInput.value.trim().toUpperCase();
            const ifscVal = ifscInput.value.trim().toUpperCase();
            const passVal = passwordInput.value;
            const confirmPassVal = confirmPasswordInput.value;
            const digitsCount = phoneVal.replace(/\D/g, '').length;

            if (!refVal) {
                showRegisterStatus('Please enter a valid Ref. ID.', 'is-error');
                refInput.focus();
                return;
            }

            if (!nameVal) {
                showRegisterStatus('Please enter your Name.', 'is-error');
                fullNameInput.focus();
                return;
            }

            if (!phoneVal || !phoneRegex.test(phoneVal) || digitsCount < 10) {
                showRegisterStatus('Please enter a valid 10-digit Phone No.', 'is-error');
                phoneInput.focus();
                return;
            }

            if (!emailVal || !emailRegex.test(emailVal)) {
                showRegisterStatus('Please enter a valid Email address.', 'is-error');
                emailInput.focus();
                return;
            }

            if (aadhaarVal && !/^\d{12}$/.test(aadhaarVal)) {
                showRegisterStatus('Please enter a valid 12-digit Aadhaar No.', 'is-error');
                aadhaarInput.focus();
                return;
            }

            if (panVal && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panVal)) {
                showRegisterStatus('Please enter a valid PAN No. (e.g. ABCDE1234F).', 'is-error');
                panInput.focus();
                return;
            }

            if (ifscVal && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscVal)) {
                showRegisterStatus('Please enter a valid 11-character IFSC Code (e.g. SBIN0001234).', 'is-error');
                ifscInput.focus();
                return;
            }

            if (!passVal || passVal.length < 6) {
                showRegisterStatus('Please enter a New Password (at least 6 characters).', 'is-error');
                passwordInput.focus();
                return;
            }

            if (passVal !== confirmPassVal) {
                showRegisterStatus('Passwords do not match. Please retype your password.', 'is-error');
                confirmPasswordInput.focus();
                return;
            }

            const registrationPayload = {
                selectedProduct: selectedProduct
                    ? {
                          id: selectedProduct.id,
                          slug: selectedProduct.slug,
                          name: selectedProduct.name,
                          price: selectedProduct.price
                      }
                    : null,
                refId: refVal,
                fullName: nameVal,
                phone: phoneVal,
                email: emailVal,
                aadhaarNo: aadhaarVal,
                panNo: panVal,
                nominee: nomineeInput.value.trim(),
                relation: relationInput.value.trim(),
                bankAccount: bankAcInput.value.trim(),
                ifscCode: ifscVal,
                bankName: bankNameInput.value.trim(),
                password: passVal
            };

            void registrationPayload;
            showRegisterStatus(
                'All registration details validated. Connect your backend registration endpoint to complete account creation.',
                'is-success'
            );
        });
    }

    /* ----------------------------------------------------------------------
       12. Global Escape Key Handling
       ---------------------------------------------------------------------- */
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
            closeMobileMenu();
        }
        if (modalBackdrop && !modalBackdrop.hidden) {
            closeProductModal();
        }
    });
})();
