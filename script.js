// Hero Section Slideshow
// const heroBgImages = [
//     "images/YAPAY ZEKA YAPILAN/1-KONUT/15-İSTANBUL BAĞCILAR HARUN YILDIZ KONUT/1.jpg",
//     "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/1.jpg",
//     "images/YAPAY ZEKA YAPILAN/5-SİTE/7-EMLAK KONUT ÜMRANİYE/1.jpg",
//     "images/YAPAY ZEKA YAPILAN/6-BUNGALOW/18-BUNGALOW TEKİRDAĞ/1.jpg",
//     "images/YAPAY ZEKA YAPILAN/2.jpg",
//     "images/YAPAY ZEKA YAPILAN/4.jpg"
// ];

const heroBgImages = [
    // "images/ana_ekran_döngüsü/1.jpg",
    // "images/ana_ekran_döngüsü/2.jpg",
    "images/ana_ekran_döngüsü/2.jpg",
    "images/ana_ekran_döngüsü/1.jpg",
    "images/ana_ekran_döngüsü/3.jpg",
    // "images/ana_ekran_döngüsü/6.jpg",
    // "images/ana_ekran_döngüsü/7.png",
    "images/ana_ekran_döngüsü/4.jpg",
    // "images/ana_ekran_döngüsü/9.png",
    "images/ana_ekran_döngüsü/5.jpg",
    "images/ana_ekran_döngüsü/6.jpg",
    // "images/ana_ekran_döngüsü/12.png"
];

let currentBgIndex = 0;
let heroSlideshowTimer = null;
let homeSlideshowStarted = false;
const heroBgPreloads = [];
let isTransitioning = false;

const loadingMessages = [
    "Temeller atılıyor…",
    "Planlar açılıyor…",
    "Kesitler çiziliyor…",
    "Işık içeri alınıyor…",
    "Strüktür yükseliyor…"
];

let loadingMessageIndex = 0;
let loadingInterval = null;

function isMobile() {
    return window.innerWidth < 768;
}

function preloadHeroBgImages() {
    if (heroBgPreloads.length > 0 || heroBgImages.length === 0) {
        return Promise.resolve();
    }

    return new Promise((resolve) => {
        const numToPreload = isMobile() ? 2 : heroBgImages.length;
        let loadedCount = 0;

        const checkComplete = () => {
            loadedCount += 1;
            if (loadedCount >= numToPreload) {
                resolve();
            }
        };

        for (let i = 0; i < numToPreload; i++) {
            const src = heroBgImages[i];
            const url = resolveAssetUrl(src);
            const img = new Image();
            img.onload = checkComplete;
            img.onerror = checkComplete;
            img.src = url;
            heroBgPreloads[i] = img;
        }
    });
}

function updateLoadingMessage() {
    const messageEl = document.getElementById('loadingMessage');
    if (!messageEl) return;
    messageEl.textContent = loadingMessages[loadingMessageIndex];
}

function startLoadingMessages() {
    const overlay = document.getElementById('pageLoadingOverlay');
    if (!overlay) return;

    overlay.classList.remove('hidden');
    loadingMessageIndex = 0;
    updateLoadingMessage();

    loadingInterval = setInterval(() => {
        loadingMessageIndex = (loadingMessageIndex + 1) % loadingMessages.length;
        updateLoadingMessage();
    }, 1200);
}

function hideLoadingOverlay() {
    const overlay = document.getElementById('pageLoadingOverlay');
    if (!overlay) return;

    overlay.classList.add('hidden');
    overlay.setAttribute('aria-hidden', 'true');

    if (loadingInterval) {
        clearInterval(loadingInterval);
        loadingInterval = null;
    }

    setTimeout(() => {
        overlay.style.display = 'none';
    }, 450);
}

function resolveAssetUrl(relativePath) {
    const trimmed = relativePath.replace(/^\/+/, '');
    const encodedPath = trimmed.split('/').map(encodeURIComponent).join('/');
    try {
        return new URL(encodedPath, document.baseURI).href;
    } catch (e) {
        return encodedPath;
    }
}

