/**
 * JavaScript لوحة التحكم الإدارية
 */

// ========================================
// التهيئة
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    initAdminSidebar();
    initAdminTheme();
    loadAdminData();
});

// ========================================
// المصادقة
// ========================================

const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

function checkAdminAuth() {
    const isLoginPage = window.location.pathname.includes('login.html');
    const isLoggedIn = sessionStorage.getItem('admin_logged_in') === 'true';

    if (!isLoggedIn && !isLoginPage) {
        window.location.href = 'login.html';
    }
}

function adminLogin(username, password) {
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        sessionStorage.setItem('admin_logged_in', 'true');
        sessionStorage.setItem('admin_user', JSON.stringify({
            name: 'مدير النظام',
            role: 'admin'
        }));
        return true;
    }
    return false;
}

function adminLogout() {
    sessionStorage.removeItem('admin_logged_in');
    sessionStorage.removeItem('admin_user');
    window.location.href = 'login.html';
}

// ========================================
// الشريط الجانبي
// ========================================

function initAdminSidebar() {
    const sidebar = document.querySelector('.admin-sidebar');
    const toggle = document.querySelector('.sidebar-toggle');
    let overlay = document.querySelector('.sidebar-overlay');

    // إنشاء الـ overlay برمجياً إذا لم يكن موجوداً
    if (!overlay && sidebar) {
        overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        sidebar.parentElement.appendChild(overlay);
    }

    if (toggle && sidebar) {
        toggle.addEventListener('click', () => {
            sidebar.classList.add('active');
            overlay?.classList.add('active');
            document.body.style.overflow = 'hidden'; // منع التمرير عند فتح القائمة
        });

        if (overlay) {
            overlay.addEventListener('click', () => {
                sidebar.classList.remove('active');
                overlay.classList.remove('active');
                document.body.style.overflow = '';
            });
        }

        const closeBtn = document.querySelector('.sidebar-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                sidebar.classList.remove('active');
                overlay?.classList.remove('active');
                document.body.style.overflow = '';
            });
        }
    }

    // تحديد الصفحة النشطة
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.sidebar-nav a');

    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });
}

function initAdminTheme() {
    const themeToggle = document.querySelector('.theme-toggle');
    const savedTheme = localStorage.getItem('theme') || 'light';

    document.documentElement.setAttribute('data-theme', savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }
}

// ========================================
// تحميل البيانات
// ========================================

function loadAdminData() {
    loadDashboardStats();
    loadAppointmentsTable();
    loadDoctorsTable();
    loadPatientsTable();
}

function loadDashboardStats() {
    const stats = DataManager.getStats();

    // تحديث الإحصائيات في الصفحة
    const todayEl = document.getElementById('stat-today');
    const weekEl = document.getElementById('stat-week');
    const patientsEl = document.getElementById('stat-patients');
    const pendingEl = document.getElementById('stat-pending');

    if (todayEl) todayEl.textContent = stats.todayAppointments;
    if (weekEl) weekEl.textContent = stats.weekAppointments;
    if (patientsEl) patientsEl.textContent = stats.totalPatients;
    if (pendingEl) pendingEl.textContent = stats.pendingAppointments;
}

// ========================================
// إدارة المواعيد
// ========================================

