$bytes = [System.IO.File]::ReadAllBytes('BO1_temp.prx')
$text = [System.Text.Encoding]::ASCII.GetString($bytes)

# Search for common validation strings
$patterns = @(
    "key", "Key", "KEY",
    "pass", "Pass", "PASS",
    "valid", "Valid", "VALID",
    "check", "Check", "CHECK",
    "auth", "Auth", "AUTH",
    "license", "License", "LICENSE",
    "serial", "Serial", "SERIAL",
    "code", "Code", "CODE",
    "000000000000",
    "6DFD4D4D"
)

foreach ($pattern in $patterns) {
    $idx = $text.IndexOf($pattern)
    if ($idx -ge 0) {
        Write-Host "$pattern found at offset $idx"
    }
}

Write-Host "PRX validation search complete"