#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")" && pwd)"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

echo "1/4 正在從 stretch3/stretch3.github.io (master) 抓取最新靜態成品..."
git clone --depth=1 --single-branch --branch master https://github.com/stretch3/stretch3.github.io.git "$TMP_DIR/upstream"

rm -rf "$TMP_DIR/upstream/.git" "$TMP_DIR/upstream/CNAME"
find "$TMP_DIR/upstream" -name '*.map' -delete

echo "2/4 正在保留本教室外掛腳本與設定，同步檔案..."
rsync -a --delete \
  --exclude '.git' \
  --exclude 'classroom-loader.js' \
  --exclude 'README.md' \
  --exclude 'sync-upstream.sh' \
  "$TMP_DIR/upstream/" "$REPO_DIR/"

python3 -c '
import re
from pathlib import Path
p = Path("'"$REPO_DIR"'/lib.min.js")
if p.exists():
    s = p.read_text(encoding="utf-8", errors="ignore")
    s2 = re.sub(r"(if\s*\(comesFromCoderDojoJapan\)\s*\{\s*header\['\''api-key'\''\]\s*=\s*)\"[^\"]*\"", r"\1\"\"", s)
    if s2 != s:
        p.write_text(s2, encoding="utf-8")
'

echo "3/4 確認 index.html 載入 classroom-loader.js..."
if ! grep -q 'classroom-loader.js' "$REPO_DIR/index.html"; then
  python3 -c '
from pathlib import Path
p = Path("'"$REPO_DIR"'/index.html")
s = p.read_text(encoding="utf-8")
tag = "<script src=\"classroom-loader.js\"></script>"
s = s.replace("</body>", f"  {tag}</body>", 1) if "</body>" in s else s + tag
p.write_text(s, encoding="utf-8")
'
fi

echo "4/4 同步完成！請檢查 git status 後 commit 並 push："
cd "$REPO_DIR"
du -sh .
git status --short
