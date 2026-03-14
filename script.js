let studentsList = [];
let employeesList = [];
let editingStudentRoll = null;
let editingEmployeeId = null;
let studentPerformanceData = {};
let studentCurrentProgress = {
    paraId: "",
    surahIndex: 0,
    isFinished: false,
    hifzType: "hifz" // Default: Hifz mode
};
let currentUserRole = 'admin';
let classCount = 3;
let todayAttendance = {};

document.addEventListener('DOMContentLoaded', () => {
    // Current Date/Time
    function updateDateTime() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        // Using Arabic local for Hijri-like aesthetic or Urdu, but standard representation is fine
        const dateString = now.toLocaleDateString('ur-PK', options);
        // Fallback or simple format if ur-PK is not fully supported
        const simpleDate = now.getDate() + ' / ' + (now.getMonth() + 1) + ' / ' + now.getFullYear();
        document.getElementById('current-datetime').innerHTML = `<i class="far fa-calendar-alt"></i> ${simpleDate}`;
        const dailyDateEl = document.getElementById('daily-report-date');
        if (dailyDateEl) dailyDateEl.innerText = simpleDate;
    }
    updateDateTime();
    setInterval(updateDateTime, 60000);

    // Sidebar View Switching
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.getAttribute('data-target');
            switchView(target);

            // Update active state in nav
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Mobile Menu
    const burger = document.getElementById('burger-menu');
    const sidebar = document.getElementById('sidebar');
    if (burger) {
        burger.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }

    // Tabs in Education
    // Tabs in Education and other sections
    const tabs = document.querySelectorAll('.tab');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Find parent container
            const container = tab.closest('.tabs-container');
            const containerTabs = container.querySelectorAll('.tab');
            const containerContents = container.querySelectorAll('.tab-content');

            // Remove active from sibling tabs and contents
            containerTabs.forEach(t => t.classList.remove('active'));
            containerContents.forEach(c => c.classList.remove('active'));

            // Add active to clicked
            tab.classList.add('active');
            const targetId = tab.getAttribute('data-tab');
            if (targetId) {
                const targetContent = document.getElementById(targetId);
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            }
        });
    });


    // Initial cleanup: ONLY if no saved state exists
    const saved = localStorage.getItem('madrassa_state');
    if (saved) {
        const data = JSON.parse(saved);
        // Broaden cleanup check for any trace of demo data (Abdullah or Roll 101)
        if (data.studentListHtml && (data.studentListHtml.includes('عبداللہ') || data.studentListHtml.includes('101'))) {
            localStorage.removeItem('madrassa_state');
            resetAllReports();
        }
    } else {
        resetAllReports();
    }

    // Auto-generate demo data for Class 3 if empty (requested by user)
    setTimeout(() => {
        const class3Students = studentsList.filter(s => s.assignedClass === "درجہ نمبر 3 (حفظ)");
        if (class3Students.length === 0) {
            if (typeof generateDemoData === 'function') generateDemoData();
        }
    }, 500);
});



// Auto-login restoration
setTimeout(() => {
    if (document.getElementById('login-username')) {
        document.getElementById('login-username').value = 'admin';
        document.getElementById('login-password').value = '123';
        handleLogin();
    }
}, 100);

// Global switch view function
function switchView(viewId, titleOverwrite = null) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });

    // Show target view
    const targetView = document.getElementById(viewId);
    if (targetView) {
        targetView.classList.add('active');

        // Reset Admission View to show selection icons
        if (viewId === 'admission') {
            closeFullAdmissionForm();
        }

        // Update Title if needed
        const pageTitle = document.getElementById('page-title');

        if (titleOverwrite) {
            if (viewId === 'class-dashboard') {
                document.getElementById('current-class-title').innerText = titleOverwrite;
            } else if (viewId === 'student-profile') {
                document.getElementById('student-name-title').innerText = titleOverwrite;
                loadStudentProfile(titleOverwrite);
                // Deactivated demonstration alert
                document.getElementById('performance-alert').classList.add('hide');
            } else if (viewId === 'employee-profile') {
                document.getElementById('emp-name-title').innerText = titleOverwrite;

                // Dynamic Rank logic based on employee name
                const rankBox = document.getElementById('emp-rank-box');
                const rankPercent = document.getElementById('emp-rank-percent');
                const rankText = document.getElementById('emp-rank-text');

                // Default placeholder rank logic for any employee profiles viewed
                rankBox.style.borderColor = '#4CAF50';
                rankBox.style.background = '#e8f5e9';
                rankPercent.style.color = '#4CAF50';
                rankPercent.innerText = '0%';
                rankText.style.background = '#4CAF50';
                rankText.innerText = 'نئی تقرری';
            }
        } else {
            // Mapping viewId to title
            const titles = {
                'dashboard': 'ہوم ڈیش بورڈ',
                'education': 'شعبہ تعلیمات',
                'finance': 'شعبہ مالیات',
                'employees': 'ملازمین ریکارڈ',
                'darul-ifta': 'دارالافتاء',
                'admission': 'نیا اندراج (طلبہ)',
                'daily-reports-view': 'یومیہ رپورٹ ریکارڈ',
                'class-dashboard': 'درجہ ڈیش بورڈ',
                'student-profile': 'طالب علم پروفائل',
                'employee-profile': 'ملازم کی پروفائل',
                'new-employee': 'نیا ملازم شامل کریں'
            };
            if (titles[viewId]) pageTitle.innerText = titles[viewId];
        }

        // Update sidebar active class if navigating programmatically
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        const matchingNav = document.querySelector(`.nav-item[data-target="${viewId}"]`);
        if (matchingNav) {
            matchingNav.classList.add('active');
        } else if (viewId === 'class-dashboard' || viewId === 'student-profile') {
            document.querySelector(`.nav-item[data-target="education"]`).classList.add('active');
        }

        // CUSTOM LOGIC: Load students for the specific class
        if (viewId === 'class-dashboard' && titleOverwrite) {
            loadClassStudents(titleOverwrite);
        }
    }

    // Smooth scroll to top
    document.querySelector('.views-container').scrollTo(0, 0);
}

// Function to filter and load students into the class table
function loadClassStudents(className, filter = 'all') {
    const tbody = document.getElementById('class-students-body');
    if (!tbody) return;

    tbody.innerHTML = ''; // Clear current rows

    // Base filter by class
    let filteredStudents = studentsList.filter(s => s.assignedClass === className);
    const totalInClass = filteredStudents.length;

    // Secondary filter by attendance if needed
    if (filter === 'present') {
        filteredStudents = filteredStudents.filter(s => todayAttendance[s.roll] === 'present');
    } else if (filter === 'absent') {
        filteredStudents = filteredStudents.filter(s => todayAttendance[s.roll] === 'absent');
    } else if (filter === 'sick') {
        filteredStudents = filteredStudents.filter(s => todayAttendance[s.roll] === 'sick');
    } else if (filter === 'leave') {
        filteredStudents = filteredStudents.filter(s => todayAttendance[s.roll] === 'leave');
    }

    if (filteredStudents.length === 0) {
        let msg = "اس درجہ میں کوئی طالب علم موجود نہیں۔";
        if (filter === 'present') msg = "آج کوئی طالب علم حاضر نہیں ہے۔";
        if (filter === 'absent') msg = "آج کوئی طالب علم غیر حاضر نہیں ہے۔";
        if (filter === 'sick') msg = "آج کوئی طالب علم بیمار نہیں ہے۔";
        if (filter === 'leave') msg = "آج کوئی طالب علم رخصت پر نہیں ہے۔";
        
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted p-20">${msg}</td></tr>`;
        updateClassStats(className, totalInClass);
        return;
    }

    filteredStudents.forEach(student => {
        const newRow = document.createElement('tr');
        newRow.className = "clickable-row";
        newRow.onclick = () => switchView('student-profile', student.name);

        const status = todayAttendance[student.roll] || 'pending';
        const statusColor = status === 'present' ? 'bg-green' : (status === 'absent' ? 'bg-red' : (status === 'sick' ? 'bg-orange' : (status === 'leave' ? 'bg-purple' : 'bg-gray')));

        // Get monthly summary
        const perf = studentPerformanceData[student.roll] || { absent: 0, sick: 0, leave: 0 };
        const summaryText = `غیر حاضر: ${perf.absent || 0} | بیمار: ${perf.sick || 0} | رخصت: ${perf.leave || 0}`;

        newRow.innerHTML = `
            <td><div class="status-circle ${statusColor}"></div></td>
            <td>${student.roll}</td>
            <td>
                <strong>${student.name}</strong>
            </td>
            <td>${student.father}</td>
            <td><span class="copyable-phone" title="کلک کر کے کاپی کریں" onclick="event.stopPropagation();" style="user-select: all; cursor: text; font-family: monospace; color: var(--primary); font-weight: 600;">${student.phone || student.whatsapp || "-"}</span></td>
            <td><small class="text-muted">${summaryText}</small></td>
            <td><button class="btn-small" onclick="event.stopPropagation(); switchView('student-profile', '${student.name}')">پروفائل دیکھیں</button></td>
        `;
        tbody.appendChild(newRow);
    });

    updateClassStats(className, totalInClass);
    if (typeof repopulateStudentSelect === 'function') repopulateStudentSelect(className);
}

// Helper to filter from stats-box clicks
function filterClassStudents(type) {
    const title = document.getElementById('current-class-title')?.innerText;
    if (!title) return;
    loadClassStudents(title, type);
    
    // Switch to Student List Tab
    const studentListTab = document.querySelector('.inner-tabs .tab[data-tab="class-students"]');
    if (studentListTab) studentListTab.click();
}

// Helper to update stats on the class dashboard
function updateClassStats(className, totalCount) {
    const classStudents = studentsList.filter(s => s.assignedClass === className);
    let present = 0, absent = 0, sick = 0, leave = 0;
    
    classStudents.forEach(s => {
        const status = todayAttendance[s.roll];
        if (status === 'present') present++;
        else if (status === 'absent') absent++;
        else if (status === 'sick') sick++;
        else if (status === 'leave') leave++;
    });

    const percent = totalCount > 0 ? Math.round((present / totalCount) * 100) : 0;

    // Update the 6 boxes in class-dashboard
    const elTotal = document.getElementById('class-total-students');
    const elPresent = document.getElementById('class-present-students');
    const elAbsent = document.getElementById('class-absent-students');
    const elSick = document.getElementById('class-sick-students');
    const elLeave = document.getElementById('class-leave-students');
    const elPercent = document.getElementById('class-attendance-percent');

    if (elTotal) elTotal.innerText = totalCount;
    if (elPresent) elPresent.innerText = present;
    if (elAbsent) elAbsent.innerText = absent;
    if (elSick) elSick.innerText = sick;
    if (elLeave) elLeave.innerText = leave;
    if (elPercent) elPercent.innerText = percent + "%";

    // Also update UI for the specific class card in the main view
    const classCards = document.querySelectorAll('.class-card');
    classCards.forEach(card => {
        const h3 = card.querySelector('h3');
        if (h3 && (h3.innerText === className || className.includes(h3.innerText))) {
            const footerSpan = card.querySelector('.class-footer span:first-child');
            if (footerSpan) {
                footerSpan.innerHTML = `<i class="fas fa-users"></i> کل طلباء: ${totalCount}`;
            }
        }
    });
}

// Function to calculate duration between two dates in Urdu format (Years, Months, Days)
function calculateStudyDuration(startDateStr) {
    if (!startDateStr || startDateStr === "-" || startDateStr === "") return "-";
    try {
        const startDate = new Date(startDateStr);
        if (isNaN(startDate.getTime())) return "-";
        
        const today = new Date();
        let y = today.getFullYear() - startDate.getFullYear();
        let m = today.getMonth() - startDate.getMonth();
        let d = today.getDate() - startDate.getDate();
        
        if (d < 0) {
            const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
            d += lastMonth.getDate();
            m--;
        }
        if (m < 0) {
            y--;
            m += 12;
        }
        
        return `${y} سال، ${m} ماہ، ${d} دن`;
    } catch (e) {
        return "-";
    }
}

