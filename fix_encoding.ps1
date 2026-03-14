$path = 'c:\Users\ALLAH HU\Desktop\ZIP\New folder\script.js'
$content = [System.IO.File]::ReadAllText($path)

# Correct Unicode values for strings
$qaidaStr = "\u0646\u0648\u0631\u0627\u0646\u06cc \u0642\u0627\u0639\u062f\u06c1"
$namazStr = "\u0646\u0645\u0627\u0632 \u062d\u0646\u0641\u06cc"
$paraNumStr = "\u067e\u0627\u0631\u06c1 \u0646\u0645\u0628\u0631 "

# Replace the mangled blocks with clean Unicode versions
$mangled1 = 'text: "Ù†ÙˆØ±Ø§Ù†ÛŒ Ù‚Ø§Ø¹Ø¯Û "'
$corrected1 = "text: '$qaidaStr'"

$mangled2 = 'text: "Ù†Ù…Ø§Ø² Ø­Ù†Ù ÛŒ"'
$corrected2 = "text: '$namazStr'"

$mangled3 = 'opt.innerText = "Ù¾Ø§Ø±Û  Ù†Ù…Ø¨Ø± "'
$corrected3 = "opt.innerText = '$paraNumStr'"

$content = $content.Replace($mangled1, $corrected1)
$content = $content.Replace($mangled2, $corrected2)
$content = $content.Replace($mangled3, $corrected3)

# Fix surah text as well
$content = $content.Replace('opt.innerText = (data.type === ''quran'' ? "Ø³ÙˆØ±Ûƒ " : "")', "opt.innerText = (data.type === 'quran' ? '\u0633\u0648\u0631\u06c1 ' : '')")

[System.IO.File]::WriteAllText($path, $content)
Write-Output "Fix Applied"
