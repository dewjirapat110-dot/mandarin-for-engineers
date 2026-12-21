# Speech and privacy

SpeechSynthesis reads the current list and listens for voiceschanged. The preferred URI wins when available, then zh-TW. If the exposed voices are all non-Taiwan Mandarin, choose one in Settings. With no list, the browser receives a zh-TW request and actual fallback cannot be verified. Cloud voices may contact the OS provider. Select a local voice for offline practice. Add Chinese (Taiwan) speech in system language or accessibility settings and restart the browser if needed.

Playback uses one cancellable queue. Esc stops playback. Repeating with a gap supports imitation. Recording uses MediaRecorder, browser-selected codecs and temporary object URLs. Leaving an exercise stops the stream and releases clips. No recording upload is implemented. Optional SpeechRecognition requests separate consent each time, uses zh-TW and may transmit microphone input to a provider. Character positions and possible omissions are approximate and may shift after a single missing character. They cannot establish tones or pronunciation quality.

QA on real hardware should check the voice name, continuous audio, offline operation, slow speed, interruptions, headphone echo, rejection of permission, two recording attempts and playback. Repeat on iOS Safari and Android Chrome. Automated tests use synthesis doubles and virtual microphone audio.

