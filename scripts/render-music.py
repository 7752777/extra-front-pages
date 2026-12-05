#!/usr/bin/env python3
"""Render original game scores from CC0 VSCO 2 CE instruments.

Offline authoring only: python scripts/render-music.py --cache PATH
Requires numpy, scipy and ffmpeg. No network or synthesis runs in the game.
The sources are downloaded from the pinned revision listed in AUDIO-MANIFEST.
These are era-inspired game compositions, NOT historical music/recordings.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path
import subprocess
import tempfile
import urllib.parse
import urllib.request
import numpy as np
from scipy import signal
from scipy.io import wavfile
from fractions import Fraction

ROOT = Path(__file__).resolve().parents[1]
REVISION = '440300901dfe9275fd84e0b7763af1f8443ae62e'
SOURCE = f'https://raw.githubusercontent.com/sgossner/VSCO-2-CE/{REVISION}/'
RATE = 22050
# MIDI roots were checked against the publisher's SFZ mappings, not filenames.
SAMPLES = {
    'piano-low': ('Keys/Upright Piano/Player_dyn1_rr1_014.wav', 49),
    'piano-mid': ('Keys/Upright Piano/Player_dyn1_rr1_020.wav', 61),
    'piano-high': ('Keys/Upright Piano/Player_dyn1_rr1_026.wav', 73),
    'violin': ('Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_C4_p.wav', 60),
    'violin-high': ('Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_C5_p.wav', 72),
    'harp-low': ('Strings/Harp/KSHarp_C3_mf.wav', 48),
    'harp-high': ('Strings/Harp/KSHarp_C5_mf.wav', 72),
    'bass': ('Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_A#0_v1_rr1.wav', 34),
    'cello': ('Strings/Cello Section/susvib/susvib_A2_v1_1.wav', 57),
    'flute': ('Woodwinds/Flute/expvib/LDFlute_expvib_C4_v1_1.wav', 72),
    'clarinet': ('Woodwinds/Clarinet/susLong/DCClar_susLong_D3_v1_rr1_sum.wav', 62),
    'clarinet-high': ('Woodwinds/Clarinet/susLong/DCClar_susLong_D4_v1_rr1_sum.wav', 74),
}
THEMES = {
    1695: dict(title='烛火与未干的墨', bpm=88, meter=3, key=69, minor=True,
               lead='violin', accompaniment='harp', bass='cello',
               chords=[(45,0),(53,1),(48,1),(52,1),(45,0),(50,0),(52,1),(52,1)],
               phrases=[[0,3,7,8,7,3],[2,3,5,3,2,0],[3,7,10,8,7,3],[2,0,-1,2,3,None]]),
    1785: dict(title='清晨第一张校样', bpm=96, meter=4, key=72, minor=False,
               lead='flute', accompaniment='harp', bass='cello',
               chords=[(48,1),(53,1),(55,1),(48,1),(57,0),(50,0),(55,1),(55,1)],
               phrases=[[0,2,4,7,4,2,0,None],[4,5,7,9,7,4,2,None],[7,9,7,4,5,4,2,0],[2,4,5,2,0,-1,2,None]]),
    1855: dict(title='舰队街圆舞曲', bpm=105, meter=3, key=67, minor=False,
               lead='piano', accompaniment='piano', bass='cello',
               chords=[(43,1),(48,1),(50,1),(43,1),(52,0),(45,0),(50,1),(50,1)],
               phrases=[[0,4,7,12,11,7],[9,7,4,2,4,None],[7,9,11,12,7,4],[2,4,2,-1,0,None]]),
    1896: dict(title='赶路人的早报', bpm=114, meter=4, key=67, minor=False,
               lead='piano', accompaniment='piano', bass='bass',
               chords=[(43,1),(52,0),(45,0),(50,1),(43,1),(48,1),(50,1),(50,1)],
               phrases=[[0,4,7,4,9,7,4,2],[4,7,11,12,11,7,4,None],[9,7,4,2,0,2,4,7],[2,5,4,2,-1,2,0,None]]),
    1914: dict(title='窗外的灯熄了', bpm=76, meter=4, key=62, minor=True,
               lead='piano', accompaniment='piano', bass='cello',
               chords=[(50,0),(46,1),(43,0),(45,1),(50,0),(48,1),(46,1),(45,1)],
               phrases=[[0,None,3,7,5,None,3,2],[0,None,-2,None,0,2,3,None],[7,None,10,9,7,5,3,None],[2,None,5,3,2,-1,0,None]]),
    1922: dict(title='九点钟，电波先到', bpm=108, meter=4, key=72, minor=False,
               lead='clarinet', accompaniment='piano', bass='bass',
               chords=[(48,1),(57,0),(50,0),(55,1),(52,0),(57,0),(50,0),(55,1)],
               phrases=[[0,4,7,9,7,4,2,None],[4,7,10,9,7,4,2,0],[9,7,4,2,0,2,4,7],[2,5,9,7,4,2,0,None]]),
}


def render(cache):
    cache.mkdir(parents=True, exist_ok=True)
    output = ROOT / 'public' / 'music'
    output.mkdir(exist_ok=True)
    sources, sounds, shifted = {}, {}, {}
    for name, (path, root) in SAMPLES.items():
        file = cache / (name + '.wav')
        if not file.exists():
            file.write_bytes(urllib.request.urlopen(SOURCE + urllib.parse.quote(path)).read())
        rate, data = wavfile.read(file)
        if np.issubdtype(data.dtype, np.integer):
            data = data.astype(np.float32) / np.iinfo(data.dtype).max
        if data.ndim > 1:
            data = data.mean(axis=1)
        data = signal.resample_poly(data, RATE, rate).astype(np.float32)
        data /= max(.01, np.max(np.abs(data)))
        sounds[name] = data
        sources[name] = dict(path=path, midiRoot=root, sha256=hashlib.sha256(file.read_bytes()).hexdigest())

    def sample(instrument, pitch):
        if instrument in ('piano', 'harp', 'violin', 'clarinet'):
            candidates = [name for name in SAMPLES if name == instrument or name.startswith(instrument + '-')]
            instrument = min(candidates, key=lambda name: abs(SAMPLES[name][1] - pitch))
        key = (instrument, pitch)
        if key not in shifted:
            ratio = Fraction(2 ** ((pitch - SAMPLES[instrument][1]) / 12)).limit_denominator(1000)
            shifted[key] = signal.resample_poly(sounds[instrument], ratio.denominator, ratio.numerator).astype(np.float32)
        return shifted[key]

    tracks = {}
    for year, theme in THEMES.items():
        beat = 60 / theme['bpm']
        meter = theme['meter']
        length = round(32 * meter * beat * RATE)
        mix = np.zeros((length, 2), np.float32)
        events = []

        def note(instrument, pitch, when, beats, gain, pan=0):
            data = sample(instrument, pitch)
            hold = beats * beat
            size = min(len(data), round((hold + .24) * RATE))
            voice = data[:size].copy()
            attack = round((.07 if instrument in ('cello', 'violin') else .009) * RATE)
            voice[:attack] *= np.linspace(0, 1, attack)
            release = min(size, round(.24 * RATE))
            voice[-release:] *= np.linspace(1, 0, release) ** 1.4
            position = round(when * beat * RATE)
            index = (np.arange(size) + position) % length
            stereo = np.array([math.sqrt((1 - pan) / 2), math.sqrt((1 + pan) / 2)], np.float32)
            mix[index] += voice[:, None] * stereo * gain
            events.append([instrument, pitch, round(when, 3), round(beats, 3), round(gain, 3)])

        for bar in range(32):
            start = bar * meter
            root, major = theme['chords'][bar % 8]
            chord = [root + 12, root + (16 if major else 15), root + 19]
            variation = bar // 8
            velocity = [.9, 1, .78, 1.04][variation]
            if theme['bass'] == 'bass':
                for b in range(meter):
                    note('bass', root - 12 + [0, 7, 9, 7][b], start + b, .65, .16, -.2)
            else:
                note('cello', root, start, meter - .25, .06 if year == 1914 else .055, -.35)
            if year in (1695, 1785):
                for b in range(meter * 2):
                    note('harp', chord[b % 3] + (12 if b % 5 == 4 else 0), start + b * .5,
                         .75, .06 * velocity, .26)
            elif meter == 3:
                note('piano', root, start, .8, .12, -.3)
                for b in [1, 2]:
                    for n in chord:
                        note('piano', n, start + b, .55, .044 * velocity, .17)
            elif year == 1914:
                for b, n in zip([0, 1.5, 2.5], chord):
                    note('piano', n, start + b, 1.1, .047, .2)
            else:
                for b in [.5, 1.5, 2.5, 3.5]:
                    for n in chord[1:] + [root + 22 if year == 1922 else root + 12]:
                        note('piano', n, start + b, .34, .046 * velocity, -.1)
            phrase = theme['phrases'][(bar // 2 + variation) % 4]
            if year in (1695, 1785, 1855, 1914) and bar % 2:
                continue
            for i, offset in enumerate(phrase):
                if offset is None or (year == 1914 and bar % 4 == 3):
                    continue
                step = 1 if year in (1695, 1785, 1855, 1914) else .5
                when = i * step
                if year == 1922 and i % 2:
                    when += .13
                if year == 1896 and i in (1, 5):
                    when += .18
                pitch = theme['key'] + offset
                if variation == 2 and i >= len(phrase) - 2:
                    pitch -= 12
                duration = .85 if step == 1 else .3
                note(theme['lead'], pitch, start + when, duration,
                     (.095 if year == 1914 else .13) * velocity * (1.04 if i == 0 else .9), .15)
        # Short, asymmetric room reflections, wrapped at the exact musical loop.
        dry = mix.copy()
        for delay, level in [(.041, .12), (.083, .085), (.157, .06), (.251, .035)]:
            mix += np.roll(dry[:, ::-1], round(delay * RATE), axis=0) * level
        mix = signal.sosfilt(signal.butter(2, 55, btype='highpass', fs=RATE, output='sos'), mix, axis=0)
        mix = np.tanh(mix * 1.3)
        mix *= .76 / max(.01, np.max(np.abs(mix)))
        fade = round(.008 * RATE)
        mix[:fade] *= np.linspace(0, 1, fade)[:, None]
        mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
        file = output / f'newsroom-{year}.mp3'
        with tempfile.NamedTemporaryFile(suffix='.wav') as temporary:
            wavfile.write(temporary.name, RATE, (mix * 32767).astype(np.int16))
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', temporary.name, '-codec:a',
                            'libmp3lame', '-b:a', '80k', '-ar', str(RATE), '-map_metadata', '-1', str(file)], check=True)
        tracks[str(year)] = dict(title=theme['title'], bpm=theme['bpm'], meter=meter, bars=32,
                                seconds=length / RATE, file='music/' + file.name,
                                bytes=file.stat().st_size, sha256=hashlib.sha256(file.read_bytes()).hexdigest(),
                                instruments=[theme['lead'], theme['accompaniment'], theme['bass']])
        print(year, theme['title'], round(length / RATE, 1), file.stat().st_size, flush=True)
    manifest = dict(description='Original AI-coded, era-inspired game compositions; not historical recordings.',
                    arrangementLicense='Same as project source', sampleLicense='CC0 1.0 Universal',
                    samplePublisher='VSCO 2 Community Edition / Versilian Studios',
                    sourceRepository='https://github.com/sgossner/VSCO-2-CE',
                    sourceRevision=REVISION, sourceLicense='https://github.com/sgossner/VSCO-2-CE/blob/' + REVISION + '/LICENSE',
                    sampleRate=RATE, sources=sources, tracks=tracks,
                    production='32-bar original melodies, chord progressions, era-specific accompaniment, performance dynamics and short room reflections. Samples are resampled to MIDI pitches and offline mixed to stereo MP3. No sampled compositions, generative music service or historical performance is claimed.')
    (ROOT / 'docs' / 'AUDIO-MANIFEST.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, required=True, help='Local cache for the CC0 source recordings')
    render(parser.parse_args().cache)
