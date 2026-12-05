export class SoundManager {

    constructor() {
        this.audioContext = null;
    }

    Initialize() {

        if (this.audioContext === null) {

            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;

            if (!AudioContextClass) {
                return;
            }

            this.audioContext = new AudioContextClass();
        }

        if (this.audioContext.state === "suspended") {
            this.audioContext.resume();
        }
    }

    Play(sound) {

        this.Initialize();

        if (this.audioContext === null) {
            return;
        }

        const sounds = {
            move: [
                { frequency: 480, duration: 0.07 }
            ],

            capture: [
                { frequency: 300, duration: 0.09 },
                { frequency: 190, duration: 0.12 }
            ],

            check: [
                { frequency: 650, duration: 0.12 },
                { frequency: 850, duration: 0.16 }
            ],

            end: [
                { frequency: 520, duration: 0.15 },
                { frequency: 660, duration: 0.15 },
                { frequency: 780, duration: 0.3 }
            ]
        };

        const notes = sounds[sound];

        if (!notes) {
            return;
        }

        let startTime = this.audioContext.currentTime;

        for (const note of notes) {

            const oscillator = this.audioContext.createOscillator();
            const volume = this.audioContext.createGain();

            oscillator.type = "sine";
            oscillator.frequency.value = note.frequency;

            volume.gain.setValueAtTime(0.0001, startTime);
            volume.gain.linearRampToValueAtTime(
                0.15,
                startTime + 0.015
            );

            volume.gain.exponentialRampToValueAtTime(
                0.0001,
                startTime + note.duration
            );

            oscillator.connect(volume);
            volume.connect(this.audioContext.destination);

            oscillator.start(startTime);
            oscillator.stop(startTime + note.duration);

            startTime += note.duration + 0.04;
        }
    }
}