@echo off
setlocal
cd /d "%~dp0"
set "TATATERTIB_JAVA=java"
if defined JAVA_HOME if exist "%JAVA_HOME%\bin\java.exe" set "TATATERTIB_JAVA=%JAVA_HOME%\bin\java.exe"
if not defined PORT set "PORT=3082"
echo Buka http://127.0.0.1:%PORT% dalam pelayar selepas aplikasi bermula.
"%TATATERTIB_JAVA%" -jar ruang-tatatertib.jar
echo.
echo Jika aplikasi belum bermula, semak mesej di atas dan pastikan Java 21 atau lebih baharu tersedia.
pause
