Set-Location $PSScriptRoot
$jbrBin = "C:\Users\Whynew\AppData\Local\Programs\IntelliJ IDEA 2025.2.5\jbr\bin"
$jbrHome = "C:\Users\Whynew\AppData\Local\Programs\IntelliJ IDEA 2025.2.5\jbr"
$env:JAVA_HOME = $jbrHome
$env:PATH = "$jbrBin;$env:PATH"
$env:ANDROID_HOME = "C:\Users\Whynew\Android\Sdk"
$env:ANDROID_SDK_ROOT = "C:\Users\Whynew\Android\Sdk"

Write-Host "Running Gradle assembleDebug in $PSScriptRoot..."
& "C:\Users\Whynew\gradle-8.5\bin\gradle.bat" assembleDebug --no-daemon
