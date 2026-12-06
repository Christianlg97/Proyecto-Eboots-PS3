$bytes = [System.IO.File]::ReadAllBytes('BO1_temp.prx')
$text = [System.Text.Encoding]::ASCII.GetString($bytes)

# Extract all printable strings of length 4 or more
$strings = @()
$current = ""
for ($i = 0; $i -lt $text.Length; $i++) {
    $char = $text[$i]
    if ($char -ge ' ' -and $char -le '~') {
        $current += $char
    } else {
        if ($current.Length -ge 4) {
            $strings += $current
        }
        $current = ""
    }
}
if ($current.Length -ge 4) {
    $strings += $current
}

# Print unique strings
$unique = $strings | Sort-Object -Unique
foreach ($s in $unique) {
    Write-Host $s
}

Write-Host "---"
Write-Host "Total unique strings: $($unique.Count)"