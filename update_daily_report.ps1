$path = 'c:\Users\ALLAH HU\Desktop\ZIP\New folder\script.js'
$utf8NoBOM = New-Object System.Text.UTF8Encoding $false
$content = [System.IO.File]::ReadAllText($path, $utf8NoBOM)

# 1. Add initParaDropdown and update updateDailySurahs
$target1 = '// Initialize Daily Report Surahs'
$replacement1 = @"
// Initialize Daily Report Paras/Books Dropdown
function initParaDropdown() {
    const paraSelect = document.getElementById('daily-para-select');
    if (!paraSelect) return;

    paraSelect.innerHTML = '';
    
    // Add Qaida and Namaz
    const specialOptions = [
        { value: "0", text: "نورانی قاعدہ" },
        { value: "0.5", text: "نماز حنفی" }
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
        opt.innerText = "پارہ نمبر " + i + " (" + (quranData[i] ? quranData[i].name : "") + ")";
        paraSelect.appendChild(opt);
    }
}

// Initialize Daily Report Surahs
"@

# 2. Update updateDailySurahs function logic
$startMarker2 = 'function updateDailySurahs() {'
$endMarker2 = '// Update Stats display area'
$newFunc2 = @"
function updateDailySurahs() {
    const paraSelect = document.getElementById('daily-para-select');
    const surahSelect = document.getElementById('daily-surah-select');
    if (!paraSelect || !surahSelect) return;

    const activeParaId = paraSelect.value;
    surahSelect.innerHTML = '';
    
    const data = quranData[activeParaId];
    if (data) {
        const items = data.type === 'quran' ? data.surahs : data.lessons;
        if (items) {
            items.forEach((item, index) => {
                const opt = document.createElement('option');
                opt.value = index;
                opt.innerText = (data.type === 'quran' ? "سورۃ " : "") + item.name;
                surahSelect.appendChild(opt);
            });
        }
    }
    updateRemainingVerses();
}

"@

# 3. Add updateRemainingVerses and replace old stats/calculate logic
$startMarker3 = '// Update Stats display area'
$endMarker3 = '// Initial call when page loads'
$newFunc3 = @"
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

"@

# 4. Update DOMContentLoaded
$startMarker4 = '// Initial call when page loads'
$endMarker4 = '// Function to save daily report'
$newContent4 = @"
// Initial call when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadStateFromLocalStorage();
    if (document.getElementById('daily-para-select')) {
        initParaDropdown();
        updateDailySurahs();
    }
});

"@

# Apply replacements
$content = $content.Replace($target1, $replacement1)

$startIndex2 = $content.IndexOf($startMarker2)
$endIndex2 = $content.IndexOf($endMarker2)
if ($startIndex2 -ge 0 -and $endIndex2 -gt $startIndex2) {
    $content = $content.Substring(0, $startIndex2) + $newFunc2 + $content.Substring($endIndex2)
}

$startIndex3 = $content.IndexOf($startMarker3)
$endIndex3 = $content.IndexOf($endMarker3)
if ($startIndex3 -ge 0 -and $endIndex3 -gt $startIndex3) {
    $content = $content.Substring(0, $startIndex3) + $newFunc3 + $content.Substring($endIndex3)
}

$startIndex4 = $content.IndexOf($startMarker4)
$endIndex4 = $content.IndexOf($endMarker4)
if ($startIndex4 -ge 0 -and $endIndex4 -gt $startIndex4) {
    $content = $content.Substring(0, $startIndex4) + $newContent4 + $content.Substring($endIndex4)
}

[System.IO.File]::WriteAllText($path, $content, $utf8NoBOM)
Write-Output "Daily Report System Updated Successfully"
