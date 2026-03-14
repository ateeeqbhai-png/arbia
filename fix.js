const fs = require('fs');
let original = fs.readFileSync('Madrassa_System_Source_Code/script.js', 'utf8');

// 1. replace view profile
original = original.replace('<td><button class="btn-small">پروفائل دیکھیں</button></td>', '<td><button class="btn-small" onclick="event.stopPropagation(); switchView(\'student-profile\', \'${student.name}\')">پروفائل دیکھیں</button></td>');

// 2. update finishAdmission
original = original.replace(
    '        editingStudentRoll = null; // reset\n        alert(\'طالب علم کا ڈیٹا کامیابی سے اپڈیٹ کر لیا گیا ہے!\');\n        closeAdmissionForm();\n        switchView(\'class-dashboard\', studentData.assignedClass);\n        saveStateToLocalStorage();\n        return; // stop here for edits',
    '        alert(\'طالب علم کا ڈیٹا کامیابی سے اپڈیٹ کر لیا گیا ہے!\');\n        closeFullAdmissionForm();\n        saveStateToLocalStorage();\n        return; // stop here for edits'
);

// 3. update closeFullAdmissionForm starts
original = original.replace(
    'function closeFullAdmissionForm() {\n    const formContainer = document.getElementById(\'admission-form-container\');\n    const fullForm = document.getElementById(\'full-admission-form\');\n    const selectionArea = document.getElementById(\'dept-selection-area\');',
    'function closeFullAdmissionForm() {\n    let redirectStudentName = null;\n    if (editingStudentRoll) {\n        const student = studentsList.find(s => String(s.roll).trim() === String(editingStudentRoll).trim());\n        if (student) redirectStudentName = student.name;\n    }\n\n    const formContainer = document.getElementById(\'admission-form-container\');\n    const fullForm = document.getElementById(\'full-admission-form\');\n    const selectionArea = document.getElementById(\'dept-selection-area\');'
);

// 4. update closeFullAdmissionForm ends
original = original.replace(
    '    if (document.querySelector(\'.views-container\')) {\n        document.querySelector(\'.views-container\').scrollTo(0, 0);\n    }\n}',
    '    if (document.querySelector(\'.views-container\')) {\n        document.querySelector(\'.views-container\').scrollTo(0, 0);\n    }\n\n    if (redirectStudentName) {\n        switchView(\'student-profile\', redirectStudentName);\n    }\n}'
);

// 5. robust editStudentForm
original = original.replace(
    '// Form Editing Functions\nfunction editStudentForm(rollNumber) {\n    const student = studentsList.find(s => s.roll === rollNumber);\n    if (!student) return;\n\n    editingStudentRoll = rollNumber;',
    '// Form Editing Functions\nfunction editStudentForm(rollNumber) {\n    const searchRoll = String(rollNumber).trim();\n    const student = studentsList.find(s => String(s.roll).trim() === searchRoll);\n    if (!student) {\n        console.warn("Student not found for roll:", searchRoll);\n        return;\n    }\n\n    editingStudentRoll = student.roll;'
);

fs.writeFileSync('script.js', original, 'utf8');
