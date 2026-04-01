/**
 * نظام حجز المواعيد - موقع عيادة الأسنان
 */

document.addEventListener('DOMContentLoaded', () => {
    initBookingSystem();
});

let currentStep = 1;
let bookingData = {
    serviceId: null,
    doctorId: null,
    date: null,
    time: null,
    patientName: '',
    patientPhone: '',
    patientEmail: ''
};

function initBookingSystem() {
    const bookingForm = document.getElementById('booking-form');
    if (!bookingForm) return;

    // التحقق من وجود معلمات في URL
    const urlParams = new URLSearchParams(window.location.search);
    const doctorId = urlParams.get('doctor');
    const serviceId = urlParams.get('service');

    if (serviceId) {
        bookingData.serviceId = parseInt(serviceId);
    }
    if (doctorId) {
        bookingData.doctorId = parseInt(doctorId);
    }

    loadServices();
    updateSteps();
}

// ========================================
// الخطوة 1: اختيار الخدمة
// ========================================

function loadServices() {
    const servicesContainer = document.getElementById('services-selection');
    if (!servicesContainer) return;

    const services = DataManager.getServices();

    servicesContainer.innerHTML = services.map(service => `
        <div class="service-option ${bookingData.serviceId === service.id ? 'selected' : ''}" 
             data-id="${service.id}" 
             onclick="selectService(${service.id})">
            <div class="service-icon">
                <svg viewBox="0 0 24 24" fill="var(--primary)">
                    <circle cx="12" cy="12" r="10" fill="none" stroke="var(--primary)" stroke-width="2"/>
                    <path d="M9 12l2 2 4-4" fill="none" stroke="var(--primary)" stroke-width="2"/>
                </svg>
            </div>
            <div class="service-info">
                <h4>${service.name}</h4>
                <p>${service.description}</p>
                <span class="price">${service.price}</span>
            </div>
        </div>
    `).join('');

    // إضافة CSS للخيارات
    addOptionStyles();
}

function selectService(serviceId) {
    bookingData.serviceId = serviceId;

    document.querySelectorAll('.service-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    document.querySelector(`.service-option[data-id="${serviceId}"]`)?.classList.add('selected');
}

// ========================================
// الخطوة 2: اختيار الطبيب
// ========================================

function loadDoctors() {
    const doctorsContainer = document.getElementById('doctors-selection');
    if (!doctorsContainer) return;

    const doctors = DataManager.getDoctors();
    const service = DataManager.getServiceById(bookingData.serviceId);

    // فلترة الأطباء حسب الخدمة
    const filteredDoctors = service
        ? doctors.filter(d => d.services.includes(bookingData.serviceId))
        : doctors;

    if (filteredDoctors.length === 0) {
        doctorsContainer.innerHTML = `
            <div class="empty-state">
                <p>لا يوجد أطباء متاحون لهذه الخدمة حالياً</p>
            </div>
        `;
        return;
    }

    doctorsContainer.innerHTML = filteredDoctors.map(doctor => `
        <div class="doctor-option ${bookingData.doctorId === doctor.id ? 'selected' : ''}" 
             data-id="${doctor.id}" 
             onclick="selectDoctor(${doctor.id})">
            <img src="${doctor.image}" alt="${doctor.name}" onerror="this.onerror=null; this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect fill=%22%2394a3b8%22 width=%22100%22 height=%22100%22/><text x=%2250%22 y=%2255%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2230%22>👤</text></svg>'">
            <div class="doctor-info">
                <h4>${doctor.name}</h4>
                <p class="specialty">${doctor.specialty}</p>
                <p class="experience">${doctor.experience} سنة خبرة</p>
            </div>
        </div>
    `).join('');
}

function selectDoctor(doctorId) {
    bookingData.doctorId = doctorId;

    document.querySelectorAll('.doctor-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    document.querySelector(`.doctor-option[data-id="${doctorId}"]`)?.classList.add('selected');
}

// ========================================
// الخطوة 3: اختيار التاريخ والوقت
// ========================================

let currentMonth = new Date();

function loadCalendar() {
    const calendarContainer = document.getElementById('calendar-container');
    if (!calendarContainer) return;

    renderCalendar();
}

function renderCalendar() {
    const calendarContainer = document.getElementById('calendar-container');
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay();

    const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const dayNames = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

    let html = `
        <div class="calendar">
            <div class="calendar-header">
                <button type="button" onclick="prevMonth()">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                        <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
                    </svg>
                </button>
                <h3>${monthNames[month]} ${year}</h3>
                <button type="button" onclick="nextMonth()">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                        <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/>
                    </svg>
                </button>
            </div>
            <div class="calendar-days">
                ${dayNames.map(d => `<div class="day-name">${d}</div>`).join('')}
    `;

    // أيام الشهر السابق (فارغة)
    for (let i = 0; i < startDay; i++) {
        html += '<div class="day other-month"></div>';
    }

    // أيام الشهر الحالي
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let day = 1; day <= lastDay.getDate(); day++) {
        const date = new Date(year, month, day);
        const dateString = date.toISOString().split('T')[0];
        const isPast = date < today;
        const isToday = date.getTime() === today.getTime();
        const isSelected = bookingData.date === dateString;
        const doctor = DataManager.getDoctorById(bookingData.doctorId);
        const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
        const isWorkingDay = doctor?.schedule[dayOfWeek] !== null;

        let classes = 'day';
        if (isPast || !isWorkingDay) classes += ' disabled';
        if (isToday) classes += ' today';
        if (isSelected) classes += ' selected';

        html += `<div class="${classes}" ${!isPast && isWorkingDay ? `onclick="selectDate('${dateString}')"` : ''}>${day}</div>`;
    }

    html += '</div></div>';
    calendarContainer.innerHTML = html;
}

function prevMonth() {
    currentMonth.setMonth(currentMonth.getMonth() - 1);
    renderCalendar();
}

function nextMonth() {
    currentMonth.setMonth(currentMonth.getMonth() + 1);
    renderCalendar();
}

function selectDate(dateString) {
    bookingData.date = dateString;
    renderCalendar();
    loadTimeSlots();
}

function loadTimeSlots() {
    const slotsContainer = document.getElementById('time-slots');
    if (!slotsContainer || !bookingData.date) {
        if (slotsContainer) slotsContainer.innerHTML = '<p class="text-center text-secondary">اختر التاريخ أولاً</p>';
        return;
    }

    const slots = DataManager.getAvailableSlots(bookingData.doctorId, bookingData.date);

    if (slots.length === 0) {
        slotsContainer.innerHTML = '<p class="text-center text-secondary">لا توجد مواعيد متاحة في هذا اليوم</p>';
        return;
    }

    slotsContainer.innerHTML = `
        <div class="time-slots">
            ${slots.map(time => `
                <div class="time-slot ${bookingData.time === time ? 'selected' : ''}" 
                     onclick="selectTime('${time}')">
                    ${formatTime(time)}
                </div>
            `).join('')}
        </div>
    `;
}

function selectTime(time) {
    bookingData.time = time;
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('selected');
    });
    document.querySelector(`.time-slot[onclick="selectTime('${time}')"]`)?.classList.add('selected');
}

