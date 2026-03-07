# Connect: The Biometric AI Telephone Bridge

An AI-powered vintage telephone that bridges physical presence with digital empathy through biometric feedback and the Poke "Human" persona.

## 🚀 Quick Start
1. **Hardware Setup**: Connect the MAX30102 sensor and NeoPixel ring to the Raspberry Pi 5.
2. **Environment**:
   ```bash
   pip install -r requirements.txt
   ```
3. **Run**:
   ```bash
   python main.py
   ```

## 📂 Project Structure
- `PROJECT_BIBLE.md`: The single source of truth for the "Connect" project.
- `main.py`: Core application logic and hardware interface.
- `server/`: Express server for handling webhooks and frontend assets.

## 🛠 Tech Stack
- **Hardware**: Raspberry Pi 5, MAX30102, WS2812B.
- **AI**: Poke "Human" Persona, ElevenLabs TTS, Whisper STT.
- **Communication**: Webhooks, SocketIO.