function applyHomeBg(index) {
    const el = document.getElementById('homeSlideshowBg');
    if (!el) return;
    
    const n = heroBgImages.length;
    currentBgIndex = ((index % n) + n) % n;
    const url = resolveAssetUrl(heroBgImages[currentBgIndex]);
    
    // Use a crossfade effect with two layers
    const bgLayer = el.querySelector('.bg-layer-main') || createBgLayer(el, 'main');
    const bgLayerNext = el.querySelector('.bg-layer-next') || createBgLayer(el, 'next');
    
    // Check if this is the first image load (bgLayer has no image yet)
    const isFirstLoad = !bgLayer.style.backgroundImage || bgLayer.style.backgroundImage === '';
    
    if (isFirstLoad) {
        // First load: set image directly on main layer without transition
        bgLayer.style.backgroundImage = 'url(' + JSON.stringify(url) + ')';
        bgLayer.style.opacity = '1';
        // Add Ken Burns animation
        bgLayer.classList.add('active');
    } else {
        // Subsequent loads: crossfade transition
        if (isTransitioning) {
            return;
        }

        isTransitioning = true;
        updateHeroNavButtons(true);

        // Remove Ken Burns animation from main layer
        bgLayer.classList.remove('active');
        
        // Set the new image on the next layer
        bgLayerNext.style.backgroundImage = 'url(' + JSON.stringify(url) + ')';
        
        // Force reflow to ensure smooth transition
        void bgLayerNext.offsetHeight;
        
        // Crossfade: fade out main, fade in next
        bgLayerNext.style.transition = 'opacity 1.2s cubic-bezier(0.4, 0.0, 0.2, 1)';
        bgLayer.style.transition = 'opacity 1.2s cubic-bezier(0.4, 0.0, 0.2, 1)';
        bgLayer.style.opacity = '0';
        bgLayerNext.style.opacity = '1';
        
        // After transition completes, swap layers
        setTimeout(() => {
            bgLayer.style.transition = 'none';
            bgLayerNext.style.transition = 'none';
            bgLayer.style.backgroundImage = 'url(' + JSON.stringify(url) + ')';
            bgLayer.style.opacity = '1';
            bgLayerNext.style.opacity = '0';
            // Add Ken Burns animation to the now-visible layer
            bgLayer.classList.add('active');
            isTransitioning = false;
            updateHeroNavButtons(false);
        }, 1200);
    }
}

function createBgLayer(container, type) {
    const layer = document.createElement('div');
    layer.className = `bg-layer bg-layer-${type}`;
    layer.style.backgroundSize = 'cover';
    layer.style.backgroundPosition = 'center';
    layer.style.backgroundRepeat = 'no-repeat';
    layer.style.opacity = '0';
    
    container.appendChild(layer);
    return layer;
}

function updateHeroNavButtons(disabled) {
    const prevBtn = document.getElementById('homeHeroPrevBtn');
    const nextBtn = document.getElementById('homeHeroNextBtn');

    if (prevBtn) {
        prevBtn.disabled = disabled;
        prevBtn.setAttribute('aria-disabled', disabled ? 'true' : 'false');
    }
    if (nextBtn) {
        nextBtn.disabled = disabled;
        nextBtn.setAttribute('aria-disabled', disabled ? 'true' : 'false');
    }
}

function clearHomeSlideshowTimer() {
    if (heroSlideshowTimer) {
        clearTimeout(heroSlideshowTimer);
        heroSlideshowTimer = null;
    }
}

function scheduleHomeSlideshowTick() {
    clearHomeSlideshowTimer();
    if (!document.getElementById('homeSlideshowBg')) return;
    heroSlideshowTimer = setTimeout(function homeSlideTick() {
        applyHomeBg(currentBgIndex + 1);
        // 6s Ken Burns + 1.2s crossfade + 0.8s buffer = 8s per slide
        heroSlideshowTimer = setTimeout(homeSlideTick, 8000);
    }, 8000);
}

function startHeroSlideshow() {
    if (!document.getElementById('homeSlideshowBg') || heroBgImages.length === 0) return;

    startLoadingMessages();
    preloadHeroBgImages().then(() => {
        applyHomeBg(currentBgIndex);
        scheduleHomeSlideshowTick();
        hideLoadingOverlay();
    });
}

function ensureHomeSlideshow() {
    if (homeSlideshowStarted || !document.getElementById('homeSlideshowBg')) return;
    homeSlideshowStarted = true;
    startHeroSlideshow();
}

function stepHomeBg(delta) {
    if (!document.getElementById('homeSlideshowBg') || isTransitioning) return;
    applyHomeBg(currentBgIndex + delta);
    scheduleHomeSlideshowTick();
}

