"""Real separate-process native protocol smoke. Run with a locally built host.
Usage: python smoke.py /path/to/tabcopy-host[.exe]
Does not require Chrome, does not access a real clipboard, and closes no tabs.
"""
import json, os, struct, subprocess, sys, tempfile, time, uuid
from pathlib import Path

def encode(obj):
    b = json.dumps(obj).encode('utf-8')
    return struct.pack('<I', len(b)) + b

def read(stream):
    header = stream.read(4)
    assert len(header) == 4, 'missing frame'
    n, = struct.unpack('<I', header)
    assert 0 < n <= 8192
    data = stream.read(n)
    assert len(data) == n
    return json.loads(data)

def main():
    exe = str(Path(sys.argv[1]).resolve())
    args = [exe, 'chrome-extension://' + 'a'*32 + '/', '--parent-window=0']
    with tempfile.TemporaryDirectory(prefix='tabcopy smoke ') as temp:
        env = dict(os.environ, LOCALAPPDATA=temp)
        proof = dict(id=str(uuid.uuid4()), digest='a'*64, count=2, expires=int(time.time()*1000)+60000)
        with subprocess.Popen(args, stdin=subprocess.PIPE, stdout=subprocess.PIPE, env=env) as src:
            try:
                src.stdin.write(encode(dict(op='register', **proof))); src.stdin.flush()
                ready = read(src.stdout)
                assert ready == dict(op='ready', id=proof['id'], ok=True), ready
                with subprocess.Popen(args, stdin=subprocess.PIPE, stdout=subprocess.PIPE, env=env) as dst:
                    try:
                        dst.stdin.write(encode(dict(op='commit', **proof))); dst.stdin.flush()
                        commit = read(src.stdout)
                        assert commit == dict(op='commit', **proof), commit
                        src.stdin.write(encode(dict(op='result', id=proof['id'], ok=True, status='closed'))); src.stdin.flush()
                        result = read(dst.stdout)
                        assert result == dict(op='result', id=proof['id'], ok=True, status='closed'), result
                        assert dst.wait(timeout=5) == 0
                    finally:
                        if dst.poll() is None: dst.kill()
                assert src.wait(timeout=5) == 0
                assert not list(Path(temp).rglob('*.json')), 'rendezvous not removed'
                replay = subprocess.run(args, input=encode(dict(op='commit', **proof)), capture_output=True, env=env, timeout=5, check=True)
                from io import BytesIO
                assert read(BytesIO(replay.stdout))['status'] == 'source_unavailable'
            finally:
                if src.poll() is None: src.kill()
    print('PASS: native framing, separate source and destination processes, local TCP, result, cleanup, replay rejection')

if __name__ == '__main__': main()