// Global function to refresh all dashboard student counts accurately
function refreshAllDashboardStats() {
    // 1. Update Class Cards in Education view
    const classCards = document.querySelectorAll('.class-card:not(.add-class-card)');
    classCards.forEach(card => {
        const h3 = card.querySelector('h3');
        if (!h3) return;
        
        const cardTitle = h3.innerText;
        // Match students whose class name includes this title (e.g. "درجہ نمبر 3" matches "درجہ نمبر 3 (حفظ)")
        const studentsInClass = studentsList.filter(s => s.assignedClass && s.assignedClass.includes(cardTitle));
        const totalCount = studentsInClass.length;
        
        // Calculate Attendance for this class
        let presentCount = 0;
        studentsInClass.forEach(s => {
            if (todayAttendance[s.roll] === 'present') presentCount++;
        });
        
        const attendancePercent = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

        // Update footer count
        const footerSpan = card.querySelector('.class-footer span:first-child');
        if (footerSpan) {
            footerSpan.innerHTML = `<i class="fas fa-users"></i> کل طلباء: ${totalCount}`;
        }

        // Update progress bar and percentage text
        const progressSpan = card.querySelector('.progress-bar-wrap span');
        if (progressSpan) {
            progressSpan.innerText = `مجموعی حاضری: ${attendancePercent}%`;
        }
        
        const progressFill = card.querySelector('.progress-fill');
        if (progressFill) {
            progressFill.style.width = attendancePercent + "%";
            // Color coding
            if (attendancePercent < 50) {
                progressFill.className = "progress-fill danger";
            } else if (attendancePercent < 80) {
                progressFill.className = "progress-fill warning";
            } else {
                progressFill.className = "progress-fill";
            }
        }
    });

    // 2. Update Class Dashboard total number if active
    const activeDashboardTitle = document.getElementById('current-class-title')?.innerText;
    if (activeDashboardTitle && activeDashboardTitle !== "درجہ ڈیش بورڈ") {
         const count = studentsList.filter(s => s.assignedClass === activeDashboardTitle).length;
         updateClassStats(activeDashboardTitle, count);
    }
}

// Admission Form Handling
function openAdmissionForm(deptId, deptName) {
    // Hide selection, show form
    document.getElementById('admission-selection').classList.add('hide');
    document.getElementById('admission-form').classList.remove('hide');

    // Set title and default assigned dept
    document.getElementById('admission-form-title').innerText = deptName;
    document.getElementById('assigned-dept').value = deptName;

    // Show/hide specific fields based on dept
    if (deptId === 'adults') {
        document.getElementById('job-status-group').style.display = 'block';
        document.getElementById('job-status-input').setAttribute('required', 'true');
    } else {
        document.getElementById('job-status-group').style.display = 'none';
        document.getElementById('job-status-input').removeAttribute('required');
    }

    // Show Hifz specific education details
    if (deptId === 'hifz') {
        document.getElementById('hifz-education-section').style.display = 'block';
    } else {
        document.getElementById('hifz-education-section').style.display = 'none';
    }

    // Scroll to top
    document.querySelector('.views-container').scrollTo(0, 0);
}

function closeAdmissionForm() {
    // Hide form, show selection
    document.getElementById('admission-form').classList.add('hide');
    document.getElementById('admission-selection').classList.remove('hide');
    document.getElementById('new-admission-form').reset();
    document.querySelector('.views-container').scrollTo(0, 0);
}

function finishAdmission() {
    const studentNameInput = document.getElementById('admission-fullname');
    const fatherNameInput = document.getElementById('admission-fathername');
    const studentName = (studentNameInput && studentNameInput.value) ? studentNameInput.value : "[طالب علم کا نام]";
    const fatherName = (fatherNameInput && fatherNameInput.value) ? fatherNameInput.value : "-";
    const admissionDateInput = document.getElementById('admission-date');
    const admissionDate = (admissionDateInput && admissionDateInput.value) ? admissionDateInput.value : "-";

    // Set current student name in profile (Active student)
    const profileTitle = document.getElementById('student-name-title');
    if (profileTitle) profileTitle.innerText = studentName;

    // Set admission date in monthly report
    const monthlyAdmissionDate = document.getElementById('monthly-admission-date');
    if (monthlyAdmissionDate) monthlyAdmissionDate.innerText = admissionDate;

    // Determine target class
    const assignedClass = getSelectedClass();
    const rollNumber = editingStudentRoll ? editingStudentRoll : (studentsList.length + 101).toString();

    const studentData = {
        roll: rollNumber,
        name: studentName,
        father: fatherName,
        admissionDate: admissionDate,
        assignedClass: assignedClass,
        dob: document.getElementById('admission-dob')?.value || "-",
        phone: document.getElementById('mobile-number-ad')?.value || "-",
        whatsapp: document.getElementById('whatsapp-number-ad')?.value || "-",
        address: document.getElementById('admission-address')?.value || "-",
        guardianName: document.getElementById('admission-guardian')?.value || "-",
        guardianId: document.getElementById('admission-guardian-id')?.value || "-",
        identification: document.getElementById('admission-id')?.value || "-",
        hifzType: document.querySelector('input[name="hifz_type"]:checked')?.value || "hifz"
    };

    if (editingStudentRoll) {
        const index = studentsList.findIndex(s => s.roll === editingStudentRoll);
        if (index !== -1) {
            studentData.assignedClass = studentsList[index].assignedClass; // keep original class
            studentsList[index] = studentData;
            
            if (studentPerformanceData[rollNumber]) {
                studentPerformanceData[rollNumber].name = studentName;
                studentPerformanceData[rollNumber].father = fatherName;
            }
        }
        editingStudentRoll = null; // reset
        alert('طالب علم کا ڈیٹا کامیابی سے اپڈیٹ کر لیا گیا ہے!');
        closeAdmissionForm();
        switchView('class-dashboard', studentData.assignedClass);
        saveStateToLocalStorage();
        return; // stop here for edits
    }

    // Add to Global Students List
    studentsList.push(studentData);

    // Update global progress hifzType
    studentCurrentProgress.hifzType = document.querySelector('input[name="hifz_type"]:checked')?.value || "hifz";

    // Update other UI headers that might mention student name
    document.querySelectorAll('h3').forEach(h3 => {
        if (h3.innerText.includes('عبداللہ بن عمر') || h3.innerText.includes('[طالب علم کا نام]')) {
            h3.innerText = h3.innerText.replace('عبداللہ بن عمر', studentName).replace('[طالب علم کا نام]', studentName);
        }
    });

    // Increment Class Stats (Global and Card)
    updateClassStatsForNewAdmission(assignedClass);

    // Initialize student current progress based on admission data
    const hifzStatus = document.getElementById('hifz-status-select')?.value || 'no';
    const hifzCount = parseInt(document.getElementById('hifz-paras-count')?.value) || 0;
    const nazraStatus = document.getElementById('nazra-status-select')?.value || 'no';
    const nazraCount = parseInt(document.getElementById('nazra-paras-count')?.value) || 0;

    let initialParaId = "0"; // Default: Noorani Qaida
    let isFinished = false;

    if (hifzStatus === 'yes') {
        initialParaId = "30";
        isFinished = true;
    } else if (hifzStatus === 'partial') {
        initialParaId = (hifzCount + 1).toString();
        if (hifzCount >= 30) isFinished = true;
    } else if (nazraStatus === 'yes') {
        initialParaId = "1"; // Start Hifz from Para 1
    } else if (nazraStatus === 'partial') {
        initialParaId = (nazraCount + 1).toString();
        if (nazraCount >= 30) initialParaId = "1";
    }

    // Update global performance state
    studentPerformanceData[rollNumber] = {
        name: studentName,
        siparah: initialParaId === "0" ? "نورانی قاعدہ" : (initialParaId === "0.5" ? "نماز حنفی" : "پارہ " + initialParaId),
        attendance: "-",
        performance: "-",
        father: fatherName,
        roll: rollNumber,
        assignedClass: assignedClass
    };

    // Auto-fill completed progress in the Reading Progress table
    setTimeout(() => {
        const tbody = document.getElementById('reading-progress-body');
        if (tbody) {
            // If they are past Qaida/Namaz
            if (initialParaId !== "0") {
                updateReadingProgressTableRow("0", 17, 17, 0); // Mark Qaida complete
                updateReadingProgressTableRow("0.5", 13, 13, 0); // Mark Namaz complete

                // Mark previous paras as complete
                const currentParaNum = parseFloat(initialParaId);
                for (let i = 1; i < currentParaNum; i++) {
                    const pId = i.toString();
                    const pData = quranData[pId];
                    if (pData && pData.surahs) {
                        let totalV = 0;
                        pData.surahs.forEach(s => totalV += s.verses);
                        updateReadingProgressTableRow(pId, totalV, totalV, 0);
                    }
                }
            }
        }

        // Update the Daily Report dropdowns to reflect starting point
        const paraSelect = document.getElementById('daily-para-select');
        if (paraSelect) {
            paraSelect.value = initialParaId;
            updateDailySurahs();
        }

        // Re-populate the message select with all students
        repopulateStudentSelect();
    }, 100);

    saveStateToLocalStorage();

    alert('طالب علم ' + studentName + ' کا داخلہ ' + assignedClass + ' میں کامیابی سے کر لیا گیا ہے!\nرول نمبر: ' + rollNumber);
    closeFullAdmissionForm();
    switchView('dashboard');
}

// Helper to determine the class from form
function getSelectedClass() {
    const deptName = document.getElementById('form-dept-name').innerText;
    if (deptName === 'تحفیظ القرآن') {
        const darja = document.querySelector('input[name="hifz_darja_number"]:checked')?.value || "1";
        return `درجہ نمبر ${darja} (حفظ)`;
    } else if (deptName === 'درس نظامی') {
        const darsSelect = document.getElementById('admission-class-dars');
        if (darsSelect && darsSelect.selectedIndex > 0) {
            return darsSelect.options[darsSelect.selectedIndex].text;
        }
    }
    return deptName || "عام درجہ";
}

// Helper to update stats after new admission (Now uses the global refresh for consistency)
function updateClassStatsForNewAdmission(className) {
    refreshAllDashboardStats();
}

// Load student specific data into the profile view
function loadStudentProfile(studentName) {
    const student = studentsList.find(s => s.name === studentName);
    if (!student) return;

    // Update profile headers
    document.querySelectorAll('.profile-info-main .subtitle').forEach(el => {
        el.innerText = 'Ø¯Ø±Ø¬Û: ' + student.assignedClass + ' | Ø±Ø¬Ø³Ù¹Ø±ÛŒØ´Ù† Ù†Ù…Ø¨Ø±: ' + student.roll;
    });

    // Populate Admission Form View Tab
    const fields = {
        'view-adm-roll': student.roll,
        'view-adm-date': student.admissionDate,
        'view-adm-name': student.name,
        'view-adm-father': student.father,
        'view-adm-dob': student.dob || "-",
        'view-adm-phone': student.phone || "-",
        'view-adm-whatsapp': student.whatsapp || "-",
        'view-adm-guardian': student.guardianName || "-",
        'view-adm-gid': student.guardianId || "-",
        'view-adm-address': student.address || "-",
        'view-adm-id': student.identification || "-",
        'view-adm-class': student.assignedClass
    };

    for (let id in fields) {
        const el = document.getElementById(id);
        if (el) el.innerText = fields[id];
    }

    // Age calculation
    if (student.dob && student.dob !== "-") {
        const ageEl = document.getElementById('view-adm-age');
        if (ageEl) {
            const birth = new Date(student.dob);
            if (!isNaN(birth.getTime())) {
                const today = new Date();
                let y = today.getFullYear() - birth.getFullYear();
                let m = today.getMonth() - birth.getMonth();
                let d = today.getDate() - birth.getDate();
                if (m < 0 || (m === 0 && d < 0)) { y--; m += 12; }
                if (d < 0) { d += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); m--; }
                ageEl.innerText = y + ' Ø³Ø§Ù„ØŒ ' + m + ' Ù…Ø§ÛØŒ ' + d + ' Ø¯Ù†';
            }
        }
    }

    // Populate Report Tabs Info
    const reportFields = {
        'daily-report-student-name': student.name,
        'daily-report-father-name': student.father,
        'daily-report-admission-date': student.admissionDate,
        'monthly-report-admission-date': student.admissionDate
    };
    for (let id in reportFields) {
        const el = document.getElementById(id);
        if (el) el.innerText = reportFields[id];
    }

    // Performance Data
    const perf = studentPerformanceData[student.roll] || {
        present: 0, absent: 0, sick: 0, leave: 0, totalLessons: 0, performance: '-', syllabus: '0', progress: '0%'
    };

    const perfFields = {
        'monthly-total-days': (perf.present || 0) + (perf.absent || 0) + (perf.sick || 0) + (perf.leave || 0),
        'monthly-present-days': perf.present || 0,
        'monthly-absent-days': perf.absent || 0,
        'monthly-sick-days': perf.sick || 0,
        'monthly-leave-days': perf.leave || 0,
        'monthly-total-lessons': perf.totalLessons || 0,
        'monthly-perf-quality': perf.performance || '-',
        'monthly-syllabus-num': perf.syllabus || '0',
        'monthly-progress-count': perf.progress || '0%',
        'annual-syllabus-num': perf.syllabus || '0',
        'annual-progress-count': perf.progress || '0%'
    };

    for (let id in perfFields) {
        const el = document.getElementById(id);
        if (el) el.innerText = perfFields[id];
    }

    // Refresh Daily Report Dropdowns for this student
    if (typeof initParaDropdown === 'function') {
        initParaDropdown();
        if (typeof updateDailySurahs === 'function') {
            updateDailySurahs();
        }
    }

    // STUDY DURATION
    const durationText = calculateStudyDuration(student.admissionDate);
    ['view-study-duration', 'daily-study-duration', 'monthly-study-duration', 'annual-study-duration'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerText = durationText;
    });

    if (typeof populateAuthenticPrint === 'function') populateAuthenticPrint(student);
}

