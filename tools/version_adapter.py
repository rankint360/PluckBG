"""Maintain the documented adapter-versioning entry point."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).with_name('version_assets.py')),run_name='__main__')
