# Connect: The Biometric AI Telephone Bridge

An AI-powered vintage telephone that bridges physical presence with digital empathy through biometric feedback and the Poke "Human" persona.

## 🚀 Quick Start
1. **Hardware Setup**: Connect the MAX30102 sensor, NeoPixel ring, and Thermal Printer to the Raspberry Pi 5.
2. **Environment**:
   ```bash
   pip install -r requirements.txt
   ```
3. **Run**:
   ```bash
   python main.py
   ```

## 📂 Project Structure
- `HARDWARE_DIAGRAM.md`: Detailed architecture and wiring.
- `STORY_AND_SPECS.md`: Project narrative, technical specs, and CAD guidelines.
- `main.py`: Core application logic and hardware interface.
- `frontend/`: p5.js visualization for the iPad interface.
- `PROJECT_BIBLE.md`: The single source of truth for the "Connect" project.

## 🛠 Tech Stack
- **Hardware**: Raspberry Pi 5, MAX30102, WS2812B, Thermal Printer.
- **AI**: Poke "Human" Persona, ElevenLabs TTS, Whisper STT.
- **Frontend**: Flask, SocketIO, p5.js.

## 🎨 Figma & CAD
Refer to `STORY_AND_SPECS.md` for layout strategies and physical dimensions required for your CAD modeling and printing.