// Repopulate Message Tab Student Select
function repopulateStudentSelect(className) {
    const msgSelect = document.getElementById('student-select');
    if (!msgSelect) return;

    msgSelect.innerHTML = '<option value="all">تمام طلباء (اجتماعی / انفرادی خودکار رپورٹ)</option>';

    // Filter students by class if className is provided, otherwise show all (or none if preferred)
    const list = className
        ? studentsList.filter(s => s.assignedClass === className)
        : studentsList;

    list.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.roll;
        opt.innerText = `${s.name} (رول نمبر: ${s.roll}) - ${s.assignedClass}`;
        msgSelect.appendChild(opt);
    });
}

// Global reset function for a clean slate
function resetAllReports() {
    const idsToZero = [
        'monthly-total-days', 'monthly-present-days', 'monthly-absent-days',
        'monthly-sick-days', 'monthly-leave-days', 'monthly-lessons-total',
        'annual-total-days', 'annual-syllabus-amount',
        'att-summary-total', 'att-summary-present', 'att-summary-absent',
        'annual-total-edu-days', 'completed-total-edu-days'
    ];
    idsToZero.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerText = '0';
    });

    const idsToDash = [
        'monthly-admission-date', 'monthly-lessons-quality',
        'annual-completion-status', 'att-summary-rank'
    ];
    idsToDash.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerText = '-';
    });

    const perfPercent = document.getElementById('annual-perf-percent');
    if (perfPercent) perfPercent.innerText = '0%';

    const tablesToClear = ['detailed-lessons-body', 'reading-progress-body', 'detailed-attendance-body', 'class-students-body'];
    tablesToClear.forEach(id => {
        const tbody = document.getElementById(id);
        if (tbody) tbody.innerHTML = '';
    });

    // Clear dynamic message select options
    const msgSelect = document.getElementById('student-select');
    if (msgSelect) {
        msgSelect.innerHTML = '<option value="all">تمام طلباء (اجتماعی / انفرادی خودکار رپورٹ)</option>';
    }

    // Reset Class/Dashboard counters
    document.querySelectorAll('.number').forEach(p => {
        if (p.previousElementSibling && (p.previousElementSibling.innerText.includes('طلبا') || p.previousElementSibling.innerText.includes('حاضری'))) {
            p.innerText = p.previousElementSibling.innerText.includes('فیصد') ? "0%" : "0";
        }
    });

    // Reset Profile
    const profileTitle = document.getElementById('student-name-title');
    if (profileTitle) profileTitle.innerText = "[طالب علم کا نام]";

    const pPercent = document.getElementById('profile-perf-percent');
    const pMeter = document.getElementById('profile-perf-meter');
    if (pPercent) pPercent.innerText = "0%";
    if (pMeter) pMeter.style.background = "conic-gradient(var(--bg-surface) 100%, #e2e8f0 0%)";

    // Reset Progress & State Objects
    studentCurrentProgress = {
        paraId: "",
        surahIndex: 0,
        isFinished: false
    };
    studentPerformanceData = {};
    studentsList = [];
}

// Helper to increment numerical text content
function incrementCount(id) {
    const el = document.getElementById(id);
    if (el) {
        let val = parseInt(el.innerText) || 0;
        el.innerText = val + 1;
    }
}

// Age Calculation logic
function calculateAgeGeneral(dobId, yearId, monthId, dayId) {
    const dobInput = document.getElementById(dobId);
    const yearInput = document.getElementById(yearId);
    const monthInput = document.getElementById(monthId);
    const dayInput = document.getElementById(dayId);

    if (!dobInput || !yearInput || !monthInput || !dayInput) {
        console.warn("Age calculation failed: Missing elements", { dobId, yearId, monthId, dayId });
        return;
    }

    if (!dobInput.value) {
        yearInput.value = '';
        monthInput.value = '';
        dayInput.value = '';
        return;
    }

    const mdate = new Date();
    const dob = new Date(dobInput.value);

    if (isNaN(dob.getTime())) {
        console.error("Invalid DOB value:", dobInput.value);
        return;
    }

    let year = mdate.getFullYear() - dob.getFullYear();
    let month = mdate.getMonth() - dob.getMonth();
    let day = mdate.getDate() - dob.getDate();

    if (month < 0 || (month === 0 && day < 0)) {
        year--;
        month += 12;
    }

    if (day < 0) {
        const lastMonthDate = new Date(mdate.getFullYear(), mdate.getMonth(), 0);
        day += lastMonthDate.getDate();
        month--;
    }

    yearInput.value = year >= 0 ? year : 0;
    monthInput.value = month >= 0 ? month : 0;
    dayInput.value = day >= 0 ? day : 0;
}

// Global wrapper for the student admission form
function calculateAge() {
    calculateAgeGeneral('admission-dob', 'age-years-input', 'age-months-input', 'age-days-input');
}


function addNewClass() {
    classCount++;
    const classGrid = document.querySelector('#hifz .classes-grid');
    const addCard = document.querySelector('.add-class-card');

    const newClassHtml = `
        <div class="class-card" onclick="switchView('class-dashboard', 'درجہ نمبر ${classCount} (حفظ)')">
            <div class="class-header">
                <h3>درجہ نمبر ${classCount}</h3>
                <span class="badge badge-success">فعال</span>
            </div>
            <div class="class-info">
                <p><strong>استاد:</strong> نیا استاد</p>
                <div class="progress-container">
                    <div class="progress-bar-wrap">
                        <span>مجموعی حاضری: 0%</span>
                        <div class="progress-bar">
                            <div class="progress-fill warning" style="width: 0%;"></div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="class-footer">
                <span><i class="fas fa-users"></i> کل طلباء: 0</span>
                <span><i class="fas fa-arrow-left"></i> تفصیلی ڈیش بورڈ</span>
            </div>
        </div>
    `;

    // Insert before the Add card
    addCard.insertAdjacentHTML('beforebegin', newClassHtml);
}

// Show specific month's attendance data
function showAttendanceMonth(monthVal) {
    // Hide all months
    document.querySelectorAll('.attendance-month-data').forEach(dataDiv => {
        dataDiv.classList.add('hide');
        dataDiv.classList.remove('active');
    });

    // Show selected month
    const targetDiv = document.getElementById('attendance-' + monthVal);
    if (targetDiv) {
        targetDiv.classList.remove('hide');
        targetDiv.classList.add('active');
    }
}

// Toggle Send Report Form
function toggleSendForm(type) {
    const form = document.getElementById('send-report-form');
    const title = document.getElementById('send-report-title');
    const sendBtn = document.getElementById('btn-send-report');
    const btnText = document.getElementById('send-btn-text');

    form.classList.remove('hide');
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });

    if (type === 'sms') {
        title.innerHTML = '<i class="fas fa-comment-alt" style="color: #007bff; margin-left: 10px;"></i> SMS کے ذریعے پیغام ترتیب دیں';
        sendBtn.className = 'btn-primary';
        sendBtn.style.backgroundColor = ''; // Reset custom style
        sendBtn.style.borderColor = ''; // Reset custom style
        btnText.innerText = 'SMS بھیجیں';
        sendBtn.onclick = function () {
            alert('رپورٹ والدین کو (SMS کے ذریعے) کامیابی سے بھیج دی گئی ہے۔');
            form.classList.add('hide');
        };
    } else {
        title.innerHTML = '<i class="fab fa-whatsapp" style="color: #25d366; margin-left: 10px;"></i> واٹس ایپ کے ذریعے پیغام ترتیب دیں';
        sendBtn.className = 'btn-success';
        sendBtn.style.backgroundColor = '#25d366';
        sendBtn.style.borderColor = '#25d366';
        btnText.innerText = 'واٹس ایپ کریں';
        sendBtn.onclick = function () {
            alert('رپورٹ والدین کو (واٹس ایپ کے ذریعے) کامیابی سے بھیج دی گئی ہے۔');
            form.classList.add('hide');
        };
    }

    // Auto-generate message for the first time
    generateDynamicMessage();
}

// Student performance storage (starts empty)


// Function to generate dynamic message based on selection
function generateDynamicMessage() {
    const select = document.getElementById('student-select');
    const template = document.getElementById('message-template');

    if (!select || !template) return;

    const studentId = select.value;

    if (studentId === 'all') {
        template.value = "محترم والدین،\nالسلام علیکم!\nسسٹم خودکار طریقے سے تمام طلباء کا انفرادی ڈیٹا (ان کا موجودہ سبق اور آج کی حاضری) لے کر ہر طالب علم کے والدین کو الگ الگ پیغام بھیجے گا۔ آپ چاہیں تو اس پیغام میں عمومی ہدایات (مثلاً کل چھٹی ہے) شامل کر سکتے ہیں۔";
    } else {
        const data = studentPerformanceData[studentId];
        if (data) {
            // Get current report data if it exists in the form
            const currentPara = document.getElementById('daily-para-select')?.options[document.getElementById('daily-para-select').selectedIndex]?.text || data.siparah;
            const currentSurah = document.getElementById('daily-surah-select')?.options[document.getElementById('daily-surah-select').selectedIndex]?.text || "";
            const attendanceSelect = document.getElementById('daily-attendance');
            const attendanceText = attendanceSelect ? attendanceSelect.options[attendanceSelect.selectedIndex].text : data.attendance;
            const performanceSelect = document.getElementById('daily-performance-status');
            const performanceText = performanceSelect ? performanceSelect.options[performanceSelect.selectedIndex].text : data.performance;

            template.value = `محترم والدین،\nالسلام علیکم!\nآپ کے بیٹے ${data.name} کی آج کی یومیہ رپورٹ درج ذیل ہے:\n\nموجودہ سبق: ${currentPara} (${currentSurah})\nآج کی حاضری: ${attendanceText}\nکیفیت: ${performanceText}\n\nوالسلام،\nشعبہ تعلیمات`;
        }
    }
}

// Expense Categories
const expenseCategories = {
    "تنخواہیں / مشاہرات": ["اساتذہ کی تنخواہ", "دفتر اسٹاف کی تنخواہ", "باورچی کی تنخواہ", "چوکیدار کی تنخواہ", "صفائی والے کی تنخواہ", "دیگر ملازمین کی تنخواہ"],
    "فوڈ اخراجات (کھانے پینے کا سامان)": ["گندم / آٹا", "چاول", "دالیں", "گھی / تیل", "چینی", "چائے", "دودھ", "سبزیاں", "گوشت", "مصالحہ جات", "کریانہ کا سامان", "پھل", "دیگر فوڈ آئٹمز"],
    "یوٹیلٹی بلز": ["بجلی کا بل", "گیس کا بل", "پانی کا بل", "انٹرنیٹ / فون بل"],
    "صفائی اور سینٹری سامان": ["صابن", "واشنگ پاؤڈر", "فینائل", "جھاڑو", "باتھ روم کا سامان", "دیگر صفائی کا سامان"],
    "الیکٹرک سامان": ["بلب", "ٹیوب لائٹ", "پنکھے", "سوئچ / وائرنگ", "دیگر الیکٹرک مرمت"],
    "بلڈنگ مینٹیننس / مرمت": ["بلڈنگ ریپیئر", "رنگ و روغن", "پلمبنگ", "دروازے / کھڑکیاں", "دیگر تعمیراتی کام"],
    "مسجد مینٹیننس": ["مسجد صفائی", "مسجد مرمت", "قالین", "لائٹنگ", "دیگر اخراجات"],
    "سفر کے اخراجات": ["ادارہ جاتی سفر", "مہمانوں کا سفر", "ایندھن", "گاڑی مرمت"],
    "اسٹیشنری": ["کاپیاں", "رجسٹر", "قلم", "فائلیں", "کاغذ", "دیگر اسٹیشنری"],
    "پرنٹنگ اور پبلشنگ": ["کتابیں چھپوانا", "اشتہارات", "پوسٹر", "رسید بک", "دیگر پرنٹنگ"],
    "متفرق اخراجات": ["مہمان نوازی", "تقریبات", "ہنگامی اخراجات", "دیگر متفرق اخراجات"]
};

function updateSubCategories() {
    const mainCat = document.getElementById('expense-main-category');
    const subCatSelect = document.getElementById('expense-sub-category');

    if (!mainCat || !subCatSelect) return;

    const selectedMain = mainCat.value;
    subCatSelect.innerHTML = '';

    if (expenseCategories[selectedMain]) {
        expenseCategories[selectedMain].forEach(sub => {
            const opt = document.createElement('option');
            opt.value = sub;
            opt.innerText = sub;
            subCatSelect.appendChild(opt);
        });
    }
}

// Inter-tab switching (e.g., from a button to another tab within the same section)
function switchTab(btnElement, targetTabId) {
    const container = btnElement.closest('.tabs-container');
    if (!container) return;

    // Find the tab header that corresponds to this targetTabId
    const tabElement = container.querySelector(`.tab[data-tab="${targetTabId}"]`);
    if (tabElement) {
        tabElement.click(); // Trigger the existing click handler
    }
}



