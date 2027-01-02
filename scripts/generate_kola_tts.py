"""Generate one edge-tts MP3 per Kola Superdeep Borehole scene.

Voice: en-US-GuyNeural. Each scene is saved to public/voiceover/kola/scene-0X.mp3.
"""
import asyncio
import os
import sys

import edge_tts

VOICE = "en-US-GuyNeural"
RATE = "+8%"

SCENES = [
    ("01", "In 1970, scientists started drilling straight down—barely wider than a dinner plate."),
    ("02", "Over nineteen years, they pushed past Mount Everest, past the deepest ocean trench, to twelve kilometers deep."),
    ("03", "They expected a hundred degrees. Instead, it hit a hundred and eighty—hot enough to bend rock like plastic."),
    ("04", "Every time the drill pulled up, the Earth slowly oozed the hole shut again."),
    ("05", "And after all that? Zero point two percent to Earth's core. Barely a scratch."),
    ("06", "In 1995, they bolted a steel cap over the top—and walked away."),
]


async def main(out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    for sid, text in SCENES:
        path = os.path.join(out_dir, f"scene-{sid}.mp3")
        communicate = edge_tts.Communicate(text, VOICE, rate=RATE)
        await communicate.save(path)
        print(f"wrote {path}")


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "public/voiceover/kola"
    asyncio.run(main(out))
