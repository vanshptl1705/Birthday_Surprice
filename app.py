import os
import platform
import subprocess
import threading
from datetime import datetime

from flask import Flask, render_template

app = Flask(__name__)


def birthday_config():
    """Build the personal content used by the birthday experience."""
    birthday_at = datetime.fromisoformat("2026-01-01T00:00:00+05:30")
    return {
        "herName": os.environ.get("HER_NAME", "Dear"),
        "yourName": os.environ.get("YOUR_NAME", "..."),
        "unlockAt": birthday_at.isoformat(),
        "music": os.environ.get("BIRTHDAY_MUSIC", ""),
        "musicVolume": 0.35,
        "secondsPerSlide": 6,
        "slides": [
            {
                "chapter": "",
                "lines": ["I was nervous before I met you,", "but the second I saw you...", "everything felt okay.", "Thank you for coming into my life.", "The day we met ♡"],
                "date": "[Date]", "caption": "[Memories]",
            },
            {
                "chapter": "",
                "lines": ["Nervous smiles, endless talks,", "and time that just disappeared.", "I didn't want that night to end.", "Our first date ♡"],
                "date": "[Date]", "caption": "[Memories]",
            },
            {
                "chapter": "",
                "lines": ["New places look better", "when you're beside me.", "Every road, every view,", "every little detour,", "was perfect with you ♡"],
                "date": "[Date]", "caption": "[Memories]",
            },
        ],
        "letter": os.environ.get(
            "BIRTHDAY_LETTER",
            "Happy Birthday ♡\nWishing you a wonderful year ahead.\nMay it bring joy and beautiful memories.",
        ),
    }


@app.get("/")
def home():
    return render_template("index.html", config=birthday_config())


if __name__ == "__main__":
    address = "http://127.0.0.1:5000"

    def open_in_chrome():
        """Open the local site in Chrome's existing, signed-in profile."""
        if platform.system() == "Darwin":
            subprocess.Popen(["open", "-a", "Google Chrome", address])
        else:
            import webbrowser

            webbrowser.open(address)

    # Opening the page.
    threading.Timer(1, open_in_chrome).start()
    app.run(debug=os.environ.get("FLASK_DEBUG", "0") == "1")
