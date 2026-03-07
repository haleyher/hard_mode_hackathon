# Connect: Biometric Intimacy Interface

A physical interface exploring human connection through heart rate sensing and adaptive AI.

![Internal Layout](https://poke.com/media/ae44c8da-7ba6-56e3-94bb-9a08a6bb953d)

## Overview
"Connect" reimagines the vintage telephone as a bridge for physical intimacy. By sensing the user's heartbeat, the interface adapts Poke's personality and voice in real-time, creating a shared biological experience.

## Core Tech
- **Poke Recipe**: Custom "Connect" automation with Voice Mode enabled.
- **Hardware**: Raspberry Pi 5 (Headless).
- **Sensors**: MAX30102 Pulse Oximeter & Heart-Rate Sensor.
- **Visuals**: Real-time p5.js visualization of biometric data.

## Features
- **Adaptive Persona**: Poke's tone and cadence shift based on your heart rate.
- **Biometric Triggers**: Automated "Rizzy" call-outs when BPM exceeds baseline by +15.
- **"Rizzy" Prompts**: Rotating prompts including "nervous?", "tension?", and "heart skipped a beat?".
- **Zero-Latency**: Direct WebSocket streaming from Pi 5 to Poke for real-time interaction.

## Getting Started
1. **Calibration**: Lift the handset and place your finger on the dial sensor.
2. **Connection**: Poke will establish a baseline heart rate over 10 seconds.
3. **Dialogue**: Speak naturally; Poke will sense your presence and respond to your rhythm.
