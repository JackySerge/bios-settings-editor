# BIOS Editor

A universal editor for AMI BIOS settings exported with SCEWIN / AMISCE. One HTML file, no install, runs offline in any modern browser (Windows, Linux, macOS). Every setting in the export can be edited.

## Use it
1. Export your settings (admin command prompt, in the SCEWIN folder):
   `SCEWIN_64.exe /o /s BIOSSettings.txt`
2. Double-click `BIOS-Editor.html` and open or drop `BIOSSettings.txt` on it.
3. Search by name, token or value; change any dropdown or value. Edited rows get an orange dot; ↺ undoes one.
4. Click **Save modified file**. You get `BIOSSettings_modified.txt`; the original is never touched.
5. Apply it yourself: `SCEWIN_64.exe /i /s BIOSSettings_modified.txt`, then reboot.
6. Export again (`SCEWIN_64.exe /o /s new.txt`), open the editor with your modified file, click **Verify…** and pick `new.txt`. It lists any setting that does not match.

## Notes
- Values in `<angle brackets>` are decimal. Plain values without brackets (e.g. `Value =1CF8`) are hexadecimal, and are written back as hex.
- Only the `*` marker or the `Value` of edited settings changes. Everything else, including line endings and the HIICrc32 header, is kept byte for byte.
- A number larger than the field's Width is allowed but outlined in red, because SCEWIN will reject it.

## Test
`node test/test-parser.js path/to/BIOSSettings.txt`

## License
MIT. See [LICENSE](LICENSE).
