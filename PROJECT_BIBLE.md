# PROJECT BIBLE: Connect
## The Philosophy of "Play" Through Biometric Intimacy

### 1. The Play Track Narrative: Magic and Wonder
In an era of frictionless digital communication, "Connect" restores the "weight" of interaction. By turning a biological signal—the heartbeat—into a shared, physical artifact, we create a sanctuary for conversation. When you lift the handset, you aren't dialing a number; you are calling "The Human," a Poke-integrated persona that senses your pulse. 

The "magic" is the physical receipt: a tangible relic of a fleeting digital moment. It is a "missed connection" finally found.

### 2. Headless Hardware Orchestration
To keep the demo focused on the hardware, the system runs entirely "headless" on a Raspberry Pi 5.
- **Connectivity:** The RPi 5 maintains a persistent WebSocket connection to the Poke API.
- **Automation Hub:** Sensor data (BPM/SpO2) is streamed in real-time. When a threshold is crossed (baseline + 15 BPM), the RPi triggers a proactive Poke prompt without any manual laptop intervention.
- **Local Logic:** The `generate_biometric_poem` function runs locally to format the thermal printer output instantly upon session conclusion.

### 3. Biometric Poetry: From BPM to Verse
- **Low BPM (<60):** "Zen/Contemplative" profile. Slow cadence, philosophical depth.
- **Resting BPM (60-85):** "Default/Friendly" profile. Casual, warm, engaging.
- **High BPM (>90):** "Excited/Playful" profile. Energetic, high-pitched, rapid-fire.

**Example output:**
"your heart is a drum kit playing a song i recognize. slow down, or don't. i like the tempo of this moment."
