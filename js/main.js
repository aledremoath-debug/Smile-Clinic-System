/**
 * JavaScript الرئيسي - موقع عيادة الأسنان
 */

// ========================================
// التهيئة عند تحميل الصفحة
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initTheme();
    initMobileMenu();
    initScrollReveal();
    initWhatsAppButton();
    loadDynamicContent();
});

// ========================================
// شريط التنقل
// ========================================

function initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // تحديد الصفحة النشطة
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.navbar-nav a');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
}

// ========================================
// الوضع الداكن/الفاتح
// ========================================

function initTheme() {
    const themeToggle = document.querySelector('.theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'light';

    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }
}

function updateThemeIcon(theme) {
    const themeToggle = document.querySelector('.theme-toggle');
    if (!themeToggle) return;

    const sunIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`;
    const moonIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

    themeToggle.innerHTML = theme === 'dark' ? sunIcon : moonIcon;
}

// ========================================
// القائمة المحمولة
// ========================================

function initMobileMenu() {
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navbarNav = document.querySelector('.navbar-nav');

    if (mobileToggle && navbarNav) {
        mobileToggle.addEventListener('click', () => {
            navbarNav.classList.toggle('active');
            mobileToggle.classList.toggle('active');
        });

        // إغلاق القائمة عند النقر على رابط
        const navLinks = navbarNav.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navbarNav.classList.remove('active');
                mobileToggle.classList.remove('active');
            });
        });

        // إغلاق القائمة عند النقر خارجها
        document.addEventListener('click', (e) => {
            if (!navbarNav.contains(e.target) && !mobileToggle.contains(e.target)) {
                navbarNav.classList.remove('active');
                mobileToggle.classList.remove('active');
            }
        });
    }
}

// ========================================
// تأثيرات الظهور عند التمرير
// ========================================

function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
}

// ========================================
// زر الواتساب
// ========================================

function initWhatsAppButton() {
    const whatsappBtn = document.querySelector('.whatsapp-float');
    if (!whatsappBtn) return;

    const settings = DataManager.getSettings();
    whatsappBtn.href = `https://wa.me/${settings.whatsapp}`;
}

// ========================================
// تحميل المحتوى الديناميكي
// ========================================

function loadDynamicContent() {
    loadDoctors();
    loadServices();
    loadTestimonials();
    loadClinicInfo();
}

function loadDoctors() {
    const doctorsGrid = document.querySelector('.doctors-grid');
    if (!doctorsGrid) return;

    const doctors = DataManager.getDoctors();
    const displayDoctors = doctorsGrid.dataset.limit
        ? doctors.slice(0, parseInt(doctorsGrid.dataset.limit))
        : doctors;

    doctorsGrid.innerHTML = displayDoctors.map(doctor => `
        <article class="card doctor-card reveal">
            <div class="image">
                <img src="${doctor.image}" alt="${doctor.name}" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%2394a3b8%22 width=%22100%22 height=%22100%22/><text x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2230%22>👤</text></svg>'">
            </div>
            <div class="content">
                <h3>${doctor.name}</h3>
                <p class="specialty">${doctor.specialty}</p>
                <p class="experience">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--primary)"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z"/></svg>
                    ${doctor.experience} سنة خبرة
                </p>
                <a href="booking.html?doctor=${doctor.id}" class="btn btn-primary btn-sm" style="width:100%; margin-top: var(--spacing-md)">
                    احجز موعد
                </a>
            </div>
        </article>
    `).join('');

    // إعادة تفعيل تأثير الظهور
    initScrollReveal();
}