// Project Data with all projects and their images
const projectsData = [
    {
        name: "Deliballı Konut",
        category: "gorsel-konut",
        images: [
            "images/YAPAY ZEKA YAPILAN/1-KONUT/1-DELİBALLI/7.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/1-DELİBALLI/6.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/1-DELİBALLI/8.jpg"
        ]
    },
    {
        name: "İstanbul Bağcılar Harun Yıldız Konut",
        category: "gorsel-konut",
        images: [
            "images/YAPAY ZEKA YAPILAN/1-KONUT/15-İSTANBUL BAĞCILAR HARUN YILDIZ KONUT/2.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/15-İSTANBUL BAĞCILAR HARUN YILDIZ KONUT/3.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/15-İSTANBUL BAĞCILAR HARUN YILDIZ KONUT/1.jpg"
        ]
    },
    {
        name: "İzmir Karşıyaka Nezih Kuru Konut",
        category: "gorsel-konut",
        images: [
            "images/YAPAY ZEKA YAPILAN/1-KONUT/21-İZMİR KARŞIYAKA NEZİH KURU KONUT/1.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/21-İZMİR KARŞIYAKA NEZİH KURU KONUT/2.jpg"
        ]
    },
    {
        name: "Said Bey Restoran",
        category: "gorsel-ticaret",
        images: [
            "images/YAPAY ZEKA YAPILAN/16-SAİD BEY RESTORAN/1.jpg",
            "images/YAPAY ZEKA YAPILAN/16-SAİD BEY RESTORAN/2.jpg",
            "images/YAPAY ZEKA YAPILAN/16-SAİD BEY RESTORAN/3.jpg",
            "images/YAPAY ZEKA YAPILAN/16-SAİD BEY RESTORAN/4.jpg"
        ]
    },
    {
        name: "Kuran Kursu",
        category: "gorsel-diniyapilar",
        images: [
            "images/YAPAY ZEKA YAPILAN/2-KURAN KURSU/3.jpeg",
            "images/YAPAY ZEKA YAPILAN/2-KURAN KURSU/4.jpeg",
            "images/YAPAY ZEKA YAPILAN/2-KURAN KURSU/2.jpeg",
            "images/YAPAY ZEKA YAPILAN/2-KURAN KURSU/5.jpeg",
            "images/YAPAY ZEKA YAPILAN/2-KURAN KURSU/1.jpg"
        ]
    },
    {
        name: "Esenler AVM",
        category: "gorsel-ticaret",
        images: [
            "images/YAPAY ZEKA YAPILAN/2-TİCARET/4-ESENLER AVM/1.jpg",
            "images/YAPAY ZEKA YAPILAN/2-TİCARET/4-ESENLER AVM/2.jpg"
        ]
    },
    {
        name: "Esenler Shell Benzin İstasyonu",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN/3-AKARYAKIT İSTASYONU/3-ESENLER SHELL BENZİN İSTASYONU/1.jpg",
            "images/YAPAY ZEKA YAPILAN/3-AKARYAKIT İSTASYONU/3-ESENLER SHELL BENZİN İSTASYONU/2.jpg"
        ]
    },
    {
        name: "Bungalov Tekirdağ 1",
        category: "gorsel-bungalov",
        images: [
            "images/YAPAY ZEKA YAPILAN/6-BUNGALOW/18-BUNGALOW TEKİRDAĞ/1.jpg",
            "images/YAPAY ZEKA YAPILAN/6-BUNGALOW/18-BUNGALOW TEKİRDAĞ/2.jpg"
        ]
    },
    {
        name: "Bungalov Tekirdağ 2",
        category: "gorsel-bungalov",
        images: [
            "images/YAPAY ZEKA YAPILAN/6-BUNGALOW/19-BUNGALOW TEKİRDAĞ 2/1.jpg",
            "images/YAPAY ZEKA YAPILAN/6-BUNGALOW/19-BUNGALOW TEKİRDAĞ 2/2.jpg"
        ]
    },
    {
        name: "İzmir Urla Er Yaman Evleri",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/6.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/2.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/3.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/5.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/4.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/1.jpg"
        ]
    },
    {
        name: "Karaburun Villa Tekno İnşaat",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/5.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/2.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/6.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/3.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/4.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/8.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/7.jpg"
        ]
    },
    {
        name: "Villa 1",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/8-VİLLA 1/1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/8-VİLLA 1/2.jpg"
        ]
    },
    {
        name: "ODTİM İnşaat Sasali Villa Paradise",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/12-ODTİM İNŞAAT SASALI VİLLA PARADİSE/2.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/12-ODTİM İNŞAAT SASALI VİLLA PARADİSE/1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/12-ODTİM İNŞAAT SASALI VİLLA PARADİSE/3.jpg"
        ]
    },
    {
        name: "Yapıcıoğlu İnşaat Nazilli",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/13-YAPICIOĞLU İNŞAAT NAZİLLİ/1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/13-YAPICIOĞLU İNŞAAT NAZİLLİ/2.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/13-YAPICIOĞLU İNŞAAT NAZİLLİ/3.jpg"
        ]
    },
    {
        name: "Villa 2",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/9-VİLLA 2/3.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/9-VİLLA 2/4.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/9-VİLLA 2/1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/9-VİLLA 2/2.jpg"
        ]
    },
    {
        name: "Manisa Alaşehir Camii",
        category: "gorsel-diniyapilar",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/CAMİ/MANİSA ALAŞEHİR CAMİİ/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/CAMİ/MANİSA ALAŞEHİR CAMİİ/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/CAMİ/MANİSA ALAŞEHİR CAMİİ/3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/CAMİ/MANİSA ALAŞEHİR CAMİİ/4.jpg",
            "images/YAPAY ZEKA YAPILAN 2/CAMİ/MANİSA ALAŞEHİR CAMİİ/5.jpg"
        ]
    },
    {
        name: "Antalya Havalimanı Petrol Ofisi",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ANTALYA HAVALİMANI PETROL OFİSİ/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ANTALYA HAVALİMANI PETROL OFİSİ/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ANTALYA HAVALİMANI PETROL OFİSİ/3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ANTALYA HAVALİMANI PETROL OFİSİ/4.jpg"
        ]
    },
    {
        name: "Başakşehir Bayhas Petrol",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/BAŞAKŞEHİR BAYHAS PETROL/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/BAŞAKŞEHİR BAYHAS PETROL/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/BAŞAKŞEHİR BAYHAS PETROL/3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/BAŞAKŞEHİR BAYHAS PETROL/4.jpg"
        ]
    },
    {
        name: "Esenyurt Silyon Shell Petrol",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ESENYURT SİLYON SHELL PETROL/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ESENYURT SİLYON SHELL PETROL/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ESENYURT SİLYON SHELL PETROL/3.jpg"
        ]
    },
    {
        name: "Malkara Total Enerji",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/MALKARA TOTAL ENERJİ/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/MALKARA TOTAL ENERJİ/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/MALKARA TOTAL ENERJİ/3.jpg"
        ]
    },
    {
        name: "Tuzla İSSO Petrol",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA İSSO PETROL/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA İSSO PETROL/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA İSSO PETROL/3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA İSSO PETROL/4.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA İSSO PETROL/5.jpg"
        ]
    },
    {
        name: "Tuzla Ziyade",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA ZİYADE/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA ZİYADE/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA ZİYADE/3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA ZİYADE/4.jpg"
        ]
    },
    {
        name: "Vega",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/VEGA/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/VEGA/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/VEGA/3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/VEGA/4.jpg"
        ]
    },
    {
        name: "Arıcı Konut",
        category: "gorsel-konut",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/KONUT/ARICI/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/KONUT/ARICI/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/KONUT/ARICI/3.jpg"
        ]
    },
    {
        name: "Kadıköy Auto Showroom",
        category: "gorsel-otogaleri",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/KADIKÖY AUTO SHOWROOM/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/KADIKÖY AUTO SHOWROOM/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/KADIKÖY AUTO SHOWROOM/3.jpg"
        ]
    },
    {
        name: "Tuğçe Ecem B Blok",
        category: "gorsel-otogaleri",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/TUĞÇE ECEM B BLOK/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/TUĞÇE ECEM B BLOK/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/TUĞÇE ECEM B BLOK/3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/TUĞÇE ECEM B BLOK/4.jpg"
        ]
    },
    {
        name: "Villa 12",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 12/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 12/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 12/3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 12/4.jpg"
        ]
    },
    {
        name: "Villa 13",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 13/1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 13/2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 13/3.jpg"
        ]
    },
    {
        name: "İzmir Karşıyaka Rezidans",
        category: "gorsel-site",
        images: [
            "images/YAPAY ZEKA YAPILAN/5-SİTE/22-İZMİR KARŞIYAKA REZİDANS/1.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/22-İZMİR KARŞIYAKA REZİDANS/2.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/22-İZMİR KARŞIYAKA REZİDANS/3.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/22-İZMİR KARŞIYAKA REZİDANS/4.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/22-İZMİR KARŞIYAKA REZİDANS/5.jpg"
        ]
    },
    {
        name: "Sultangazı Kentsel Dönüşüm",
        category: "gorsel-site",
        images: [
            "images/YAPAY ZEKA YAPILAN/5-SİTE/23-SULTANGAZİ KENTSEL DÖNÜŞÜM/1.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/23-SULTANGAZİ KENTSEL DÖNÜŞÜM/2.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/23-SULTANGAZİ KENTSEL DÖNÜŞÜM/3.jpg"
        ]
    },
    {
        name: "Emlak Konut Küçük Çekmece",
        category: "gorsel-site",
        images: [
            "images/YAPAY ZEKA YAPILAN/5-SİTE/5-EMLAK KONUT KÜÇÜK ÇEKMECE/2.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/5-EMLAK KONUT KÜÇÜK ÇEKMECE/3.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/5-EMLAK KONUT KÜÇÜK ÇEKMECE/1.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/5-EMLAK KONUT KÜÇÜK ÇEKMECE/4.jpg"
        ]
    },
    {
        name: "Emlak Konut Maraş 25 Bina",
        category: "gorsel-site",
        images: [
            "images/YAPAY ZEKA YAPILAN/5-SİTE/6-EMLAK KONUT MARAŞ 25 BİNA/1.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/6-EMLAK KONUT MARAŞ 25 BİNA/2.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/6-EMLAK KONUT MARAŞ 25 BİNA/3.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/6-EMLAK KONUT MARAŞ 25 BİNA/4.jpg"
        ]
    },
    {
        name: "Emlak Konut Ümraniye",
        category: "gorsel-site",
        images: [
            "images/YAPAY ZEKA YAPILAN/5-SİTE/7-EMLAK KONUT ÜMRANİYE/1.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/7-EMLAK KONUT ÜMRANİYE/2.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/7-EMLAK KONUT ÜMRANİYE/3.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/7-EMLAK KONUT ÜMRANİYE/4.jpg"
        ]
    },
    {
        name: "Ümraniye Konut",
        category: "mimarlik-konut",
        images: [
            "images/mimarlik/umraniye/1.jpg",
            "images/mimarlik/umraniye/2.jpg",
            "images/mimarlik/umraniye/3.jpg",
            "images/mimarlik/umraniye/4.jpg",
            "images/mimarlik/umraniye/5.jpg",
            "images/mimarlik/umraniye/6.jpg",
            "images/mimarlik/umraniye/7.jpg"
        ]
    },
    {
        name: "1491780 EKB",
        category: "enerji",
        images: ["images/ekb/1.jpg"]
    },
    {
        name: "Amerikan Hastanesi EKB",
        category: "enerji",
        images: ["images/ekb/2.jpg"]
    },
    {
        name: "Arketon EKB",
        category: "enerji",
        images: ["images/ekb/3.jpg"]
    },
    {
        name: "Ersoy Bina Yatırım EKB",
        category: "enerji",
        images: ["images/ekb/4.jpg"]
    },
    {
        name: "Medeniyет EKB Güneş Enerjili",
        category: "enerji",
        images: ["images/ekb/6.jpg"]
    },
    {
        name: "Okul EKB",
        category: "enerji",
        images: ["images/ekb/7.jpg"]
    },
    {
        name: "Onur Petrol B Blok EKB",
        category: "enerji",
        images: ["images/ekb/8.jpg"]
    },
    {
        name: "OPET Aygaz Ankara EKB",
        category: "enerji",
        images: ["images/ekb/9.jpg"]
    },
    {
        name: "TSK AVM EKB",
        category: "enerji",
        images: ["images/ekb/10.jpg"]
    },
    {
        name: "İDL Otel EKB",
        category: "enerji",
        images: ["images/ekb/5.jpg"]
    },
    {
        name: "Bakırköy Konut",
        category: "mimarlik-konut",
        images: [
            "images/mimarlik/bakirkoy/1.jpg",
            "images/mimarlik/bakirkoy/2.jpg",
            "images/mimarlik/bakirkoy/3.jpg"
        ]
    },
    {
        name: "Akustik Proje 1",
        category: "akustik",
        images: ["images/akustik/1.jpg"]
    },
    {
        name: "Akustik Proje 2",
        category: "akustik",
        images: ["images/akustik/2.jpg"]
    },
    {
        name: "Akustik Proje 3",
        category: "akustik",
        images: ["images/akustik/3.png"]
    },
    {
        name: "Akustik Proje 4",
        category: "akustik",
        images: ["images/akustik/4.jpg"]
    },
    {
        name: "Akustik Proje 5",
        category: "akustik",
        images: ["images/akustik/5.jpg"]
    },
    {
        name: "Akustik Proje 6",
        category: "akustik",
        images: ["images/akustik/6.jpg"]
    },
    // İç Mimarlık - Konut Projects
    {
        name: "Bina Girişi",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/bina girişi/1.jpg",
            "images/ic_mimari/konut/bina girişi/2.jpg"
        ]
    },
    {
        name: "Çamaşır Odası",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/çamaşır odası/1.jpg",
            "images/ic_mimari/konut/çamaşır odası/2.jpg",
            "images/ic_mimari/konut/çamaşır odası/3.jpg",
            "images/ic_mimari/konut/çamaşır odası/4.jpg"
        ]
    },
    {
        name: "Çocuk Odası",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/çocuk odası/1.jpg",
            "images/ic_mimari/konut/çocuk odası/2.jpg",
            "images/ic_mimari/konut/çocuk odası/3.jpg",
            "images/ic_mimari/konut/çocuk odası/4.jpg",
            "images/ic_mimari/konut/çocuk odası/5.jpg",
            "images/ic_mimari/konut/çocuk odası/6.jpg",
            "images/ic_mimari/konut/çocuk odası/7.jpg"
        ]
    },
    {
        name: "Giyinme Odası",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/giyinme odası/1.jpg",
            "images/ic_mimari/konut/giyinme odası/2.jpg",
            "images/ic_mimari/konut/giyinme odası/3.jpg",
            "images/ic_mimari/konut/giyinme odası/4.jpg"
        ]
    },
    {
        name: "Konut Banyo",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/konut banyo/1.jpg",
            "images/ic_mimari/konut/konut banyo/2.jpg",
            "images/ic_mimari/konut/konut banyo/3.jpg"
        ]
    },
    {
        name: "Konut İçi Havuz",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/konut içi havuz/1.jpg",
            "images/ic_mimari/konut/konut içi havuz/2.jpg",
            "images/ic_mimari/konut/konut içi havuz/4.jpg",
            "images/ic_mimari/konut/konut içi havuz/3.jpg",
            "images/ic_mimari/konut/konut içi havuz/5.jpg",
            "images/ic_mimari/konut/konut içi havuz/6.jpg",
            "images/ic_mimari/konut/konut içi havuz/8.jpg",
            "images/ic_mimari/konut/konut içi havuz/7.jpg",
            "images/ic_mimari/konut/konut içi havuz/10.jpg",
            "images/ic_mimari/konut/konut içi havuz/9.jpg",
            "images/ic_mimari/konut/konut içi havuz/11.jpg",
            "images/ic_mimari/konut/konut içi havuz/12.jpg",
            "images/ic_mimari/konut/konut içi havuz/13.jpeg"
        ]
    },
    {
        name: "Konut WC",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/konut wc/1.jpg",
            "images/ic_mimari/konut/konut wc/2.jpg"
        ]
    },
    {
        name: "Mutfak",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/mutfak/1.jpg",
            "images/ic_mimari/konut/mutfak/2.jpg",
            "images/ic_mimari/konut/mutfak/3.jpg",
            "images/ic_mimari/konut/mutfak/4.jpg",
            "images/ic_mimari/konut/mutfak/5.jpg"
        ]
    },
    {
        name: "Salon",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/salon/1.jpg",
            "images/ic_mimari/konut/salon/2.jpg",
            "images/ic_mimari/konut/salon/3.jpg",
            "images/ic_mimari/konut/salon/4.jpg",
            "images/ic_mimari/konut/salon/5.jpg"
        ]
    },
    {
        name: "Salon 2",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/salon 2/1.jpg",
            "images/ic_mimari/konut/salon 2/2.jpg",
            "images/ic_mimari/konut/salon 2/3.jpg",
            "images/ic_mimari/konut/salon 2/4.jpg",
            "images/ic_mimari/konut/salon 2/5.jpg"
        ]
    },
    {
        name: "Salon Mutfak",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/salon mutfak/1.jpg",
            "images/ic_mimari/konut/salon mutfak/2.jpg",
            "images/ic_mimari/konut/salon mutfak/3.jpg",
            "images/ic_mimari/konut/salon mutfak/4.jpg"
        ]
    },
    {
        name: "Teras",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/teras/1.jpg",
            "images/ic_mimari/konut/teras/2.jpg",
            "images/ic_mimari/konut/teras/3.jpg",
            "images/ic_mimari/konut/teras/4.jpg",
            "images/ic_mimari/konut/teras/5.jpg",
            "images/ic_mimari/konut/teras/6.jpg",
            "images/ic_mimari/konut/teras/10.jpg",
            "images/ic_mimari/konut/teras/7.jpg",
            "images/ic_mimari/konut/teras/8.jpg",
            "images/ic_mimari/konut/teras/9.jpg",
            "images/ic_mimari/konut/teras/11.jpg"
        ]
    },
    {
        name: "Ulugöl Villa Salon Mutfak",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/ulugöl villa salon mutfak/1.jpg",
            "images/ic_mimari/konut/ulugöl villa salon mutfak/2.jpg",
            "images/ic_mimari/konut/ulugöl villa salon mutfak/3.jpg",
            "images/ic_mimari/konut/ulugöl villa salon mutfak/4.jpg",
            "images/ic_mimari/konut/ulugöl villa salon mutfak/5.jpg",
            "images/ic_mimari/konut/ulugöl villa salon mutfak/6.jpg"
        ]
    },
    {
        name: "Yatak Odası",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/yatak odası/1.jpg",
            "images/ic_mimari/konut/yatak odası/2.jpg",
            "images/ic_mimari/konut/yatak odası/3.jpg",
            "images/ic_mimari/konut/yatak odası/4.jpg",
            "images/ic_mimari/konut/yatak odası/5.jpg"
        ]
    },
    // İç Mimarlık - Otel Projects
    {
        name: "Butik Otel",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/butik otel/1.jpg",
            "images/ic_mimari/otel/butik otel/2.jpg",
            "images/ic_mimari/otel/butik otel/3.jpg",
            "images/ic_mimari/otel/butik otel/4.jpg",
            "images/ic_mimari/otel/butik otel/5.jpg",
            "images/ic_mimari/otel/butik otel/6.jpg"
        ]
    },
    {
        name: "Ortak WC",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/ortak wc/1.jpg",
            "images/ic_mimari/otel/ortak wc/2.jpg",
            "images/ic_mimari/otel/ortak wc/3.jpg",
            "images/ic_mimari/otel/ortak wc/4.jpg",
            "images/ic_mimari/otel/ortak wc/5.jpg"
        ]
    },
    {
        name: "Otel Konferans Salonu",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/otel konferans salonu/4.jpg",
            "images/ic_mimari/otel/otel konferans salonu/1.jpg",
            "images/ic_mimari/otel/otel konferans salonu/2.jpg",
            "images/ic_mimari/otel/otel konferans salonu/3.jpg"
        ]
    },
    {
        name: "Otel Toplantı Salonu",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/otel toplantı salonu/4.jpg",
            "images/ic_mimari/otel/otel toplantı salonu/5.jpg",
            "images/ic_mimari/otel/otel toplantı salonu/1.jpg",
            "images/ic_mimari/otel/otel toplantı salonu/2.jpg",
            "images/ic_mimari/otel/otel toplantı salonu/3.jpg"
        ]
    },
    {
        name: "Otel Yatak Odası",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/otel yatak odası/1.jpg",
            "images/ic_mimari/otel/otel yatak odası/2.jpg",
            "images/ic_mimari/otel/otel yatak odası/3.jpg",
            "images/ic_mimari/otel/otel yatak odası/4.jpg",
            "images/ic_mimari/otel/otel yatak odası/5.jpg",
            "images/ic_mimari/otel/otel yatak odası/6.jpg",
            "images/ic_mimari/otel/otel yatak odası/7.jpg",
            "images/ic_mimari/otel/otel yatak odası/8.jpg"
        ]
    },
    {
        name: "Otel Yatak Odası 2",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/otel yatak odası 2/1.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/2.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/3.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/4.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/5.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/6.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/7.jpeg"
        ]
    },
    // İç Mimarlık - Ticari Projects
    {
        name: "Restoran",
        category: "icmimarlik-ticari",
        images: [
            "images/ic_mimari/ticari/restoran/10.jpg",
            "images/ic_mimari/ticari/restoran/1.jpg",
            "images/ic_mimari/ticari/restoran/2.jpg",
            "images/ic_mimari/ticari/restoran/3.jpg",
            "images/ic_mimari/ticari/restoran/4.jpg",
            "images/ic_mimari/ticari/restoran/5.jpg",
            "images/ic_mimari/ticari/restoran/6.jpg",
            "images/ic_mimari/ticari/restoran/7.jpg",
            "images/ic_mimari/ticari/restoran/8.jpg",
            "images/ic_mimari/ticari/restoran/9.jpg",
            "images/ic_mimari/ticari/restoran/11.jpg"
        ]
    },
    {
        name: "Telefon Mağazası",
        category: "icmimarlik-ticari",
        images: [
            "images/ic_mimari/ticari/telefon mağazası/1.jpg",
            "images/ic_mimari/ticari/telefon mağazası/2.jpg",
            "images/ic_mimari/ticari/telefon mağazası/3.jpg",
            "images/ic_mimari/ticari/telefon mağazası/4.jpg",
            "images/ic_mimari/ticari/telefon mağazası/5.jpg"
        ]
    },
    // İç Mimarlık - Ofis Projects
    {
        name: "Ofis Çalışma Alanı",
        category: "icmimarlik-ofis",
        images: [
            "images/ic_mimari/ofis/ofis çalışma alanı/9.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/1.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/2.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/3.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/4.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/5.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/6.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/7.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/8.jpg"
        ]
    }
];

