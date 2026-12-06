$bytes = [System.IO.File]::ReadAllBytes('BO1_temp.prx')
$text = [System.Text.Encoding]::ASCII.GetString($bytes)

$patterns = @('key', 'pass', 'valid', 'check', 'auth', 'license', 'serial', 'code', '000000000000', '6DFD4D4D')

foreach ($pattern in $patterns) {
    $idx = $text.IndexOf($pattern, [System.StringComparison]::OrdinalIgnoreCase)
    if ($idx -ge 0) {
        Write-Host "$pattern found at offset $idx"
    }
}

# Also search for hex representation
$hexKey = "6DFD4D4D"
$hexIdx = $text.IndexOf($hexKey)
if ($hexIdx -ge 0) {
    Write-Host "Hex key found at offset $hexIdx"
}

# Search for the default key
$defaultKey = "000000000000"
$defaultIdx = $text.IndexOf($defaultKey)
if ($defaultIdx -ge 0) {
    Write-Host "Default key found at offset $defaultIdx"
}

Write-Host "Analysis complete"