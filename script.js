// Hero Section Slideshow
// const heroBgImages = [
//     "images/YAPAY ZEKA YAPILAN/1-KONUT/15-İSTANBUL BAĞCILAR HARUN YILDIZ KONUT/istanbul-bagcilar-harun-yildiz-konut-3.jpg",
//     "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/izmir-urla-er-yaman-evleri-6.jpg",
//     "images/YAPAY ZEKA YAPILAN/5-SİTE/7-EMLAK KONUT ÜMRANİYE/emlak-konut-umraniye-1.jpg",
//     "images/YAPAY ZEKA YAPILAN/6-BUNGALOW/18-BUNGALOW TEKİRDAĞ/bungalov-tekirdag-1-1.jpg",
//     "images/YAPAY ZEKA YAPILAN/ana-sayfa-hero-alternatif-2.jpg",
//     "images/YAPAY ZEKA YAPILAN/ana-sayfa-hero-alternatif-4.jpg"
// ];

const heroBgImages = [
    // "images/ana_ekran_döngüsü/ana-sayfa-hero-2.jpg",
    // "images/ana_ekran_döngüsü/ana-sayfa-hero-1.jpg",
    "images/ana_ekran_döngüsü/ana-sayfa-hero-1.jpg",
    "images/ana_ekran_döngüsü/ana-sayfa-hero-2.jpg",
    "images/ana_ekran_döngüsü/ana-sayfa-hero-3.jpg",
    // "images/ana_ekran_döngüsü/ana-sayfa-hero-6.jpg",
    // "images/ana_ekran_döngüsü/7.png",
    "images/ana_ekran_döngüsü/ana-sayfa-hero-4.jpg",
    // "images/ana_ekran_döngüsü/9.png",
    "images/ana_ekran_döngüsü/ana-sayfa-hero-5.jpg",
    "images/ana_ekran_döngüsü/ana-sayfa-hero-6.jpg",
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
            "images/YAPAY ZEKA YAPILAN/1-KONUT/1-DELİBALLI/deliballi-konut-1.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/1-DELİBALLI/deliballi-konut-2.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/1-DELİBALLI/deliballi-konut-3.jpg"
        ]
    },
    {
        name: "İstanbul Bağcılar Harun Yıldız Konut",
        category: "gorsel-konut",
        images: [
            "images/YAPAY ZEKA YAPILAN/1-KONUT/15-İSTANBUL BAĞCILAR HARUN YILDIZ KONUT/istanbul-bagcilar-harun-yildiz-konut-1.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/15-İSTANBUL BAĞCILAR HARUN YILDIZ KONUT/istanbul-bagcilar-harun-yildiz-konut-2.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/15-İSTANBUL BAĞCILAR HARUN YILDIZ KONUT/istanbul-bagcilar-harun-yildiz-konut-3.jpg"
        ]
    },
    {
        name: "İzmir Karşıyaka Nezih Kuru Konut",
        category: "gorsel-konut",
        images: [
            "images/YAPAY ZEKA YAPILAN/1-KONUT/21-İZMİR KARŞIYAKA NEZİH KURU KONUT/izmir-karsiyaka-nezih-kuru-konut-1.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/21-İZMİR KARŞIYAKA NEZİH KURU KONUT/izmir-karsiyaka-nezih-kuru-konut-2.jpg"
        ]
    },
    {
        name: "Köksal Konut 1",
        category: "gorsel-konut",
        images: [
            "images/YAPAY ZEKA YAPILAN/1-KONUT/Köksal Konut 1/koksal-konut-1-1.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/Köksal Konut 1/koksal-konut-1-2.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/Köksal Konut 1/koksal-konut-1-3.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/Köksal Konut 1/koksal-konut-1-4.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/Köksal Konut 1/koksal-konut-1-5.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/Köksal Konut 1/koksal-konut-1-6.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/Köksal Konut 1/koksal-konut-1-7.jpg"
        ]
    },
    {
        name: "Köksal Konut 2",
        category: "gorsel-konut",
        images: [
            "images/YAPAY ZEKA YAPILAN/1-KONUT/Köksal Konut 2/koksal-konut-2-1.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/Köksal Konut 2/koksal-konut-2-2.jpg",
            "images/YAPAY ZEKA YAPILAN/1-KONUT/Köksal Konut 2/koksal-konut-2-3.jpg"
        ]
    },
    {
        name: "Said Bey Restoran",
        category: "gorsel-ticaret",
        images: [
            "images/YAPAY ZEKA YAPILAN/16-SAİD BEY RESTORAN/said-bey-restoran-1.jpg",
            "images/YAPAY ZEKA YAPILAN/16-SAİD BEY RESTORAN/said-bey-restoran-2.jpg",
            "images/YAPAY ZEKA YAPILAN/16-SAİD BEY RESTORAN/said-bey-restoran-3.jpg",
            "images/YAPAY ZEKA YAPILAN/16-SAİD BEY RESTORAN/said-bey-restoran-4.jpg"
        ]
    },
    {
        name: "Kuran Kursu",
        category: "gorsel-diniyapilar",
        images: [
            "images/YAPAY ZEKA YAPILAN/2-KURAN KURSU/kuran-kursu-1.jpeg",
            "images/YAPAY ZEKA YAPILAN/2-KURAN KURSU/kuran-kursu-2.jpeg",
            "images/YAPAY ZEKA YAPILAN/2-KURAN KURSU/kuran-kursu-3.jpeg",
            "images/YAPAY ZEKA YAPILAN/2-KURAN KURSU/kuran-kursu-4.jpeg",
            "images/YAPAY ZEKA YAPILAN/2-KURAN KURSU/kuran-kursu-5.jpg"
        ]
    },
    {
        name: "Esenler AVM",
        category: "gorsel-ticaret",
        images: [
            "images/YAPAY ZEKA YAPILAN/2-TİCARET/4-ESENLER AVM/esenler-avm-1.jpg",
            "images/YAPAY ZEKA YAPILAN/2-TİCARET/4-ESENLER AVM/esenler-avm-2.jpg"
        ]
    },
    {
        name: "Esenler Shell Benzin İstasyonu",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN/3-AKARYAKIT İSTASYONU/3-ESENLER SHELL BENZİN İSTASYONU/esenler-shell-benzin-istasyonu-1.jpg",
            "images/YAPAY ZEKA YAPILAN/3-AKARYAKIT İSTASYONU/3-ESENLER SHELL BENZİN İSTASYONU/esenler-shell-benzin-istasyonu-2.jpg"
        ]
    },
    {
        name: "Bungalov Tekirdağ 1",
        category: "gorsel-bungalov",
        images: [
            "images/YAPAY ZEKA YAPILAN/6-BUNGALOW/18-BUNGALOW TEKİRDAĞ/bungalov-tekirdag-1-1.jpg",
            "images/YAPAY ZEKA YAPILAN/6-BUNGALOW/18-BUNGALOW TEKİRDAĞ/bungalov-tekirdag-1-2.jpg"
        ]
    },
    {
        name: "Bungalov Tekirdağ 2",
        category: "gorsel-bungalov",
        images: [
            "images/YAPAY ZEKA YAPILAN/6-BUNGALOW/19-BUNGALOW TEKİRDAĞ 2/bungalov-tekirdag-2-1.jpg",
            "images/YAPAY ZEKA YAPILAN/6-BUNGALOW/19-BUNGALOW TEKİRDAĞ 2/bungalov-tekirdag-2-2.jpg"
        ]
    },
    {
        name: "İzmir Urla Er Yaman Evleri",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/izmir-urla-er-yaman-evleri-1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/izmir-urla-er-yaman-evleri-2.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/izmir-urla-er-yaman-evleri-3.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/izmir-urla-er-yaman-evleri-4.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/izmir-urla-er-yaman-evleri-5.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/1-İZMİR URLA ER YAMAN EVLERİ/izmir-urla-er-yaman-evleri-6.jpg"
        ]
    },
    {
        name: "Karaburun Villa Tekno İnşaat",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/karaburun-villa-tekno-insaat-1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/karaburun-villa-tekno-insaat-2.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/karaburun-villa-tekno-insaat-3.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/karaburun-villa-tekno-insaat-4.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/karaburun-villa-tekno-insaat-5.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/karaburun-villa-tekno-insaat-6.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/karaburun-villa-tekno-insaat-7.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/2-KARABURUN VİLLA TEKNO İNŞAAT/karaburun-villa-tekno-insaat-8.jpg"
        ]
    },
    {
        name: "Villa 1",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/8-VİLLA 1/villa-1-1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/8-VİLLA 1/villa-1-2.jpg"
        ]
    },
    {
        name: "ODTİM İnşaat Sasali Villa Paradise",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/12-ODTİM İNŞAAT SASALI VİLLA PARADİSE/odtim-insaat-sasali-villa-paradise-1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/12-ODTİM İNŞAAT SASALI VİLLA PARADİSE/odtim-insaat-sasali-villa-paradise-2.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/12-ODTİM İNŞAAT SASALI VİLLA PARADİSE/odtim-insaat-sasali-villa-paradise-3.jpg"
        ]
    },
    {
        name: "Yapıcıoğlu İnşaat Nazilli",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/13-YAPICIOĞLU İNŞAAT NAZİLLİ/yapicioglu-insaat-nazilli-1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/13-YAPICIOĞLU İNŞAAT NAZİLLİ/yapicioglu-insaat-nazilli-2.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/13-YAPICIOĞLU İNŞAAT NAZİLLİ/yapicioglu-insaat-nazilli-3.jpg"
        ]
    },
    {
        name: "Villa 2",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/9-VİLLA 2/villa-2-1.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/9-VİLLA 2/villa-2-2.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/9-VİLLA 2/villa-2-3.jpg",
            "images/YAPAY ZEKA YAPILAN/4-VİLLA/9-VİLLA 2/villa-2-4.jpg"
        ]
    },
    {
        name: "Manisa Alaşehir Camii",
        category: "gorsel-diniyapilar",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/CAMİ/MANİSA ALAŞEHİR CAMİİ/manisa-alasehir-camii-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/CAMİ/MANİSA ALAŞEHİR CAMİİ/manisa-alasehir-camii-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/CAMİ/MANİSA ALAŞEHİR CAMİİ/manisa-alasehir-camii-3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/CAMİ/MANİSA ALAŞEHİR CAMİİ/manisa-alasehir-camii-4.jpg",
            "images/YAPAY ZEKA YAPILAN 2/CAMİ/MANİSA ALAŞEHİR CAMİİ/manisa-alasehir-camii-5.jpg"
        ]
    },
    {
        name: "Antalya Havalimanı Petrol Ofisi",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ANTALYA HAVALİMANI PETROL OFİSİ/antalya-havalimani-petrol-ofisi-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ANTALYA HAVALİMANI PETROL OFİSİ/antalya-havalimani-petrol-ofisi-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ANTALYA HAVALİMANI PETROL OFİSİ/antalya-havalimani-petrol-ofisi-3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ANTALYA HAVALİMANI PETROL OFİSİ/antalya-havalimani-petrol-ofisi-4.jpg"
        ]
    },
    {
        name: "Başakşehir Bayhas Petrol",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/BAŞAKŞEHİR BAYHAS PETROL/basaksehir-bayhas-petrol-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/BAŞAKŞEHİR BAYHAS PETROL/basaksehir-bayhas-petrol-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/BAŞAKŞEHİR BAYHAS PETROL/basaksehir-bayhas-petrol-3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/BAŞAKŞEHİR BAYHAS PETROL/basaksehir-bayhas-petrol-4.jpg"
        ]
    },
    {
        name: "Esenyurt Silyon Shell Petrol",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ESENYURT SİLYON SHELL PETROL/esenyurt-silyon-shell-petrol-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ESENYURT SİLYON SHELL PETROL/esenyurt-silyon-shell-petrol-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/ESENYURT SİLYON SHELL PETROL/esenyurt-silyon-shell-petrol-3.jpg"
        ]
    },
    {
        name: "Malkara Total Enerji",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/MALKARA TOTAL ENERJİ/malkara-total-enerji-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/MALKARA TOTAL ENERJİ/malkara-total-enerji-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/MALKARA TOTAL ENERJİ/malkara-total-enerji-3.jpg"
        ]
    },
    {
        name: "Tuzla İSSO Petrol",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA İSSO PETROL/tuzla-isso-petrol-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA İSSO PETROL/tuzla-isso-petrol-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA İSSO PETROL/tuzla-isso-petrol-3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA İSSO PETROL/tuzla-isso-petrol-4.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA İSSO PETROL/tuzla-isso-petrol-5.jpg"
        ]
    },
    {
        name: "Tuzla Ziyade",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA ZİYADE/tuzla-ziyade-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA ZİYADE/tuzla-ziyade-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA ZİYADE/tuzla-ziyade-3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/TUZLA ZİYADE/tuzla-ziyade-4.jpg"
        ]
    },
    {
        name: "Vega",
        category: "gorsel-akaryakit",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/VEGA/vega-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/VEGA/vega-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/VEGA/vega-3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/İSTASYON/VEGA/vega-4.jpg"
        ]
    },
    {
        name: "Arıcı Konut",
        category: "gorsel-konut",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/KONUT/ARICI/arici-konut-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/KONUT/ARICI/arici-konut-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/KONUT/ARICI/arici-konut-3.jpg"
        ]
    },
    {
        name: "Kadıköy Auto Showroom",
        category: "gorsel-otogaleri",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/KADIKÖY AUTO SHOWROOM/kadikoy-auto-showroom-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/KADIKÖY AUTO SHOWROOM/kadikoy-auto-showroom-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/KADIKÖY AUTO SHOWROOM/kadikoy-auto-showroom-3.jpg"
        ]
    },
    {
        name: "Tuğçe Ecem B Blok",
        category: "gorsel-otogaleri",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/TUĞÇE ECEM B BLOK/tugce-ecem-b-blok-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/TUĞÇE ECEM B BLOK/tugce-ecem-b-blok-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/TUĞÇE ECEM B BLOK/tugce-ecem-b-blok-3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/OTO GALERİ/TUĞÇE ECEM B BLOK/tugce-ecem-b-blok-4.jpg"
        ]
    },
    {
        name: "Villa 12",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 12/villa-12-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 12/villa-12-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 12/villa-12-3.jpg",
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 12/villa-12-4.jpg"
        ]
    },
    {
        name: "Villa 13",
        category: "gorsel-villa",
        images: [
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 13/villa-13-1.jpg",
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 13/villa-13-2.jpg",
            "images/YAPAY ZEKA YAPILAN 2/VİLLA/VİLLA 13/villa-13-3.jpg"
        ]
    },
    {
        name: "İzmir Karşıyaka Rezidans",
        category: "gorsel-site",
        images: [
            "images/YAPAY ZEKA YAPILAN/5-SİTE/22-İZMİR KARŞIYAKA REZİDANS/izmir-karsiyaka-rezidans-1.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/22-İZMİR KARŞIYAKA REZİDANS/izmir-karsiyaka-rezidans-2.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/22-İZMİR KARŞIYAKA REZİDANS/izmir-karsiyaka-rezidans-3.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/22-İZMİR KARŞIYAKA REZİDANS/izmir-karsiyaka-rezidans-4.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/22-İZMİR KARŞIYAKA REZİDANS/izmir-karsiyaka-rezidans-5.jpg"
        ]
    },
    {
        name: "Sultangazı Kentsel Dönüşüm",
        category: "gorsel-site",
        images: [
            "images/YAPAY ZEKA YAPILAN/5-SİTE/23-SULTANGAZİ KENTSEL DÖNÜŞÜM/sultangazi-kentsel-donusum-1.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/23-SULTANGAZİ KENTSEL DÖNÜŞÜM/sultangazi-kentsel-donusum-2.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/23-SULTANGAZİ KENTSEL DÖNÜŞÜM/sultangazi-kentsel-donusum-3.jpg"
        ]
    },
    {
        name: "Emlak Konut Küçük Çekmece",
        category: "gorsel-site",
        images: [
            "images/YAPAY ZEKA YAPILAN/5-SİTE/5-EMLAK KONUT KÜÇÜK ÇEKMECE/emlak-konut-kucuk-cekmece-1.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/5-EMLAK KONUT KÜÇÜK ÇEKMECE/emlak-konut-kucuk-cekmece-2.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/5-EMLAK KONUT KÜÇÜK ÇEKMECE/emlak-konut-kucuk-cekmece-3.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/5-EMLAK KONUT KÜÇÜK ÇEKMECE/emlak-konut-kucuk-cekmece-4.jpg"
        ]
    },
    {
        name: "Emlak Konut Maraş 25 Bina",
        category: "gorsel-site",
        images: [
            "images/YAPAY ZEKA YAPILAN/5-SİTE/6-EMLAK KONUT MARAŞ 25 BİNA/emlak-konut-maras-25-bina-1.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/6-EMLAK KONUT MARAŞ 25 BİNA/emlak-konut-maras-25-bina-2.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/6-EMLAK KONUT MARAŞ 25 BİNA/emlak-konut-maras-25-bina-3.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/6-EMLAK KONUT MARAŞ 25 BİNA/emlak-konut-maras-25-bina-4.jpg"
        ]
    },
    {
        name: "Emlak Konut Ümraniye",
        category: "gorsel-site",
        images: [
            "images/YAPAY ZEKA YAPILAN/5-SİTE/7-EMLAK KONUT ÜMRANİYE/emlak-konut-umraniye-1.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/7-EMLAK KONUT ÜMRANİYE/emlak-konut-umraniye-2.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/7-EMLAK KONUT ÜMRANİYE/emlak-konut-umraniye-3.jpg",
            "images/YAPAY ZEKA YAPILAN/5-SİTE/7-EMLAK KONUT ÜMRANİYE/emlak-konut-umraniye-4.jpg"
        ]
    },
    {
        name: "Ümraniye Konut",
        category: "mimarlik-konut",
        images: [
            "images/mimarlik/umraniye/umraniye-konut-1.jpg",
            "images/mimarlik/umraniye/umraniye-konut-2.jpg",
            "images/mimarlik/umraniye/umraniye-konut-3.jpg",
            "images/mimarlik/umraniye/umraniye-konut-4.jpg",
            "images/mimarlik/umraniye/umraniye-konut-5.jpg",
            "images/mimarlik/umraniye/umraniye-konut-6.jpg",
            "images/mimarlik/umraniye/umraniye-konut-7.jpg"
        ]
    },
    {
        name: "1491780 EKB",
        category: "enerji",
        images: ["images/ekb/1491780-ekb-1.jpg"]
    },
    {
        name: "Amerikan Hastanesi EKB",
        category: "enerji",
        images: ["images/ekb/amerikan-hastanesi-ekb-1.jpg"]
    },
    {
        name: "Arketon EKB",
        category: "enerji",
        images: ["images/ekb/arketon-ekb-1.jpg"]
    },
    {
        name: "Ersoy Bina Yatırım EKB",
        category: "enerji",
        images: ["images/ekb/ersoy-bina-yatirim-ekb-1.jpg"]
    },
    {
        name: "Medeniyет EKB Güneş Enerjili",
        category: "enerji",
        images: ["images/ekb/medeniy-ekb-gunes-enerjili-1.jpg"]
    },
    {
        name: "Okul EKB",
        category: "enerji",
        images: ["images/ekb/okul-ekb-1.jpg"]
    },
    {
        name: "Onur Petrol B Blok EKB",
        category: "enerji",
        images: ["images/ekb/onur-petrol-b-blok-ekb-1.jpg"]
    },
    {
        name: "OPET Aygaz Ankara EKB",
        category: "enerji",
        images: ["images/ekb/opet-aygaz-ankara-ekb-1.jpg"]
    },
    {
        name: "TSK AVM EKB",
        category: "enerji",
        images: ["images/ekb/tsk-avm-ekb-1.jpg"]
    },
    {
        name: "İDL Otel EKB",
        category: "enerji",
        images: ["images/ekb/idl-otel-ekb-1.jpg"]
    },
    {
        name: "Bakırköy Konut",
        category: "mimarlik-konut",
        images: [
            "images/mimarlik/bakirkoy/bakirkoy-konut-1.jpg",
            "images/mimarlik/bakirkoy/bakirkoy-konut-2.jpg",
            "images/mimarlik/bakirkoy/bakirkoy-konut-3.jpg"
        ]
    },
    {
        name: "Akustik Proje 1",
        category: "akustik",
        images: ["images/akustik/akustik-proje-1-1.jpg"]
    },
    {
        name: "Akustik Proje 2",
        category: "akustik",
        images: ["images/akustik/akustik-proje-2-1.jpg"]
    },
    {
        name: "Akustik Proje 3",
        category: "akustik",
        images: ["images/akustik/akustik-proje-3-1.png"]
    },
    {
        name: "Akustik Proje 4",
        category: "akustik",
        images: ["images/akustik/akustik-proje-4-1.jpg"]
    },
    {
        name: "Akustik Proje 5",
        category: "akustik",
        images: ["images/akustik/akustik-proje-5-1.jpg"]
    },
    {
        name: "Akustik Proje 6",
        category: "akustik",
        images: ["images/akustik/akustik-proje-6-1.jpg"]
    },
    // İç Mimarlık - Konut Projects
    {
        name: "Bina Girişi",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/bina girişi/bina-girisi-1.jpg",
            "images/ic_mimari/konut/bina girişi/bina-girisi-2.jpg"
        ]
    },
    {
        name: "Çamaşır Odası",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/çamaşır odası/camasir-odasi-1.jpg",
            "images/ic_mimari/konut/çamaşır odası/camasir-odasi-2.jpg",
            "images/ic_mimari/konut/çamaşır odası/camasir-odasi-3.jpg",
            "images/ic_mimari/konut/çamaşır odası/camasir-odasi-4.jpg"
        ]
    },
    {
        name: "Çocuk Odası",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/çocuk odası/cocuk-odasi-1.jpg",
            "images/ic_mimari/konut/çocuk odası/cocuk-odasi-2.jpg",
            "images/ic_mimari/konut/çocuk odası/cocuk-odasi-3.jpg",
            "images/ic_mimari/konut/çocuk odası/cocuk-odasi-4.jpg",
            "images/ic_mimari/konut/çocuk odası/cocuk-odasi-5.jpg",
            "images/ic_mimari/konut/çocuk odası/cocuk-odasi-6.jpg",
            "images/ic_mimari/konut/çocuk odası/cocuk-odasi-7.jpg"
        ]
    },
    {
        name: "Giyinme Odası",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/giyinme odası/giyinme-odasi-1.jpg",
            "images/ic_mimari/konut/giyinme odası/giyinme-odasi-2.jpg",
            "images/ic_mimari/konut/giyinme odası/giyinme-odasi-3.jpg",
            "images/ic_mimari/konut/giyinme odası/giyinme-odasi-4.jpg"
        ]
    },
    {
        name: "Konut Banyo",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/konut banyo/konut-banyo-1.jpg",
            "images/ic_mimari/konut/konut banyo/konut-banyo-2.jpg",
            "images/ic_mimari/konut/konut banyo/konut-banyo-3.jpg"
        ]
    },
    {
        name: "Konut İçi Havuz",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-1.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-2.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-3.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-4.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-5.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-6.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-7.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-8.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-9.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-10.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-11.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-12.jpg",
            "images/ic_mimari/konut/konut içi havuz/konut-ici-havuz-13.jpeg"
        ]
    },
    {
        name: "Konut WC",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/konut wc/konut-wc-1.jpg",
            "images/ic_mimari/konut/konut wc/konut-wc-2.jpg"
        ]
    },
    {
        name: "Mutfak",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/mutfak/mutfak-1.jpg",
            "images/ic_mimari/konut/mutfak/mutfak-2.jpg",
            "images/ic_mimari/konut/mutfak/mutfak-3.jpg",
            "images/ic_mimari/konut/mutfak/mutfak-4.jpg",
            "images/ic_mimari/konut/mutfak/mutfak-5.jpg"
        ]
    },
    {
        name: "Salon",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/salon/salon-1.jpg",
            "images/ic_mimari/konut/salon/salon-2.jpg",
            "images/ic_mimari/konut/salon/salon-3.jpg",
            "images/ic_mimari/konut/salon/salon-4.jpg",
            "images/ic_mimari/konut/salon/salon-5.jpg"
        ]
    },
    {
        name: "Salon 2",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/salon 2/salon-2-1.jpg",
            "images/ic_mimari/konut/salon 2/salon-2-2.jpg",
            "images/ic_mimari/konut/salon 2/salon-2-3.jpg",
            "images/ic_mimari/konut/salon 2/salon-2-4.jpg",
            "images/ic_mimari/konut/salon 2/salon-2-5.jpg"
        ]
    },
    {
        name: "Salon Mutfak",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/salon mutfak/salon-mutfak-1.jpg",
            "images/ic_mimari/konut/salon mutfak/salon-mutfak-2.jpg",
            "images/ic_mimari/konut/salon mutfak/salon-mutfak-3.jpg",
            "images/ic_mimari/konut/salon mutfak/salon-mutfak-4.jpg"
        ]
    },
    {
        name: "Teras",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/teras/teras-1.jpg",
            "images/ic_mimari/konut/teras/teras-2.jpg",
            "images/ic_mimari/konut/teras/teras-3.jpg",
            "images/ic_mimari/konut/teras/teras-4.jpg",
            "images/ic_mimari/konut/teras/teras-5.jpg",
            "images/ic_mimari/konut/teras/teras-6.jpg",
            "images/ic_mimari/konut/teras/teras-7.jpg",
            "images/ic_mimari/konut/teras/teras-8.jpg",
            "images/ic_mimari/konut/teras/teras-9.jpg",
            "images/ic_mimari/konut/teras/teras-10.jpg",
            "images/ic_mimari/konut/teras/teras-11.jpg"
        ]
    },
    {
        name: "Ulugöl Villa Salon Mutfak",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/ulugöl villa salon mutfak/ulugol-villa-salon-mutfak-1.jpg",
            "images/ic_mimari/konut/ulugöl villa salon mutfak/ulugol-villa-salon-mutfak-2.jpg",
            "images/ic_mimari/konut/ulugöl villa salon mutfak/ulugol-villa-salon-mutfak-3.jpg",
            "images/ic_mimari/konut/ulugöl villa salon mutfak/ulugol-villa-salon-mutfak-4.jpg",
            "images/ic_mimari/konut/ulugöl villa salon mutfak/ulugol-villa-salon-mutfak-5.jpg",
            "images/ic_mimari/konut/ulugöl villa salon mutfak/ulugol-villa-salon-mutfak-6.jpg"
        ]
    },
    {
        name: "Yatak Odası",
        category: "icmimarlik-konut",
        images: [
            "images/ic_mimari/konut/yatak odası/yatak-odasi-1.jpg",
            "images/ic_mimari/konut/yatak odası/yatak-odasi-2.jpg",
            "images/ic_mimari/konut/yatak odası/yatak-odasi-3.jpg",
            "images/ic_mimari/konut/yatak odası/yatak-odasi-4.jpg",
            "images/ic_mimari/konut/yatak odası/yatak-odasi-5.jpg"
        ]
    },
    // İç Mimarlık - Otel Projects
    {
        name: "Butik Otel",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/butik otel/butik-otel-1.jpg",
            "images/ic_mimari/otel/butik otel/butik-otel-2.jpg",
            "images/ic_mimari/otel/butik otel/butik-otel-3.jpg",
            "images/ic_mimari/otel/butik otel/butik-otel-4.jpg",
            "images/ic_mimari/otel/butik otel/butik-otel-5.jpg",
            "images/ic_mimari/otel/butik otel/butik-otel-6.jpg"
        ]
    },
    {
        name: "Ortak WC",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/ortak wc/ortak-wc-1.jpg",
            "images/ic_mimari/otel/ortak wc/ortak-wc-2.jpg",
            "images/ic_mimari/otel/ortak wc/ortak-wc-3.jpg",
            "images/ic_mimari/otel/ortak wc/ortak-wc-4.jpg",
            "images/ic_mimari/otel/ortak wc/ortak-wc-5.jpg"
        ]
    },
    {
        name: "Otel Konferans Salonu",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/otel konferans salonu/otel-konferans-salonu-1.jpg",
            "images/ic_mimari/otel/otel konferans salonu/otel-konferans-salonu-2.jpg",
            "images/ic_mimari/otel/otel konferans salonu/otel-konferans-salonu-3.jpg",
            "images/ic_mimari/otel/otel konferans salonu/otel-konferans-salonu-4.jpg"
        ]
    },
    {
        name: "Otel Toplantı Salonu",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/otel toplantı salonu/otel-toplanti-salonu-1.jpg",
            "images/ic_mimari/otel/otel toplantı salonu/otel-toplanti-salonu-2.jpg",
            "images/ic_mimari/otel/otel toplantı salonu/otel-toplanti-salonu-3.jpg",
            "images/ic_mimari/otel/otel toplantı salonu/otel-toplanti-salonu-4.jpg",
            "images/ic_mimari/otel/otel toplantı salonu/otel-toplanti-salonu-5.jpg"
        ]
    },
    {
        name: "Otel Yatak Odası",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/otel yatak odası/otel-yatak-odasi-1.jpg",
            "images/ic_mimari/otel/otel yatak odası/otel-yatak-odasi-2.jpg",
            "images/ic_mimari/otel/otel yatak odası/otel-yatak-odasi-3.jpg",
            "images/ic_mimari/otel/otel yatak odası/otel-yatak-odasi-4.jpg",
            "images/ic_mimari/otel/otel yatak odası/otel-yatak-odasi-5.jpg",
            "images/ic_mimari/otel/otel yatak odası/otel-yatak-odasi-6.jpg",
            "images/ic_mimari/otel/otel yatak odası/otel-yatak-odasi-7.jpg",
            "images/ic_mimari/otel/otel yatak odası/otel-yatak-odasi-8.jpg"
        ]
    },
    {
        name: "Otel Yatak Odası 2",
        category: "icmimarlik-otel",
        images: [
            "images/ic_mimari/otel/otel yatak odası 2/otel-yatak-odasi-2-1.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/otel-yatak-odasi-2-2.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/otel-yatak-odasi-2-3.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/otel-yatak-odasi-2-4.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/otel-yatak-odasi-2-5.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/otel-yatak-odasi-2-6.jpeg",
            "images/ic_mimari/otel/otel yatak odası 2/otel-yatak-odasi-2-7.jpeg"
        ]
    },
    // İç Mimarlık - Ticari Projects
    {
        name: "Restoran",
        category: "icmimarlik-ticari",
        images: [
            "images/ic_mimari/ticari/restoran/restoran-1.jpg",
            "images/ic_mimari/ticari/restoran/restoran-2.jpg",
            "images/ic_mimari/ticari/restoran/restoran-3.jpg",
            "images/ic_mimari/ticari/restoran/restoran-4.jpg",
            "images/ic_mimari/ticari/restoran/restoran-5.jpg",
            "images/ic_mimari/ticari/restoran/restoran-6.jpg",
            "images/ic_mimari/ticari/restoran/restoran-7.jpg",
            "images/ic_mimari/ticari/restoran/restoran-8.jpg",
            "images/ic_mimari/ticari/restoran/restoran-9.jpg",
            "images/ic_mimari/ticari/restoran/restoran-10.jpg",
            "images/ic_mimari/ticari/restoran/restoran-11.jpg"
        ]
    },
    {
        name: "Telefon Mağazası",
        category: "icmimarlik-ticari",
        images: [
            "images/ic_mimari/ticari/telefon mağazası/telefon-magazasi-1.jpg",
            "images/ic_mimari/ticari/telefon mağazası/telefon-magazasi-2.jpg",
            "images/ic_mimari/ticari/telefon mağazası/telefon-magazasi-3.jpg",
            "images/ic_mimari/ticari/telefon mağazası/telefon-magazasi-4.jpg",
            "images/ic_mimari/ticari/telefon mağazası/telefon-magazasi-5.jpg"
        ]
    },
    // İç Mimarlık - Ofis Projects
    {
        name: "Ofis Çalışma Alanı",
        category: "icmimarlik-ofis",
        images: [
            "images/ic_mimari/ofis/ofis çalışma alanı/ofis-calisma-alani-1.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/ofis-calisma-alani-2.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/ofis-calisma-alani-3.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/ofis-calisma-alani-4.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/ofis-calisma-alani-5.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/ofis-calisma-alani-6.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/ofis-calisma-alani-7.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/ofis-calisma-alani-8.jpg",
            "images/ic_mimari/ofis/ofis çalışma alanı/ofis-calisma-alani-9.jpg"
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
