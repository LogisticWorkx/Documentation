@echo off
rem Makes the PDFs of the pages that changed. To make all of them: generate-pdfs.bat --all
cd /d "%~dp0.."

echo Building MkDocs site...
python -m mkdocs build
if errorlevel 1 goto error

echo Updating PDFs...
node generate-pdfs.js %*
if errorlevel 1 goto error

echo Done!
pause
exit /b 0

:error
echo Something failed.
pause
exit /b 1
