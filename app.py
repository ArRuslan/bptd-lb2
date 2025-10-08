from flask import Flask, render_template, request, abort

import rsa

app = Flask(__name__)

@app.get("/")
def index() -> ...:
    return render_template("index.jinja2")


@app.post("/encrypt")
def encrypt_text() -> ...:
    if "pubkey_exp" not in request.form or "pubkey_mod" not in request.form or "data" not in request.form:
        return abort(400)

    pubkey_exp = request.form["pubkey_exp"].strip()
    pubkey_mod = request.form["pubkey_mod"].strip()
    if not pubkey_exp.isdigit() or not pubkey_mod.isdigit():
        return abort(400)

    exp = int(pubkey_exp)
    mod = int(pubkey_mod)
    pubkey = rsa.PubKey(mod, exp)
    encrypted = pubkey.encrypt(request.form["data"].encode("utf8"))

    return {
        "encrypted_data": encrypted.hex(),
    }


if __name__ == "__main__":
    app.jinja_env.auto_reload = True
    app.config["TEMPLATES_AUTO_RELOAD"] = True
    app.run(host="127.0.0.1", port=9999, use_reloader=True, reloader_type="watchdog")