function getFilteredProjectIndices() {
    const urlParams = new URLSearchParams(window.location.search);
    const filter = urlParams.get('filter');
    const indices = [];
    projectsData.forEach((project, index) => {
        if (!filter || project.category === filter) {
            indices.push(index);
        }
    });
    return indices;
}

function createProjectElement(index) {
    const project = projectsData[index];
    const projectEl = document.createElement('div');
    projectEl.className = 'project';
    projectEl.setAttribute('data-category', project.category);
    projectEl.setAttribute('data-project-index', String(index));

    const firstImage = project.images[0];

    projectEl.innerHTML = `
            <div class="project-image-container">
                <img src="data:image/svg+xml;charset=utf-8,%3Csvg%20width%3D%221%22%20height%3D%221%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3C/svg%3E" 
                     data-src="${firstImage}" 
                     alt="${project.name}" 
                     class="project-image lazyload" 
                     loading="lazy" 
                     decoding="async" 
                     data-project-index="${index}">
            </div>
            <h3>${project.name}</h3>
        `;

    projectEl.addEventListener('click', function () {
        openModal(index);
    });

    return projectEl;
}

function initProjectImageObserver() {
    const lazyImages = document.querySelectorAll('img.project-image.lazyload[data-src]');
    if (!lazyImages.length) return;

    const loadImage = (img) => {
        const src = img.getAttribute('data-src');
        if (!src) return;
        img.src = src;
        img.removeAttribute('data-src');
        img.classList.remove('lazyload');
    };

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const img = entry.target;
                loadImage(img);
                obs.unobserve(img);
            });
        }, {
            rootMargin: '200px 0px',
            threshold: 0.1
        });

        lazyImages.forEach((img) => observer.observe(img));
    } else {
        lazyImages.forEach((img) => loadImage(img));
    }
}

