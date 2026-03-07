# Connect: A Vintage AI Intimacy Interface
## MIT Hard Mode Hackathon - "Play" Track

"Connect" is an interactive hardware installation that reimagines the vintage telephone not as a tool for distance, but as a bridge for physical intimacy and shared wonder. At its core, the project asks: *What if our devices didn't just hear our words, but felt our presence?*

By placing a finger on the integrated MAX30102 sensor, the user's heartbeat is instantly visualized through a hidden LED array, pulsing with the raw rhythm of their biological state. This biometric data is then "ingested" by **Poke**, a playful, human-like AI character. Poke doesn't just process numbers; it interprets them. A racing heart might trigger a playful, "excited" conversational tone, while a calm rhythm leads to a more contemplative interaction.

The experience culminates in a physical artifact: a thermal receipt printer that outputs "Biometric Poetry"—fleeting, printed messages that translate the user's physical state into a tangible "heart-print" to take away.

### Core Features
- **Biometric Input:** Real-time heart rate (BPM) and oxygen saturation (SpO2) sensing via MAX30102.
- **Poke AI Integration:** Dynamic personality shifting based on biological state.
- **Visual Feedback:** 8x8 LED matrix or LED ring pulse synchronization.
- **Physical Output:** Thermal receipt printer for "Biometric Poetry" generation.
- **Voice Synthesis:** ElevenLabs API for expressive, character-driven voice responses.

### Hardware Stack
- **Central Unit:** Raspberry Pi 4 Model B
- **Biometrics:** MAX30102 Pulse Oximeter & Heart-Rate Sensor
- **Visuals:** 8x8 LED Matrix / Neopixel LED Ring
- **Audio:** USB Audio Adapter to vintage handset mic/speaker
- **Output:** Thermal Receipt Printer (Serial/USB)

### Internal Layout
![Internal Component Layout](https://poke.com/media/8e704cde-c4cf-58ee-990a-70d053898427)
*(Internal diagram showing Raspberry Pi 4, MAX30102, receipt printer, and LED ring placement.)*

### Getting Started
1. Clone the repository.
2. Install dependencies: `pip install -r requirements.txt`
3. Run the application: `python main.py`
4. Access the interface at `http://localhost:5000`
