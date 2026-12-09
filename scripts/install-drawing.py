"""Install the pinned official draw.io web app without Docker or Java."""
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile

VERSION = "32.8.3"
ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "dist" / "drawio"
URL = f"https://codeload.github.com/jgraph/drawio/zip/refs/tags/v{VERSION}"
PREFIX = f"drawio-{VERSION}/src/main/webapp/"


def install():
    with tempfile.TemporaryDirectory(dir=ROOT / "dist") as temporary:
        temporary = Path(temporary)
        archive = temporary / "drawio.zip"
        print(f"正在下载 draw.io {VERSION}（首次安装需要联网）……", flush=True)
        subprocess.run(["curl", "--fail", "--location", "--retry", "3", "--output", str(archive), URL], check=True)
        staged = temporary / "editor"
        staged.mkdir()
        with zipfile.ZipFile(archive) as bundle:
            for entry in bundle.infolist():
                if not entry.filename.startswith(PREFIX) or entry.is_dir():
                    continue
                relative = Path(entry.filename[len(PREFIX):])
                if relative.is_absolute() or ".." in relative.parts or relative.parts[0] in {"WEB-INF", "META-INF"}:
                    continue
                output = staged / relative
                output.parent.mkdir(parents=True, exist_ok=True)
                with bundle.open(entry) as source, output.open("wb") as destination:
                    shutil.copyfileobj(source, destination)
        for required in ["index.html", "js/app.min.js", "js/PreConfig.js"]:
            if not (staged / required).is_file():
                raise RuntimeError(f"下载包不完整：缺少 {required}")
        backup = temporary / "previous"
        if TARGET.exists():
            TARGET.rename(backup)
        try:
            staged.rename(TARGET)
        except Exception:
            if backup.exists():
                backup.rename(TARGET)
            raise
    print("安装完成。双击「启动结账研究室」即可使用流程图工具。")


if __name__ == "__main__":
    install()