// Load and render projects (portfolio page)
function loadProjects() {
    const container = document.getElementById('projectsContainer');
    if (!container) return;

    container.innerHTML = '';
    getFilteredProjectIndices().forEach((index) => {
        container.appendChild(createProjectElement(index));
    });
    initProjectImageObserver();
}

const HOME_PROJECTS_INITIAL = 6;
const HOME_PROJECTS_STEP = 6;
let homeProjectsDisplayed = 0;

function getHomeProjectIndices() {
    return projectsData.map((_, i) => i);
}

function updateHomeLoadMoreButton() {
    const btn = document.getElementById('homeProjectsLoadMore');
    if (!btn) return;
    const total = getHomeProjectIndices().length;
    btn.hidden = homeProjectsDisplayed >= total;
}

function loadMoreHomeProjects() {
    const container = document.getElementById('homeProjectsContainer');
    if (!container) return;

    const all = getHomeProjectIndices();
    const target =
        homeProjectsDisplayed === 0
            ? Math.min(HOME_PROJECTS_INITIAL, all.length)
            : Math.min(homeProjectsDisplayed + HOME_PROJECTS_STEP, all.length);

    for (let i = homeProjectsDisplayed; i < target; i++) {
        container.appendChild(createProjectElement(all[i]));
    }
    homeProjectsDisplayed = target;
    updateHomeLoadMoreButton();
    initProjectImageObserver();
}

