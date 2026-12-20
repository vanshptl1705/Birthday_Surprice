import os
import platform
import subprocess
import threading
from datetime import datetime

from flask import Flask, render_template

app = Flask(__name__)


def birthday_config():
    """Build the personal content used by the birthday experience."""
    birthday_at = datetime.fromisoformat(
        os.environ.get("BIRTHDAY_AT", "2026-12-19T00:00:00+05:30")
    )
    return {
        "herName": os.environ.get("HER_NAME", "Frennuuu"),
        "yourName": os.environ.get("YOUR_NAME", "Vasu"),
        "unlockAt": birthday_at.isoformat(),
        "music": os.environ.get("BIRTHDAY_MUSIC", ""),
        "musicVolume": 0.35,
        "secondsPerSlide": 6,
        "slides": [
            {
                "chapter": "",
                "lines": ["I was nervous before I met you,", "but the second I saw you...", "everything felt okay.", "Thank you for coming into my life.", "The day we met ♡"],
                "photo": "/static/images/memory-1.PNG", "date": "2 Sept 2026", "caption": "The day we met ♡",
            },
            {
                "chapter": "",
                "singleLine": True,
                "lines": ["The celebrations, the outfits, the smiles,", "and you making everything brighter.", "Some moments are simply unforgettable.", "A little piece of our story.", "With you ♡"],
                "photo": "/static/images/memory-2.JPG", "date": "25 Sept 2026 · 18 Oct 2026", "caption": "With you ♡",
            },
            {
                "chapter": "",
                "singleLine": True,
                "lines": ["We didn't need a perfect view,", "we only needed each other.", "The sunset looks beautiful,", "and I fell for you a little more.", "That evening ♡"],
                "photo": "/static/images/memory-3.JPG", "date": "12 Nov 2026", "caption": "That evening ♡",
            },
        ],
        "letter": os.environ.get(
            "BIRTHDAY_LETTER",
            "My love,\n\nYou’re my favourite thought, my sweetest feeling, and the person my heart will always find its way to. Everytime, I want mine to be with you.\n\nMay this beautiful day be as special as you are.\nHappy Birthday, too Mine ♡",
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

    # Give Flask a moment to bind its local port before opening the page.
    threading.Timer(1, open_in_chrome).start()
    app.run(debug=os.environ.get("FLASK_DEBUG", "0") == "1")
