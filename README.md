# Birthday surprise

A small Flask site for the birthday countdown, greeting, text memory story, and letter. Story cards use a heart illustration instead of photos.

## Run locally

```sh
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

On macOS, `python app.py` opens `http://127.0.0.1:5000` in Google Chrome. On other platforms it opens the default browser. The birthday date is fixed at January 1, 2026.

## Personalize it

Set these environment variables before starting Flask:

```sh
HER_NAME="Dear" YOUR_NAME="..." python app.py
```

`BIRTHDAY_LETTER` replaces the letter text. `BIRTHDAY_MUSIC` can point to a music file such as `/static/music.mp3`; place your own audio file in `static/`.

Edit `birthday_config()` in `app.py` to change the story text and dates. Names remain configurable with `HER_NAME` and `YOUR_NAME`.
# Birthday_Surprice
