@echo off
rem Puts the site online. PDFs are only made again for pages that changed.
cd /d "%~dp0.."

echo Building MkDocs site...
python -m mkdocs build
if errorlevel 1 goto error

echo Updating PDFs...
node generate-pdfs.js
if errorlevel 1 goto error

echo Deploying to GitHub Pages...
python -m mkdocs gh-deploy
if errorlevel 1 goto error

echo Done!
pause
exit /b 0

:error
echo Something failed.
pause
exit /b 1
