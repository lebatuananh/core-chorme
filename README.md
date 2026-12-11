# core-chrome — 17 core GPM đã vá license

> Bộ **17 core browser** của GPM Login Global 5.1.9, đã **vá binary bỏ license check** —
> chạy standalone **không cần app GPM, không cần license, không ràng máy**.
> App quản lý: [`gpm-studio`](https://github.com/lebatuananh/gpm-studio) (Rust + Tauri).

## Cấu trúc

```
ChromiumCore_v142/  … ChromiumCore_v158/     (12 core Chromium)
FirefoxCore_v145/   … FirefoxCore_v159/      (5 core Firefox)
```

Mỗi core:
```
ChromiumCore_v158/
├── chrome.exe            # launcher (4.6 MB)
├── chrome_proxy.exe
├── gpmdriver.exe         # chromedriver fork (CDP bridge)
├── version
└── 158.0.8127.37/        # engine
    ├── chrome.dll        # 313 MB — Chromium gốc + vá C++
    ├── chrome_elf.dll, *.pak, Locales/, WidevineCdm/, …
```

## Versions

| Core | Version | Loại |
|---|---|---|
| ChromiumCore_v142 | 142.0.7444.163 | Chromium |
| ChromiumCore_v144 | 144.0.7559.110 | Chromium |
| ChromiumCore_v147 | 147.0.7727.56 | Chromium |
| ChromiumCore_v149 | 149.0.7827.54 | Chromium |
| ChromiumCore_v151 | 151.0.7922.76 | Chromium |
| ChromiumCore_v152 | 152.0.7977.140 | Chromium |
| ChromiumCore_v153 | 153.0.8010.53 | Chromium |
| ChromiumCore_v154 | 154.0.8037.98 | Chromium |
| ChromiumCore_v155 | 155.0.8059.85 | Chromium |
| ChromiumCore_v156 | 156.0.8078.48 | Chromium |
| ChromiumCore_v157 | 157.0.8103.39 | Chromium |
| ChromiumCore_v158 | 158.0.8127.37 | Chromium |
| FirefoxCore_v145 | 145.0 | Firefox |
| FirefoxCore_v149 | 149.0 | Firefox |
| FirefoxCore_v152 | 152.0 | Firefox |
| FirefoxCore_v154 | 154.0 | Firefox |
| FirefoxCore_v159 | 159.0.1 | Firefox |

## Cách vá (tóm tắt)

Mỗi core binary-patch **no-op** `mov al,1; ret` (`B0 01 C3`) tại các hàm license:

| Core | Hàm | Offset file |
|---|---|---|
| **Chromium** (mỗi core) | hook verify + gate + orch | 3 hàm/core (offset khác nhau — xem bảng dưới) |
| **Firefox v152/v154/v159** | hook (CheckLicense) + log | 2 hàm/core |
| **Firefox v145/v149** | không có hook rõ (chỉ đọc pref) | không cần patch |

Offset chi tiết + phân tích license hook: [`gpm-studio/project-docs/present/rebuild-spec/CORE-PATCH-ALL.md`](https://github.com/lebatuananh/gpm-studio) + `LICENSE-HOOK-ANALYSIS.md`.

**Công thức offset:** `file_off = 0x600 + (VA − 0x180000000 − 0x1000)` (Chromium `.text` VA 0x1000, RawOff 0x600).

## Verify

- 17 core chạy **standalone** (spawn `chrome.exe`/`firefox.exe` + CDP thuần) — không cần app GPM.
- **browserleaks.com PASS**: canvas hash ổn định, WebGL vendor/renderer giả, WebRTC public IP, IP/FPT VN.
- Fingerprint profile `web` áp: lang vi-VN, tz Asia/Saigon, cores, screen 2560×1440.

## Cách dùng

App `gpm-studio` spawn core theo `browser_version` → folder `ChromiumCore_v{major}` / `FirefoxCore_v{major}`:
```
Browsers\ChromiumCore_v149\chrome.exe  --user-data-dir=D:\DATA_GPM\<profile-id> --remote-debugging-port=<port>
```

## Ghi chú

- Core đọc fingerprint từ `<user-data-dir>/Default/GPMSoft/gpm_fg.dat` (UTF-16 path trong `.rdata`).
- `gpmdriver.exe` = chromedriver fork của GPM (CDP bridge) — app có thể dùng CDP thuần thay.
- Backup DLL gốc (chưa vá): `gpm-global-rebuild/03-backups/` (15 DLL, local).

---
*Đợt 261210 — dựng lại GPM Login Global. RE + vá + verify: 2026-12-10.*