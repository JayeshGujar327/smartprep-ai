@echo off
setlocal
cd /d "%~dp0"
where java >nul 2>&1
if errorlevel 1 (
 echo Install JDK 21 and reopen VS Code.
 exit /b 1
)
where mvn.cmd >nul 2>&1
if errorlevel 1 (
 echo Install Apache Maven and add it to PATH.
 exit /b 1
)
echo Building SmartPrep V2 with Maven. Use Java 21 for the tested setup.
call mvn.cmd -f backend\pom.xml clean package
if errorlevel 1 exit /b 1
echo Open http://localhost:5173 after Spring Boot starts.
java -jar backend\target\smartprep-2.0.0.jar --server.port=5173