function initHomeProjects() {
    const container = document.getElementById('homeProjectsContainer');
    if (!container) return;

    homeProjectsDisplayed = 0;
    container.innerHTML = '';
    loadMoreHomeProjects();

    const btn = document.getElementById('homeProjectsLoadMore');
    if (btn) {
        btn.addEventListener('click', loadMoreHomeProjects);
    }
}

// Modal functionality
let currentProjectIndex = 0;
let currentImageIndex = 0;

function openModal(projectIndex) {
    const modal = document.getElementById('imageModal');
    if (!modal) return;

    currentProjectIndex = projectIndex;
    currentImageIndex = 0;
    modal.style.display = 'block';
    showImage();
}

function closeModal() {
    const modal = document.getElementById('imageModal');
    if (modal) modal.style.display = 'none';
}

function showImage() {
    const modal = document.getElementById('imageModal');
    const modalImg = document.querySelector('.modal-image');
    if (!modal || !modalImg) return;

    const project = projectsData[currentProjectIndex];
    const image = project.images[currentImageIndex];

    modalImg.src = image;
    document.getElementById('imageCounter').textContent = 
        `${currentImageIndex + 1} / ${project.images.length}`;

    // Hide prev button on first image
    document.getElementById('prevBtn').style.display = 
        currentImageIndex === 0 ? 'none' : 'block';
    
    // Hide next button on last image
    document.getElementById('nextBtn').style.display = 
        currentImageIndex === project.images.length - 1 ? 'none' : 'block';
}

