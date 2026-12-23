@echo off
rem Puts the site online with the PDFs as they are, and then lists the ones that are out of date.
cd /d "%~dp0.."

echo Deploying to GitHub Pages...
python -m mkdocs gh-deploy
if errorlevel 1 goto error

echo.
node generate-pdfs.js --check
echo.

echo Done!
pause
exit /b 0

:error
echo Something failed.
pause
exit /b 1
