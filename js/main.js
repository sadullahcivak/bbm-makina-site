document.addEventListener('DOMContentLoaded', () => {
    // Configurable Whatsapp Number (e.g. +90 5XX XXX XX XX)
    const WHATSAPP_NUMBER = '905060514213'; // Replace with real phone number

    // --- 0. i18n Language Support ---
    let currentLang = localStorage.getItem('site_lang') || 'tr';
    const langSelect = document.getElementById('lang-select');
    
    if (langSelect) {
        langSelect.value = currentLang;
        langSelect.addEventListener('change', (e) => {
            setLanguage(e.target.value);
        });
    }

    function setLanguage(lang) {
        currentLang = lang;
        localStorage.setItem('site_lang', lang);
        
        // Update document lang and dir
        document.documentElement.lang = lang;
        if (lang === 'ar') {
            document.documentElement.dir = 'rtl';
        } else {
            document.documentElement.dir = 'ltr';
        }

        // Translate static elements
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[key] && translations[key][lang]) {
                el.textContent = translations[key][lang];
            }
        });

        // Re-render products to apply language
        renderProducts(document.querySelector('.tab-btn.active').getAttribute('data-filter'));
    }

    // --- 1. Header Scroll Effect ---
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- 2. Mobile Menu Toggle ---
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (menuToggle && navMenu) {
        const compactNavigation = window.matchMedia('(max-width: 1200px)');
        const setMenuOpen = (open) => {
            const expanded = open && compactNavigation.matches;
            navMenu.classList.toggle('active', expanded);
            document.body.classList.toggle('menu-open', expanded);
            menuToggle.setAttribute('aria-expanded', String(expanded));
            navMenu.inert = compactNavigation.matches && !expanded;
            const spans = menuToggle.querySelectorAll('span');
            spans[0].style.transform = expanded ? 'rotate(45deg) translate(5px, 6px)' : 'none';
            spans[1].style.opacity = expanded ? '0' : '1';
            spans[2].style.transform = expanded ? 'rotate(-45deg) translate(6px, -7px)' : 'none';
        };
        setMenuOpen(false);
        compactNavigation.addEventListener('change', () => setMenuOpen(false));
        menuToggle.addEventListener('click', () => {
            setMenuOpen(!navMenu.classList.contains('active'));
        });
        navMenu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => setMenuOpen(false));
        });
        document.addEventListener('keydown', (event) => {
            if (!navMenu.classList.contains('active')) return;
            if (event.key === 'Escape') {
                setMenuOpen(false);
                menuToggle.focus();
            } else if (event.key === 'Tab') {
                const focusable = [menuToggle, ...navMenu.querySelectorAll('a[href], select')];
                const index = focusable.indexOf(document.activeElement);
                if (event.shiftKey && index <= 0) {
                    event.preventDefault();
                    focusable[focusable.length - 1].focus();
                } else if (!event.shiftKey && (index === focusable.length - 1 || index < 0)) {
                    event.preventDefault();
                    menuToggle.focus();
                }
            }
        });
    }

    // --- 3. Products Catalog Mock Data & Tab Filtering ---
    const sectionLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
    const updateActiveSection = () => {
        let activeLink = sectionLinks[0];
        const offset = (header?.offsetHeight || 80) + 40;
        sectionLinks.forEach(link => {
            const section = document.querySelector(link.getAttribute('href'));
            if (section && section.getBoundingClientRect().top <= offset) activeLink = link;
        });
        sectionLinks.forEach(link => {
            const active = link === activeLink;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    };
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    updateActiveSection();

    const productsData = [
        { id: 'kolekfor-1', category: 'kolekfor', image: 'assets/kollektor-imalati.jpg' },
        { id: 'konsol-1',  category: 'talaşli',  image: 'assets/pano-ayagi-tekli.jpg' },
        { id: 'konsol-2',  category: 'talaşli',  image: 'assets/pano-ayagi-ciftli.jpg' },
        { id: 'sase-1', category: 'sase', image: 'assets/sase-katalog.png' },
        { id: 'nipel-1',   category: 'baglanti', image: 'assets/urun_1_pro.jpg' },
        { id: 'flanş-2',   category: 'baglanti', image: 'assets/urun_4_pro.jpg' },
        { id: 'flanş-1',   category: 'baglanti', image: 'assets/urun_2_pro.jpg' }
    ];

    const tabButtons = document.querySelectorAll('.tab-btn');
    const productsGrid = document.getElementById('products-grid');

    // Function to render products
    function renderProducts(categoryFilter = 'all') {
        if (!productsGrid) return;
        
        productsGrid.innerHTML = '';
        
        const filtered = categoryFilter === 'all' 
            ? productsData 
            : productsData.filter(p => p.category === categoryFilter);
            
        filtered.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            card.setAttribute('data-category', product.category);
            
            // Get translation for this product
            const translatedProduct = productsDataTranslations[product.id];
            const title = translatedProduct.title[currentLang];
            const desc = translatedProduct.desc[currentLang];
            const detailBtnText = translations['product_btn_detail'][currentLang] || "Detayları Gör";
            const categoryKey = product.category === 'talaşli' ? 'tab_talasli' : `tab_${product.category}`;
            const categoryBadge = translations[categoryKey] ? translations[categoryKey][currentLang] : product.category;

            card.innerHTML = `
                <div class="product-image">
                    <img src="${product.image}" alt="${title}">
                    <span class="product-badge">${categoryBadge}</span>
                </div>
                <div class="product-info">
                    <h3 class="product-title">${title}</h3>
                    <p class="product-desc">${desc}</p>
                    ${currentLang === 'tr' ? `<a href="/${({kolekfor:'kollektor-imalati', 'talaşli':'pano-ayagi-imalati', sase:'sase-imalati', baglanti:'nipel-imalati'})[product.category]}/">Teknik bilgiler ve imalat detayları</a>` : ''}
                    <div class="product-actions">
                        <button class="product-btn-detail" data-id="${product.id}">${detailBtnText}</button>
                        <a href="#" class="product-btn-whatsapp" data-title="${title}">
                            <i class="fab fa-whatsapp"></i> WhatsApp
                        </a>
                    </div>
                </div>
            `;
            productsGrid.appendChild(card);
        });

        bindWhatsAppLinks();
        bindDetailButtons();
    }

    // Tab click filtering
    tabButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const category = btn.getAttribute('data-filter');
            renderProducts(category);
        });
    });

    document.querySelectorAll('[data-product-filter]').forEach(link => {
        link.addEventListener('click', () => {
            const category = link.getAttribute('data-product-filter');
            const tab = Array.from(tabButtons).find(btn => btn.getAttribute('data-filter') === category);
            if (tab) tab.click();
        });
    });

    // --- 4. Modal Window Logic ---
    const modal = document.getElementById('product-modal');
    const modalClose = document.getElementById('modal-close');
    const modalOverlay = document.getElementById('modal-overlay');

    function openModal(productId) {
        const product = productsData.find(p => p.id === productId);
        if (!product || !modal) return;

        const translatedProduct = productsDataTranslations[productId];
        const title = translatedProduct.title[currentLang];
        const desc = translatedProduct.desc[currentLang];
        const specs = translatedProduct.specs[currentLang];

        // Fill modal details
        document.getElementById('modal-img').src = product.image;
        document.getElementById('modal-img').alt = title;
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-desc').textContent = desc;

        // Fill specs
        const specsList = document.getElementById('modal-specs-list');
        specsList.innerHTML = '';
        
        for (const [key, val] of Object.entries(specs)) {
            const specItem = document.createElement('div');
            specItem.className = 'spec-item';
            specItem.innerHTML = `
                <span class="spec-label">${key}</span>
                <span class="spec-value">${val}</span>
            `;
            specsList.appendChild(specItem);
        }

        // Configure Modal WhatsApp Button
        const modalWhatsappBtn = document.getElementById('modal-whatsapp-btn');
        if (modalWhatsappBtn) {
            let message = '';
            if (currentLang === 'tr') message = `Merhaba BBM Makina, imalatını yaptığınız "${title}" ürünü hakkında bilgi/teklif almak istiyorum.`;
            else if (currentLang === 'en') message = `Hello BBM Makina, I would like to get information/offer about the "${title}" product you manufacture.`;
            else if (currentLang === 'de') message = `Hallo BBM Makina, ich möchte Informationen/Angebote zu dem von Ihnen hergestellten Produkt "${title}" erhalten.`;
            else if (currentLang === 'ar') message = `مرحبًا بي بي إم ماكينا، أود الحصول على معلومات/عرض حول المنتج "${title}" الذي تقوم بتصنيعه.`;
            
            modalWhatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
        }

        modal.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock background scroll
    }

    function closeModal() {
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = 'auto'; // Unlock scroll
        }
    }

    function bindDetailButtons() {
        const detailBtns = document.querySelectorAll('.product-btn-detail');
        detailBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                openModal(id);
            });
        });
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);
    
    // Close modal on ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // --- 5. WhatsApp Link Dynamic Generation ---
    function bindWhatsAppLinks() {
        const whatsappLinks = document.querySelectorAll('.product-btn-whatsapp');
        whatsappLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const title = link.getAttribute('data-title');
                
                let message = '';
                if (currentLang === 'tr') message = `Merhaba BBM Makina, imalatını yaptığınız "${title}" ürünü hakkında bilgi/teklif almak istiyorum.`;
                else if (currentLang === 'en') message = `Hello BBM Makina, I would like to get information/offer about the "${title}" product you manufacture.`;
                else if (currentLang === 'de') message = `Hallo BBM Makina, ich möchte Informationen/Angebote zu dem von Ihnen hergestellten Produkt "${title}" erhalten.`;
                else if (currentLang === 'ar') message = `مرحبًا بي بي إم ماكينا، أود الحصول على معلومات/عرض حول المنتج "${title}" الذي تقوم بتصنيعه.`;
                
                window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
            });
        });
    }

    // Configure general WhatsApp buttons (hero, CTA, floating button)
    const generalWhatsAppLinks = document.querySelectorAll('[data-whatsapp-general]');
    generalWhatsAppLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            let message = '';
            if (currentLang === 'tr') message = 'Merhaba BBM Makina, hidrofor ve pompa parçaları imalatınız hakkında görüşmek istiyorum.';
            else if (currentLang === 'en') message = 'Hello BBM Makina, I would like to discuss your booster and pump parts manufacturing.';
            else if (currentLang === 'de') message = 'Hallo BBM Makina, ich möchte über Ihre Herstellung von Hauswasserwerks- und Pumpenteilen sprechen.';
            else if (currentLang === 'ar') message = 'مرحبًا بي بي إم ماكينا، أود مناقشة تصنيع قطع غيار المعزز والمضخة.';

            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
        });
    });

    // Initialize Language (this will also call renderProducts)
    setLanguage(currentLang);
});
