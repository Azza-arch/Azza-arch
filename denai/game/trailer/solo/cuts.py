"""Shared edit helpers for the solo trailer: a take's clip (../clip.py), its player log, and the moments to cut on."""
import json, os, sys, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
import clip  # noqa: E402

FPS = 60


def take(root, name):
    d = os.path.join(root, name)
    mp4 = os.path.join(d, 'A.mp4')
    if not os.path.exists(mp4): clip.build(root, name, 'A')
    meta = json.load(open(os.path.join(d, 'take.json')))
    lg = json.load(open(os.path.join(d, 'log.json'))) if os.path.exists(os.path.join(d, 'log.json')) else []
    return mp4, meta, lg


def landings(lg):
    """Take times (s) when the player lands (air → ground), and take-offs (ground → air)."""
    land, off = [], []
    for a, b in zip(lg, lg[1:]):
        if not a['ground'] and b['ground']: land.append(b['tt'] / 1000)
        if a['ground'] and not b['ground']: off.append(b['tt'] / 1000)
    return land, off


def apexes(lg):
    """Take times (s) of the top of each jump (vy crosses 0 going down, in the air)."""
    return [b['tt'] / 1000 for a, b in zip(lg, lg[1:]) if not a['ground'] and not b['ground'] and a['vy'] < 0 <= b['vy']]


def snap(t):
    """To the nearest output frame."""
    return round(t * FPS) / FPS


def run(args):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *args], check=True)
