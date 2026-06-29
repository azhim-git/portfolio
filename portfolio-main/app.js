document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       STICKY HEADER SCROLL SENSING
       ========================================================================== */
    const header = document.getElementById('main-header');
    
    let headerScrollPending = false;
    const handleHeaderScroll = () => {
        if (header) {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
        headerScrollPending = false;
    };
    
    window.addEventListener('scroll', () => {
        if (!headerScrollPending) {
            window.requestAnimationFrame(handleHeaderScroll);
            headerScrollPending = true;
        }
    });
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
    
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Update active state in tabs
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const selectedFilter = tab.getAttribute('data-filter');
            
            // Query all items dynamically to include user-uploaded works
            const currentGalleryItems = document.querySelectorAll('.gallery-item');
            
            currentGalleryItems.forEach(item => {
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
    const worksGrid = document.getElementById('works-grid');
    
    // Open Lightbox Event Trigger (via Event Delegation)
    if (worksGrid) {
        worksGrid.addEventListener('click', (e) => {
            // Delete button check
            const deleteBtn = e.target.closest('.delete-btn-circle');
            if (deleteBtn) {
                e.stopPropagation();
                const item = deleteBtn.closest('.gallery-item');
                if (item) {
                    const itemTitle = item.getAttribute('data-title');
                    if (confirm(`Are you sure you want to delete "${itemTitle}" from your portfolio?`)) {
                        deleteCustomWork(item);
                    }
                }
                return;
            }

            const item = e.target.closest('.gallery-item');
            if (!item) return;
            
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
            } else if (mediaType === 'carousel') {
                const slides = item.querySelectorAll('.card-carousel-slides img');
                let urls = [];
                if (slides.length > 0) {
                    urls = Array.from(slides).map(img => img.getAttribute('src'));
                } else {
                    const urlsStr = item.getAttribute('data-media-urls') || '';
                    urls = urlsStr.split(',').filter(u => u);
                }
                
                if (urls.length > 0) {
                    let currentSlideIndex = 0;
                    
                    const carouselWrapper = document.createElement('div');
                    carouselWrapper.className = 'lightbox-carousel-wrapper';
                    
                    const imgNode = document.createElement('img');
                    imgNode.setAttribute('src', urls[currentSlideIndex]);
                    imgNode.setAttribute('alt', title);
                    
                    const prevBtn = document.createElement('button');
                    prevBtn.className = 'lightbox-carousel-btn prev-btn';
                    prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
                    prevBtn.setAttribute('aria-label', 'Previous Image');
                    
                    const nextBtn = document.createElement('button');
                    nextBtn.className = 'lightbox-carousel-btn next-btn';
                    nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
                    nextBtn.setAttribute('aria-label', 'Next Image');
                    
                    const dotsContainer = document.createElement('div');
                    dotsContainer.className = 'lightbox-carousel-dots';
                    
                    urls.forEach((url, i) => {
                        const dot = document.createElement('span');
                        dot.className = `lightbox-dot ${i === 0 ? 'active' : ''}`;
                        dot.addEventListener('click', (e) => {
                            e.stopPropagation();
                            changeSlide(i);
                        });
                        dotsContainer.appendChild(dot);
                    });
                    
                    const changeSlide = (index) => {
                        currentSlideIndex = index;
                        imgNode.style.opacity = '0';
                        setTimeout(() => {
                            imgNode.setAttribute('src', urls[currentSlideIndex]);
                            imgNode.style.opacity = '1';
                        }, 150);
                        
                        const dots = dotsContainer.querySelectorAll('.lightbox-dot');
                        dots.forEach((dot, idx) => {
                            if (idx === currentSlideIndex) {
                                dot.classList.add('active');
                            } else {
                                dot.classList.remove('active');
                            }
                        });
                    };
                    
                    prevBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        let newIdx = currentSlideIndex - 1;
                        if (newIdx < 0) newIdx = urls.length - 1;
                        changeSlide(newIdx);
                    });
                    
                    nextBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        let newIdx = currentSlideIndex + 1;
                        if (newIdx >= urls.length) newIdx = 0;
                        changeSlide(newIdx);
                    });
                    
                    const keyHandler = (e) => {
                        if (e.key === 'ArrowLeft') {
                            prevBtn.click();
                        } else if (e.key === 'ArrowRight') {
                            nextBtn.click();
                        }
                    };
                    document.addEventListener('keydown', keyHandler);
                    
                    const cleanupListener = () => {
                        document.removeEventListener('keydown', keyHandler);
                        lightboxClose.removeEventListener('click', cleanupListener);
                        lightbox.removeEventListener('click', cleanupListener);
                    };
                    lightboxClose.addEventListener('click', cleanupListener);
                    lightbox.addEventListener('click', (e) => {
                        if (e.target === lightbox || e.target.classList.contains('lightbox-content-wrapper')) {
                            cleanupListener();
                        }
                    });
                    
                    carouselWrapper.appendChild(prevBtn);
                    carouselWrapper.appendChild(imgNode);
                    carouselWrapper.appendChild(nextBtn);
                    carouselWrapper.appendChild(dotsContainer);
                    mediaContainer.appendChild(carouselWrapper);
                }
            } else {
                const imgNode = document.createElement('img');
                let finalUrl = mediaUrl;
                if (mediaUrl && !mediaUrl.startsWith('http') && !mediaUrl.startsWith('/') && !mediaUrl.startsWith('data:')) {
                    const cardImg = item.querySelector('.card-img');
                    if (cardImg) {
                        finalUrl = cardImg.getAttribute('src');
                    }
                }
                imgNode.setAttribute('src', finalUrl || mediaUrl);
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
    }
    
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


    const albumCtaBtns = document.querySelectorAll('.album-cta');
    albumCtaBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const requestedPackage = btn.getAttribute('data-package');
            const formServiceSelect = document.getElementById('form-service');
            
            if (formServiceSelect) {
                formServiceSelect.value = 'album';
            }
            
            const messageTextArea = document.getElementById('form-message');
            if (messageTextArea) {
                messageTextArea.value = `Hi Shutter Time, I'm interested in reserving a slot for the "${requestedPackage}". Please share details on sheet qualities and design templates.`;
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
            e.preventDefault(); // Stop standard redirect
            
            const submitBtn = document.getElementById('form-submit-btn');
            const originalBtnText = submitBtn.innerHTML;
            
            // Set loading spinner state
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="btn-text">TRANSMITTING...</span> <i class="fa-solid fa-spinner fa-spin"></i>';
            
            const formData = new FormData(inquiryForm);
            const data = {};
            formData.forEach((value, key) => {
                data[key] = value;
            });
            
            fetch('https://formsubmit.co/ajax/azhimashadullah5@gmail.com', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(data)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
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
            })
            .catch(error => {
                console.error('Submission error:', error);
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
                alert('There was an error sending your inquiry. Please try again or email azhimashadullah5@gmail.com.');
            });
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
    const animScrollElements = document.querySelectorAll('.gallery-item, .timeline-item, .service-card, .skills-box, .contact-form-box, .album-card, .album-meta-box, .about-visual');
    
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
        el.style.transform = 'translateY(15px)';
        el.style.transition = 'opacity 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        
        scrollObserver.observe(el);
    });

    // Smooth navigation link highlighting using IntersectionObserver (prevents layout thrashing)
    const sections = document.querySelectorAll('section');
    const headerLinks = document.querySelectorAll('.nav-link');
    
    const activeSectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                headerLinks.forEach(link => {
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    } else {
                        link.classList.remove('active');
                    }
                });
            }
        });
    }, {
        rootMargin: '-15% 0px -65% 0px',
        threshold: 0
    });

    sections.forEach(section => {
        activeSectionObserver.observe(section);
    });

    /* ==========================================================================
       DYNAMIC CUSTOM WORKS & LOCALSTORAGE LOGIC
       ========================================================================== */
    const uploadModal = document.getElementById('upload-work-modal');
    const uploadModalTrigger = document.getElementById('upload-modal-trigger');
    const uploadModalCloseBtn = document.getElementById('upload-modal-close-btn');
    const uploadWorkForm = document.getElementById('upload-work-form');
    const uploadMediaType = document.getElementById('upload-media-type');
    const fileUploadGroup = document.getElementById('file-upload-group');
    const urlUploadGroup = document.getElementById('url-upload-group');
    const uploadFile = document.getElementById('upload-file');
    const uploadUrl = document.getElementById('upload-url');
    
    // Toggle form inputs based on media type
    if (uploadMediaType) {
        uploadMediaType.addEventListener('change', () => {
            if (uploadMediaType.value === 'image') {
                fileUploadGroup.style.display = 'block';
                uploadFile.setAttribute('required', 'required');
                urlUploadGroup.style.display = 'none';
                uploadUrl.removeAttribute('required');
                uploadUrl.value = '';
            } else {
                fileUploadGroup.style.display = 'none';
                uploadFile.removeAttribute('required');
                uploadFile.value = '';
                urlUploadGroup.style.display = 'block';
                uploadUrl.setAttribute('required', 'required');
            }
        });
    }

    // Modal Visibility triggers
    if (uploadModalTrigger && uploadModal) {
        uploadModalTrigger.addEventListener('click', () => {
            uploadModal.classList.add('active');
            uploadModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        });
    }

    const closeUploadModal = () => {
        if (uploadModal) {
            uploadModal.classList.remove('active');
            uploadModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = 'auto';
            if (uploadWorkForm) uploadWorkForm.reset();
            // Reset fields visibility
            if (fileUploadGroup) fileUploadGroup.style.display = 'block';
            if (urlUploadGroup) urlUploadGroup.style.display = 'none';
        }
    };

    if (uploadModalCloseBtn) {
        uploadModalCloseBtn.addEventListener('click', closeUploadModal);
    }

    if (uploadModal) {
        uploadModal.addEventListener('click', (e) => {
            if (e.target === uploadModal || e.target.classList.contains('upload-modal-content-wrapper')) {
                closeUploadModal();
            }
        });
    }

    // Render item card to grid
    const renderWorkCard = (work, append = false) => {
        const grid = document.getElementById('works-grid');
        if (!grid) return;

        const itemDiv = document.createElement('div');
        itemDiv.className = 'gallery-item';
        itemDiv.setAttribute('data-id', work.id);
        itemDiv.setAttribute('data-category', work.category);
        itemDiv.setAttribute('data-media-type', work.mediaType);
        itemDiv.setAttribute('data-media-url', work.mediaUrl);
        itemDiv.setAttribute('data-title', work.title);
        itemDiv.setAttribute('data-desc', work.desc);

        // Pre-configure animation starting styles for intersection observer
        itemDiv.style.opacity = '0';
        itemDiv.style.transform = 'translateY(25px)';
        itemDiv.style.transition = 'opacity 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)';

        let categoryLabel = work.category.toUpperCase();
        if (categoryLabel === 'PORTRAITS') categoryLabel = 'PORTRAITS & FASHION';
        else if (categoryLabel === 'PROMOS') categoryLabel = 'BRAND PROMOS';

        const actionIconClass = work.mediaType === 'video' ? 'fa-play' : 'fa-expand';
        const actionCircleClass = work.mediaType === 'video' ? 'play-btn-circle' : 'view-btn-circle';

        itemDiv.innerHTML = `
            <div class="card-inner">
                <img loading="lazy" src="${work.mediaType === 'video' ? 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?q=80&w=800' : work.mediaUrl}" alt="${work.title}" class="card-img">
                <span class="delete-btn-circle" title="Delete work"><i class="fa-solid fa-trash"></i></span>
                <div class="card-overlay">
                    <div class="card-meta">
                        <span class="card-category">${categoryLabel}</span>
                        <h3 class="card-title">${work.title}</h3>
                    </div>
                    <span class="${actionCircleClass}"><i class="fa-solid ${actionIconClass}"></i></span>
                </div>
            </div>
        `;

        if (append) {
            grid.appendChild(itemDiv);
        } else {
            grid.insertBefore(itemDiv, grid.firstChild);
        }

        // Set opacity to 1 immediately since the user is viewing the grid when uploading
        setTimeout(() => {
            itemDiv.style.opacity = '1';
            itemDiv.style.transform = 'translateY(0)';
        }, 100);
    };

    // Load custom works from localStorage on startup
    const loadCustomWorks = () => {
        const customWorks = JSON.parse(localStorage.getItem('portfolio_custom_works') || '[]');
        // Load in reverse order to keep them in order of upload (newest first)
        customWorks.reverse().forEach(work => {
            renderWorkCard(work, false); 
        });
    };

    // Save dynamic work
    const saveCustomWork = (work) => {
        const customWorks = JSON.parse(localStorage.getItem('portfolio_custom_works') || '[]');
        customWorks.unshift(work); // Add to the front
        localStorage.setItem('portfolio_custom_works', JSON.stringify(customWorks));
    };

    // Delete dynamic work
    const deleteCustomWork = (itemElement) => {
        const workId = itemElement.getAttribute('data-id');
        let customWorks = JSON.parse(localStorage.getItem('portfolio_custom_works') || '[]');
        customWorks = customWorks.filter(w => w.id !== workId);
        localStorage.setItem('portfolio_custom_works', JSON.stringify(customWorks));

        // Slide out item and delete from DOM
        itemElement.style.opacity = '0';
        itemElement.style.transform = 'scale(0.9)';
        setTimeout(() => {
            itemElement.remove();
        }, 400);

        // Show Toast
        showToastNotification("Work Removed", "The selected item was deleted from your portfolio.");
    };

    // Helper to trigger success toast
    const showToastNotification = (title, desc) => {
        const successToast = document.getElementById('success-toast');
        if (successToast) {
            const toastTitle = successToast.querySelector('.toast-title');
            const toastDesc = successToast.querySelector('.toast-desc');
            if (toastTitle) toastTitle.textContent = title;
            if (toastDesc) toastDesc.textContent = desc;

            successToast.classList.add('show');
            successToast.setAttribute('aria-hidden', 'false');
            setTimeout(() => {
                successToast.classList.remove('show');
                successToast.setAttribute('aria-hidden', 'true');
            }, 5000);
        }
    };

    // Handle Upload form submission
    if (uploadWorkForm) {
        uploadWorkForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('upload-submit-btn');
            const originalBtnText = submitBtn.innerHTML;

            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="btn-text">SAVING WORK...</span> <i class="fa-solid fa-spinner fa-spin"></i>';

            const title = document.getElementById('upload-title').value;
            const category = document.getElementById('upload-category').value;
            const mediaType = uploadMediaType.value;
            const desc = document.getElementById('upload-desc').value;
            const id = 'work_' + Date.now();

            const processAndSave = (mediaUrl) => {
                const newWork = { id, title, category, mediaType, mediaUrl, desc };
                
                // Add to local storage
                saveCustomWork(newWork);
                
                // Render on screen
                renderWorkCard(newWork, false);
                
                // Close modal and show success toast
                closeUploadModal();
                showToastNotification("Work Added Successfully", `"${title}" has been published to your portfolio.`);
                
                // Reset submit button
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
            };

            if (mediaType === 'image' && uploadFile.files.length > 0) {
                const file = uploadFile.files[0];
                const reader = new FileReader();
                reader.onload = (event) => {
                    processAndSave(event.target.result);
                };
                reader.readAsDataURL(file);
            } else {
                const url = uploadUrl.value;
                processAndSave(url);
            }
        });
    }

    /* ==========================================================================
       GRID CARD CAROUSEL HOVER CYCLING
       ========================================================================== */
    const setupCardCarousels = () => {
        const worksGrid = document.getElementById('works-grid');
        if (!worksGrid) return;
        
        let cycleInterval = null;
        
        worksGrid.addEventListener('mouseenter', (e) => {
            const item = e.target.closest('.gallery-item[data-media-type="carousel"]');
            if (!item) return;
            
            const images = item.querySelectorAll('.card-carousel-slides img');
            const dots = item.querySelectorAll('.card-carousel-nav .nav-dot');
            if (images.length <= 1) return;
            
            let currentIndex = 0;
            
            const cycleImages = () => {
                images[currentIndex].classList.remove('active');
                if (dots.length > currentIndex) dots[currentIndex].classList.remove('active');
                
                currentIndex = (currentIndex + 1) % images.length;
                
                images[currentIndex].classList.add('active');
                if (dots.length > currentIndex) dots[currentIndex].classList.add('active');
            };
            
            if (cycleInterval) clearInterval(cycleInterval);
            cycleInterval = setInterval(cycleImages, 1500); 
        }, true);
        
        worksGrid.addEventListener('mouseleave', (e) => {
            const item = e.target.closest('.gallery-item[data-media-type="carousel"]');
            if (!item) return;
            
            if (cycleInterval) {
                clearInterval(cycleInterval);
                cycleInterval = null;
            }
            
            const images = item.querySelectorAll('.card-carousel-slides img');
            const dots = item.querySelectorAll('.card-carousel-nav .nav-dot');
            
            images.forEach((img, idx) => {
                if (idx === 0) img.classList.add('active');
                else img.classList.remove('active');
            });
            
            dots.forEach((dot, idx) => {
                if (idx === 0) dot.classList.add('active');
                else dot.classList.remove('active');
            });
        }, true);
    };

    /* ==========================================================================
       GRID VIDEO PERFORMANCE ENGINE
       ========================================================================== */
    const setupVideoPerformance = () => {
        const worksGrid = document.getElementById('works-grid');
        if (!worksGrid) return;

        // Play/pause on hover (Desktop)
        worksGrid.addEventListener('mouseenter', (e) => {
            const item = e.target.closest('.gallery-item[data-media-type="video"]');
            if (!item) return;
            const video = item.querySelector('video');
            if (video) {
                video.preload = 'auto';
                video.play().catch(err => {});
            }
        }, true);

        worksGrid.addEventListener('mouseleave', (e) => {
            const item = e.target.closest('.gallery-item[data-media-type="video"]');
            if (!item) return;
            const video = item.querySelector('video');
            if (video) {
                video.pause();
                video.currentTime = 0;
            }
        }, true);

        // IntersectionObserver (Mobile fallback & offscreen safety)
        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const video = entry.target;
                if (!entry.isIntersecting) {
                    video.pause();
                }
            });
        }, { threshold: 0.1 });

        const videos = document.querySelectorAll('.gallery-grid video');
        videos.forEach(video => {
            videoObserver.observe(video);
        });
    };

    // Initialize carousels
    setupCardCarousels();

    // Initialize video performance features
    setupVideoPerformance();

    // Initialize custom works
    loadCustomWorks();

});
