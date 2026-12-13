"""v269: the science department's resource room is its preparation room - named so in the schedule (signs, the map, the furnisher)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fixlib import School
S = School(); n = 0
for r in S.S['rooms']:
    if r[3] == 'Science Resource Room': r[3] = 'Science Prep Room'; n += 1
print('renamed', n); S.save()