// Login Handling System
function handleLogin() {
    const role = document.getElementById('login-role').value;
    const username = document.getElementById('login-username').value;
    // Password validation would happen here normally on the server

    currentUserRole = role;

    // Hide login screen, show main app
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('main-app').style.display = 'flex';

    // Configure UI based on role
    const appContainer = document.querySelector('.app-container');
    const profileName = document.querySelector('.user-profile .name');
    const profileRole = document.querySelector('.user-profile .role');

    if (role === 'teacher') {
        appContainer.classList.add('teacher-mode');
        profileName.textContent = username; // e.g. "قاری صاحب"
        profileRole.textContent = 'استاد';

        // Hide Admin-Only buttons
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');

        // Add Read-Only overlays to elements we want to protect
        document.querySelectorAll('.teacher-readonly').forEach(el => {
            el.classList.add('readonly-overlay');
            // Disable inputs inside
            el.querySelectorAll('input, select, textarea, button').forEach(input => {
                input.disabled = true;
            });
        });

        // Force navigate to Education tab
        switchView('education');
        alert('استاد پینل میں خوش آمدید!\n\nبرائے مہربانی صرف آج کا ڈیٹا (حاضری/اسباق) داخل کریں۔ پرانے ریکارڈ میں تبدیلی کی اجازت نہیں ہے۔');

    } else {
        appContainer.classList.remove('teacher-mode');
        profileName.textContent = 'منتظم اعلیٰ';
        profileRole.textContent = 'ایڈمن';
        switchView('dashboard');
    }
}

