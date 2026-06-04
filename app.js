document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       STICKY HEADER SCROLL SENSING
       ========================================================================== */
    const header = document.getElementById('main-header');
    
    const handleHeaderScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleHeaderScroll);
    handleHeaderScroll(); // Run immediately on load in case of preset scroll position

    /* ==========================================================================
       MOBILE NAVIGATION TRIGGER
       ========================================================================== */
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.querySelector('.navigation-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = mobileMenuBtn.querySelector('i');
            if (navMenu.classList.contains('active')) {
                icon.className = 'fa-solid fa-xmark';
            } else {
                icon.className = 'fa-solid fa-bars-staggered';
            }
        });

        // Close menu on navigation link clicks
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                mobileMenuBtn.querySelector('i').className = 'fa-solid fa-bars-staggered';
            });
        });
    }

    /* ==========================================================================
       GALLERY DYNAMIC FILTERING ENGINE
       ========================================================================== */
    const filterTabs = document.querySelectorAll('.filter-tab');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Update active state in tabs
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const selectedFilter = tab.getAttribute('data-filter');
            
            galleryItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                
                // Slide out and hide non-matching items
                if (selectedFilter === 'all' || itemCategory === selectedFilter) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 50);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.9)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 400); // Sync with CSS transition
                }
            });
        });
    });

    /* ==========================================================================
       IMMERSIVE FULL-SCREEN LIGHTBOX MODAL
       ========================================================================== */
    const lightbox = document.getElementById('media-lightbox');
    const lightboxClose = document.getElementById('lightbox-close-btn');
    const mediaContainer = document.getElementById('lightbox-media-container');
    const metaCat = document.getElementById('lightbox-meta-cat');
    const metaTitle = document.getElementById('lightbox-meta-title');
    const metaDesc = document.getElementById('lightbox-meta-desc');
    
    // Open Lightbox Event Trigger
    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const mediaType = item.getAttribute('data-media-type');
            const mediaUrl = item.getAttribute('data-media-url');
            const title = item.getAttribute('data-title');
            const desc = item.getAttribute('data-desc');
            const category = item.getAttribute('data-category').toUpperCase();
            
            // Empty existing contents
            mediaContainer.innerHTML = '';
            
            // Build dynamic display nodes
            if (mediaType === 'video') {
                const videoNode = document.createElement('video');
                videoNode.setAttribute('controls', '');
                videoNode.setAttribute('autoplay', '');
                videoNode.setAttribute('loop', '');
                
                const sourceNode = document.createElement('source');
                sourceNode.setAttribute('src', mediaUrl);
                sourceNode.setAttribute('type', 'video/mp4');
                
                videoNode.appendChild(sourceNode);
                mediaContainer.appendChild(videoNode);
            } else {
                const imgNode = document.createElement('img');
                imgNode.setAttribute('src', mediaUrl);
                imgNode.setAttribute('alt', title);
                mediaContainer.appendChild(imgNode);
            }
            
            // Inject textual metadata detail
            metaCat.textContent = category === 'PORTRAITS' ? 'PORTRAITS & FASHION' : category.replace('-', ' ');
            metaTitle.textContent = title;
            metaDesc.textContent = desc;
            
            // Activate modal overlay
            lightbox.classList.add('active');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden'; // Stop background scrolling
        });
    });
    
    // Close Lightbox operation
    const closeLightboxModal = () => {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = 'auto'; // Re-enable background scrolling
        
        // Clean out media node to pause audio/video players
        setTimeout(() => {
            mediaContainer.innerHTML = '';
        }, 500);
    };
    
    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightboxModal);
    }
    
    // Clicking outside media container closes lightbox
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox || e.target.classList.contains('lightbox-content-wrapper')) {
                closeLightboxModal();
            }
        });
    }

    // Keyboard support: Escape closes modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightboxModal();
        }
    });

    /* ==========================================================================
       SERVICES AUTOMATIC FORM SELECTION
       ========================================================================== */
    const serviceCtaBtns = document.querySelectorAll('.service-cta');
    const formServiceSelect = document.getElementById('form-service');
    
    serviceCtaBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const requestedService = btn.getAttribute('data-service');
            
            if (formServiceSelect) {
                // Auto-map buttons to drop-down values
                if (requestedService.includes('Cinematography')) {
                    formServiceSelect.value = 'cinematography';
                } else if (requestedService.includes('Portraits')) {
                    formServiceSelect.value = 'portraits';
                } else if (requestedService.includes('Campaign')) {
                    formServiceSelect.value = 'campaign';
                }
            }
        });
    });

    /* ==========================================================================
       FORM VALIDATION & CONFIRMATION TOAST
       ========================================================================== */
    const inquiryForm = document.getElementById('booking-inquiry-form');
    const successToast = document.getElementById('success-toast');
    const toastCloseBtn = document.getElementById('toast-close-btn');
    
    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Pause direct transmission to simulate backend success
            
            const submitBtn = document.getElementById('form-submit-btn');
            const originalBtnText = submitBtn.innerHTML;
            
            // Set loading spinner state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="btn-text">TRANSMITTING...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
            
            setTimeout(() => {
                // Return button to original state
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
                
                // Reset form values
                inquiryForm.reset();
                
                // Open confirmation notification card
                if (successToast) {
                    successToast.classList.add('show');
                    successToast.setAttribute('aria-hidden', 'false');
                    
                    // Auto fade out toast alert after 5 seconds
                    setTimeout(() => {
                        closeToast();
                    }, 5000);
                }
            }, 1200); // Simulate network roundtrip latency
        });
    }
    
    const closeToast = () => {
        if (successToast) {
            successToast.classList.remove('show');
            successToast.setAttribute('aria-hidden', 'true');
        }
    };
    
    if (toastCloseBtn) {
        toastCloseBtn.addEventListener('click', closeToast);
    }

    /* ==========================================================================
       SCROLL-TRIGGERED FADE ENHANCEMENTS (INTERSECTION OBSERVER)
       ========================================================================== */
    const animScrollElements = document.querySelectorAll('.gallery-item, .timeline-item, .service-card, .skills-box, .contact-form-box');
    
    const observerOptions = {
        root: null, // browser viewport
        threshold: 0.1, // trigger when 10% visible
        rootMargin: '0px 0px -50px 0px' // offset target trigger bottom edge
    };
    
    const elementRevealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target); // Reveal once
            }
        });
    };
    
    const scrollObserver = new IntersectionObserver(elementRevealCallback, observerOptions);
    
    animScrollElements.forEach(el => {
        // Pre-configure initial transition styles programmatically
        el.style.opacity = '0';
        el.style.transform = 'translateY(25px)';
        el.style.transition = 'opacity 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        
        scrollObserver.observe(el);
    });

    // Smooth navigation link highlighting on scroll
    const sections = document.querySelectorAll('section');
    const headerLinks = document.querySelectorAll('.nav-link');
    
    window.addEventListener('scroll', () => {
        let currentSectionId = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            
            if (window.scrollY >= (sectionTop - 200)) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        headerLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });

});
