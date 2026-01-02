# Vibrant Dark Theme Installation

## Quick Setup

1. **Copy theme to VSCode extensions folder:**
   ```
   Copy the entire 'vibrant-dark-theme' folder to:
   %USERPROFILE%\.vscode\extensions\
   ```

2. **Install JetBrains Mono Nerd Font:**
   - Download from: https://www.nerdfonts.com/font-downloads
   - Install the font files
   - Restart VSCode

3. **Activate the theme:**
   - Press `Ctrl+Shift+P`
   - Type "Color Theme"
   - Select "Vibrant Dark Theme"

4. **Update your settings.json:**
   Add these font settings:
   ```json
   "editor.fontFamily": "'JetBrainsMono Nerd Font Mono', 'JetBrains Mono', Consolas",
   "editor.fontSize": 14,
   "editor.fontLigatures": true,
   "editor.bracketPairColorization.enabled": true,
   "editor.semanticHighlighting.enabled": true
   ```

5. **Reload VSCode:**
   - Press `Ctrl+Shift+P`
   - Type "Reload Window"

## Color Reference

- Variables: Turquoise (#2eb4c6)
- Constants: Violet (#9b59b6)
- Functions: Emerald (#27ae60)
- Classes: Orange (#e67e22)
- Keywords: Red (#e74c3c)
- Brackets: Yellow (#f1c40f)
- Operators: Blue (#3498db)
- Strings: Peach (#f39c12)
- Numbers: Lavender (#9b87f5)
- Comments: Gray (#7f8c8d)
- Parameters: Mint (#1abc9c)
- Types: Cerulean (#2980b9)
- Imports: Orchid (#8e44ad)
- Decorators: Coral (#ff7f50)

## Test

Open `test-colors.py` to verify all colors are working correctly.