// Global Print Software PDF - Generates a single comprehensive landscape report
function printEntireSoftware() {
    const mainApp = document.getElementById('main-app');
    const viewsContainer = document.querySelector('.views-container');
    const allViews = document.querySelectorAll('.view');
    const originalVisibleViews = [];

    // 1. Show loading state on button
    const btn = document.querySelector('.btn-danger.btn-small');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جامع رپورٹ بن رہی ہے...';

    // 2. Prepare for PDF: Make all main sections visible temporarily
    // We want to skip login and some specific smaller sub-views if needed
    const viewsToInclude = ['dashboard', 'education', 'finance', 'employees', 'darul-ifta', 'daily-reports-view'];
    
    document.body.classList.add('generating-pdf');
    
    allViews.forEach(view => {
        if (view.classList.contains('active')) {
            originalVisibleViews.push(view.id);
        }
        if (viewsToInclude.includes(view.id)) {
            view.style.display = 'block';
            view.style.opacity = '1';
            view.style.marginBottom = '50px'; // Add spacing between sections in PDF
        } else {
            view.style.display = 'none';
        }
    });

    const opt = {
        margin: [10, 5, 10, 5], // top, left, bottom, right
        filename: 'Madrassa_System_Complete_Report.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
            scale: 2, 
            useCORS: true,
            logging: false,
            letterRendering: true
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    // 3. Generate PDF
    html2pdf().set(opt).from(viewsContainer).save().then(() => {
        // 4. Restore UI state
        document.body.classList.remove('generating-pdf');
        btn.innerHTML = originalText;
        
        allViews.forEach(view => {
            view.style.display = '';
            view.style.opacity = '';
            view.style.marginBottom = '';
            if (originalVisibleViews.includes(view.id)) {
                view.classList.add('active');
            } else {
                view.classList.remove('active');
            }
        });
        
        // Ensure standard view switching works again
        switchView(originalVisibleViews[0] || 'dashboard');
        
        alert('پورے سافٹ ویئر کی جامع رپورٹ (Landscape) کامیابی سے تیار کر لی گئی ہے۔');
    }).catch(err => {
        console.error('PDF Generation Error:', err);
        btn.innerHTML = originalText;
        document.body.classList.remove('generating-pdf');
        alert('پی ڈی ایف بنانے میں کچھ مسئلہ پیش آیا۔ براہ کرم دوبارہ کوشش کریں۔');
    });
}

// Function to download Student Admission Form as PDF
function downloadAdmissionPDF() {
    const element = document.getElementById('madrassa-authentic-form');
    if (!element) return;

    // Ensure it's visible for capture but hidden from screen overflow
    element.style.display = 'block';

    const studentName = document.getElementById('print-name')?.innerText || 'Student';
    const rollNo = document.getElementById('print-roll')?.innerText || '000';

    const opt = {
        margin: 5,
        filename: `Admission_Form_${studentName}_${rollNo}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
}

// New Admission JS functions
function openFullAdmissionForm(deptId, deptName) {
    const sArea = document.getElementById('dept-selection-area');
    const fArea = document.getElementById('admission-form-container');
    const fullForm = document.getElementById('full-admission-form');

    if (!sArea || !fArea) return;

    sArea.classList.add('hide');
    fArea.classList.remove('hide');
    if (fullForm) fullForm.classList.remove('hide');

    document.getElementById('form-dept-name').innerText = deptName;

    // Toggle Dars-specific fields
    const darsClassGroup = document.getElementById('dars-class-group');
    const qaidaNamazSection = document.getElementById('qaida-namaz-section');

    if (deptName === 'درس نظامی') {
        if (darsClassGroup) darsClassGroup.style.display = 'block';
        if (qaidaNamazSection) qaidaNamazSection.style.display = 'none';
    } else {
        if (darsClassGroup) darsClassGroup.style.display = 'none';
        if (qaidaNamazSection) qaidaNamazSection.style.display = 'block';
    }

    // Toggle Hifz/Gardan selection for Hifz department
    const hifzSelection = document.getElementById('hifz-selection-group');
    if (hifzSelection) {
        if (deptId === 'hifz' || deptName === 'تحفیظ القرآن') {
            hifzSelection.style.display = 'block';
        } else {
            hifzSelection.style.display = 'none';
        }
    }

    document.querySelector('.views-container').scrollTo(0, 0);
    const dateInput = document.getElementById('admission-date');
    if (dateInput) dateInput.valueAsDate = new Date();
}

function handleDarsClassChange() {
    const darsSelect = document.getElementById('admission-class-dars');
    const prevDetailsArea = document.getElementById('previous-dars-details');
    const prevClassName = document.getElementById('prev-class-name');

    if (!darsSelect || !prevDetailsArea) return;

    const selectedVal = darsSelect.value;
    const selectedText = darsSelect.options[darsSelect.selectedIndex].text;

    // Adjusted logic: Anything except Mutawassita 1 suggests a transfer/mid-level entry
    const isMidLevel = (selectedVal !== "" && selectedVal !== "Mutawassita1");

    if (isMidLevel) {
        prevDetailsArea.style.display = 'block';

        const prevMapping = {
            'Mutawassita3': 'متوسطہ اول',
            'AwwalJadeed': 'متوسطہ سوم',
            'AwwalQadeem': 'اولیٰ جدید + نہم',
            'SanwiyaAama': 'اولیٰ قدیم + دہم',
            'Khasa1': 'ثانویہ عامہ',
            'Khasa2': 'خاصہ اول',
            'Aaliya1': 'خاصہ ثانی',
            'Aaliya2': 'عالیہ اول',
            'Aalmi1': 'عالیہ ثانی',
            'Aalmi2': 'عالمیہ اول',
            'Dirasat1': 'سابقہ تعلیمی درجہ',
            'Dirasat2': 'دراسات اول'
        };

        if (prevClassName) {
            prevClassName.value = prevMapping[selectedVal] || "";
        }
    } else {
        prevDetailsArea.style.display = 'none';
    }
}

function closeFullAdmissionForm() {
    const formContainer = document.getElementById('admission-form-container');
    const fullForm = document.getElementById('full-admission-form');
    const selectionArea = document.getElementById('dept-selection-area');

    if (formContainer) formContainer.classList.add('hide');
    if (fullForm) {
        fullForm.classList.add('hide');
        fullForm.reset();
        editingStudentRoll = null;
    }
    if (selectionArea) selectionArea.classList.remove('hide');

    // Hide Hifz Selection
    const hifzSelection = document.getElementById('hifz-selection-group');
    if (hifzSelection) hifzSelection.style.display = 'none';

    // Clear dynamic areas
    const prevArea = document.getElementById('previous-dars-details');
    if (prevArea) prevArea.style.display = 'none';

    // reset image
    const p1 = document.getElementById('student-photo-preview');
    if (p1) p1.style.display = 'none';
    const p2 = document.getElementById('student-photo-icon');
    if (p2) p2.style.display = 'block';
    const p3 = document.getElementById('student-photo-text');
    if (p3) p3.style.display = 'block';

    if (document.querySelector('.views-container')) {
        document.querySelector('.views-container').scrollTo(0, 0);
    }
}

function calculateDobAge() {
    calculateAgeGeneral('admission-dob', 'age-years-input', 'age-months-input', 'age-days-input');
}

function copyToWhatsappAd(checkboxElem) {
    const mobile = document.getElementById('mobile-number-ad');
    const whatsapp = document.getElementById('whatsapp-number-ad');
    const btn = document.getElementById('whatsapp-same-btn') || checkboxElem;
    if (btn && btn.checked && mobile && mobile.value) {
        whatsapp.value = mobile.value;
    }
}

function toggleFeeAmount() {
    const status = document.getElementById('fee-status');
    const group = document.getElementById('fee-amount-group');
    if (status && status.value === 'no') {
        if (group) {
            group.style.display = 'none';
            const input = group.querySelector('input');
            if (input) input.value = '';
        }
    } else if (group) {
        group.style.display = 'block';
    }
}

function previewAdmissionPhoto(event) {
    const input = event.target;
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const p1 = document.getElementById('student-photo-preview');
            const p2 = document.getElementById('student-photo-icon');
            const p3 = document.getElementById('student-photo-text');
            if (p1) {
                p1.src = e.target.result;
                p1.style.display = 'block';
            }
            if (p2) p2.style.display = 'none';
            if (p3) p3.style.display = 'none';
        }
        reader.readAsDataURL(input.files[0]);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const dailyDate = document.getElementById('daily-report-date');
    if (dailyDate) {
        const now = new Date();
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        // To avoid format collapse when 'ur-PK' not fully supported, we rely on locale
        dailyDate.innerText = now.toLocaleDateString('ur-PK', options);
    }
});

// Function to toggle details in reading progress table
function toggleDetails(id) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hide');
}

// Function to pre-fill zero placeholders as requested
function prefillZeros(id, count) {
    const el = document.getElementById(id);
    if (!el) return;

    // Check if it's already filled
    if (el.value && el.value !== "0".repeat(count) && !el.value.includes("00000-0")) return;

    if (id.includes('id')) {
        el.value = "00000-0000000-0";
    } else if (id.includes('phone') || id.includes('mobile') || id.includes('whatsapp')) {
        el.value = "03000000000";
    } else {
        el.value = "0".repeat(count);
    }
}

// Function to add a new lesson row dynamically
function addNewLessonRow() {
    const tbody = document.getElementById('lessons-table-body');
    if (!tbody) return;

    const rowCount = tbody.rows.length;

    // Create current date string for demo
    const now = new Date();
    now.setDate(now.getDate() + rowCount);
    const options = { day: '2-digit', month: 'long', year: 'numeric' };
    const dateStr = now.toLocaleDateString('ur-PK', options);

    const newRow = document.createElement('tr');
    newRow.style.animation = "fadeIn 0.5s ease";

    newRow.innerHTML = `
        <td class="number">${dateStr}</td>
        <td><strong>پارہ 28</strong></td>
        <td>9</td>
        <td>22</td>
        <td>137</td>
        <td><input type="text" value="12 لائنیں" style="width: 80px; text-align: center; border: 1px solid var(--border); border-radius: 4px; padding: 4px; font-family: inherit;"></td>
        <td><input type="number" value="0" style="width: 60px; text-align: center; border: 1px solid var(--border); border-radius: 4px; padding: 4px; font-family: inherit;"></td>
        <td class="text-danger">137</td>
        <td>
            <select style="border: 1px solid var(--border); border-radius: 4px; padding: 4px; font-family: inherit;">
                <option value="ممتاز">ممتاز</option>
                <option value="بہترین">بہترین</option>
                <option value="معیاری">معیاری</option>
                <option value="کمزور">کمزور</option>
            </select>
        </td>
    `;

    tbody.appendChild(newRow);

    // Visual feedback
    const toast = document.createElement('div');
    toast.innerHTML = '<i class="fas fa-check-circle"></i> نیا سبق فیلڈ شامل کر دی گئی';
    toast.style.cssText = "position: fixed; bottom: 20px; right: 20px; background: var(--success); color: white; padding: 12px 25px; border-radius: 30px; box-shadow: 0 5px 15px rgba(0,0,0,0.2); z-index: 10000; animation: slideUp 0.3s ease-out;";
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = "fadeOut 0.3s ease-in";
        setTimeout(() => toast.remove(), 300);
    }, 2000);
}

// Quran Data for Auto-fill Demo (Expanded with structured lessons for Qaida and Namaz)
const quranData = {
    "0": {
        name: "نورانی قاعدہ",
        type: "qaida",
        lessons: [
            { name: "تختی نمبر 1: مفردات", total: 1, unit: "تختی" },
            { name: "تختی نمبر 2: مرکبات", total: 1, unit: "تختی" },
            { name: "تختی نمبر 3: مقطعات", total: 1, unit: "تختی" },
            { name: "تختی نمبر 4: حرکات", total: 1, unit: "تختی" },
            { name: "تختی نمبر 5: تنوین", total: 1, unit: "تختی" },
            { name: "تختی نمبر 6: مشق حرکات و تنوین", total: 1, unit: "تختی" },
            { name: "تختی نمبر 7: کھڑی حرکات", total: 1, unit: "تختی" },
            { name: "تختی نمبر 8: حروف مدہ و لین", total: 1, unit: "تختی" },
            { name: "تختی نمبر 9: مشق حرکات، مدہ و لین", total: 1, unit: "تختی" },
            { name: "تختی نمبر 10: سکون (جزم)", total: 1, unit: "تختی" },
            { name: "تختی نمبر 11: مشق سکون", total: 1, unit: "تختی" },
            { name: "تختی نمبر 12: تشدید", total: 1, unit: "تختی" },
            { name: "تختی نمبر 13: مشق تشدید", total: 1, unit: "تختی" },
            { name: "تختی نمبر 14: تشدید مع سکون", total: 1, unit: "تختی" },
            { name: "تختی نمبر 15: تشدید مع تشدید", total: 1, unit: "تختی" },
            { name: "تختی نمبر 16: تشدید مع حروف مدہ", total: 1, unit: "تختی" },
            { name: "تختی نمبر 17: مشقِ کل", total: 1, unit: "تختی" }
        ]
    },
    "0.5": {
        name: "نماز حنفی",
        type: "namaz",
        lessons: [
            { name: "پہلا کلمہ طیب", total: 1, unit: "کلمہ" },
            { name: "دوسرا کلمہ شہادت", total: 1, unit: "کلمہ" },
            { name: "تیسرا کلمہ تمجید", total: 1, unit: "کلمہ" },
            { name: "چوتھا کلمہ توحید", total: 1, unit: "کلمہ" },
            { name: "ایمانِ مجمل و مفصل", total: 2, unit: "ایمان" },
            { name: "ثنا، تعوذ، تسمیہ", total: 3, unit: "دعا" },
            { name: "سورۃ الفاتحہ", total: 7, unit: "آیت" },
            { name: "نماز کے ارکان (تکبیرات)", total: 5, unit: "رکن" },
            { name: "رکوع و سجود کی تسبیحات", total: 2, unit: "تسبیح" },
            { name: "تشہد (التحیات)", total: 1, unit: "دعا" },
            { name: "درود ابراہیمی", total: 1, unit: "دعا" },
            { name: "دعاۓ ماسورہ", total: 1, unit: "دعا" },
            { name: "دعائے قنوت", total: 1, unit: "دعا" }
        ]
    },
    "1": { name: "الم", type: "quran", surahs: [{ name: "الفاتحة", verses: 7, rukus: 1 }, { name: "البقرة (1-141)", verses: 141, rukus: 17 }] },
    "2": { name: "سیقول", surahs: [{ name: "البقرة (142-252)", verses: 111, rukus: 13 }] },
    "3": { name: "تلک الرسل", surahs: [{ name: "البقرة (253-286)", verses: 34, rukus: 10 }, { name: "آل عمران (1-92)", verses: 92, rukus: 9 }] },
    "4": { name: "لن تنالوا", surahs: [{ name: "آل عمران (93-200)", verses: 108, rukus: 11 }, { name: "النساء (1-23)", verses: 23, rukus: 3 }] },
    "5": { name: "والمحصنت", surahs: [{ name: "النساء (24-147)", verses: 124, rukus: 11 }] },
    "6": { name: "لا یحب اللہ", surahs: [{ name: "النساء (148-176)", verses: 29, rukus: 3 }, { name: "المائدة (1-81)", verses: 81, rukus: 13 }] },
    "7": { name: "واذا سمعوا", surahs: [{ name: "المائدة (82-120)", verses: 39, rukus: 4 }, { name: "الانعام (1-110)", verses: 110, rukus: 12 }] },
    "8": { name: "ولو اننا", surahs: [{ name: "الانعام (111-165)", verses: 55, rukus: 8 }, { name: "الاعراف (1-87)", verses: 87, rukus: 10 }] },
    "9": { name: "قال الملا", surahs: [{ name: "الاعراف (88-206)", verses: 119, rukus: 14 }, { name: "الانفال (1-40)", verses: 40, rukus: 5 }] },
    "10": { name: "واعلموا", surahs: [{ name: "الانفال (41-75)", verses: 35, rukus: 5 }, { name: "التوبة (1-92)", verses: 92, rukus: 11 }] },
    "11": { name: "یعتذرون", surahs: [{ name: "التوبة (93-129)", verses: 37, rukus: 5 }, { name: "یونس (1-109)", verses: 109, rukus: 11 }, { name: "ہود (1-5)", verses: 5, rukus: 1 }] },
    "12": { name: "وما من دابة", surahs: [{ name: "ہود (6-123)", verses: 118, rukus: 9 }, { name: "یوسف (1-52)", verses: 52, rukus: 7 }] },
    "13": { name: "وما ابری", surahs: [{ name: "یوسف (53-111)", verses: 59, rukus: 5 }, { name: "الرعد (1-43)", verses: 43, rukus: 6 }, { name: "ابراہیم (1-52)", verses: 52, rukus: 7 }] },
    "14": { name: "ربما", surahs: [{ name: "الحجر (1-99)", verses: 99, rukus: 6 }, { name: "النحل (1-128)", verses: 128, rukus: 16 }] },
    "15": { name: "سبحن الذی", surahs: [{ name: "الاسراء (1-111)", verses: 111, rukus: 12 }, { name: "الکہف (1-74)", verses: 74, rukus: 8 }] },
    "16": { name: "قال الم", surahs: [{ name: "الکہف (75-110)", verses: 36, rukus: 4 }, { name: "مریم (1-98)", verses: 98, rukus: 6 }, { name: "طہ (1-135)", verses: 135, rukus: 8 }] },
    "17": { name: "اقترب للناس", surahs: [{ name: "الانبیاء (1-112)", verses: 112, rukus: 7 }, { name: "الحج (1-78)", verses: 78, rukus: 10 }] },
    "18": { name: "قد افلح", surahs: [{ name: "المؤمنون (1-118)", verses: 118, rukus: 6 }, { name: "النور (1-64)", verses: 64, rukus: 9 }, { name: "الفرقان (1-20)", verses: 20, rukus: 2 }] },
    "19": { name: "وقال الذین", surahs: [{ name: "الفرقان (21-77)", verses: 57, rukus: 4 }, { name: "الشعراء (1-227)", verses: 227, rukus: 11 }, { name: "النمل (1-55)", verses: 55, rukus: 4 }] },
    "20": { name: "امن خلق", surahs: [{ name: "النمل (56-93)", verses: 38, rukus: 3 }, { name: "القصص (1-88)", verses: 88, rukus: 9 }, { name: "العنکبوت (1-45)", verses: 45, rukus: 4 }] },
    "21": { name: "اتل ما اوحی", surahs: [{ name: "العنکبوت (46-69)", verses: 24, rukus: 3 }, { name: "الروم (1-60)", verses: 60, rukus: 6 }, { name: "لقمان (1-34)", verses: 34, rukus: 4 }, { name: "السجدة (1-30)", verses: 30, rukus: 3 }, { name: "الاحزاب (1-30)", verses: 30, rukus: 4 }] },
    "22": { name: "ومن یقنت", surahs: [{ name: "الاحزاب (31-73)", verses: 43, rukus: 5 }, { name: "سبأ (1-54)", verses: 54, rukus: 6 }, { name: "فاطر (1-45)", verses: 45, rukus: 5 }, { name: "یس (1-27)", verses: 27, rukus: 2 }] },
    "23": { name: "وما لی لا اعبد", surahs: [{ name: "یس (28-83)", verses: 56, rukus: 3 }, { name: "الصافات (1-182)", verses: 182, rukus: 5 }, { name: "ص (1-88)", verses: 88, rukus: 5 }, { name: "الزمر (1-31)", verses: 31, rukus: 3 }] },
    "24": { name: "فمن اظلم", surahs: [{ name: "الزمر (32-75)", verses: 44, rukus: 5 }, { name: "غافر (1-85)", verses: 85, rukus: 9 }, { name: "فصلت (1-46)", verses: 46, rukus: 5 }] },
    "25": { name: "الیہ یرد", surahs: [{ name: "فصلت (47-54)", verses: 8, rukus: 1 }, { name: "الشوری (1-53)", verses: 53, rukus: 5 }, { name: "الزخرف (1-89)", verses: 89, rukus: 7 }, { name: "الدخان (1-59)", verses: 59, rukus: 3 }, { name: "الجاثیة (1-37)", verses: 37, rukus: 4 }] },
    "26": { name: "حم", surahs: [{ name: "الاحقاف (1-35)", verses: 35, rukus: 4 }, { name: "محمد (1-38)", verses: 38, rukus: 4 }, { name: "الفتح (1-29)", verses: 29, rukus: 4 }, { name: "الحجرات (1-18)", verses: 18, rukus: 2 }, { name: "ق (1-45)", verses: 45, rukus: 3 }, { name: "الذاریات (1-30)", verses: 30, rukus: 2 }] },
    "27": { name: "قال فما خطبکم", surahs: [{ name: "الذاریات (31-60)", verses: 30, rukus: 1 }, { name: "الطور (1-49)", verses: 49, rukus: 2 }, { name: "النجم (1-62)", verses: 62, rukus: 3 }, { name: "القمر (1-55)", verses: 55, rukus: 3 }, { name: "الرحمن (1-78)", verses: 78, rukus: 3 }, { name: "الواقعة (1-96)", verses: 96, rukus: 3 }, { name: "الحدید (1-29)", verses: 29, rukus: 4 }] },
    "28": { name: "قد سمع اللہ", surahs: [{ name: "المجادلة", verses: 22, rukus: 3 }, { name: "الحشر", verses: 24, rukus: 3 }, { name: "الممتحنة", verses: 13, rukus: 2 }, { name: "الصف", verses: 14, rukus: 2 }, { name: "الجمعة", verses: 11, rukus: 2 }, { name: "المنافقون", verses: 11, rukus: 2 }, { name: "التغابن", verses: 18, rukus: 2 }, { name: "الطلاق", verses: 12, rukus: 2 }, { name: "التحریم", verses: 12, rukus: 2 }] },
    "29": { name: "تبارک الذی", surahs: [{ name: "الملک", verses: 30, rukus: 2 }, { name: "القلم", verses: 52, rukus: 2 }, { name: "الحاقة", verses: 52, rukus: 2 }, { name: "المعارج", verses: 44, rukus: 2 }, { name: "نوح", verses: 28, rukus: 2 }, { name: "الجن", verses: 28, rukus: 2 }, { name: "المزمل", verses: 20, rukus: 2 }, { name: "المدثر", verses: 56, rukus: 2 }, { name: "القیاامة", verses: 40, rukus: 2 }, { name: "الانسان", verses: 31, rukus: 2 }, { name: "المرسلات", verses: 50, rukus: 2 }] },
    "30": { name: "عمّ", surahs: [{ name: "النبأ", verses: 40, rukus: 2 }, { name: "النازعات", verses: 46, rukus: 2 }, { name: "عبس", verses: 42, rukus: 1 }, { name: "التکویر", verses: 29, rukus: 1 }, { name: "الانفطار", verses: 19, rukus: 1 }, { name: "المطففین", verses: 36, rukus: 1 }, { name: "الانشقاق", verses: 25, rukus: 1 }, { name: "البروج", verses: 22, rukus: 1 }, { name: "الطارق", verses: 17, rukus: 1 }, { name: "الاعلی", verses: 19, rukus: 1 }, { name: "الغاشیة", verses: 26, rukus: 1 }, { name: "الفجر", verses: 30, rukus: 1 }, { name: "البلد", verses: 20, rukus: 1 }, { name: "الشمس", verses: 15, rukus: 1 }, { name: "اللیل", verses: 21, rukus: 1 }, { name: "الضحی", verses: 11, rukus: 1 }, { name: "الانشراح", verses: 8, rukus: 1 }, { name: "التین", verses: 8, rukus: 1 }, { name: "العلق", verses: 19, rukus: 1 }, { name: "القدر", verses: 5, rukus: 1 }, { name: "البینة", verses: 8, rukus: 1 }, { name: "الزلزلة", verses: 8, rukus: 1 }, { name: "العادیات", verses: 11, rukus: 1 }, { name: "القارعہ", verses: 11, rukus: 1 }, { name: "التکاثر", verses: 8, rukus: 1 }, { name: "العصر", verses: 3, rukus: 1 }, { name: "الہمزہ", verses: 9, rukus: 1 }, { name: "الفیل", verses: 5, rukus: 1 }, { name: "قریش", verses: 4, rukus: 1 }, { name: "الماعون", verses: 7, rukus: 1 }, { name: "الکوثر", verses: 3, rukus: 1 }, { name: "الکافرون", verses: 6, rukus: 1 }, { name: "النصر", verses: 3, rukus: 1 }, { name: "اللہب", verses: 5, rukus: 1 }, { name: "الاخلاص", verses: 4, rukus: 1 }, { name: "الفلق", verses: 5, rukus: 1 }, { name: "الناس", verses: 6, rukus: 1 }] }
};

// Global state to track current student progress (Simulated)


// Initialize Daily Report Paras/Books Dropdown
// Initialize Daily Report Paras/Books Dropdown
function initParaDropdown() {
    const paraSelect = document.getElementById('daily-para-select');
    if (!paraSelect) return;

    paraSelect.innerHTML = '';
    
    // Add Qaida and Namaz
    const specialOptions = [
        { value: '0', text: '\u0646\u0648\u0631\u0627\u0646\u06cc \u0642\u0627\u0639\u062f\u06c1' },
        { value: '0.5', text: '\u0646\u0645\u0627\u0632 \u062d\u0646\u0641\u06cc' }
    ];
    
    specialOptions.forEach(optData => {
        const opt = document.createElement('option');
        opt.value = optData.value;
        opt.innerText = optData.text;
        paraSelect.appendChild(opt);
    });

    // Add 30 Paras
    for (let i = 1; i <= 30; i++) {
        const opt = document.createElement('option');
        opt.value = i.toString();
        const pData = quranData[i.toString()];
        const pName = pData ? pData.name : '';
        opt.innerText = '\u067e\u0627\u0631\u06c1 \u0646\u0645\u0628\u0631 ' + i + (pName ? ' (' + pName + ')' : '');
        paraSelect.appendChild(opt);
    }
}

// Initialize Daily Report Surahs
function updateDailySurahs() {
    const paraSelect = document.getElementById('daily-para-select');
    const surahSelect = document.getElementById('daily-surah-select');
    if (!paraSelect || !surahSelect) return;

    const activeParaId = paraSelect.value;
    surahSelect.innerHTML = '';
    
    const data = quranData[activeParaId];
    if (data) {
        // More flexible detection: If data has surahs, it's Quran; if it has lessons, it's Qaida/Namaz
        const items = data.surahs || data.lessons;
        const isQuran = data.type === 'quran' || data.surahs;
        
        if (items) {
            items.forEach((item, index) => {
                const opt = document.createElement('option');
                opt.value = index;
                const prefix = isQuran ? '\u0633\u0648\u0631\u06c1 ' : '';
                opt.innerText = prefix + item.name;
                surahSelect.appendChild(opt);
            });
        }
    }
    if (typeof updateRemainingVerses === 'function') updateRemainingVerses();
}
function updateRemainingVerses() {
    const paraId = document.getElementById('daily-para-select').value;
    const surahSelect = document.getElementById('daily-surah-select');
    if (!surahSelect) return;
    const surahIndex = surahSelect.value;
    const heardVerses = parseInt(document.getElementById('daily-verses-heard').value) || 0;
    const remainEl = document.getElementById('stat-remaining-verses');

    const data = quranData[paraId];
    if (!data) return;

    const items = data.type === 'quran' ? data.surahs : data.lessons;
    const item = items[surahIndex];
    if (!item) return;

    const total = item.verses || item.total || 0;
    let remaining = total - heardVerses;
    if (remaining < 0) remaining = 0;

    if (remainEl) remainEl.innerText = remaining;

    // Auto-update status
    const statusSelect = document.getElementById('daily-performance-status');
    if (statusSelect) {
        if (heardVerses === 0) statusSelect.value = "weak";
        else if (remaining === 0) statusSelect.value = "excellent";
        else if (heardVerses >= total / 2) statusSelect.value = "good";
        else statusSelect.value = "average";
    }
}
// Initial call when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadStateFromLocalStorage();
    if (document.getElementById('daily-para-select')) {
        initParaDropdown();
        updateDailySurahs();
    }
});
// Function to save daily report and auto-fill detailed lessons (Updated for accuracy)
function saveDailyReport() {
    const paraId = document.getElementById('daily-para-select').value;
    const surahIndex = document.getElementById('daily-surah-select').value;
    const lessonTargetLines = document.getElementById('daily-lesson-target-lines').value;
    const heardVerses = parseInt(document.getElementById('daily-verses-heard').value) || 0;

    const data = quranData[paraId];
    if (!data) return;

    const items = data.type === 'quran' ? data.surahs : data.lessons;
    const currentItem = items[surahIndex];
    if (!currentItem) return;

    const performanceSelect = document.getElementById('daily-performance-status');
    const performanceText = performanceSelect.options[performanceSelect.selectedIndex].text;

    const attendanceRadio = document.querySelector('input[name="daily-attendance-radio"]:checked');
    const attendanceVal = attendanceRadio ? attendanceRadio.value : 'present';
    const attendanceText = attendanceRadio ? attendanceRadio.parentElement.innerText.trim() : 'حاضر';

    const remarksSelect = document.getElementById('daily-remarks');
    let remarksText = remarksSelect.options[remarksSelect.selectedIndex].text;

    if (remarksSelect.value === 'other') {
        remarksText = document.getElementById('daily-remarks-other').value || "دیگر ریمارکس";
    }

    const totalInItem = currentItem.verses || currentItem.total || 0;
    const remainingInItem = parseInt(document.getElementById('stat-remaining-verses').innerText) || 0;

    const paraName = data.name;

    // Update progress state logic
    if (remainingInItem === 0) {
        const nextIndex = parseInt(surahIndex) + 1;
        if (items[nextIndex]) {
            studentCurrentProgress.surahIndex = nextIndex;
            studentCurrentProgress.isFinished = false;
        } else {
            studentCurrentProgress.isFinished = true;
            alert(`ماشاءاللہ! ${data.type === 'quran' ? 'یہ پارہ' : 'یہ کورس'} مکمل ہو گیا ہے۔`);
        }
    }

    // Auto-add to Detailed Lessons table
    const tbody = document.getElementById('lessons-table-body');
    if (tbody) {
        const now = new Date();
        const options = { day: '2-digit', month: 'long', year: 'numeric' };
        const dateStr = now.toLocaleDateString('ur-PK', options);

        const newRow = document.createElement('tr');
        newRow.style.animation = "fadeIn 0.5s ease";
        newRow.style.backgroundColor = "#fffef0";

        const labelPara = data.type === 'quran' ? 'پارہ ' + paraId : '';
        const labelItem = (data.type === 'quran' ? 'سورۃ ' : '') + currentItem.name;

        newRow.innerHTML = `
            <td class="number">${dateStr}</td>
            <td><strong>${labelPara} (${paraName})</strong><br><small>${labelItem}</small></td>
            <td>1</td>
            <td>${currentItem.rukus || '-'}</td>
            <td>${totalInItem}</td>
            <td>${lessonTargetLines}</td>
            <td>${heardVerses}</td>
            <td class="${remainingInItem === 0 ? 'text-success' : 'text-danger'}">${remainingInItem === 0 ? 'مکمل' : remainingInItem}</td>
            <td>
                <span class="badge ${performanceSelect.value === 'excellent' ? 'badge-primary' : performanceSelect.value === 'better' ? 'badge-success' : 'badge-warning'}">
                    ${performanceText.split(' ')[0]}
                </span>
                <br><small style="font-size:10px; color:var(--text-muted)">حاضری: ${attendanceText}</small>
                <br><small style="font-size:10px; color:var(--text-muted)">${remarksText}</small>
            </td>
        `;
        tbody.prepend(newRow);
    }

    // Auto-update Reading Progress table
    updateReadingProgressTableRow(paraId, totalInItem, heardVerses, remainingInItem);

    // Auto-update Attendance table
    updateAttendanceTableRow(attendanceVal);

    // Update summary counts
    incrementCount('monthly-total-days');
    incrementCount('monthly-lessons-total');
    incrementCount('annual-total-days');
    incrementCount('att-summary-total');

    if (attendanceVal === 'present') {
        incrementCount('monthly-present-days');
        incrementCount('att-summary-present');
    } else if (attendanceVal === 'absent') {
        incrementCount('monthly-absent-days');
        incrementCount('att-summary-absent');
    } else if (attendanceVal === 'sick') {
        incrementCount('monthly-sick-days');
    } else if (attendanceVal === 'leave') {
        incrementCount('monthly-leave-days');
    }

    // Record today's attendance for class dashboard
    const student = studentsList.find(s => s.roll === studentPerformanceData[paraId]?.roll || studentsList.find(s => s.name === document.getElementById('student-name-title')?.innerText));
    if (student) {
        todayAttendance[student.roll] = attendanceVal;
    } else {
        // Fallback: search by name from the title
        const currentName = document.getElementById('student-name-title')?.innerText;
        const found = studentsList.find(s => s.name === currentName);
        if (found) todayAttendance[found.roll] = attendanceVal;
    }

    // Update Monthly Quality
    const qualityEl = document.getElementById('monthly-lessons-quality');
    if (qualityEl) qualityEl.innerText = performanceText;

    // Visual feedback
    const toast = document.createElement('div');
    const itemName = currentItem.name;
    const itemLabel = data.type === 'quran' ? 'سورۃ ' + itemName : itemName;

    toast.innerHTML = `<i class="fas fa-check-double"></i> ${itemLabel} کا ریکارڈ محفوظ ہو گیا!`;
    toast.style.cssText = "position: fixed; bottom: 20px; right: 20px; background: #28a745; color: white; padding: 12px 25px; border-radius: 30px; box-shadow: 0 5px 15px rgba(0,0,0,0.2); z-index: 10000; animation: slideUp 0.3s ease-out;";
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = "fadeOut 0.3s ease-in";
        setTimeout(() => toast.remove(), 300);
    }, 3000);

    // Update Overall Summary Boxes
    updateParaSummaryStats();

    // Lock the form for teacher
// lockDailyReport();

    // Save state to local storage for persistence
    saveStateToLocalStorage();
}

function saveStateToLocalStorage() {
    const data = {
        studentProgress: studentCurrentProgress,
        performanceData: studentPerformanceData,
        lessonsHtml: document.getElementById('lessons-table-body')?.innerHTML || "",
        readingHtml: document.getElementById('reading-progress-body')?.innerHTML || "",
        attendanceHtml: document.getElementById('attendance-shawwal-body')?.innerHTML || "",
        // studentListHtml: document.getElementById('class-students-body')?.innerHTML || "", // Dynamic now
        studentName: document.getElementById('student-name-title')?.innerText || "[طالب علم کا نام]",
        // admissionDate: document.getElementById('monthly-admission-date')?.innerText || "-",
        // msgSelectHtml: document.getElementById('student-select')?.innerHTML || "",
        studentsList: studentsList,
        employeesList: employeesList,
        todayAttendance: todayAttendance,
        counters: {}
    };

    // Save numerical counters
    document.querySelectorAll('.number').forEach((el, i) => {
        if (el.id) data.counters[el.id] = el.innerText;
    });

    localStorage.setItem('madrassa_state', JSON.stringify(data));
}

function loadStateFromLocalStorage() {
    const saved = localStorage.getItem('madrassa_state');
    if (!saved) return;
    try {
        const data = JSON.parse(saved);
        studentCurrentProgress = data.studentProgress || studentCurrentProgress;
        studentPerformanceData = data.performanceData || studentPerformanceData;

        if (data.lessonsHtml) document.getElementById('lessons-table-body').innerHTML = data.lessonsHtml;
        if (data.readingHtml) document.getElementById('reading-progress-body').innerHTML = data.readingHtml;
        if (data.attendanceHtml) document.getElementById('attendance-shawwal-body').innerHTML = data.attendanceHtml;
        // if (data.studentListHtml) document.getElementById('class-students-body').innerHTML = data.studentListHtml; // Dynamically loaded now
        if (data.studentName) document.getElementById('student-name-title').innerText = data.studentName;
        if (data.admissionDate) document.getElementById('monthly-admission-date').innerText = data.admissionDate;
        // if (data.msgSelectHtml) document.getElementById('student-select').innerHTML = data.msgSelectHtml;

        studentsList = data.studentsList || [];
        employeesList = data.employeesList || [];
        todayAttendance = data.todayAttendance || {};
        // Refresh counts based on loaded students
        refreshAllDashboardStats();
        // Render employees list based on loaded employees
        if (typeof renderEmployeesList === 'function') renderEmployeesList();

        if (data.counters) {
            for (let id in data.counters) {
                const el = document.getElementById(id);
                if (el) el.innerText = data.counters[id];
            }
        }

        updateParaSummaryStats();
    } catch (e) {
        console.error("Error loading state", e);
    }
}

function updateReadingProgressTableRow(paraId, totalV, heardV, remainV) {
    const tbody = document.getElementById('reading-progress-body');
    if (!tbody) return;

    let row = document.getElementById(`para-row-${paraId}`);
    if (!row) {
        row = document.createElement('tr');
        row.id = `para-row-${paraId}`;
        const paraData = quranData[paraId];
        const labelText = paraData && paraData.type !== 'quran' ? paraData.name : `پارہ ${paraId}`;

        row.innerHTML = `
            <td class="text-right"><strong>${labelText}</strong></td>
            <td>-</td>
            <td>-</td>
            <td class="total-verses">-</td>
            <td class="heard-verses text-success">0</td>
            <td class="remain-verses text-danger">0</td>
            <td>-</td>
            <td>-</td>
            <td><span class="badge badge-warning">جاری ہے</span></td>
        `;
        tbody.appendChild(row);
    }

    const heardCell = row.querySelector('.heard-verses');
    const remainCell = row.querySelector('.remain-verses');
    const totalCell = row.querySelector('.total-verses');
    const statusCell = row.querySelector('span.badge');

    if (totalV) totalCell.innerText = totalV;

    let currentHeard = parseInt(heardCell.innerText) || 0;
    currentHeard += parseInt(heardV) || 0;
    heardCell.innerText = currentHeard;

    // Remaining logic
    if (remainV === 0) {
        remainCell.innerText = "مکمل";
        remainCell.className = "remain-verses text-success";
        if (statusCell) {
            statusCell.innerText = "مکمل";
            statusCell.className = "badge badge-success";
        }
    } else {
        remainCell.innerText = remainV;
        remainCell.className = "remain-verses text-danger";
        if (statusCell) {
            statusCell.innerText = "جاری ہے";
            statusCell.className = "badge badge-warning";
        }
    }
}

function updateAttendanceTableRow(status) {
    const tbody = document.getElementById('attendance-shawwal-body');
    if (!tbody) return;

    const now = new Date();
    const optionsDate = { day: '2-digit', month: 'long', year: 'numeric' };
    const optionsDay = { weekday: 'long' };
    const dateStr = now.toLocaleDateString('ur-PK', optionsDate);
    const dayStr = now.toLocaleDateString('ur-PK', optionsDay);

    const inTime = status === 'present' ? '08:00 AM' : '-';
    const outTime = status === 'present' ? '01:00 PM' : '-';
    let statusLabel = "";
    let statusClass = "";

    switch (status) {
        case 'present': statusLabel = "حاضر"; statusClass = "badge-success"; break;
        case 'absent': statusLabel = "غیر حاضر"; statusClass = "badge-danger"; break;
        case 'leave': statusLabel = "رخصت"; statusClass = "badge-warning"; break;
        default: statusLabel = "غیر حاضر"; statusClass = "badge-danger";
    }

    const newRow = document.createElement('tr');
    newRow.innerHTML = `
        <td>${dateStr}</td>
        <td>${dayStr}</td>
        <td class="number text-primary">${inTime}</td>
        <td class="number">${outTime}</td>
        <td><span class="badge ${statusClass}">${statusLabel}</span></td>
        <td><span class="${status === 'present' ? 'text-success' : 'text-danger'}">${status === 'present' ? 'بروقت' : 'ناغہ'}</span></td>
    `;
    tbody.prepend(newRow);
}

// Function to calculate and update overall para summary cards
function updateParaSummaryStats() {
    const tbody = document.getElementById('lessons-table-body');
    if (!tbody) return;

    let totalParaVerses = 0;
    let totalSurahsPara = 0;
    let totalHeard = 0;
    let surahsHeardSet = new Set();

    const paraId = document.getElementById('daily-para-select').value;
    const data = quranData[paraId];

    if (data) {
        if (data.type === 'quran') {
            totalParaVerses = data.surahs.reduce((sum, s) => sum + s.verses, 0);
            totalSurahsPara = data.surahs.length;

            const nameEl = document.getElementById('summary-para-name');
            if (nameEl) nameEl.innerText = `پارہ ${paraId} (${data.name})`;

            const surahsEl = document.getElementById('summary-para-surahs');
            if (surahsEl) surahsEl.innerText = totalSurahsPara;

            const rukusEl = document.getElementById('summary-para-rukus');
            if (rukusEl) {
                const totalRukus = data.surahs.reduce((sum, s) => sum + (s.rukus || 0), 0);
                rukusEl.innerText = totalRukus;
            }
        } else {
            // Qaida/Namaz
            totalParaVerses = data.lessons.reduce((sum, l) => sum + (l.total || 0), 0);
            totalSurahsPara = data.lessons.length;

            const nameEl = document.getElementById('summary-para-name');
            if (nameEl) nameEl.innerText = data.name;

            const surahsEl = document.getElementById('summary-para-surahs');
            if (surahsEl) surahsEl.innerText = totalSurahsPara;

            const rukusEl = document.getElementById('summary-para-rukus');
            if (rukusEl) rukusEl.innerText = '-';
        }

        const totalTextEl = document.getElementById('summary-para-total-text');
        if (totalTextEl) totalTextEl.innerText = `کل ${data.type === 'quran' ? 'آیات' : 'اسباق'}: ${totalParaVerses}`;

        const surahTotalTextEl = document.getElementById('summary-surah-total-text');
        if (surahTotalTextEl) {
            let label = "سورتیں";
            if (data.type === 'qaida') label = "تختیاں";
            if (data.type === 'namaz') label = "دعائیں";
            surahTotalTextEl.innerText = `کل ${label}: ${totalSurahsPara}`;
        }

        // Update Annual Stats
        const annualSyllabus = document.getElementById('annual-syllabus-amount');
        if (annualSyllabus) {
            if (data.type === 'qaida') {
                annualSyllabus.innerText = `${surahsHeardSet.size} تختیاں`;
            } else if (data.type === 'namaz') {
                annualSyllabus.innerText = `${surahsHeardSet.size} دعائیں`;
            } else {
                annualSyllabus.innerText = `${totalHeard} آیات`;
            }
        }

        const annualStatus = document.getElementById('annual-completion-status');
        if (annualStatus) {
            annualStatus.innerText = percentage === 100 ? "کورس مکمل" : "جاری ہے";
        }

        const annualPerf = document.getElementById('annual-perf-percent');
        if (annualPerf) annualPerf.innerText = `${percentage}%`;
    }

    // Sum heard verses and unique surahs from table rows
    for (let i = 0; i < tbody.rows.length; i++) {
        // Verse calculation
        const heardCell = tbody.rows[i].cells[6];
        const heardVal = parseInt(heardCell.innerText) || 0;
        totalHeard += heardVal;

        // Surah calculation
        const surahSmall = tbody.rows[i].cells[1].querySelector('small');
        if (surahSmall) {
            const surahName = surahSmall.innerText.replace('سورۃ ', '').trim();
            surahsHeardSet.add(surahName);
        }
    }

    if (totalParaVerses > 0 && totalHeard > totalParaVerses) totalHeard = totalParaVerses;

    const remaining = totalParaVerses - totalHeard;
    const percentage = totalParaVerses > 0 ? Math.round((totalHeard / totalParaVerses) * 100) : 0;

    // Update Main Profile Meter
    const profilePerfPercent = document.getElementById('profile-perf-percent');
    const profilePerfMeter = document.getElementById('profile-perf-meter');
    if (profilePerfPercent) profilePerfPercent.innerText = `${percentage}%`;
    if (profilePerfMeter) {
        profilePerfMeter.style.background = `conic-gradient(var(--primary-dark) ${percentage}%, #e2e8f0 0%)`;
    }

    const surahsHeard = surahsHeardSet.size;
    const surahsRemain = totalSurahsPara - surahsHeard;

    // Update Overall Summary Boxes
    const percentEl = document.getElementById('summary-para-percent');
    const heardEl = document.getElementById('summary-para-heard');
    const remainEl = document.getElementById('summary-para-remain');
    const statusTextEl = document.getElementById('summary-para-status-text');

    // Surah summary elements
    const surahHeardEl = document.getElementById('summary-surah-heard');
    const surahRemainEl = document.getElementById('summary-surah-remain');

    if (percentEl) percentEl.innerText = `${percentage}% مکمل`;
    if (heardEl) heardEl.innerText = totalHeard;
    if (remainEl) remainEl.innerText = remaining;

    if (surahHeardEl) surahHeardEl.innerText = surahsHeard;
    if (surahRemainEl) surahRemainEl.innerText = surahsRemain > 0 ? surahsRemain : 0;

    // Summary Text Auto-Adjustment
    const alertTitlePara = data.type === 'quran' ? `پارہ ${paraId}` : data.name;
    const alertSyllabusType = data.type === 'quran' ? 'آیات' : (data.type === 'qaida' ? 'تختیاں' : 'کلمات');

    if (statusTextEl) {
        if (percentage === 0) {
            statusTextEl.innerHTML = '<i class="fas fa-spinner fa-spin"></i> ابھی شروع ہونا باقی ہے';
        } else if (percentage < 100) {
            statusTextEl.innerHTML = '<i class="fas fa-tasks"></i> تعلیم جاری ہے (محنت جاری رکھیں)...';
        } else {
            statusTextEl.innerHTML = '<i class="fas fa-check-circle"></i> ماشاءاللہ! پارہ مکمل ہو گیا ہے';
        }
    }

    // Update Monthly Performance Alert Box (Auto-generated)
    const alertBox = document.getElementById('monthly-perf-alert');
    if (alertBox && daysRecorded > 0) {
        const average = (totalHeard / daysRecorded).toFixed(1);
        let feedback = "";

        if (average >= 12) {
            feedback = "طالب علم کی کارکردگی بہترین ہے اور ہدف کے مطابق چل رہا ہے۔";
        } else if (average >= 8) {
            feedback = "کارکردگی اطمینان بخش ہے، لیکن مزید بہتری کی گنجائش ہے۔";
        } else {
            feedback = "طالب علم مقررہ ہدف سے پیچھے ہے، خصوصی توجہ کی ضرورت ہے۔";
        }

        alertBox.innerHTML = `
            <strong>ماہانہ اوسطاً کارکردگی (${alertTitlePara}):</strong> 
            طالب علم نے اوسطاً <span class="text-primary">${average} ${alertSyllabusType}</span> یومیہ سنائی ہیں۔ 
            ${feedback}
        `;
    }
}


// Function to lock Daily Report form
function lockDailyReport() {
    const container = document.getElementById('daily-report-form-container');
    const saveBtn = document.getElementById('save-daily-btn');
    const lockedBtn = document.getElementById('locked-daily-btn');
    const lockHeader = document.getElementById('lock-status-header');

    if (container) {
        const inputs = container.querySelectorAll('input, select');
        inputs.forEach(el => el.disabled = true);
        container.style.opacity = "0.7";
        container.style.pointerEvents = "none";
    }

    if (saveBtn) saveBtn.style.display = "none";
    if (lockedBtn) lockedBtn.style.display = "inline-block";

    if (lockHeader) {
        lockHeader.style.display = "block";
        lockHeader.style.background = "#fff3cd";
        lockHeader.style.color = "#856404";
        lockHeader.innerHTML = `
            <i class="fas fa-lock"></i> یہ رپورٹ لاک ہے اور اب اس میں تبدیلی نہیں کی جا سکتی۔ 
            <button class="btn-sm btn-link" onclick="adminUnlockDailyReport()" 
                style="color:var(--primary); text-decoration: underline; font-size: 14px; cursor:pointer; background:none; border:none; padding:0; margin-right:10px; font-weight:bold;">
                (ایڈمن ان لاک کریں)
            </button>`;
    }
}

// Admin function to unlock Daily Report
function adminUnlockDailyReport() {
    const password = prompt("ایڈمن پاس ورڈ درج کریں (Unlock کرنے کے لیے):");

    if (password === "123") {
        const container = document.getElementById('daily-report-form-container');
        const saveBtn = document.getElementById('save-daily-btn');
        const lockedBtn = document.getElementById('locked-daily-btn');
        const lockHeader = document.getElementById('lock-status-header');

        if (container) {
            const inputs = container.querySelectorAll('input, select');
            inputs.forEach(el => el.disabled = false);
            container.style.opacity = "1";
            container.style.pointerEvents = "auto";
        }

        if (saveBtn) saveBtn.style.display = "inline-block";
        if (lockedBtn) lockedBtn.style.display = "none";

        if (lockHeader) {
            lockHeader.style.background = "#d4edda";
            lockHeader.style.color = "#155724";
            lockHeader.innerHTML = `
                <i class="fas fa-lock-open"></i> ریکارڈ اب ان لاک ہے (ایڈمن موڈ چالو ہے) 
                <button class="btn-sm btn-link" onclick="lockDailyReport()" 
                    style="color:#155724; text-decoration: underline; font-size: 12px; cursor:pointer; background:none; border:none;">
                    (دوبارہ لاک کریں)
                </button>`;
        }

        alert("ریکارڈ کامیابی سے ان لاک کر دیا گیا ہے۔");
    } else if (password !== null) {
        alert("غلط پاس ورڈ!");
    }
}

// Function to handle Student Photo Upload and Preview
function handleStudentPhotoUpload(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();

        reader.onload = function (e) {
            const imageIds = [
                'profile-display-img',
                'daily-profile-img',
                'monthly-profile-img',
                'annual-profile-img',
                'progress-profile-img',
                'lessons-profile-img',
                'attendance-profile-img'
            ];

            imageIds.forEach(id => {
                const img = document.getElementById(id);
                if (img) img.src = e.target.result;
            });

            // Feedback to user
            const toast = document.createElement('div');
            toast.innerHTML = `<i class="fas fa-camera"></i> تصویر کامیابی سے منسلک ہو گئی ہے!`;
            toast.style.cssText = "position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%); background: #047857; color: white; padding: 12px 25px; border-radius: 30px; box-shadow: 0 5px 15px rgba(0,0,0,0.2); z-index: 10000; animation: slideUp 0.3s ease-out;";
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);
        };

        reader.readAsDataURL(input.files[0]);
    }
}
function toggleHifzParas() {
    const status = document.getElementById('hifz-status-select');
    const input = document.getElementById('hifz-paras-count');
    const nazraStatus = document.getElementById('nazra-status-select');

    if (status && input) {
        if (status.value === 'yes') {
            input.style.display = 'block';
            input.value = '30';
            input.readOnly = true;
            input.style.backgroundColor = '#f5f5f5';

            // Auto-set Nazra to complete
            if (nazraStatus) {
                nazraStatus.value = 'yes';
                toggleNazraParas();
            }
        } else if (status.value === 'partial') {
            input.style.display = 'block';
            input.value = '';
            input.readOnly = false;
            input.style.backgroundColor = 'white';

            // If they memorized some paras, they likely finished Nazra
            if (nazraStatus) {
                nazraStatus.value = 'yes';
                toggleNazraParas();
            }
        } else {
            input.style.display = 'none';
            input.value = '';
        }
    }
}

