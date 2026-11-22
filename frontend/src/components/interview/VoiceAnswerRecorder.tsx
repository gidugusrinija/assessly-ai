import { useEffect, useRef, useState } from "react";
import { Mic } from "lucide-react";

interface VoiceAnswerRecorderProps {
  onTranscriptReady: (transcript: string) => void;
  silenceDuration?: number;
}

interface SpeechAlternative {
  transcript: string;
}

interface SpeechResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechAlternative;
}

interface SpeechEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechResult;
  };
}

interface SpeechErrorEvent {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export default function VoiceAnswerRecorder({
  onTranscriptReady,
  silenceDuration = 6500,
}: VoiceAnswerRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef =
    useRef<SpeechRecognitionInstance | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const finalTranscriptRef = useRef("");
  const interimTranscriptRef = useRef("");

  const hasSpeechRef = useRef(false);
  const lastSpeechTimeRef = useRef(0);

  const stoppingRef = useRef(false);
  const submittedRef = useRef(false);

  const callbackRef = useRef(onTranscriptReady);
  callbackRef.current = onTranscriptReady;

  const recordingTimerRef =
    useRef<ReturnType<typeof setInterval> | null>(null);

  const silenceTimerRef =
    useRef<ReturnType<typeof setInterval> | null>(null);

  const fallbackTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const cleanupTimers = () => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    if (silenceTimerRef.current) {
      clearInterval(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    if (fallbackTimerRef.current) {
      clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  };

  const cleanupAudio = () => {
    streamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    streamRef.current = null;

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    analyserRef.current = null;
  };

  const submitTranscript = () => {
    if (submittedRef.current) {
      return;
    }

    submittedRef.current = true;

    cleanupTimers();
    cleanupAudio();

    const transcript = finalTranscriptRef.current.trim();

    setIsRecording(false);
    setIsSpeaking(false);
    setProcessing(false);

    console.log("FINAL TRANSCRIPT:", transcript);

    if (!transcript) {
      setError(
        "Speech wasn't recognized. Please try answering again."
      );
      return;
    }

    callbackRef.current(transcript);
  };

  const stopRecording = () => {
    if (stoppingRef.current || submittedRef.current) {
      return;
    }

    stoppingRef.current = true;

    console.log("Stopping due to silence...");

    setIsRecording(false);
    setIsSpeaking(false);
    setProcessing(true);

    cleanupTimers();

    try {
      recognitionRef.current?.stop();
    } catch {
      submitTranscript();
    }

    fallbackTimerRef.current = setTimeout(() => {
      submitTranscript();
    }, 1200);
  };

  useEffect(() => {
    let mounted = true;

    const startRecording = async () => {
      try {
        setError("");
        setElapsedSeconds(0);
        setProcessing(false);

        finalTranscriptRef.current = "";
        interimTranscriptRef.current = "";

        hasSpeechRef.current = false;
        stoppingRef.current = false;
        submittedRef.current = false;

        const SpeechRecognition =
          window.SpeechRecognition ||
          window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
          setError(
            "Speech recognition is unavailable. Please use Chrome."
          );
          return;
        }

        // Keep the microphone stream active.
        const stream =
          await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });

        if (!mounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        // Actual microphone silence detection.
        const audioContext = new AudioContext();

        audioContextRef.current = audioContext;

        const source =
          audioContext.createMediaStreamSource(stream);

        const analyser = audioContext.createAnalyser();

        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.2;

        source.connect(analyser);

        analyserRef.current = analyser;

        const audioData =
          new Uint8Array(analyser.fftSize);

        const recognition = new SpeechRecognition();

        recognition.lang = "en-US";
        recognition.continuous = true;
        recognition.interimResults = true;

        recognitionRef.current = recognition;

        recognition.onresult = (event) => {
  let interim = "";

  for (let i = event.resultIndex; i < event.results.length; i++) {
    const result = event.results[i];
    const transcript = result[0].transcript;

    if (result.isFinal) {
      finalTranscriptRef.current += transcript + " ";
    } else {
      interim += transcript;
    }
  }

  interimTranscriptRef.current = interim;

  console.log("FINAL:", finalTranscriptRef.current);
  console.log("INTERIM:", interimTranscriptRef.current);
};
        recognition.onerror = (event) => {
          console.error(
            "Speech recognition error:",
            event.error
          );

          if (event.error === "not-allowed") {
            setError(
              "Microphone permission denied. Please allow microphone access."
            );

            cleanupTimers();
            cleanupAudio();

            setIsRecording(false);
            setProcessing(false);
          }

          if (event.error === "network") {
            setError(
              "Speech recognition network error. Check your internet connection."
            );

            cleanupTimers();
            cleanupAudio();

            setIsRecording(false);
            setProcessing(false);
          }
        };

        recognition.onend = () => {
          console.log("Recognition ended");

          if (stoppingRef.current) {
            submitTranscript();
          }
        };

        recognition.start();

        setIsRecording(true);

        console.log("Microphone recording started");

        // Recording timer.
        recordingTimerRef.current = setInterval(() => {
          setElapsedSeconds((seconds) => seconds + 1);
        }, 1000);

        // REAL AUDIO-BASED SILENCE DETECTION.
        silenceTimerRef.current = setInterval(() => {
          if (!analyserRef.current) {
            return;
          }

          analyserRef.current.getByteTimeDomainData(
            audioData
          );

          let sum = 0;

          for (let i = 0; i < audioData.length; i++) {
            const normalized =
              (audioData[i] - 128) / 128;

            sum += normalized * normalized;
          }

          const rms = Math.sqrt(
            sum / audioData.length
          );

          // Adjust this threshold if microphone sensitivity differs.
          const speechDetected = rms > 0.025;

          if (speechDetected) {
            hasSpeechRef.current = true;

            lastSpeechTimeRef.current =
              Date.now();

            setIsSpeaking(true);
          } else {
            setIsSpeaking(false);
          }

          // Only stop after speech has actually been detected.
          if (!hasSpeechRef.current) {
            return;
          }

          const silence =
            Date.now() -
            lastSpeechTimeRef.current;

          if (silence >= silenceDuration) {
            console.log(
              `${silenceDuration}ms silence detected`
            );

            stopRecording();
          }
        }, 100);

      } catch (err) {
        console.error("Microphone error:", err);

        setError(
          "Unable to access microphone. Check your browser permissions."
        );

        setIsRecording(false);
        setProcessing(false);
      }
    };

    startRecording();

    return () => {
      mounted = false;

      cleanupTimers();
      cleanupAudio();

      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors.
      }
    };
  }, [silenceDuration]);

