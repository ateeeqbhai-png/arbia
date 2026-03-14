$path = 'c:\Users\ALLAH HU\Desktop\ZIP\New folder\script.js'
$utf8NoBOM = New-Object System.Text.UTF8Encoding $false
$content = [System.IO.File]::ReadAllText($path, $utf8NoBOM)

# 1. Remove the call to lockDailyReport in saveDailyReport
$content = $content.Replace("    lockDailyReport();", "// lockDailyReport();")

# 2. Find and remove logDailyReport and adminUnlockDailyReport functions
# These usually start around 1909. We'll find them by markers if possible or use a regex.
# Since exact code might vary due to encoding fixes, I'll use a safer regex approach.

$patternLock = "(?s)function lockDailyReport\(\) \{.*?\}\n\n?"
$content = [Regex]::Replace($content, $patternLock, "")

$patternUnlock = "(?s)function adminUnlockDailyReport\(\) \{.*?\}\n\n?"
$content = [Regex]::Replace($content, $patternUnlock, "")

[System.IO.File]::WriteAllText($path, $content, $utf8NoBOM)
Write-Output "Lock Feature Removed Successfully"