function toggleNazraParas() {
    const status = document.getElementById('nazra-status-select');
    const input = document.getElementById('nazra-paras-count');
    if (status && input) {
        if (status.value === 'yes') {
            input.style.display = 'block';
            input.value = '30';
            input.readOnly = true;
            input.style.backgroundColor = '#f5f5f5';
        } else if (status.value === 'partial') {
            input.style.display = 'block';
            input.value = '';
            input.readOnly = false;
            input.style.backgroundColor = 'white';
        } else {
            input.style.display = 'none';
            input.value = '';
        }
    }
}

// Auto-format CNIC fields (00000-0000000-0)
document.addEventListener('input', function (e) {
    if (e.target.id === 'admission-id' || e.target.id === 'admission-guardian-id') {
        let val = e.target.value.replace(/[^\d]/g, '');
        if (val.length > 5 && val.length <= 12) {
            val = val.slice(0, 5) + '-' + val.slice(5);
        } else if (val.length > 12) {
            val = val.slice(0, 5) + '-' + val.slice(5, 12) + '-' + val.slice(12, 13);
        }
        e.target.value = val;
    }
});

// Triggers a tab change within a profile or dashboard
function triggerTab(tabId) {
    const targetContent = document.getElementById(tabId);
    if (!targetContent) return;

    const container = targetContent.closest('.tabs-container');
    if (!container) return;

    const allTabs = container.querySelectorAll('.tab');
    const allContents = container.querySelectorAll('.tab-content');

    allTabs.forEach(t => t.classList.remove('active'));
    allContents.forEach(c => c.classList.remove('active'));

    targetContent.classList.add('active');

    const tabLi = container.querySelector(`.tab[data-tab="${tabId}"]`);
    if (tabLi) {
        tabLi.classList.add('active');
    }
}

