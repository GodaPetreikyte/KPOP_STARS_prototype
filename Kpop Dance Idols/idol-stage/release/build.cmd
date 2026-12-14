@echo off
rem build.cmd <out.html> [--draft]: the TutoBits upload of Idol Stage, the whole game (README.md here).
rem Needs Python with Pillow and fontTools, Node 22+, ffmpeg, and the html-games skill (SKILL_SCRIPTS: its scripts folder).
setlocal
set "HERE=%~dp0"
if not defined SKILL_SCRIPTS set "SKILL_SCRIPTS=%USERPROFILE%\.claude\plugins\synced\6bd65383-bc28-40fe-8dfe-8087bbb03e4b_36effb72-8411-4011-837f-9b53fc44c395\html-games\skills\single-file-game-release\scripts"
python "%HERE%prep_assets.py" || exit /b 1
python "%HERE%make_config.py" || exit /b 1
python "%SKILL_SCRIPTS%\export_single.py" "%HERE%export_config.json" %* || exit /b 1
python "%HERE%post_pack.py" "%~1" "%~1"
