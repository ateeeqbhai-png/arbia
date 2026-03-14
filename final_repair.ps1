$path = 'c:\Users\ALLAH HU\Desktop\ZIP\New folder\script.js'
$utf8NoBOM = New-Object System.Text.UTF8Encoding $false
$lines = [System.IO.File]::ReadAllLines($path, $utf8NoBOM)

# Defining Unicode equivalents for robust Urdu support
# Para Number: \u067e\u0627\u0631\u06c1 \u0646\u0645\u0628\u0631
# Noorani Qaida: \u0646\u0648\u0631\u0627\u0646\u06cc \u0642\u0627\u0639\u062f\u06c1
# Namaz Hanafi: \u0646\u0645\u0627\u0632 \u062d\u0646\u0641\u06cc
# Surah: \u0633\u0648\u0631\u06c1

$startIndex = 1373
$endIndex = 1424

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
"        { value: '0', text: '\u0646\u0648\u0631\u0627\u0646\u06cc \u0642\u0627\u0639\u062f\u06c1' },",
"        { value: '0.5', text: '\u0646\u0645\u0627\u0632 \u062d\u0646\u0641\u06cc' }",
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
"        const pData = quranData[i.toString()];",
"        const pName = pData ? pData.name : '';",
"        opt.innerText = '\u067e\u0627\u0631\u06c1 \u0646\u0645\u0628\u0631 ' + i + (pName ? ' (' + pName + ')' : '');",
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
"                const prefix = data.type === 'quran' ? '\u0633\u0648\u0631\u06c1 ' : '';",
"                opt.innerText = prefix + item.name;",
"                surahSelect.appendChild(opt);",
"            });",
"        }",
"    }",
"    if (typeof updateRemainingVerses === 'function') updateRemainingVerses();",
"}"
)

# Replace lines (taking care of indices)
$newContent = $lines[0..($startIndex-1)] + $newFunctions + $lines[($endIndex+1)..($lines.Count-1)]

[System.IO.File]::WriteAllLines($path, $newContent, $utf8NoBOM)
Write-Output "Dropdown Logic and Unicode Fix Applied"
