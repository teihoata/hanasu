"""
Writes down what a speech recogniser hears in every recording in the packs, for compare.ts to set
against the furigana. Runs on this computer: sherpa-onnx with the ReazonSpeech model (Apache 2.0).

  pip install sherpa-onnx numpy
  npx tsx scripts/voices/compare.ts list > output/clips.tsv
  python scripts/voices/listen.py <model folder> output/clips.tsv output/heard.tsv
"""
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import sherpa_onnx

RATE = 16_000
folder, clips, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
part = lambda name: str(next(iter(sorted(folder.glob(f"{name}*int8.onnx")) or sorted(folder.glob(f"{name}*.onnx")))))
recogniser = sherpa_onnx.OfflineRecognizer.from_transducer(
    encoder=part("encoder"), decoder=part("decoder"), joiner=part("joiner"), tokens=str(folder / "tokens.txt"), num_threads=2, decoding_method="modified_beam_search"
)


def sound(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-"], capture_output=True, check=True).stdout
    # Recognisers expect a little quiet on both sides of a phrase.
    return np.concatenate([np.zeros(RATE // 2, np.float32), np.frombuffer(raw, np.float32), np.zeros(RATE // 2, np.float32)])


done = set(line.split("\t")[0] for line in out.read_text().splitlines()) if out.exists() else set()
todo = [path for path in dict.fromkeys(line.split("\t")[0] for line in clips.read_text().splitlines()) if path not in done and Path(path).exists()]
print(len(todo), "to hear")
with out.open("a") as file, ThreadPoolExecutor(2) as pool:
    for at in range(0, len(todo), 16):
        batch = todo[at : at + 16]
        streams = []
        for samples in pool.map(sound, batch):
            stream = recogniser.create_stream()
            stream.accept_waveform(RATE, samples)
            streams.append(stream)
        recogniser.decode_streams(streams)
        file.writelines(f"{path}\t{stream.result.text}\n" for path, stream in zip(batch, streams))
        file.flush()
