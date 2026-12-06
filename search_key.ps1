$bytes = [System.IO.File]::ReadAllBytes('BO1_eboot_temp.elf')

# Search for "6DFD4D4D" as ASCII
$asciiKey = "6DFD4D4D"
$asciiBytes = [System.Text.Encoding]::ASCII.GetBytes($asciiKey)

for ($i = 0; $i -lt $bytes.Length - $asciiBytes.Length; $i++) {
    $found = $true
    for ($j = 0; $j -lt $asciiBytes.Length; $j++) {
        if ($bytes[$i + $j] -ne $asciiBytes[$j]) {
            $found = $false
            break
        }
    }
    if ($found) {
        Write-Host "ASCII key found at offset $i"
        break
    }
}

# Search for hex bytes 6D FD 4D 4D
$hexBytes = @(0x6D, 0xFD, 0x4D, 0x4D)
for ($i = 0; $i -lt $bytes.Length - $hexBytes.Length; $i++) {
    $found = $true
    for ($j = 0; $j -lt $hexBytes.Length; $j++) {
        if ($bytes[$i + $j] -ne $hexBytes[$j]) {
            $found = $false
            break
        }
    }
    if ($found) {
        Write-Host "Hex key found at offset $i"
        break
    }
}

# Search for little-endian 4D 4D FD 6D
$leBytes = @(0x4D, 0x4D, 0xFD, 0x6D)
for ($i = 0; $i -lt $bytes.Length - $leBytes.Length; $i++) {
    $found = $true
    for ($j = 0; $j -lt $leBytes.Length; $j++) {
        if ($bytes[$i + $j] -ne $leBytes[$j]) {
            $found = $false
            break
        }
    }
    if ($found) {
        Write-Host "Little-endian key found at offset $i"
        break
    }
}

Write-Host "Key search complete"