// Helper to fill digit boxes in the authentic printable form
function fillDigitBoxes(containerId, value, length) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    // Clean value from dashes
    const cleanVal = value ? value.replace(/[^\d]/g, '') : "";

    for (let i = 0; i < length; i++) {
        const box = document.createElement('div');
        box.className = 'digit-box';
        box.innerText = cleanVal[i] || "";
        container.appendChild(box);
    }
}

function populateAuthenticPrint(student) {
    const printFields = {
        'print-name': student.name,
        'print-father': student.father,
        'print-admission-date': student.admissionDate,
        'print-permanent-address': student.address || "-",
        'print-current-address': student.address || "-",
        'print-class': student.assignedClass,
        'print-roll': student.roll,
        'print-guardian-name': student.guardianName || student.father
    };

    for (let id in printFields) {
        const el = document.getElementById(id);
        if (el) el.innerText = printFields[id];
    }

    // Fill Digit Boxes
    fillDigitBoxes('print-dob-digits', student.dob || "", 8);
    fillDigitBoxes('print-bform-digits', student.identification || "", 13);
    fillDigitBoxes('print-phone-digits', student.phone || "", 11);
    fillDigitBoxes('print-cnic-digits', student.guardianId || "", 13);
    fillDigitBoxes('print-guardian-phone-digits', student.whatsapp || "", 11);

    // Optional: Date in Urdu text (placeholder for now)
    const dobUrdu = document.getElementById('print-dob-urdu');
    if (dobUrdu) dobUrdu.innerText = student.dob ? "بمطابق ریکارڈ" : ".................";
}

