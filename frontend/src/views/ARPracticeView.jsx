import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { asamyuktaMudras, samyuktaMudras, allMudras } from '../data/MudraLibrary';
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { evaluateHandPose } from '../utils/handPoseEvaluator';
import { CheckCircle, ChevronLeft } from 'lucide-react';

// ─── iOS parity: must hold pose for N consecutive frames before passing ───────
const FRAMES_NEEDED_TO_PASS = 6;  // ARPracticeView.swift: framesNeededToPass = 6

export default function ARPracticeView() {
  const { id, categoryId, index } = useParams();
  const navigate = useNavigate();

  const isSequence   = categoryId !== undefined && index !== undefined;
  const sequenceList = categoryId === 'Asamyukta' ? asamyuktaMudras : samyuktaMudras;
  const mudraIndex   = isSequence ? parseInt(index) : -1;
  const mudra        = isSequence
    ? sequenceList[mudraIndex]
    : allMudras.find(m => m.id === id);

  // ─── refs ────────────────────────────────────────────────────────────────
  const videoRef        = useRef(null);
  const canvasRef       = useRef(null);
  const landmarkerRef   = useRef(null);
  const requestRef      = useRef(null);
  const streamRef       = useRef(null);
  const lastVideoTime   = useRef(-1);
  const passFrameCount  = useRef(0);   // consecutive passing frames (iOS: passFrameCount)
  const sessionDone     = useRef(false); // iOS: sessionDone

  // ─── state ───────────────────────────────────────────────────────────────
  const [isLoaded,     setIsLoaded]     = useState(false);
  const [result,       setResult]       = useState({
    passed: false, overallScore: 0, feedback: [],
    primaryHint: null, secondaryHints: [], fingerStatusesArray: [],
  });
  const [showSuccess,  setShowSuccess]  = useState(false);
  const [showCheck,    setShowCheck]    = useState(false);
  const [showSequenceDone, setShowSequenceDone] = useState(false);
  const [handDetected, setHandDetected] = useState(false);
  const [handCount,    setHandCount]    = useState(0);

  // ─── initialise MediaPipe when mudra changes ─────────────────────────────
  useEffect(() => {
    if (!mudra) return;

    // Reset session state (iOS: advanceToNext resets passFrameCount/sessionDone)
    setResult({ passed: false, overallScore: 0, feedback: [], primaryHint: null, secondaryHints: [], fingerStatusesArray: [] });
    setShowSuccess(false);
    setShowCheck(false);
    setShowSequenceDone(false);
    setHandDetected(false);
    setHandCount(0);
    passFrameCount.current = 0;
    sessionDone.current    = false;
    lastVideoTime.current  = -1;

    async function initMediaPipe() {
      const numHands = mudra.poseTarget.dominantHand === 'both' ? 2 : 1;

      if (!landmarkerRef.current) {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm'
        );
        landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands,
        });
      } else {
        await landmarkerRef.current.setOptions({ numHands });
      }

      setIsLoaded(true);

      if (!streamRef.current) {
        startWebcam();
      } else {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        requestRef.current = requestAnimationFrame(predictWebcam);
      }
    }

    initMediaPipe().catch(console.error);
  }, [mudra?.id]);   // re-init only when the specific mudra changes

  // ─── cleanup on unmount ──────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (requestRef.current)  cancelAnimationFrame(requestRef.current);
      if (streamRef.current)   streamRef.current.getTracks().forEach(t => t.stop());
      if (landmarkerRef.current) landmarkerRef.current.close();
    };
  }, []);

  // ─── startWebcam ─────────────────────────────────────────────────────────
  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener('loadeddata', () => {
          if (requestRef.current) cancelAnimationFrame(requestRef.current);
          requestRef.current = requestAnimationFrame(predictWebcam);
        }, { once: true });
      }
    } catch (e) {
      console.error('Webcam error:', e);
    }
  };

  // ─── handleSuccess (iOS: triggerPass / triggerAutoAdvance) ────────────────
  const handleSuccess = useCallback(async (score) => {
    if (sessionDone.current) return;
    sessionDone.current = true;
    if (requestRef.current) cancelAnimationFrame(requestRef.current);

    try {
      await fetch('http://localhost:3001/api/progress/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mudraId: mudra.id, accuracyScore: score, passed: true }),
      });
    } catch (e) { console.error(e); }

    if (!isSequence) {
      setShowSuccess(true);
    } else {
      const isLast = mudraIndex + 1 === sequenceList.length;
      if (isLast) {
        setShowSequenceDone(true);
      } else {
        setShowCheck(true);
        setTimeout(() => {
          setShowCheck(false);
          setTimeout(() => {
            navigate(`/practice-sequence/${categoryId}/${mudraIndex + 1}`);
          }, 200);
        }, 700);
      }
    }
  }, [mudra, isSequence, mudraIndex, categoryId, sequenceList, navigate]);

  // ─── predictWebcam ────────────────────────────────────────────────────────
  const predictWebcam = useCallback(() => {
    if (sessionDone.current) return;

    if (!videoRef.current || !landmarkerRef.current || !canvasRef.current) {
      requestRef.current = requestAnimationFrame(predictWebcam);
      return;
    }

    const video  = videoRef.current;
    const canvas = canvasRef.current;

    if (video.currentTime !== lastVideoTime.current) {
      lastVideoTime.current = video.currentTime;

      const results = landmarkerRef.current.detectForVideo(video, performance.now());

      // Size canvas to video
      canvas.width  = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const hasHands = results.landmarks && results.landmarks.length > 0;
      setHandDetected(hasHands);
      setHandCount(hasHands ? results.landmarks.length : 0);

      if (hasHands) {
        // Evaluate pose (full faithful port of PoseProcessorActor)
        const evalResult = evaluateHandPose(
          results.landmarks,
          mudra.poseTarget,
          results.handednesses
        );
        setResult(evalResult);

        // Draw skeleton for every detected hand
        for (let i = 0; i < results.landmarks.length; i++) {
          drawHandSkeleton(
            ctx,
            results.landmarks[i],
            canvas.width,
            canvas.height,
            evalResult.fingerStatusesArray?.[i] ?? {}
          );
        }

        // ── iOS parity: require FRAMES_NEEDED_TO_PASS consecutive passing frames ──
        if (evalResult.passed) {
          passFrameCount.current += 1;
          if (passFrameCount.current >= FRAMES_NEEDED_TO_PASS) {
            handleSuccess(evalResult.overallScore);
            return; // stop loop
          }
        } else {
          passFrameCount.current = 0; // iOS resets count on any non-passing frame
        }
      } else {
        // No hand detected — reset frame counter (iOS: passFrameCount = 0)
        passFrameCount.current = 0;
        setResult({ passed: false, overallScore: 0, feedback: [], primaryHint: null, secondaryHints: [], fingerStatusesArray: [] });
      }
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  }, [mudra, handleSuccess]);

  // ─── drawHandSkeleton ─────────────────────────────────────────────────────
  const drawHandSkeleton = (ctx, landmarks, w, h, jointStatuses) => {
    // Bone connections (same as iOS HandSkeletonOverlay.bones)
    const connections = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],
      [0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20],
      [5,9],[9,13],[13,17],
    ];

    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth   = 2.5;
    ctx.lineCap     = 'round';

    for (const [a, b] of connections) {
      const p1 = landmarks[a];
      const p2 = landmarks[b];
      ctx.beginPath();
      ctx.moveTo(p1.x * w, p1.y * h);
      ctx.lineTo(p2.x * w, p2.y * h);
      ctx.stroke();
    }

    // Joint dots — coloured by evaluation status (iOS: jointColor)
    for (let i = 0; i < landmarks.length; i++) {
      const p = landmarks[i];

      // Map index to finger name
      let finger = null;
      if (i >= 1 && i <= 4) finger = 'thumb';
      else if (i >= 5 && i <= 8) finger = 'index';
      else if (i >= 9 && i <= 12) finger = 'middle';
      else if (i >= 13 && i <= 16) finger = 'ring';
      else if (i >= 17 && i <= 20) finger = 'little';

      const status = finger ? jointStatuses[finger] : null;

      const px = p.x * w;
      const py = p.y * h;
      const r = 7;

      ctx.beginPath();
      ctx.arc(px, py, r, 0, 2 * Math.PI);
      if      (status === 'correct')   ctx.fillStyle = '#4caf50';
      else if (status === 'close')     ctx.fillStyle = '#c9a84c'; // iOS: golden amber
      else if (status === 'incorrect') ctx.fillStyle = '#d93838';
      else                             ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fill();

      // White ring outline (iOS style)
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth   = 1;
      ctx.beginPath();
      ctx.arc(px, py, r + 1, 0, 2 * Math.PI);
      ctx.stroke();
    }
  };

  // ─── navigation helpers ───────────────────────────────────────────────────
  const advanceSequence = () => {
    if (isSequence && mudraIndex + 1 < sequenceList.length) {
      navigate(`/practice-sequence/${categoryId}/${mudraIndex + 1}`);
    } else {
      navigate(-1);
    }
  };

  // ─── guards ───────────────────────────────────────────────────────────────
  if (!mudra) return <div style={{ color: 'white', padding: 40 }}>Mudra not found</div>;

  const isSamyukta     = mudra.poseTarget.dominantHand === 'both';
  const primaryHint    = result.primaryHint;
  const secondaryHints = result.secondaryHints ?? [];

  // Progress ring: how many frames have been held out of FRAMES_NEEDED_TO_PASS
  const progressPct = Math.round(result.overallScore * 100);

  // Green border flash when pose is passing but not yet confirmed (iOS: correctFlash)
  const showFlash = result.passed && !showSuccess && handDetected;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', background: '#000', overflow: 'hidden' }}>

      {/* Loading overlay */}
      {!isLoaded && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 5, gap: 16 }}>
          <div style={{ width: 48, height: 48, border: '4px solid rgba(255,255,255,0.2)', borderTopColor: '#c0392b', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
          <p style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'Inter, sans-serif' }}>Loading hand tracking…</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Camera video (mirrored so it feels like a mirror) */}
      <video
        ref={videoRef}
        autoPlay playsInline muted
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
      />

      {/* Skeleton canvas (also mirrored to match video) */}
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', pointerEvents: 'none' }}
      />

      {/* iOS correctFlash: green border when pose is correct but not yet confirmed */}
      {showFlash && (
        <div style={{ position: 'absolute', inset: 12, borderRadius: 28, border: '4px solid #4caf50', pointerEvents: 'none', zIndex: 8, boxShadow: '0 0 24px rgba(76,175,80,0.4)' }} />
      )}

      {/* ── TOP LEFT: back + mudra reference card ── */}
      <div style={{ position: 'absolute', top: 30, left: 20, zIndex: 10 }}>
        <button
          onClick={() => navigate(-1)}
          style={{ background: 'rgba(0,0,0,0.55)', border: 'none', borderRadius: '50%', width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white', marginBottom: 16, backdropFilter: 'blur(8px)' }}
        >
          <ChevronLeft size={22} />
        </button>

        {/* Reference card (iOS: PracticeOverlayComponents.ReferenceOverlay) */}
        <div style={{ background: 'rgba(255,255,255,0.95)', borderRadius: 14, padding: '10px 10px 6px', width: 86, boxShadow: '0 4px 16px rgba(0,0,0,0.35)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <img
            src={`/assets/${mudra.illustrationAssetName}`}
            alt={mudra.name}
            style={{ width: '100%', height: 64, objectFit: 'contain' }}
          />
          <span style={{ fontSize: '0.6rem', color: '#333', fontWeight: 700, textAlign: 'center', lineHeight: 1.2 }}>{mudra.name}</span>
          {isSequence && (
            <span style={{ fontSize: '0.55rem', color: '#888' }}>{mudraIndex + 1} of {sequenceList.length}</span>
          )}
        </div>
      </div>

      {/* ── TOP RIGHT: score ring (iOS: TopScoreRing) ── */}
      <div style={{ position: 'absolute', top: 30, right: 20, zIndex: 10 }}>
        <div style={{
          width: 58, height: 58, borderRadius: '50%',
          border: `4px solid ${result.overallScore >= 0.7 ? '#4caf50' : result.overallScore >= 0.4 ? '#c9a84c' : 'rgba(255,255,255,0.25)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontWeight: 700, fontSize: '0.9rem',
          background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(8px)',
          transition: 'border-color 0.2s',
          boxShadow: result.overallScore >= 0.7 ? '0 0 16px rgba(76,175,80,0.4)' : 'none',
        }}>
          {progressPct}%
        </div>
      </div>

      {/* ── BOTTOM: feedback panel (iOS: BottomFeedbackPanel + NoHandPrompt) ── */}
      <div style={{ position: 'absolute', bottom: 24, left: 20, right: 20, zIndex: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>

        {/* No-hand prompt */}
        {!handDetected && (
          <div style={{ background: 'rgba(0,0,0,0.65)', padding: '14px 18px', borderRadius: 14, textAlign: 'center', color: 'rgba(255,255,255,0.85)', fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', backdropFilter: 'blur(8px)' }}>
            {isSamyukta ? '🤝 Show both hands to the camera' : '✋ Show your hand to the camera'}
          </div>
        )}

        {/* Second-hand missing (samyukta only) */}
        {isSamyukta && handDetected && handCount < 2 && (
          <div style={{ background: 'rgba(0,0,0,0.65)', padding: '14px 18px', borderRadius: 14, textAlign: 'center', color: 'rgba(255,255,255,0.85)', fontFamily: 'Inter, sans-serif', fontSize: '0.9rem', backdropFilter: 'blur(8px)' }}>
            🖐 Show your other hand too
          </div>
        )}

        {/* Correction hints — only shown when NOT passing */}
        {handDetected && !result.passed && primaryHint && (
          <div style={{ background: 'rgba(30,30,30,0.88)', padding: '16px 18px', borderRadius: 18, backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.08)' }}>
            {/* Primary hint */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: secondaryHints.length > 0 ? 10 : 0 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#d93838', flexShrink: 0 }} />
              <span style={{ color: 'white', fontWeight: 600, fontSize: '0.92rem', fontFamily: 'Inter, sans-serif', lineHeight: 1.3 }}>
                {primaryHint}
              </span>
            </div>
            {/* Secondary hints */}
            {secondaryHints.map((hint, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#c9a84c', flexShrink: 0 }} />
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', fontFamily: 'Inter, sans-serif', lineHeight: 1.3 }}>
                  {hint}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── SUCCESS OVERLAY (iOS: successOverlay) ── */}
      {showSuccess && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: 40, textAlign: 'center' }}>
            {/* Check circle */}
            <div style={{ width: 96, height: 96, borderRadius: '50%', background: '#4caf50', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 32px rgba(76,175,80,0.55)' }}>
              <CheckCircle size={50} color="white" strokeWidth={2.5} />
            </div>

            <div>
              <h2 style={{ color: 'white', margin: '0 0 4px', fontSize: '1.7rem', fontFamily: 'Inter, sans-serif', fontWeight: 700 }}>Good Job! 🎉</h2>
              <p style={{ color: 'rgba(255,255,255,0.7)', margin: '0 0 4px', fontStyle: 'italic', fontFamily: 'Inter, sans-serif' }}>
                {mudra.name} Mudra Correct
              </p>
              <p style={{ color: 'rgba(255,255,255,0.45)', margin: 0, fontSize: '0.9rem', fontFamily: 'Inter, sans-serif' }}>
                Accuracy — {Math.round(result.overallScore * 100)}%
              </p>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => navigate(-1)}
                style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 24, padding: '12px 28px', color: 'white', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}
              >
                Exit
              </button>
              
              {/* If in sequence, the sequence overlays handle this. But for single mudra practice, we can provide a Next Mudra button. */}
              {!isSequence && (() => {
                const categoryMudras = mudra.category === 'Asamyukta' ? asamyuktaMudras : samyuktaMudras;
                const idx = categoryMudras.findIndex(m => m.id === mudra.id);
                if (idx >= 0 && idx < categoryMudras.length - 1) {
                  const nextMudra = categoryMudras[idx + 1];
                  return (
                    <button
                      onClick={() => navigate(`/practice/${nextMudra.id}`, { replace: true })}
                      style={{ background: 'var(--color-crimson, #c0392b)', border: 'none', borderRadius: 24, padding: '12px 28px', color: 'white', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif', boxShadow: '0 4px 16px rgba(192,57,43,0.4)' }}
                    >
                      Next Mudra →
                    </button>
                  );
                }
                return null;
              })()}
            </div>
          </div>
        </div>
      )}
      {/* ── SEQUENCE MODE OVERLAYS ── */}
      {showCheck && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 30, background: 'rgba(0,0,0,0.2)' }}>
          <div style={{ width: 140, height: 140, borderRadius: '50%', background: '#4caf50', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(76,175,80,0.6)', animation: 'popIn 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}>
            <CheckCircle size={72} color="white" strokeWidth={3} />
          </div>
          <style>{`@keyframes popIn { 0% { transform: scale(0.5); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }`}</style>
        </div>
      )}

      {showSequenceDone && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 20 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, padding: 40, textAlign: 'center' }}>
            <div style={{ width: 96, height: 96, borderRadius: '50%', background: '#4caf50', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 32px rgba(76,175,80,0.55)' }}>
              <CheckCircle size={50} color="white" strokeWidth={2.5} />
            </div>
            <div>
              <h2 style={{ color: 'white', margin: '0 0 8px', fontSize: '1.8rem', fontFamily: 'Inter, sans-serif', fontWeight: 700 }}>Sequence Complete!</h2>
              <p style={{ color: 'rgba(255,255,255,0.7)', margin: 0, fontSize: '1rem', fontFamily: 'Inter, sans-serif' }}>
                You have mastered all {categoryId} mudras.
              </p>
            </div>
            <button
              onClick={() => navigate(-1)}
              style={{ background: 'var(--color-crimson, #c0392b)', border: 'none', borderRadius: 24, padding: '14px 32px', color: 'white', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: '1.1rem', marginTop: 10, boxShadow: '0 4px 16px rgba(192,57,43,0.4)' }}
            >
              Finish
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
