$bytes = [System.IO.File]::ReadAllBytes('BO1_eboot_temp.elf')
$text = [System.Text.Encoding]::ASCII.GetString($bytes)

# Find validation-related strings and their offsets
$patterns = @('key', 'pass', 'valid', 'check', 'auth', 'license', 'serial', 'code', 'error', 'fail', 'wrong', 'incorrect')

Write-Host "Searching for validation-related strings..."
foreach ($pattern in $patterns) {
    $idx = 0
    while ($true) {
        $pos = $text.IndexOf($pattern, $idx)
        if ($pos -lt 0) { break }
        
        # Check if it's a standalone word (not part of a longer word)
        $before = if ($pos -gt 0) { $text[$pos - 1] } else { ' ' }
        $after = if ($pos + $pattern.Length -lt $text.Length) { $text[$pos + $pattern.Length] } else { ' ' }
        
        if (($before -lt 'a' -or $before -gt 'z') -and ($before -lt 'A' -or $before -gt 'Z') -and 
            ($after -lt 'a' -or $after -gt 'z') -and ($after -lt 'A' -or $after -gt 'Z')) {
            Write-Host "${pattern} at offset ${pos}"
        }
        
        $idx = $pos + $pattern.Length
    }
}

Write-Host "`nSearch complete"