  return (
    <div className="voice-recorder">
      <div className="voice-recorder-visual">

        <div
          className={`voice-mic-circle ${
            isRecording ? "recording" : ""
          } ${isSpeaking ? "speaking" : ""}`}
        >
          <Mic size={32} />
        </div>

        <div className="voice-recorder-status">
          <span
            className={`voice-status-dot ${
              isRecording ? "active" : ""
            }`}
          />

          <span>
            {processing
              ? "Processing your response..."
              : isSpeaking
              ? "Listening to you speak..."
              : isRecording
              ? "Listening..."
              : error
              ? "Recording stopped"
              : "Waiting for microphone"}
          </span>
        </div>

        <div className="voice-waveform">
          {Array.from({ length: 32 }).map((_, index) => (
            <div
              key={index}
              className={`waveform-bar ${
                isSpeaking ? "active" : ""
              }`}
              style={{
                height: isSpeaking
                  ? `${8 + ((index * 13) % 35)}px`
                  : "4px",
              }}
            />
          ))}
        </div>

        <div className="voice-recorder-timer">
          {String(
            Math.floor(elapsedSeconds / 60)
          ).padStart(2, "0")}
          :
          {String(
            elapsedSeconds % 60
          ).padStart(2, "0")}
        </div>

        <p className="voice-recorder-hint">
          Speak naturally. Your answer automatically
          submits after 6.5 seconds of silence.
        </p>

        {error && (
          <div className="voice-recorder-error">
            <p>{error}</p>
          </div>
        )}

      </div>
    </div>
  );
}