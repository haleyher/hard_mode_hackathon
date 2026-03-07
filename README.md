# Connect: A Vintage AI Intimacy Interface
## MIT Hard Mode Hackathon - "Play" Track

"Connect" is an interactive hardware installation that reimagines the vintage telephone not as a tool for distance, but as a bridge for physical intimacy and shared wonder. At its core, the project asks: *What if our devices didn't just hear our words, but felt our presence?*

By placing a finger on the integrated MAX30102 sensor, the user's heartbeat is instantly visualized through a hidden LED array, pulsing with the raw rhythm of their biological state. This biometric data is then "ingested" by **Poke**, a playful, human-like AI character. Poke doesn't just process numbers; it interprets them.

### Biometric Poetry: The Technical Artifact
The experience culminates in a physical artifact: a thermal receipt printer that outputs "Biometric Poetry"—fleeting, printed messages that translate the user's physical state into a tangible "missed connection" or a "heart-print" to take away.

**Technical Implementation:**
- **Sensor Data:** Raspberry Pi reads BPM and SpO2 via I2C from the MAX30102.
- **Poetry Generation:** A custom Python function `generate_biometric_poem(bpm)` maps the BPM to emotional states and generates evocative, Poke-style text.
- **Physical Output:** The generated text is sent to a Thermal Receipt Printer (USB/Serial), creating a permanent physical record of a fleeting biological moment.

### Hardware Stack
*   **Central Unit:** Raspberry Pi 5 (Headless).
*   **Biometrics:** MAX30102 Pulse Oximeter & Heart-Rate Sensor.
*   **Visuals:** NeoPixel LED Ring (WS2812B).
*   **Audio:** USB Audio Adapter to 3.5mm TRRS for vintage handset.
*   **Output:** Thermal Receipt Printer.

### Internal Layout
![Internal Layout](https://poke.com/media/ae44c8da-7ba6-56e3-94bb-9a08a6bb953d)
