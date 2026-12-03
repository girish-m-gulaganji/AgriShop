$env:JAVA_HOME = "C:\Users\Whynew\AppData\Local\Programs\IntelliJ IDEA 2025.2.5\jbr"
$env:ANDROID_HOME = "C:\Users\Whynew\Android\Sdk"
$env:ANDROID_SDK_ROOT = "C:\Users\Whynew\Android\Sdk"
$sdkManager = "C:\Users\Whynew\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat"

Write-Host "Accepting licenses..."
echo "y`ny`ny`ny`ny`ny`ny`n" | & $sdkManager --licenses

Write-Host "Installing packages..."
& $sdkManager "platforms;android-34" "build-tools;34.0.0"
