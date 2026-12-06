$bytes = [System.IO.File]::ReadAllBytes('BO1_eboot_temp.elf')
$text = [System.Text.Encoding]::ASCII.GetString($bytes)

$patterns = @('key', 'pass', 'valid', 'check', 'auth', 'license', 'serial', 'code', '000000000000', '6DFD4D4D')

foreach ($pattern in $patterns) {
    $idx = $text.IndexOf($pattern, [System.StringComparison]::OrdinalIgnoreCase)
    if ($idx -ge 0) {
        Write-Host "$pattern found at offset $idx"
    }
}

Write-Host "Analysis complete"