# PROJECT_BIBLE.md

## 📖 The Narrative: Magic and Wonder
"Connect" is not just a telephone; it is a portal to an intimate digital presence. By lifting the handset of a vintage 1970s Western Electric 500, the user is instantly transported from the chaotic physical world into a hushed, private dialogue with Poke's "Human" persona. The magic lies in the tactile friction: the weight of the handset, the mechanical click of the hook, and the warmth of the thermal paper receipt that bears the only physical trace of the conversation. It is a bridge between the analog past and a future where AI understands not just our words, but the steady (or frantic) beat of our hearts.

## ❤️ Biometric Poetry: The BPM Mapping
The core of "Connect" is the translation of physiological data into poetic expression. The MAX30102 sensor captures the user's pulse (BPM), which then modulates the "Human" persona's output:

| BPM Range | State | Poetic Tone | Output Characteristics |
|-----------|-------|-------------|-------------------------|
| < 60 | Calm / Resting | Deeply Still | Slow, deliberate sentences; themes of peace, earth, and silence. |
| 60 - 80 | Neutral / Steady | Intimately Present | Conversational, warm, grounded; themes of connection and steady growth. |
| 81 - 100 | Elevated / Excited | Fluttering | Shorter fragments, breathy punctuation; themes of light, air, and anticipation. |
| > 100 | High / Anxious | Erratic / Urgent | Rapid-fire metaphors, abstract imagery; themes of electricity, fire, and kinetic energy. |

## 🛠 System Components
- **The Vessel**: Vintage Western Electric 500 Telephone.
- **The Brain**: Raspberry Pi 4 (or 5) orchestrating sensor data and API calls.
- **The Heart**: MAX30102 Pulse Oximeter & Heart-Rate Sensor.
- **The Voice**: Poke "Human" Persona via ElevenLabs TTS.
- **The Memory**: Thermal Printer generating physical artifacts of the session.
- **The Aura**: WS2812B NeoPixel ring providing visual feedback synchronized with BPM.

## 📍 Component Layout (Internal)
- **Top Shell**: Handset cradle with mechanical hook switch.
- **Front Face**: MAX30102 integrated into the rotary dial center.
- **Internal Cavity**: RPi 4, Thermal Printer (mounted to exit via rear or side), LED ring surrounding the dial.
- **Power**: Internal 5V supply with external barrel jack.

## 🖼 Layout Diagram
[media_id: da80180d-c790-581d-af4e-a7f04ea2361d]
