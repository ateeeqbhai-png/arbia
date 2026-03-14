$ErrorActionPreference = "Stop"
$lines = Get-Content -Path "c:\Users\ALLAH HU\Desktop\ZIP\New folder\script.js" -Encoding UTF8
$out = new-object System.Collections.Generic.List[string]
$i = 0
while ($i -lt $lines.Count) {
    if ($i -eq 220) {
        $out.Add("            <td>0%</td>")
        $s1 = "event.stopPropagation(); switchView('student-profile', '`$(`$student.name)')"
        $out.Add("            <td><button class=`"btn-small`" onclick=`"$s1`">پروفائل دیکھیں</button></td>")
        $i += 2
        continue
    }
    if ($i -eq 391) {
        $out.Add("        alert('طالب علم کا ڈیٹا کامیابی سے اپڈیٹ کر لیا گیا ہے!');")
        $out.Add("        closeFullAdmissionForm();")
        $out.Add("        saveStateToLocalStorage();")
        $out.Add("        return; // stop here for edits")
        $i += 6
        continue
    }
    if ($i -eq 1115) {
        $out.Add("    let redirectStudentName = null;")
        $out.Add("    if (editingStudentRoll) {")
        $out.Add("        const searchRoll = String(editingStudentRoll).trim();")
        $out.Add("        const student = studentsList.find(s => String(s.roll).trim() === searchRoll);")
        $out.Add("        if (student) redirectStudentName = student.name;")
        $out.Add("    }")
        $out.Add("")
        $out.Add("    const formContainer = document.getElementById('admission-form-container');")
        $i += 1
        continue
    }
    if ($i -eq 1146) {
        $out.Add("    }")
        $out.Add("")
        $out.Add("    if (redirectStudentName) {")
        $out.Add("        switchView('student-profile', redirectStudentName);")
        $out.Add("    }")
        $i += 1
        continue
    }
    if ($i -eq 2209) {
        $out.Add("    const searchRoll = String(rollNumber).trim();")
        $out.Add("    const student = studentsList.find(s => String(s.roll).trim() === searchRoll);")
        $out.Add("    if (!student) {")
        $out.Add("        alert('یہ طالب علم موجود نہیں ہے۔');")
        $out.Add("        return;")
        $out.Add("    }")
        $out.Add("")
        $out.Add("    editingStudentRoll = student.roll;")
        $i += 4
        continue
    }
    
    $out.Add($lines[$i])
    $i++
}
[System.IO.File]::WriteAllLines("c:\Users\ALLAH HU\Desktop\ZIP\New folder\script.js", $out, [System.Text.Encoding]::UTF8)
Write-Host "Success Line by line replacement!"
