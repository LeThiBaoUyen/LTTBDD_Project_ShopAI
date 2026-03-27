$ErrorActionPreference = 'Stop'

# Resolve SDK path from env first, then default Windows user location.
$sdk = if ($env:ANDROID_SDK_ROOT) {
  $env:ANDROID_SDK_ROOT
} elseif ($env:ANDROID_HOME) {
  $env:ANDROID_HOME
} else {
  Join-Path $env:LOCALAPPDATA 'Android\Sdk'
}

if (-not (Test-Path $sdk)) {
  Write-Error "Android SDK not found at: $sdk"
  exit 1
}

$platformTools = Join-Path $sdk 'platform-tools'
$emulatorDir = Join-Path $sdk 'emulator'

$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk

# Ensure adb/emulator are resolvable in this process.
$sessionPathParts = $env:Path -split ';'
foreach ($pathToAdd in @($platformTools, $emulatorDir)) {
  if ((Test-Path $pathToAdd) -and -not ($sessionPathParts -contains $pathToAdd)) {
    $env:Path += ';' + $pathToAdd
  }
}

Write-Host "Using ANDROID_HOME=$env:ANDROID_HOME"

# Forward additional npm args: npm run android -- --deviceId emulator-5554
& npx react-native run-android @args
exit $LASTEXITCODE
