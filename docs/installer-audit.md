# Installer audit (archived)

> **Out of scope.** SPOT is now distributed as a PWA only. No native installer is built, published or linked. This audit of the original files is kept for reference, so nobody distributes them by mistake.

The originals (`Spot.msi`, `spot.dmg`) are backed up locally with SHA-256 checksums and deliberately **not** committed to this public repository.

| File        | SHA-256                                                            | Size     |
| ----------- | ------------------------------------------------------------------ | -------- |
| `Spot.msi`  | `def5fa74744b47b25d2e690fab91e41b887a908726f8bb50dcbe94a8175523ac` | 3.7 MB   |
| `spot.dmg`  | `e341d658958c003e86125bb6ee26735cd91f7d74ccd9dbbca7513c8fcd09e44b` | 6.0 MB   |

## Findings

| Property            | Windows MSI                                                 | macOS DMG                                               |
| ------------------- | ----------------------------------------------------------- | ------------------------------------------------------- |
| Packaging           | Pake (Tauri 2) → WiX Toolset 3.14 (`Author: pake`)           | Pake (Tauri 2), UDIF zlib, drag-and-drop to Applications |
| Wrapped URL         | SPOT web app                                                 | `https://spot-meldpunt.humaneminnow8.chatgpt.site`       |
| Version             | 1.0.0                                                        | 1.0.0                                                    |
| Architecture        | x64 only                                                     | arm64 only (no Intel)                                    |
| Identifiers         | UpgradeCode `{6A16C8CD-B30C-5C8D-8E92-35D27756658F}` (= UUIDv5(DNS, "Spot.exe.app.x64")), Manufacturer "pake" | Bundle ID `com.pake.a004e40`, min. macOS 10.13 |
| App icon            | **Generic grey "F" placeholder**                             | **ChatGPT logo** (third-party trademark), app + volume icon |
| Installer branding  | Stock WiX red/black bitmaps                                  | Pake default background, English "Drag App to Applications" |
| Signing             | Unsigned (no Authenticode); SmartScreen warning expected     | Ad-hoc signature only; not notarized; `spctl` → **rejected** |
| Permissions         | n/a                                                          | Empty entitlements under hardened runtime → camera blocked; no location usage description |

## Conclusion

Neither file is fit to distribute. The DMG ships with another company's logo, and neither file is properly signed. The audit also established how a rebuild would work (Pake config overlay, pinned UpgradeCode, WiX bitmaps, Dutch DMG background, camera and location entitlements), but this was cancelled when distribution moved to PWA only.
