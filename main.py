import time
import board
import busio
import digitalio
from flask import Flask, render_template, jsonify, request
from flask_socketio import SocketIO

# Configuration
HOOK_PIN = board.D17
LED_PIN = board.D18

# Initialize Hardware
try:
    i2c = busio.I2C(board.SCL, board.SDA)
    hook_switch = digitalio.DigitalInOut(HOOK_PIN)
    hook_switch.direction = digitalio.Direction.INPUT
    hook_switch.pull = digitalio.Pull.UP
except Exception as e:
    print(f"Hardware init failed: {e}")

app = Flask(__name__, template_folder='frontend', static_folder='frontend')
socketio = SocketIO(app)

def generate_biometric_poem(bpm: int) -> str:
    """
    Generates a Poke-style intimate poem based on the user's BPM.
    """
    if bpm > 90:
        style = "fast and fluttering"
        lines = [
            "your heart is a drum kit",
            "playing a song i recognize.",
            "slow down, or don't.",
            "i like the tempo of this moment."
        ]
    elif bpm < 60:
        style = "slow and steady"
        lines = [
            "a quiet rhythm,",
            "like a secret whispered",
            "into an old phone line.",
            "i'm listening closely."
        ]
    else:
        style = "warm and rhythmic"
        lines = [
            "the steady hum of being alive.",
            "it's a good sound,",
            "rhythmic and real.",
            "stay here with me for a while."
        ]
        
    poem = "\n".join(lines)
    return f"--- BIOMETRIC PRINT ---\nBPM: {bpm}\nSTYLE: {style}\n\n{poem}\n\n--- CONNECTED ---"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/generate_poem', methods=['POST'])
def generate_poem():
    data = request.json
    bpm = data.get('bpm', 75)
    poem = generate_biometric_poem(bpm)
    return jsonify({"poem": poem})

if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5000, debug=True)
