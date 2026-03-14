$htmlFile = "c:\Users\ALLAH HU\Desktop\New folder\index.html"
$html = Get-Content $htmlFile -Raw -Encoding UTF8

function Generate-Rows ($MonthName, $StartDay, $EndDay, $OffsetDayIdx) {
    $days = @("پیر", "منگل", "بدھ", "جمعمرات", "جمعہ", "ہفتہ", "اتوار")
    $rows = ""
    for ($i = $StartDay; $i -le $EndDay; $i++) {
        $idx = ($OffsetDayIdx + $i - 1) % 7
        $dayName = $days[$idx]
        $isSunday = ($dayName -eq "اتوار")
        $dayStr = "{0:D2}" -f $i

        if ($isSunday) {
            $rows += @"
                                                <tr>
                                                    <td>$dayStr $MonthName</td>
                                                    <td>$dayName</td>
                                                    <td class='number'>-</td>
                                                    <td class='number'>-</td>
                                                    <td><span class='badge badge-light'>تعطیل</span></td>
                                                    <td><span class='text-muted'>ہفتہ وار چھٹی</span></td>
                                                </tr>
"@
        } else {
            $rand = Get-Random -Minimum 0 -Maximum 100
            $present = ($rand -gt 15)
            $late = ($rand -gt 80)
            
            if ($present -and $late) {
                $rows += @"
                                                <tr>
                                                    <td>$dayStr $MonthName</td>
                                                    <td>$dayName</td>
                                                    <td class='number text-primary'>08:15 AM</td>
                                                    <td class='number'>01:00 PM</td>
                                                    <td><span class='badge badge-success'>حاضر</span></td>
                                                    <td><span class='text-danger'>15 منٹ تاخیر</span></td>
                                                </tr>
"@
            } elseif ($present) {
                $rows += @"
                                                <tr>
                                                    <td>$dayStr $MonthName</td>
                                                    <td>$dayName</td>
                                                    <td class='number text-primary'>07:55 AM</td>
                                                    <td class='number'>01:00 PM</td>
                                                    <td><span class='badge badge-success'>حاضر</span></td>
                                                    <td><span class='text-success'>بروقت</span></td>
                                                </tr>
"@
            } else {
                $rows += @"
                                                <tr>
                                                    <td>$dayStr $MonthName</td>
                                                    <td>$dayName</td>
                                                    <td class='number'>-</td>
                                                    <td class='number'>-</td>
                                                    <td><span class='badge badge-danger'>غیر حاضر</span></td>
                                                    <td><span class='text-danger'>ناغہ</span></td>
                                                </tr>
"@
            }
        }
    }
    return $rows
}

$shawwalRows = Generate-Rows "شوال 1445" 1 30 0
$ramadanRows = Generate-Rows "رمضان 1445" 1 30 2
$shabanRows = Generate-Rows "شعبان 1445" 1 29 0
$rajabRows = Generate-Rows "رجب 1445" 1 30 4

function Replace-TBody ($origHtml, $sectionId, $newRows) {
    # Replace contents of tbody after sectionId
    $idx1 = $origHtml.IndexOf($sectionId)
    if ($idx1 -lt 0) { return $origHtml }
    $idx2 = $origHtml.IndexOf("<tbody>", $idx1)
    if ($idx2 -lt 0) { return $origHtml }
    $idx3 = $origHtml.IndexOf("</tbody>", $idx2)
    if ($idx3 -lt 0) { return $origHtml }
    
    $part1 = $origHtml.Substring(0, $idx2 + 7)
    $part2 = $origHtml.Substring($idx3)
    return $part1 + "`n" + $newRows + "`n" + $part2
}

$html = Replace-TBody $html "id=`"attendance-shawwal`"" $shawwalRows
$html = Replace-TBody $html "id=`"attendance-ramadan`"" $ramadanRows
$html = Replace-TBody $html "id=`"attendance-shaban`"" $shabanRows
$html = Replace-TBody $html "id=`"attendance-rajab`"" $rajabRows

Set-Content -Path $htmlFile -Value $html -Encoding UTF8
