$path = 'c:\Users\ALLAH HU\Desktop\ZIP\New folder\script.js'
$utf8NoBOM = New-Object System.Text.UTF8Encoding $false
$lines = [System.IO.File]::ReadAllLines($path, $utf8NoBOM)

# Define the starting and ending indices for the problematic block
# Lines 1373 to 1424 (1-indexed) are indices 1372 to 1423 (0-indexed)
$startIndex = 1372
$endIndex = 1423

$newFunctions = @(
"// Initialize Daily Report Paras/Books Dropdown",
"function initParaDropdown() {",
"    const paraSelect = document.getElementById('daily-para-select');",
"    if (!paraSelect) return;",
"",
"    paraSelect.innerHTML = '';",
"    ",
"    // Add Qaida and Namaz",
"    const specialOptions = [",
"        { value: '0', text: 'نورانی قاعدہ' },",
"        { value: '0.5', text: 'نماز حنفی' }",
"    ];",
"    ",
"    specialOptions.forEach(optData => {",
"        const opt = document.createElement('option');",
"        opt.value = optData.value;",
"        opt.innerText = optData.text;",
"        paraSelect.appendChild(opt);",
"    });",
"",
"    // Add 30 Paras",
"    for (let i = 1; i <= 30; i++) {",
"        const opt = document.createElement('option');",
"        opt.value = i.toString();",
"        const pName = quranData[i] ? quranData[i].name : '';",
"        opt.innerText = 'پارہ نمبر ' + i + (pName ? ' (' + pName + ')' : '');",
"        paraSelect.appendChild(opt);",
"    }",
"}",
"",
"// Initialize Daily Report Surahs",
"function updateDailySurahs() {",
"    const paraSelect = document.getElementById('daily-para-select');",
"    const surahSelect = document.getElementById('daily-surah-select');",
"    if (!paraSelect || !surahSelect) return;",
"",
"    const activeParaId = paraSelect.value;",
"    surahSelect.innerHTML = '';",
"    ",
"    const data = quranData[activeParaId];",
"    if (data) {",
"        const items = data.type === 'quran' ? data.surahs : data.lessons;",
"        if (items) {",
"            items.forEach((item, index) => {",
"                const opt = document.createElement('option');",
"                opt.value = index;",
"                const prefix = data.type === 'quran' ? 'سورہ ' : '';",
"                opt.innerText = prefix + item.name;",
"                surahSelect.appendChild(opt);",
"            });",
"        }",
"    }",
"    updateRemainingVerses();",
"}"
)

# Replace the lines
$newContent = $lines[0..($startIndex-1)] + $newFunctions + $lines[($endIndex+1)..($lines.Count-1)]

# Save back to file
[System.IO.File]::WriteAllLines($path, $newContent, $utf8NoBOM)
Write-Output "Repair Successful"
