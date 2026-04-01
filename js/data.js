/**
 * نظام إدارة البيانات - موقع عيادة الأسنان
 * يستخدم LocalStorage للتخزين المحلي
 */

// ========================================
// البيانات الافتراضية
// ========================================

const defaultDoctors = [
    {
        id: 1,
        name: "د. أحمد محمد الخطيب",
        specialty: "طب الأسنان العام",
        experience: 15,
        bio: "طبيب أسنان ذو خبرة واسعة في علاج جميع مشاكل الأسنان واللثة",
        image: "images/doctors/doctor1.jpg",
        services: [1, 2, 5],
        schedule: {
            sunday: { start: "09:00", end: "17:00" },
            monday: { start: "09:00", end: "17:00" },
            tuesday: { start: "09:00", end: "17:00" },
            wednesday: { start: "09:00", end: "17:00" },
            thursday: { start: "09:00", end: "14:00" },
            friday: null,
            saturday: null
        }
    },
    {
        id: 2,
        name: "د. سارة عبدالله النعيم",
        specialty: "تقويم الأسنان",
        experience: 12,
        bio: "متخصصة في تقويم الأسنان للأطفال والكبار باستخدام أحدث التقنيات",
        image: "images/doctors/doctor2.jpg",
        services: [2],
        schedule: {
            sunday: { start: "10:00", end: "18:00" },
            monday: { start: "10:00", end: "18:00" },
            tuesday: null,
            wednesday: { start: "10:00", end: "18:00" },
            thursday: { start: "10:00", end: "18:00" },
            friday: null,
            saturday: null
        }
    },
    {
        id: 3,
        name: "د. محمود علي الحسن",
        specialty: "زراعة الأسنان",
        experience: 18,
        bio: "خبير في زراعة الأسنان وجراحة الفم والفكين",
        image: "images/doctors/doctor3.jpg",
        services: [3, 6],
        schedule: {
            sunday: { start: "08:00", end: "16:00" },
            monday: { start: "08:00", end: "16:00" },
            tuesday: { start: "08:00", end: "16:00" },
            wednesday: null,
            thursday: { start: "08:00", end: "14:00" },
            friday: null,
            saturday: null
        }
    },
    {
        id: 4,
        name: "د. نورا حسين السيد",
        specialty: "تجميل الأسنان",
        experience: 10,
        bio: "متخصصة في تجميل وتبييض الأسنان وابتسامة هوليوود",
        image: "images/doctors/doctor4.jpg",
        services: [4, 5],
        schedule: {
            sunday: { start: "11:00", end: "19:00" },
            monday: { start: "11:00", end: "19:00" },
            tuesday: { start: "11:00", end: "19:00" },
            wednesday: { start: "11:00", end: "19:00" },
            thursday: null,
            friday: null,
            saturday: null
        }
    }
];

const defaultServices = [
    {
        id: 1,
        name: "علاج الأسنان",
        description: "علاج شامل لجميع مشاكل الأسنان من تسوس وحشوات وعلاج العصب",
        icon: "tooth",
        image: "images/الخدمات/general.png",
        price: "من 100 ريال"
    },
    {
        id: 2,
        name: "تقويم الأسنان",
        description: "تقويم الأسنان للأطفال والكبار بأحدث الطرق والتقنيات المتطورة",
        icon: "braces",
        image: "images/الخدمات/orthodontics.png",
        price: "من 3000 ريال"
    },
    {
        id: 3,
        name: "زراعة الأسنان",
        description: "زراعة أسنان بأعلى جودة من ماركات عالمية مع ضمان طويل",
        icon: "implant",
        image: "images/الخدمات/implants.png",
        price: "من 2500 ريال"
    },
    {
        id: 4,
        name: "تجميل الأسنان",
        description: "فينير وابتسامة هوليوود لأسنان مثالية وابتسامة ساحرة",
        icon: "smile",
        image: "images/الخدمات/cosmetic.png",
        price: "من 1500 ريال"
    },
    {
        id: 5,
        name: "تنظيف وتبييض",
        description: "تنظيف احترافي للأسنان وإزالة الجير مع جلسات تبييض متقدمة",
        icon: "clean",
        image: "images/الخدمات/whitening.png",
        price: "من 200 ريال"
    },
    {
        id: 6,
        name: "جراحة الفم",
        description: "عمليات جراحية للفم والفكين وخلع ضروس العقل",
        icon: "surgery",
        image: "images/الخدمات/surgery.png",
        price: "من 500 ريال"
    }
];

const defaultTestimonials = [
    {
        id: 1,
        name: "محمد أحمد",
        content: "تجربة ممتازة جداً، الطاقم الطبي محترف والعيادة نظيفة ومريحة. أنصح الجميع بزيارتهم.",
        rating: 5,
        image: "images/testimonials/patient1.jpg"
    },
    {
        id: 2,
        name: "فاطمة الزهراء",
        content: "عملت تقويم لابنتي عند الدكتورة سارة والنتائج مذهلة. شكراً جزيلاً لكم.",
        rating: 5,
        image: "images/testimonials/patient1.jpg"
    },
    {
        id: 3,
        name: "عبدالله السعيد",
        content: "أفضل عيادة أسنان زرتها، المواعيد دقيقة والأسعار مناسبة والخدمة راقية.",
        rating: 5,
        image: "images/testimonials/patient1.jpg"
    }
];