function loadServices() {
    const servicesGrid = document.querySelector('.services-grid');
    if (!servicesGrid) return;

    const services = DataManager.getServices();
    const displayServices = servicesGrid.dataset.limit
        ? services.slice(0, parseInt(servicesGrid.dataset.limit))
        : services;

    const iconMap = {
        'tooth': '<path d="M12 2C9.5 2 7 4.5 7 8c0 2.5 1.5 5 2 7 .5 2 1 4 1 5s-.5 2-1 2c-.5 0-1-.5-1-1.5S7 19 6 19s-2 1.5-2 3c0 0 1 0 2.5 0S9 21 10 20c1-1 1.5-2.5 2-5s1.5-5 2-7c.5-2 1-4 2-4s1 1.5 1 3.5S16 11 17 12s2.5 1 3.5 0c0 0-1-1-2-1.5s-1.5-2-1.5-4.5c0-2-2-4-4-4z"/>',
        'braces': '<path d="M3 10h2v4H3v-4zm16 0h2v4h-2v-4zm-8 0h2v4h-2v-4zM6 8v8h3V8H6zm9 0v8h3V8h-3zM5 6v2h14V6H5zm0 10v2h14v-2H5z"/>',
        'implant': '<path d="M12 2L8 6v2l4-4 4 4V6l-4-4zM8 10v10c0 1.1.9 2 2 2h4c1.1 0 2-.9 2-2V10H8zm2 8v-4h4v4h-4z"/>',
        'smile': '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5-6c.78 2.34 2.72 4 5 4s4.22-1.66 5-4H7z"/>',
        'clean': '<path d="M12 3L2 12h3v8h14v-8h3L12 3zm0 12.5c-1.38 0-2.5-1.12-2.5-2.5h1c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5h1c0 1.38-1.12 2.5-2.5 2.5z"/>',
        'surgery': '<path d="M20 7l-4-4-1.41 1.41L13 6l1.41 1.41L9 12.83V17h4.17l5.41-5.41L20 13l1.41-1.41L20 10l1.41-1.41L20 7zM6 19c-1.1 0-2 .9-2 2h12c0-1.1-.9-2-2-2H6z"/>'
    };

    servicesGrid.innerHTML = displayServices.map(service => `
        <article class="card service-card reveal">
            <div class="image">
                <img src="${service.image}" alt="${service.name}" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%2394a3b8%22 width=%22100%22 height=%22100%22/><text x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2230%22>🦷</text></svg>'">
            </div>
            <div class="icon">
                <svg viewBox="0 0 24 24">${iconMap[service.icon] || iconMap['tooth']}</svg>
            </div>
            <h3>${service.name}</h3>
            <p>${service.description}</p>
            <span class="price" style="color: var(--primary); font-weight: 600;">${service.price}</span>
        </article>
    `).join('');

    initScrollReveal();
}

function loadTestimonials() {
    const testimonialsGrid = document.querySelector('.testimonials-grid');
    if (!testimonialsGrid) return;

    const testimonials = DataManager.getTestimonials();

    testimonialsGrid.innerHTML = testimonials.map(testimonial => `
        <article class="card testimonial-card reveal">
            <span class="quote">"</span>
            <p class="content">${testimonial.content}</p>
            <div class="author">
                <img src="${testimonial.image}" alt="${testimonial.name}" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%2394a3b8%22 width=%22100%22 height=%22100%22/><text x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2230%22>👤</text></svg>'">
                <div class="author-info">
                    <h4>${testimonial.name}</h4>
                </div>
            </div>
            <div class="rating">
                ${Array(5).fill().map((_, i) =>
        `<svg viewBox="0 0 24 24" fill="${i < testimonial.rating ? 'var(--warning)' : 'var(--border-color)'}"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`
    ).join('')}
            </div>
        </article>
    `).join('');

    initScrollReveal();
}

function loadClinicInfo() {
    const settings = DataManager.getSettings();

    // تحديث معلومات الاتصال في الفوتر
    const phoneElements = document.querySelectorAll('[data-phone]');
    phoneElements.forEach(el => el.textContent = settings.phone);

    const emailElements = document.querySelectorAll('[data-email]');
    emailElements.forEach(el => el.textContent = settings.email);

    const addressElements = document.querySelectorAll('[data-address]');
    addressElements.forEach(el => el.textContent = settings.address);
}

// ========================================
// وظائف مساعدة
// ========================================

function formatDate(dateString) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('ar-SA', options);
}

function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'م' : 'ص';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type}`;
    notification.innerHTML = `
        <svg viewBox="0 0 24 24" width="24" height="24">
            ${type === 'success' ? '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>' :
            type === 'danger' ? '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>' :
                '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>'}
        </svg>
        <span>${message}</span>
    `;

    notification.style.cssText = 'position: fixed; top: 100px; left: 50%; transform: translateX(-50%); z-index: 3000; min-width: 300px;';
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(-50%) translateY(-20px)';
        notification.style.transition = 'all 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// تصدير الوظائف للاستخدام العام
window.formatDate = formatDate;
window.formatTime = formatTime;
window.showNotification = showNotification;
