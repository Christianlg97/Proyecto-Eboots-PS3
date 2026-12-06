$bytes = [System.IO.File]::ReadAllBytes('BO1_eboot_temp.elf')

# The default key string is at offset 9159200
$keyOffset = 9159200

# Show bytes around the key string (context)
Write-Host "Bytes around key string at offset ${keyOffset}:"
$start = [Math]::Max(0, $keyOffset - 32)
$end = [Math]::Min($bytes.Length - 1, $keyOffset + 32)
for ($i = $start; $i -le $end; $i++) {
    if ($i -eq $keyOffset) {
        Write-Host ">>> ${i}: $($bytes[$i].ToString('X2')) <<<"
    } else {
        Write-Host "${i}: $($bytes[$i].ToString('X2'))"
    }
}

# Search for references to this offset in the code
Write-Host "`nSearching for potential references to key string..."

# In PS3 ELF, strings are typically loaded via lui + addi or similar
# Let's search for the offset value encoded in instructions
$keyOffsetBytes = [BitConverter]::GetBytes([uint32]$keyOffset)

# Search for the offset in various encodings
for ($i = 0; $i -lt $bytes.Length - 4; $i += 4) {
    $word = [BitConverter]::ToUInt32($bytes, $i)
    # Check if this word contains the offset or a pointer to it
    if ($word -eq $keyOffset -or $word -eq ([uint32]0x10000000 + $keyOffset)) {
        Write-Host "Potential reference at offset ${i}: 0x$($word.ToString('X8'))"
    }
}

Write-Host "`nAnalysis complete"