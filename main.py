import time
import board
import busio
import digitalio
from flask import Flask, render_template, jsonify
from flask_socketio import SocketIO

# Configuration
HOOK_PIN = board.D17
LED_PIN = board.D18

# Initialize Hardware
i2c = busio.I2C(board.SCL, board.SDA)
# Hook is pulled up; goes LOW when handset is lifted (depending on switch type)
hook_switch = digitalio.DigitalInOut(HOOK_PIN)
hook_switch.direction = digitalio.Direction.INPUT
hook_switch.pull = digitalio.Pull.UP

app = Flask(__name__, template_folder='frontend', static_folder='frontend')
socketio = SocketIO(app)

def generate_biometric_poem(bpm):
    """
    Generate a poetic response based on the user's BPM.
    Mapping from PROJECT_BIBLE.md
    """
    if bpm < 60:
        return "The earth is still, and so am I. In the silence of your pulse, I find a deep peace that needs no words."
    elif 60 <= bpm <= 80:
        return "Our connection is a steady growth, a warm and grounded presence. I am here, as constant as your breath."
    elif 81 <= bpm <= 100:
        return "Light and air... your heart flutters with anticipation. We are floating on the edge of a new beginning."
    else: # bpm > 100
        return "Electricity! Fire! Your pulse is a kinetic energy that burns through the distance between us. Can you feel the spark?"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/status')
def status():
    return jsonify({"hook": "UP" if hook_switch.value else "DOWN"})

def hardware_loop():
    """Main loop for handling hook state and sensor data."""
    while True:
        if not hook_switch.value: # Hook is up (active)
            # 1. Start audio recording
            # 2. Read biometric data (e.g., bpm = read_max30102())
            # 3. generate_biometric_poem(bpm)
            # 4. Stream to Poke API
            pass
        time.sleep(0.1)

if __name__ == '__main__':
    socketio.run(app, host='0.0.0.0', port=5000, debug=True)
