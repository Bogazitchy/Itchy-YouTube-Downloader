; Itchy Video Downloader - Inno Setup installer
; Build order:
; 1. cd modern_app
; 2. npm run package:dir
; 3. "C:\Program Files (x86)\Inno Setup 6\ISCC.exe" ..\setup.iss

#define AppName "Itchy Video Downloader"
#define AppVersion "2.1.1"
#define AppPublisher "Bogazitchy"
#define SourceDir "dist-modern\win-unpacked"
#define AppExeName "Itchy YouTube Downloader.exe"

[Setup]
AppId={{A1B2C3D4-E5F6-7890-ABCD-EF1234567890}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher={#AppPublisher}
AppPublisherURL=https://github.com/Bogazitchy/Itchy-YouTube-Downloader
AppSupportURL=https://github.com/Bogazitchy/Itchy-YouTube-Downloader/issues
AppUpdatesURL=https://github.com/Bogazitchy/Itchy-YouTube-Downloader
DefaultDirName={localappdata}\Programs\Itchy YouTube Downloader
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
OutputDir=dist-modern
OutputBaseFilename=Itchy Video Downloader Setup 2.1.1
SetupIconFile=logo.ico
UninstallDisplayIcon={app}\{#AppExeName}
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0
CloseApplications=yes
RestartApplications=no

[Languages]
Name: "turkish"; MessagesFile: "compiler:Languages\Turkish.isl"
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Masaustune kisayol olustur"; GroupDescription: "Ek gorevler:"; Flags: unchecked

[Files]
Source: "{#SourceDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#AppName}"; Filename: "{app}\{#AppExeName}"; IconFilename: "{app}\resources\logo.ico"
Name: "{group}\Kaldir"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExeName}"; IconFilename: "{app}\resources\logo.ico"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExeName}"; Description: "Itchy Video Downloader'i baslat"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
Type: filesandordirs; Name: "{app}"
