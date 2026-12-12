"""Contact sheet of a take for review: frames every `step` ms of game time, 3 per row, with their times.
Usage: python3 sheet.py <takes> <take> [step=400] [page=A]"""
import json, os, sys, bisect, subprocess
root, name = sys.argv[1], sys.argv[2]; step = int(sys.argv[3]) if len(sys.argv) > 3 else 400; page = sys.argv[4] if len(sys.argv) > 4 else 'A'
d = os.path.join(root, name); m = json.load(open(os.path.join(d, 'take.json'))); fr = m['pages'][page]; ts = [f['t'] for f in fr]
picks = [fr[max(0, bisect.bisect(ts, t) - 1)]['file'] for t in range(0, int(m['dur']), step)][:12]
args = []; [args.extend(['-i', os.path.join(d, page, p)]) for p in picks]
n = len(picks); cols = 3; rows = (n + cols - 1) // cols
lay = '|'.join(f'{(i % cols) * 640}_{(i // cols) * 360}' for i in range(n))
fc = ';'.join(f'[{i}:v]scale=640:360,drawtext=text={i * step}:fontcolor=red:fontsize=28:x=8:y=8[s{i}]' for i in range(n)) + ';' + ''.join(f'[s{i}]' for i in range(n)) + f'xstack=inputs={n}:layout={lay}:fill=black'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *args, '-filter_complex', fc, os.path.join(d, f'sheet-{page}.jpg')], check=True)
print(os.path.join(d, f'sheet-{page}.jpg'), m['marks'], [(s['n'], round(s['t'])) for s in m['sfx'][page]][:20])
