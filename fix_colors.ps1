$path = 'c:\Users\ALLAH HU\Desktop\ZIP\New folder\index.html'
$utf8NoBOM = New-Object System.Text.UTF8Encoding $false
$content = [System.IO.File]::ReadAllText($path, $utf8NoBOM)

# Repair the Daily Report sections with the correct color
# 1. Dashboard title
$content = $content -replace '<h3>\?\?\?\?\? \?\?\?\?\? \?\?\?\?\?\?</h3>', '<h3 style="color: #1a73e8 !important;">طالب علم کی یومیہ رپورٹ</h3>'

# 2. Main Tab Item
$content = $content -replace '<li class="tab active bg-warning" data-tab="daily-report" style="color:#fff;">\?\?\?\?\? \?\?\?\?\?', '<li class="tab active" data-tab="daily-report" style="color:#1a73e8; font-weight:bold; border-bottom: 2px solid #1a73e8;">یومیہ رپورٹ'

# 3. Inner Card Title
$content = $content -replace 'یومیہ رپورٹ</h3>', '<span style="color: #1a73e8;">یومیہ رپورٹ</span></h3>'

[System.IO.File]::WriteAllText($path, $content, $utf8NoBOM)
Write-Output "Color and Text Fixed Success"
