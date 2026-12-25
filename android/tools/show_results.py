#!/usr/bin/env python3
"""Print one line per emulator test, with the reason for each failure."""
import pathlib, sys
import xml.etree.ElementTree as ET

files = list((pathlib.Path(__file__).parents[1] / "app/build/outputs/androidTest-results").rglob("TEST-*.xml"))
cases = [c for f in files for c in ET.parse(f).iter("testcase")]
for c in cases:
    failure = c.find("failure")
    print("PASS" if failure is None else "FAIL", c.get("name"), f"({c.get('time')} s)")
    if failure is not None:
        print("    " + (failure.text or "").strip()[:1500])
if not cases:
    sys.exit("no emulator test results were found")