// ========================================
// الخطوة 4: بيانات المريض
// ========================================

function loadPatientForm() {
    const formContainer = document.getElementById('patient-form');
    if (!formContainer) return;

    formContainer.innerHTML = `
        <div class="form-group">
            <label class="form-label required">الاسم الكامل</label>
            <input type="text" class="form-input" id="patient-name" 
                   value="${bookingData.patientName}" 
                   placeholder="أدخل اسمك الكامل" required>
        </div>
        <div class="form-group">
            <label class="form-label required">رقم الهاتف</label>
            <input type="tel" class="form-input" id="patient-phone" 
                   value="${bookingData.patientPhone}" 
                   placeholder="05xxxxxxxx" required>
        </div>
        <div class="form-group">
            <label class="form-label">البريد الإلكتروني (اختياري)</label>
            <input type="email" class="form-input" id="patient-email" 
                   value="${bookingData.patientEmail}" 
                   placeholder="example@email.com">
        </div>
    `;
}

// ========================================
// التنقل بين الخطوات
// ========================================

function updateSteps() {
    // تحديث شريط الخطوات
    document.querySelectorAll('.step').forEach((step, index) => {
        step.classList.remove('active', 'completed');
        if (index + 1 < currentStep) {
            step.classList.add('completed');
        } else if (index + 1 === currentStep) {
            step.classList.add('active');
        }
    });

    document.querySelectorAll('.step-connector').forEach((connector, index) => {
        connector.classList.toggle('active', index + 1 < currentStep);
    });

    // إخفاء/إظهار المحتوى
    document.querySelectorAll('.step-content').forEach((content, index) => {
        content.classList.toggle('hidden', index + 1 !== currentStep);
    });

    // تحديث الأزرار
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = document.getElementById('submit-btn');

    if (prevBtn) prevBtn.style.display = currentStep === 1 ? 'none' : 'inline-flex';
    if (nextBtn) nextBtn.style.display = currentStep === 4 ? 'none' : 'inline-flex';
    if (submitBtn) submitBtn.style.display = currentStep === 4 ? 'inline-flex' : 'none';

    // تحميل محتوى الخطوة الحالية
    switch (currentStep) {
        case 1: loadServices(); break;
        case 2: loadDoctors(); break;
        case 3: loadCalendar(); break;
        case 4: loadPatientForm(); showSummary(); break;
    }
}

function nextStep() {
    if (!validateStep()) return;

    if (currentStep < 4) {
        currentStep++;
        updateSteps();
    }
}

function prevStep() {
    if (currentStep > 1) {
        currentStep--;
        updateSteps();
    }
}

function validateStep() {
    switch (currentStep) {
        case 1:
            if (!bookingData.serviceId) {
                showNotification('الرجاء اختيار الخدمة', 'danger');
                return false;
            }
            break;
        case 2:
            if (!bookingData.doctorId) {
                showNotification('الرجاء اختيار الطبيب', 'danger');
                return false;
            }
            break;
        case 3:
            if (!bookingData.date || !bookingData.time) {
                showNotification('الرجاء اختيار التاريخ والوقت', 'danger');
                return false;
            }
            break;
    }
    return true;
}