const defaultSettings = {
    clinicName: "عيادة الابتسامة",
    clinicNameEn: "Smile Clinic",
    phone: "+966 50 123 4567",
    whatsapp: "966501234567",
    email: "info@smileclinic.com",
    address: "شارع الملك فهد، الرياض، المملكة العربية السعودية",
    workingHours: {
        sunday: { open: "09:00", close: "21:00" },
        monday: { open: "09:00", close: "21:00" },
        tuesday: { open: "09:00", close: "21:00" },
        wednesday: { open: "09:00", close: "21:00" },
        thursday: { open: "09:00", close: "17:00" },
        friday: null,
        saturday: null
    },
    appointmentDuration: 30, // بالدقائق
    appointmentGap: 10 // فترة راحة بين المواعيد
};

// ========================================
// وظائف إدارة LocalStorage
// ========================================

const DataManager = {
    // تهيئة البيانات الافتراضية
    init() {
        const CURRENT_VERSION = '1.4'; // Incremented to force update with new Arabic folder paths
        const savedVersion = localStorage.getItem('clinic_data_version');

        if (!localStorage.getItem('clinic_initialized') || savedVersion !== CURRENT_VERSION) {
            console.log('Initializing/Updating clinic data to version', CURRENT_VERSION);
            this.setDoctors(defaultDoctors);
            this.setServices(defaultServices);
            this.setTestimonials(defaultTestimonials);
            this.setSettings(defaultSettings);

            // لا نحذف المواعيد أو المرضى عند التحديث إلا إذا كان أول مرة
            if (!localStorage.getItem('clinic_initialized')) {
                this.setAppointments([]);
                this.setPatients([]);
            }

            localStorage.setItem('clinic_initialized', 'true');
            localStorage.setItem('clinic_data_version', CURRENT_VERSION);
        }
    },

    // ======== الأطباء ========
    getDoctors() {
        return JSON.parse(localStorage.getItem('clinic_doctors') || '[]');
    },

    setDoctors(doctors) {
        localStorage.setItem('clinic_doctors', JSON.stringify(doctors));
    },

    getDoctorById(id) {
        return this.getDoctors().find(d => d.id === parseInt(id));
    },

    addDoctor(doctor) {
        const doctors = this.getDoctors();
        doctor.id = Date.now();
        doctors.push(doctor);
        this.setDoctors(doctors);
        return doctor;
    },

    updateDoctor(id, data) {
        const doctors = this.getDoctors();
        const index = doctors.findIndex(d => d.id === parseInt(id));
        if (index !== -1) {
            doctors[index] = { ...doctors[index], ...data };
            this.setDoctors(doctors);
            return doctors[index];
        }
        return null;
    },

    deleteDoctor(id) {
        const doctors = this.getDoctors().filter(d => d.id !== parseInt(id));
        this.setDoctors(doctors);
    },

    // ======== الخدمات ========
    getServices() {
        return JSON.parse(localStorage.getItem('clinic_services') || '[]');
    },

    setServices(services) {
        localStorage.setItem('clinic_services', JSON.stringify(services));
    },

    getServiceById(id) {
        return this.getServices().find(s => s.id === parseInt(id));
    },

    addService(service) {
        const services = this.getServices();
        service.id = Date.now();
        services.push(service);
        this.setServices(services);
        return service;
    },

    updateService(id, data) {
        const services = this.getServices();
        const index = services.findIndex(s => s.id === parseInt(id));
        if (index !== -1) {
            services[index] = { ...services[index], ...data };
            this.setServices(services);
            return services[index];
        }
        return null;
    },

    deleteService(id) {
        const services = this.getServices().filter(s => s.id !== parseInt(id));
        this.setServices(services);
    },

    // ======== المواعيد ========
    getAppointments() {
        return JSON.parse(localStorage.getItem('clinic_appointments') || '[]');
    },

    setAppointments(appointments) {
        localStorage.setItem('clinic_appointments', JSON.stringify(appointments));
    },

    getAppointmentById(id) {
        return this.getAppointments().find(a => a.id === parseInt(id));
    },

    addAppointment(appointment) {
        const appointments = this.getAppointments();
        appointment.id = Date.now();
        appointment.createdAt = new Date().toISOString();
        appointment.status = 'pending';
        appointments.push(appointment);
        this.setAppointments(appointments);

        // إضافة المريض إذا لم يكن موجوداً
        this.addOrUpdatePatient({
            name: appointment.patientName,
            phone: appointment.patientPhone,
            email: appointment.patientEmail
        });

        return appointment;
    },

    updateAppointment(id, data) {
        const appointments = this.getAppointments();
        const index = appointments.findIndex(a => a.id === parseInt(id));
        if (index !== -1) {
            appointments[index] = { ...appointments[index], ...data };
            this.setAppointments(appointments);
            return appointments[index];
        }
        return null;
    },

    deleteAppointment(id) {
        const appointments = this.getAppointments().filter(a => a.id !== parseInt(id));
        this.setAppointments(appointments);
    },

    getAppointmentsByDate(date) {
        return this.getAppointments().filter(a => a.date === date);
    },

    getAppointmentsByDoctor(doctorId) {
        return this.getAppointments().filter(a => a.doctorId === parseInt(doctorId));
    },

    getTodayAppointments() {
        const today = new Date().toISOString().split('T')[0];
        return this.getAppointmentsByDate(today);
    },

    // ======== المرضى ========
    getPatients() {
        return JSON.parse(localStorage.getItem('clinic_patients') || '[]');
    },

    setPatients(patients) {
        localStorage.setItem('clinic_patients', JSON.stringify(patients));
    },

    getPatientById(id) {
        return this.getPatients().find(p => p.id === parseInt(id));
    },

    getPatientByPhone(phone) {
        return this.getPatients().find(p => p.phone === phone);
    },

    addOrUpdatePatient(patientData) {
        const patients = this.getPatients();
        const existingIndex = patients.findIndex(p => p.phone === patientData.phone);

        if (existingIndex !== -1) {
            patients[existingIndex] = { ...patients[existingIndex], ...patientData };
        } else {
            patientData.id = Date.now();
            patientData.createdAt = new Date().toISOString();
            patients.push(patientData);
        }

        this.setPatients(patients);
        return patientData;
    },

    deletePatient(id) {
        const patients = this.getPatients().filter(p => p.id !== parseInt(id));
        this.setPatients(patients);
    },

    getPatientAppointments(patientPhone) {
        return this.getAppointments().filter(a => a.patientPhone === patientPhone);
    },

    // ======== آراء المرضى ========
    getTestimonials() {
        return JSON.parse(localStorage.getItem('clinic_testimonials') || '[]');
    },

    setTestimonials(testimonials) {
        localStorage.setItem('clinic_testimonials', JSON.stringify(testimonials));
    },

    addTestimonial(testimonial) {
        const testimonials = this.getTestimonials();
        testimonial.id = Date.now();
        testimonials.push(testimonial);
        this.setTestimonials(testimonials);
        return testimonial;
    },

    deleteTestimonial(id) {
        const testimonials = this.getTestimonials().filter(t => t.id !== parseInt(id));
        this.setTestimonials(testimonials);
    },

    // ======== الإعدادات ========
    getSettings() {
        return JSON.parse(localStorage.getItem('clinic_settings') || '{}');
    },

    setSettings(settings) {
        localStorage.setItem('clinic_settings', JSON.stringify(settings));
    },

    updateSettings(newSettings) {
        const settings = this.getSettings();
        this.setSettings({ ...settings, ...newSettings });
    },

    // ======== الأوقات المتاحة ========
    getAvailableSlots(doctorId, date) {
        const doctor = this.getDoctorById(doctorId);
        if (!doctor) return [];

        const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
        const doctorSchedule = doctor.schedule[dayOfWeek];

        if (!doctorSchedule) return []; // يوم إجازة

        const settings = this.getSettings();
        const bookedAppointments = this.getAppointments().filter(
            a => a.doctorId === parseInt(doctorId) &&
                a.date === date &&
                a.status !== 'cancelled'
        );

        const bookedTimes = bookedAppointments.map(a => a.time);
        const slots = [];

        let currentTime = this.timeToMinutes(doctorSchedule.start);
        const endTime = this.timeToMinutes(doctorSchedule.end);
        const duration = settings.appointmentDuration || 30;
        const gap = settings.appointmentGap || 10;

        while (currentTime + duration <= endTime) {
            const timeString = this.minutesToTime(currentTime);
            if (!bookedTimes.includes(timeString)) {
                slots.push(timeString);
            }
            currentTime += duration + gap;
        }

        return slots;
    },

    timeToMinutes(time) {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    },

    minutesToTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
    },

    // ======== الإحصائيات ========
    getStats() {
        const appointments = this.getAppointments();
        const today = new Date().toISOString().split('T')[0];

        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);

        return {
            totalPatients: this.getPatients().length,
            totalAppointments: appointments.length,
            todayAppointments: appointments.filter(a => a.date === today).length,
            weekAppointments: appointments.filter(a => {
                const appDate = new Date(a.date);
                return appDate >= weekStart && appDate <= weekEnd;
            }).length,
            pendingAppointments: appointments.filter(a => a.status === 'pending').length,
            confirmedAppointments: appointments.filter(a => a.status === 'confirmed').length,
            cancelledAppointments: appointments.filter(a => a.status === 'cancelled').length
        };
    }
};

// تهيئة البيانات عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    DataManager.init();
});

// تصدير للاستخدام في ملفات أخرى
window.DataManager = DataManager;
