Add-Type -AssemblyName System.Windows.Forms
$wshell = New-Object -ComObject wscript.shell
if ($wshell.AppActivate('Antigravity')) {
    Start-Sleep -Milliseconds 500
    $wshell.SendKeys('^{p}')
    Start-Sleep -Milliseconds 500
    $wshell.SendKeys('index.html')
    Start-Sleep -Milliseconds 500
    $wshell.SendKeys('{ENTER}')
    Start-Sleep -Milliseconds 1000
    $wshell.SendKeys('^{z}')
    Start-Sleep -Milliseconds 500
    $wshell.SendKeys('^{s}')
    Write-Host "Keys sent successfully."
} else {
    Write-Host "Could not activate the window."
}