function showSummary() {
    const summaryContainer = document.getElementById('booking-summary');
    if (!summaryContainer) return;

    const service = DataManager.getServiceById(bookingData.serviceId);
    const doctor = DataManager.getDoctorById(bookingData.doctorId);

    summaryContainer.innerHTML = `
        <div class="summary-card">
            <h4>ملخص الحجز</h4>
            <div class="summary-item">
                <span>الخدمة:</span>
                <strong>${service?.name || '-'}</strong>
            </div>
            <div class="summary-item">
                <span>الطبيب:</span>
                <strong>${doctor?.name || '-'}</strong>
            </div>
            <div class="summary-item">
                <span>التاريخ:</span>
                <strong>${bookingData.date ? formatDate(bookingData.date) : '-'}</strong>
            </div>
            <div class="summary-item">
                <span>الوقت:</span>
                <strong>${bookingData.time ? formatTime(bookingData.time) : '-'}</strong>
            </div>
        </div>
    `;
}

// ========================================
// إرسال الحجز
// ========================================

function submitBooking(e) {
    if (e) e.preventDefault();

    // جمع بيانات المريض
    bookingData.patientName = document.getElementById('patient-name')?.value.trim();
    bookingData.patientPhone = document.getElementById('patient-phone')?.value.trim();
    bookingData.patientEmail = document.getElementById('patient-email')?.value.trim();

    // التحقق من البيانات
    if (!bookingData.patientName) {
        showNotification('الرجاء إدخال الاسم', 'danger');
        return;
    }
    if (!bookingData.patientPhone) {
        showNotification('الرجاء إدخال رقم الهاتف', 'danger');
        return;
    }

    // حفظ الحجز
    const appointment = DataManager.addAppointment(bookingData);

    // إظهار رسالة النجاح
    showSuccessModal(appointment);
}

function showSuccessModal(appointment) {
    const doctor = DataManager.getDoctorById(appointment.doctorId);
    const service = DataManager.getServiceById(appointment.serviceId);

    const modal = document.createElement('div');
    modal.className = 'modal-overlay active';
    modal.innerHTML = `
        <div class="modal">
            <div class="modal-body confirm-dialog">
                <div class="icon success">
                    <svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                </div>
                <h3>تم الحجز بنجاح!</h3>
                <p>سيتم التواصل معكم لتأكيد الموعد</p>
                <div class="summary-card" style="text-align: right; background: var(--bg-secondary); padding: var(--spacing-lg); border-radius: var(--radius-lg); margin: var(--spacing-lg) 0;">
                    <p><strong>رقم الحجز:</strong> #${appointment.id}</p>
                    <p><strong>الخدمة:</strong> ${service?.name}</p>
                    <p><strong>الطبيب:</strong> ${doctor?.name}</p>
                    <p><strong>التاريخ:</strong> ${formatDate(appointment.date)}</p>
                    <p><strong>الوقت:</strong> ${formatTime(appointment.time)}</p>
                </div>
                <button class="btn btn-primary" onclick="window.location.href='index.html'">
                    العودة للرئيسية
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

// ========================================
// أنماط إضافية
// ========================================

function addOptionStyles() {
    if (document.getElementById('booking-styles')) return;

    const styles = document.createElement('style');
    styles.id = 'booking-styles';
    styles.textContent = `
        .service-option, .doctor-option {
            display: flex;
            gap: var(--spacing-lg);
            padding: var(--spacing-lg);
            border: 2px solid var(--border-color);
            border-radius: var(--radius-xl);
            cursor: pointer;
            transition: all var(--transition-fast);
            margin-bottom: var(--spacing-md);
        }
        .service-option:hover, .doctor-option:hover {
            border-color: var(--primary);
            background: var(--primary-lighter);
        }
        .service-option.selected, .doctor-option.selected {
            border-color: var(--primary);
            background: var(--primary-lighter);
        }
        .doctor-option img {
            width: 80px;
            height: 80px;
            border-radius: var(--radius-full);
            object-fit: cover;
        }
        .service-icon svg {
            width: 50px;
            height: 50px;
        }
        .summary-card {
            background: var(--bg-secondary);
            padding: var(--spacing-xl);
            border-radius: var(--radius-xl);
            margin-bottom: var(--spacing-lg);
        }
        .summary-card h4 {
            margin-bottom: var(--spacing-lg);
            color: var(--text-primary);
        }
        .summary-item {
            display: flex;
            justify-content: space-between;
            padding: var(--spacing-sm) 0;
            border-bottom: 1px solid var(--border-color);
        }
        .summary-item:last-child {
            border-bottom: none;
        }
    `;
    document.head.appendChild(styles);
}

// تصدير الوظائف
window.nextStep = nextStep;
window.prevStep = prevStep;
window.submitBooking = submitBooking;
window.selectService = selectService;
window.selectDoctor = selectDoctor;
window.selectDate = selectDate;
window.selectTime = selectTime;
window.prevMonth = prevMonth;
window.nextMonth = nextMonth;
