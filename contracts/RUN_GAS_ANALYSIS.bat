@echo off
echo ================================
echo   Gas Optimization Analysis
echo ================================
echo.
echo Running tests with gas reporting...
echo This will generate gas-report.txt
echo.

set REPORT_GAS=true

call npm test

echo.
echo ================================
echo   Analysis Complete!
echo ================================
echo.
echo Check gas-report.txt for results
echo.
pause
