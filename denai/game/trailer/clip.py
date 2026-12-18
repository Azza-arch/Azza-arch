"""Turn a take's screencast frames (irregular, timestamped in game time) into a constant 60 fps 1920×1080 clip.
For every output frame the newest captured frame at that moment is shown, as a real screen would.
Usage: python3 clip.py <takes dir> <take> [page=A]  →  <takes dir>/<take>/<page>.mp4   (SIZE=1080:960 for the reels)
"""
import json, os, subprocess, sys

FPS = 60


def build(root, name, page='A'):
    d = os.path.join(root, name)
    meta = json.load(open(os.path.join(d, 'take.json')))
    frames = meta['pages'][page]
    dur = meta['dur'] / 1000
    lst = os.path.join(d, f'{page}.ffconcat')
    with open(lst, 'w') as f:
        f.write('ffconcat version 1.0\n')
        for i, fr in enumerate(frames):
            t0 = max(fr['t'], 0) / 1000
            t1 = (frames[i + 1]['t'] / 1000) if i + 1 < len(frames) else dur
            if t1 <= 0: continue
            if i == 0: t0 = 0
            f.write(f"file '{page}/{fr['file']}'\nduration {max(t1 - t0, 0.001):.5f}\n")
        f.write(f"file '{page}/{frames[-1]['file']}'\n")
    out = os.path.join(d, f'{page}.mp4')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst,
                    '-vf', f'fps={FPS},scale={os.environ.get("SIZE", "1920:1080")}:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', out], check=True)
    return out, meta


if __name__ == '__main__':
    out, meta = build(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'A')
    print(out, f"{meta['dur'] / 1000:.2f} s", meta['marks'])