function nextImage() {
    const project = projectsData[currentProjectIndex];
    if (currentImageIndex < project.images.length - 1) {
        currentImageIndex++;
        showImage();
    }
}

function prevImage() {
    if (currentImageIndex > 0) {
        currentImageIndex--;
        showImage();
    }
}

// Modal event listeners
document.addEventListener('DOMContentLoaded', function() {
    ensureHomeSlideshow();

    const homePrev = document.getElementById('homeHeroPrevBtn');
    const homeNext = document.getElementById('homeHeroNextBtn');
    if (homePrev) homePrev.addEventListener('click', () => stepHomeBg(-1));
    if (homeNext) homeNext.addEventListener('click', () => stepHomeBg(1));

    if (document.getElementById('projectsContainer')) {
        loadProjects();
    }

    if (document.getElementById('homeProjectsContainer')) {
        initHomeProjects();
    }

    // Modal close button
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    // Modal navigation buttons
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');
    
    if (nextBtn) nextBtn.addEventListener('click', nextImage);
    if (prevBtn) prevBtn.addEventListener('click', prevImage);

    // Close modal when clicking outside the image
    const modal = document.getElementById('imageModal');
    if (modal) {
        modal.addEventListener('click', function(event) {
            if (event.target === modal) {
                closeModal();
            }
        });
    }

    // Keyboard navigation
    document.addEventListener('keydown', function(event) {
        const modal = document.getElementById('imageModal');
        if (modal && modal.style.display === 'block') {
            if (event.key === 'ArrowRight') nextImage();
            if (event.key === 'ArrowLeft') prevImage();
            if (event.key === 'Escape') closeModal();
        }
    });

    // Contact form validation
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            if (name === '' || email === '' || message === '') {
                alert('Lütfen tüm alanları doldurun.');
                return;
            }

            if (!isValidEmail(email)) {
                alert('Lütfen geçerli bir e-posta adresi girin.');
                return;
            }

            alert('Mesajınız gönderildi. Teşekkür ederiz!');
            contactForm.reset();
        });
    }

    // Navigation active state
    const currentPage = window.location.pathname.split('/').pop();
    const urlParams = new URLSearchParams(window.location.search);
    const currentFilter = urlParams.get('filter');
    const navLinks = document.querySelectorAll('.menu a');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        const linkFilter = href.includes('?filter=') ? href.split('?filter=')[1] : null;

        // Check if this is the current page
        if (href === currentPage || (href === '' && currentPage === '')) {
            link.classList.add('active');
        }

        // Check if this filter matches the current filter
        if (currentFilter && linkFilter === currentFilter) {
            link.classList.add('active');
        }
    });

    // Keep subtopics open based on current filter or page
    const detailsElements = document.querySelectorAll('.menu details');

    detailsElements.forEach(details => {
        const links = details.querySelectorAll('a');

        // Check if any link in this details section matches the current filter or page
        let shouldOpen = false;
        links.forEach(link => {
            const href = link.getAttribute('href');
            const linkFilter = href.includes('?filter=') ? href.split('?filter=')[1] : null;

            // Check for filter match
            if (currentFilter && linkFilter === currentFilter) {
                shouldOpen = true;
            }

            // Check for page match
            if (href === currentPage || (href === '' && currentPage === '')) {
                shouldOpen = true;
            }
        });

        if (shouldOpen) {
            details.setAttribute('open', '');
        }
    });
});

ensureHomeSlideshow();

// E-posta validasyonu
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