// Form Editing Functions
function editStudentForm(rollNumber) {
    const student = studentsList.find(s => s.roll === rollNumber);
    if (!student) return;

    editingStudentRoll = rollNumber;

    // Switch to admission view
    switchView('admission');
    
    const sArea = document.getElementById('dept-selection-area');
    const fArea = document.getElementById('admission-form-container');
    const form = document.getElementById('full-admission-form');
    
    if (sArea) sArea.classList.add('hide');
    if (fArea) fArea.classList.remove('hide');
    if (form) form.classList.remove('hide');

    // Populate Fields
    if(document.getElementById('admission-fullname')) document.getElementById('admission-fullname').value = student.name;
    if(document.getElementById('admission-fathername')) document.getElementById('admission-fathername').value = student.father;
    if(document.getElementById('admission-date')) document.getElementById('admission-date').value = student.admissionDate;
    if(document.getElementById('admission-dob')) {
        document.getElementById('admission-dob').value = student.dob !== "-" ? student.dob : "";
        if(typeof calculateDobAge === 'function') setTimeout(calculateDobAge, 100);
    }
    if(document.getElementById('mobile-number-ad')) document.getElementById('mobile-number-ad').value = student.phone !== "-" ? student.phone : "";
    if(document.getElementById('whatsapp-number-ad')) document.getElementById('whatsapp-number-ad').value = student.whatsapp !== "-" ? student.whatsapp : "";
    if(document.getElementById('admission-address')) document.getElementById('admission-address').value = student.address !== "-" ? student.address : "";
    if(document.getElementById('admission-guardian')) document.getElementById('admission-guardian').value = student.guardianName !== "-" ? student.guardianName : "";
    if(document.getElementById('admission-guardian-id')) document.getElementById('admission-guardian-id').value = student.guardianId !== "-" ? student.guardianId : "";
    if(document.getElementById('admission-id')) document.getElementById('admission-id').value = student.identification !== "-" ? student.identification : "";
    
    if (student.hifzType) {
        const radio = document.querySelector(`input[name="hifz_type"][value="${student.hifzType}"]`);
        if (radio) radio.checked = true;
    }
    
    const deptTitle = document.getElementById('selected-dept-title');
    if (deptTitle) deptTitle.innerText = "شعبہ: " + student.assignedClass;

    window.scrollTo(0, 0);
}

// Final line for script integrity
console.log("Madrassa Management System - Script Loaded");
function finishEmployee() {
    const form = document.getElementById('add-employee-form');
    const inputs = form.querySelectorAll('input:not([type="file"]), select');
    
    const nameInput = document.querySelector('#add-employee-form input[placeholder*="کے نام"]') || document.querySelector('#add-employee-form input[placeholder*="کا نام"]');
    const empName = nameInput ? nameInput.value : "نامعلوم";
    const empReg = editingEmployeeId ? editingEmployeeId : ("EMP-" + (employeesList.length + 1001).toString());

    const empData = {
        id: empReg,
        name: empName,
        department: form.querySelectorAll('select')[0] ? form.querySelectorAll('select')[0].value : "",
        phone: form.querySelector('input[placeholder*="03XX"]') ? form.querySelector('input[placeholder*="03XX"]').value : "0000",
        rawInputValues: Array.from(inputs).map(i => i.type === 'checkbox' ? i.checked : i.value)
    };

    if (editingEmployeeId) {
        const index = employeesList.findIndex(e => e.id === editingEmployeeId);
        if (index !== -1) employeesList[index] = empData;
        editingEmployeeId = null;
        alert('ملازم کا ڈیٹا کامیابی سے اپڈیٹ کر لیا گیا ہے!');
    } else {
        employeesList.push(empData);
        alert('نیا ملازم کامیابی سے رجسٹر کر لیا گیا ہے۔');
    }

    renderEmployeesList();
    switchView('employees');
    saveStateToLocalStorage();
}

function renderEmployeesList() {
    const tbody = document.getElementById('employees-list-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    
    employeesList.forEach(emp => {
        const tr = document.createElement('tr');
        tr.className = "clickable-row";
        tr.onclick = () => editEmployeeForm(emp.id);
        tr.innerHTML = `
            <td>${emp.id}</td>
            <td><div class="avatar-small bg-blue"><i class="fas fa-user"></i></div></td>
            <td><strong>${emp.name}</strong></td>
            <td>${emp.department || "-"}</td>
            <td>-</td>
            <td>${emp.phone}</td>
            <td><span class="badge badge-success">نئی تقرری</span></td>
            <td><button class="btn-small">تبدیل کریں</button></td>
        `;
        tbody.appendChild(tr);
    });

    const statsContainer = document.querySelector('#employees .stats-grid');
    if (statsContainer) {
        const numbers = statsContainer.querySelectorAll('.number');
        if (numbers.length >= 3) {
            numbers[0].innerText = employeesList.length.toString();
        }
    }
}

function editEmployeeForm(id) {
    const emp = employeesList.find(e => e.id === id);
    if (!emp) return;
    editingEmployeeId = id;
    switchView('new-employee');
    
    const form = document.getElementById('add-employee-form');
    const inputs = form.querySelectorAll('input:not([type="file"]), select');
    
    if (emp.rawInputValues) {
        emp.rawInputValues.forEach((val, i) => {
            if (inputs[i]) {
                if (inputs[i].type === 'checkbox') {
                    if (val === true) inputs[i].checked = true;
                    else inputs[i].checked = false;
                } else {
                    inputs[i].value = val;
                }
            }
        });
    }
    window.scrollTo(0,0);
}

// Demo Data Generator for Testing
function generateDemoData() {
    const className = "درجہ نمبر 3 (حفظ)";
    const names = [
        "محمد عمر", "علی حسن", "عثمان احمد", "حمزہ بن طارق", "عبدالرحمن", 
        "بلال خان", "زید بن حارث", "انس بن مالک", "ابوبکر صدیق", "طلحہ بن عبید",
        "زبیر خان", "سعد بن ابی وقاص", "سعید بن زید", "عبداللہ بن عمر", "جابر بن عبداللہ",
        "حذیفہ بن یمان", "سلمان فارسی", "معاذ بن جبل", "ابو ہریرہ", "خالد بن ولید",
        "اسامہ بن زید", "مصعب بن عمیر", "حسن بن علی", "حسین بن علی", "قاسم خان",
        "ابراہیم علی", "اسماعیل احمد", "یعقوب خان", "یوسف علی", "یحییٰ خان"
    ];

    const performanceStatuses = ['excellent', 'good', 'average', 'weak'];
    const demoStudents = [];

    names.forEach((name, i) => {
        const roll = (300 + i + 1).toString();
        // 15 Present, 5 Absent, 5 Sick, 5 Leave
        const status = i < 15 ? 'present' : (i < 20 ? 'absent' : (i < 25 ? 'sick' : 'leave'));
        
        demoStudents.push({
            roll: roll,
            name: name,
            father: "والد صاحب " + (i + 1),
            admissionDate: "2024-01-01",
            assignedClass: className,
            phone: "0300" + (1234567 + i),
            whatsapp: "0300" + (1234567 + i),
            address: "لاہور، پاکستان",
            identification: "B12345" + i
        });

        // Attendance mapping
        todayAttendance[roll] = status;

        // Performance mapping
        studentPerformanceData[roll] = {
            present: status === 'present' ? 10 : 5,
            absent: status === 'absent' ? 5 : 1,
            sick: status === 'sick' ? 1 : 0,
            leave: status === 'leave' ? 1 : 0,
            performance: performanceStatuses[i % 4],
            syllabus: (i + 1).toString() + " رکوع",
            progress: (Math.floor(Math.random() * 50) + 20) + "%"
        };
    });

    studentsList = studentsList.concat(demoStudents);
    saveStateToLocalStorage();
    refreshAllDashboardStats();
    console.log("30 demo students generated for Class 3.");
}
