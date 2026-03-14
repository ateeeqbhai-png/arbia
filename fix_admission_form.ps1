$path = 'c:\Users\ALLAH HU\Desktop\ZIP\New folder\script.js'
$utf8NoBOM = New-Object System.Text.UTF8Encoding $false
$content = [System.IO.File]::ReadAllText($path, $utf8NoBOM)

$startMarker = 'function loadStudentProfile(studentName) {'
$endMarker = '// Repopulate Message Tab Student Select'

$startIndex = $content.IndexOf($startMarker)
$endIndex = $content.IndexOf($endMarker)

if ($startIndex -ge 0 -and $endIndex -gt $startIndex) {
    $newFunc = @"
function loadStudentProfile(studentName) {
    const student = studentsList.find(s => s.name === studentName);
    if (!student) return;

    // Update profile headers
    document.querySelectorAll('.profile-info-main .subtitle').forEach(el => {
        el.innerText = 'درجہ: ' + student.assignedClass + ' | رجسٹریشن نمبر: ' + student.roll;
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
                ageEl.innerText = y + ' سال، ' + m + ' ماہ، ' + d + ' دن';
            }
        }
    }

    // Populate Report Tabs Info
    const reportFields = {
        'daily-report-student-name': student.name,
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
        'monthly-lessons-quality': perf.performance === 'excellent' ? 'A+' : (perf.performance === 'weak' ? 'C' : 'B'),
        'annual-syllabus-quantity': perf.syllabus || '0',
        'annual-perf-percent': perf.progress || '0%'
    };

    for (let id in perfFields) {
        const el = document.getElementById(id);
        if (el) el.innerText = perfFields[id];
    }

    // STUDY DURATION
    const durationText = calculateStudyDuration(student.admissionDate);
    ['view-study-duration', 'daily-study-duration', 'monthly-study-duration', 'annual-study-duration'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerText = durationText;
    });

    if (typeof populateAuthenticPrint === 'function') populateAuthenticPrint(student);
}
"@
    $updatedContent = $content.Substring(0, $startIndex) + $newFunc + "`r`n`r`n" + $content.Substring($endIndex)
    [System.IO.File]::WriteAllText($path, $updatedContent, $utf8NoBOM)
    Write-Output "Update Successful"
} else {
    Write-Error "Markers not found"
}
