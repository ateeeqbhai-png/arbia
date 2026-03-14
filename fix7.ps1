$ErrorActionPreference = "Stop"

$c = [System.IO.File]::ReadAllText("c:\Users\ALLAH HU\Desktop\ZIP\New folder\Madrassa_System_Source_Code\script.js", [System.Text.Encoding]::UTF8)

# 1. robust editStudentForm
$c = $c -replace 's\.roll === rollNumber', 'String(s.roll).trim() === String(rollNumber).trim()'

# 2. redirect logic in finishAdmission and closeFullAdmissionForm
# Replace finishAdmission block
$c = $c -replace 'editingStudentRoll = null; // reset\r\n\s*alert\(''طالب علم کا ڈیٹا کامیابی سے اپڈیٹ کر لیا گیا ہے!''\);\r\n\s*closeAdmissionForm\(\);\r\n\s*switchView\(''class-dashboard'', studentData\.assignedClass\);', "alert('طالب علم کا ڈیٹا کامیابی سے اپڈیٹ کر لیا گیا ہے!');`r`n        closeFullAdmissionForm();"

# Replace closeFullAdmissionForm start
$c = $c -replace 'function closeFullAdmissionForm\(\) \{\r\n\s*const formContainer = document\.getElementById\(''admission-form-container''\);', "function closeFullAdmissionForm() {`r`n    let redirectStudentName = null;`r`n    if (editingStudentRoll) {`r`n        const searchRoll = String(editingStudentRoll).trim();`r`n        const student = studentsList.find(s => String(s.roll).trim() === searchRoll);`r`n        if (student) redirectStudentName = student.name;`r`n    }`r`n`r`n    const formContainer = document.getElementById('admission-form-container');"

# Replace closeFullAdmissionForm end
$c = $c -replace 'if \(document\.querySelector\(''\.views-container''\)\) \{\r\n\s*document\.querySelector\(''\.views-container''\)\.scrollTo\(0, 0\);\r\n\s*\}\r\n\}', "if (document.querySelector('.views-container')) {`r`n        document.querySelector('.views-container').scrollTo(0, 0);`r`n    }`r`n`r`n    if (redirectStudentName) {`r`n        switchView('student-profile', redirectStudentName);`r`n    }`r`n}"

[System.IO.File]::WriteAllText("c:\Users\ALLAH HU\Desktop\ZIP\New folder\script.js", $c, [System.Text.Encoding]::UTF8)

Write-Host "SUCCESS REGEX REPLACE"