function loadAppointmentsTable(filter = {}) {
    const tableBody = document.getElementById('appointments-table-body');
    if (!tableBody) return;

    let appointments = DataManager.getAppointments();

    // تطبيق الفلاتر
    if (filter.status) {
        appointments = appointments.filter(a => a.status === filter.status);
    }
    if (filter.date) {
        appointments = appointments.filter(a => a.date === filter.date);
    }
    if (filter.doctorId) {
        appointments = appointments.filter(a => a.doctorId === parseInt(filter.doctorId));
    }

    // ترتيب تنازلي
    appointments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (appointments.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center" style="padding: var(--spacing-2xl);">
                    لا توجد مواعيد
                </td>
            </tr>
        `;
        return;
    }

    const statusMap = {
        pending: { text: 'قيد الانتظار', class: 'badge-warning' },
        confirmed: { text: 'مؤكد', class: 'badge-success' },
        cancelled: { text: 'ملغي', class: 'badge-danger' },
        completed: { text: 'مكتمل', class: 'badge-info' }
    };

    tableBody.innerHTML = appointments.map(apt => {
        const doctor = DataManager.getDoctorById(apt.doctorId);
        const service = DataManager.getServiceById(apt.serviceId);
        const status = statusMap[apt.status] || statusMap.pending;

        return `
            <tr>
                <td data-label="المعرف">#${apt.id}</td>
                <td data-label="المريض">${apt.patientName}</td>
                <td data-label="الهاتف">${apt.patientPhone}</td>
                <td data-label="الخدمة">${service?.name || '-'}</td>
                <td data-label="الطبيب">${doctor?.name || '-'}</td>
                <td data-label="التوقيت">${formatDate(apt.date)} - ${formatTime(apt.time)}</td>
                <td data-label="الحالة"><span class="badge ${status.class}">${status.text}</span></td>
                <td>
                    <div style="display: flex; gap: var(--spacing-xs);">
                        ${apt.status === 'pending' ? `
                            <button class="action-btn view" onclick="confirmAppointment(${apt.id})" title="تأكيد">
                                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                            </button>
                        ` : ''}
                        <button class="action-btn edit" onclick="editAppointment(${apt.id})" title="تعديل">
                            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                        </button>
                        <button class="action-btn delete" onclick="deleteAppointment(${apt.id})" title="حذف">
                            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 9v10H8V9h8m-1.5-6h-5l-1 1H5v2h14V4h-3.5l-1-1zM18 7H6v12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7z"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function confirmAppointment(id) {
    if (confirm('هل تريد تأكيد هذا الموعد؟')) {
        DataManager.updateAppointment(id, { status: 'confirmed' });
        loadAppointmentsTable();
        loadDashboardStats();
        showAdminNotification('تم تأكيد الموعد بنجاح', 'success');
    }
}

function cancelAppointment(id) {
    if (confirm('هل تريد إلغاء هذا الموعد؟')) {
        DataManager.updateAppointment(id, { status: 'cancelled' });
        loadAppointmentsTable();
        loadDashboardStats();
        showAdminNotification('تم إلغاء الموعد', 'warning');
    }
}

function deleteAppointment(id) {
    if (confirm('هل أنت متأكد من حذف هذا الموعد؟')) {
        DataManager.deleteAppointment(id);
        loadAppointmentsTable();
        loadDashboardStats();
        showAdminNotification('تم حذف الموعد', 'danger');
    }
}

function editAppointment(id) {
    const apt = DataManager.getAppointmentById(id);
    if (!apt) return;

    // فتح نافذة التعديل
    openModal('edit-appointment-modal', apt);
}

// ========================================
// إدارة الأطباء
// ========================================

function loadDoctorsTable() {
    const tableBody = document.getElementById('doctors-table-body');
    if (!tableBody) return;

    const doctors = DataManager.getDoctors();
    const services = DataManager.getServices();

    tableBody.innerHTML = doctors.map(doctor => {
        const doctorServices = services.filter(s => doctor.services.includes(s.id));

        return `
            <tr>
                <td data-label="الطبيب">
                    <div style="display: flex; align-items: center; gap: var(--spacing-md);">
                        <img src="${doctor.image}" alt="${doctor.name}" 
                             style="width: 40px; height: 40px; border-radius: var(--radius-full); object-fit: cover;"
                             onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><circle cx=%2220%22 cy=%2220%22 r=%2220%22 fill=%22%230ea5e9%22/><text x=%2220%22 y=%2226%22 text-anchor=%22middle%22 fill=%22white%22 font-size=%2216%22>👨‍⚕️</text></svg>'">
                        <div>
                            <strong>${doctor.name}</strong>
                        </div>
                    </div>
                </td>
                <td data-label="التخصص">${doctor.specialty}</td>
                <td data-label="الخبرة">${doctor.experience} سنة</td>
                <td data-label="الخدمات">${doctorServices.map(s => `<span class="badge badge-primary" style="margin: 2px;">${s.name}</span>`).join('')}</td>
                <td>
                    <div style="display: flex; gap: var(--spacing-xs);">
                        <button class="action-btn edit" onclick="editDoctor(${doctor.id})" title="تعديل">
                            <svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                        </button>
                        <button class="action-btn delete" onclick="deleteDoctor(${doctor.id})" title="حذف">
                            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function deleteDoctor(id) {
    if (confirm('هل أنت متأكد من حذف هذا الطبيب؟')) {
        DataManager.deleteDoctor(id);
        loadDoctorsTable();
        showAdminNotification('تم حذف الطبيب', 'danger');
    }
}

function editDoctor(id) {
    const doctor = DataManager.getDoctorById(id);
    if (doctor) {
        openModal('edit-doctor-modal', doctor);
    }
}

// ========================================
// إدارة المرضى
// ========================================

function loadPatientsTable(search = '') {
    const tableBody = document.getElementById('patients-table-body');
    if (!tableBody) return;

    let patients = DataManager.getPatients();

    if (search) {
        const searchLower = search.toLowerCase();
        patients = patients.filter(p =>
            p.name.toLowerCase().includes(searchLower) ||
            p.phone.includes(search)
        );
    }

    if (patients.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center" style="padding: var(--spacing-2xl);">
                    لا يوجد مرضى
                </td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = patients.map(patient => {
        const appointments = DataManager.getPatientAppointments(patient.phone);
        const lastAppointment = appointments.sort((a, b) => new Date(b.date) - new Date(a.date))[0];

        return `
            <tr>
                <td data-label="الاسم">${patient.name}</td>
                <td data-label="الهاتف">${patient.phone}</td>
                <td data-label="البريد">${patient.email || '-'}</td>
                <td data-label="المواعيد">${appointments.length} موعد</td>
                <td data-label="آخر زيارة">${lastAppointment ? formatDate(lastAppointment.date) : '-'}</td>
                <td>
                    <div style="display: flex; gap: var(--spacing-xs);">
                        <button class="action-btn view" onclick="viewPatient('${patient.phone}')" title="عرض">
                            <svg viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/></svg>
                        </button>
                        <button class="action-btn delete" onclick="deletePatient(${patient.id})" title="حذف">
                            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function deletePatient(id) {
    if (confirm('هل أنت متأكد من حذف هذا المريض؟')) {
        DataManager.deletePatient(id);
        loadPatientsTable();
        showAdminNotification('تم حذف المريض', 'danger');
    }
}

function viewPatient(phone) {
    const patient = DataManager.getPatientByPhone(phone);
    const appointments = DataManager.getPatientAppointments(phone);

    if (patient) {
        openModal('view-patient-modal', { patient, appointments });
    }
}

// ========================================
// Modals
// ========================================

function openModal(modalId, data = null) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.add('active');

    // ملء البيانات إذا وجدت
    if (data) {
        populateModalData(modalId, data);
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

function populateModalData(modalId, data) {
    // ملء بيانات النموذج حسب نوع المودال
    const modal = document.getElementById(modalId);
    if (!modal) return;

    const inputs = modal.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        const name = input.name;
        if (name && data[name] !== undefined) {
            input.value = data[name];
        }
    });
}

// ========================================
// الإشعارات
// ========================================

function showAdminNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type}`;
    notification.style.cssText = 'position: fixed; top: 80px; left: 50%; transform: translateX(-50%); z-index: 3000; min-width: 300px; animation: fadeIn 0.3s ease;';

    const icons = {
        success: '<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>',
        danger: '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>',
        warning: '<path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>',
        info: '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>'
    };

    notification.innerHTML = `
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">${icons[type] || icons.info}</svg>
        <span>${message}</span>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(-50%) translateY(-20px)';
        notification.style.transition = 'all 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========================================
// تصدير الوظائف
// ========================================

window.adminLogin = adminLogin;
window.adminLogout = adminLogout;
window.loadAppointmentsTable = loadAppointmentsTable;
window.confirmAppointment = confirmAppointment;
window.cancelAppointment = cancelAppointment;
window.deleteAppointment = deleteAppointment;
window.editAppointment = editAppointment;
window.loadDoctorsTable = loadDoctorsTable;
window.deleteDoctor = deleteDoctor;
window.editDoctor = editDoctor;
window.loadPatientsTable = loadPatientsTable;
window.deletePatient = deletePatient;
window.viewPatient = viewPatient;
window.openModal = openModal;
window.closeModal = closeModal;
window.showAdminNotification = showAdminNotification;
