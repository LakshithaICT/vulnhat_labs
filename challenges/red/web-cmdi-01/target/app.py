import subprocess

from flask import Flask, render_template, request

app = Flask(__name__)


@app.route("/", methods=["GET"])
def index():
    return render_template("diagnostics.html", output=None, host="")


@app.route("/diagnostics", methods=["POST"])
def diagnostics():
    host = request.form.get("host", "")

    # Intentionally vulnerable: the host field is interpolated straight into
    # a shell command. This is the challenge's bug, not a mistake to fix.
    command = f"ping -c 1 -W 2 {host}"
    result = subprocess.run(command, shell=True, capture_output=True, text=True, timeout=10)
    output = result.stdout + result.stderr

    return render_template("diagnostics.html", output=output, host=host)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
