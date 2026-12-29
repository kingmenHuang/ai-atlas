# AI Atlas · Build and verify / 构建与校验

## Windows x64 · v2026.1.0

[Release](https://github.com/kingmenHuang/ai-atlas/releases/tag/v2026.1.0) · [Exact source](https://github.com/kingmenHuang/ai-atlas/tree/6c02a6ffd22ca394bf48b7d9914ee91170759f37) · [Build log](https://github.com/kingmenHuang/ai-atlas/actions/runs/52564278151)

此版本未签名。先下载 ZIP 和 SHA256.txt，在同一目录运行以下 PowerShell 命令。结果必须为 True。哈希只能检查文件一致性，不能证明发布者身份。请保留 Windows 安全防护。

Unsigned build. Download the ZIP and SHA256.txt into the same directory. Expect True below. A matching digest checks file integrity only. Keep Windows protections enabled.

```powershell
(Get-FileHash .\AI-Atlas-Windows-x64.zip -Algorithm SHA256).Hash -eq ((Get-Content .\SHA256.txt -Raw) -split '\s+')[0]
```

Published ZIP SHA-256
```
2cfbbec8e4a6edaa7a88a7e629ae5b3b5a9814711f1ca177b0e5149efbe7a5ca
```

完整解压至非 C、非系统盘上的本地私有非同步目录。不要把文件加进程序目录。双击 AI Atlas.exe 会在旁边生成独立的私人报告。不要上传 HTML。

Extract fully to a private unsynced fixed drive outside C and the system drive. Keep the program directory unchanged. Launch AI Atlas.exe. Keep the sibling report folder private.

### Rebuild / 本地构建

Use the release tag in a fresh checkout on Windows x64 with Python 3.12 and the .NET Framework 4.x compiler. Use a private non-system workspace. [Workflow](.github/workflows/windows.yml) fetches the embedded Python 3.14.4 runtime and the wheels in [wheels.lock](wheels.lock). [Builder](build_portable.py) verifies SHA-256 before extracting, embeds the file manifest, compiles the launcher and archives only the fresh app folder. CI then runs a two-account synthetic test. Rebuilding can change timestamps and compiler output.

```powershell
git checkout --detach v2026.1.0
$env:TEMP = $env:TMP = (New-Item -Type Directory ..\atlas-temp).FullName
New-Item -Type Directory cache
Invoke-WebRequest https://www.python.org/ftp/python/3.14.4/python-3.14.4-embed-amd64.zip -OutFile cache/embed9.zip
$lock = Get-Content wheels.lock -Raw | ConvertFrom-Json
foreach ($key in 'cpython-314','protobuf') { Invoke-WebRequest $lock.$key[0] -OutFile "cache/$key.whl" }
python -I -B build_portable.py cache ..\atlas-out
python -I -B tests/portable_smoke.py ..\atlas-out
```

只分发构建出的 ZIP 和相应校验文件，不要上传工作目录。编译器和时间戳可能影响重建包的哈希。

## macOS developer preview / 开发预览

Use main on a native Apple Silicon or Intel Mac with Python 3.12 in a clean virtual environment. Run `bash build_mac.sh` in a fresh checkout. [CI](.github/workflows/mac.yml) builds separate apps, checks architecture and ad hoc signatures, and tests synthetic accounts. Only app archives and hashes are selected for artifact upload. No Developer ID signing or Apple notarization yet.

请分别在两种架构构建。当前仅为开发预览，未通过 Apple 公证。实际运行时，报告位于用户的 Library/Application Support/AI Atlas 目录。请勿公开个人报告。
