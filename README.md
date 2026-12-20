# Birthday surprise

A small Flask site for the birthday countdown, greeting, photo story, and letter.

## Run locally

```sh
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

On macOS, `python app.py` opens `http://127.0.0.1:5000` in Google Chrome, using Chrome's currently selected profile (so make sure it is signed into the account you want). On other platforms it opens the default browser. The countdown defaults to December 21, 2026 at midnight India time.

## Personalize it

Set these environment variables before starting Flask:

```sh
HER_NAME="Freni" YOUR_NAME="Vansh" BIRTHDAY_AT="2026-12-21T00:00:00+05:30" python app.py
```

`BIRTHDAY_LETTER` replaces the letter text. `BIRTHDAY_MUSIC` can point to a music file such as `/static/music.mp3`; place your own audio file in `static/`.

Edit `birthday_config()` in `app.py` to add your own photo story. Put images in `static/photos/` and use paths such as `/static/photos/first-date.jpg` for each slide's `photo` value. The starter slides show a designed placeholder until you add images.
# Birthday_Surprice
