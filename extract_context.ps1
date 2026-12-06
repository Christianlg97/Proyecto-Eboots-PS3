$bytes = [System.IO.File]::ReadAllBytes('BO1_eboot_temp.elf')
$text = [System.Text.Encoding]::ASCII.GetString($bytes)

# Find "000000000000" and extract surrounding context
$defaultKey = "000000000000"
$idx = $text.IndexOf($defaultKey)
if ($idx -ge 0) {
    $start = [Math]::Max(0, $idx - 100)
    $end = [Math]::Min($text.Length, $idx + 100)
    $context = $text.Substring($start, $end - $start)
    Write-Host "Context around default key:"
    Write-Host $context
    Write-Host "---"
}

# Find "key" and extract context
$keyIdx = $text.IndexOf("key", [System.StringComparison]::OrdinalIgnoreCase)
if ($keyIdx -ge 0) {
    $start = [Math]::Max(0, $keyIdx - 50)
    $end = [Math]::Min($text.Length, $keyIdx + 50)
    $context = $text.Substring($start, $end - $start)
    Write-Host "Context around 'key':"
    Write-Host $context
    Write-Host "---"
}

# Find "valid" and extract context
$validIdx = $text.IndexOf("valid", [System.StringComparison]::OrdinalIgnoreCase)
if ($validIdx -ge 0) {
    $start = [Math]::Max(0, $validIdx - 50)
    $end = [Math]::Min($text.Length, $validIdx + 50)
    $context = $text.Substring($start, $end - $start)
    Write-Host "Context around 'valid':"
    Write-Host $context
    Write-Host "---"
}

Write-Host "Context extraction complete"