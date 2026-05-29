/**
 * Faithful JavaScript port of:
 *   HastaAkshar.swiftpm/ViewModels/PoseProcessorActor.swift
 *   HastaAkshar.swiftpm/ViewModels/HandPoseDetector.swift
 *
 * MediaPipe HandLandmarker landmark index mapping (same order as Vision allJoints):
 *   0  = wrist
 *   1  = thumbCMC   2  = thumbMP    3  = thumbIP    4  = thumbTip
 *   5  = indexMCP   6  = indexPIP   7  = indexDIP   8  = indexTip
 *   9  = middleMCP  10 = middlePIP  11 = middleDIP  12 = middleTip
 *   13 = ringMCP    14 = ringPIP    15 = ringDIP    16 = ringTip
 *   17 = littleMCP  18 = littlePIP  19 = littleDIP  20 = littleTip
 */

const PASS_THRESHOLD = 0.80; // HandPoseResult.passThreshold (user requested 80%)

// ─── bendAngle ──────────────────────────────────────────────────────────────
// Direct port of PoseProcessorActor.bendAngle()
// Returns 0 for a perfectly straight joint, up to 180 for fully folded.
export function bendAngle(proximal, vertex, distal) {
  const v1x = proximal.x - vertex.x;
  const v1y = proximal.y - vertex.y;
  const v2x = distal.x   - vertex.x;
  const v2y = distal.y   - vertex.y;

  const dot  = v1x * v2x + v1y * v2y;
  const mag1 = Math.sqrt(v1x * v1x + v1y * v1y);
  const mag2 = Math.sqrt(v2x * v2x + v2y * v2y);

  if (mag1 < 1e-6 || mag2 < 1e-6) return 0;

  const cosA = Math.max(-1.0, Math.min(1.0, dot / (mag1 * mag2)));
  return 180.0 - (Math.acos(cosA) * 180.0) / Math.PI;
}

// ─── Joint score (JointFeedback.score computed property) ─────────────────────
function jointScore(measuredAngle, targetMin, targetMax) {
  const center   = (targetMin + targetMax) / 2.0;
  const halfBand = (targetMax - targetMin) / 2.0 + 15.0;
  const distance = Math.abs(measuredAngle - center);
  return Math.max(0, 1.0 - distance / halfBand);
}

// ─── Triplet index lookup (Joint.triplet(for:) extension) ────────────────────
// Returns { proximal, vertex, distal } as MediaPipe landmark indices.
function getTriplet(finger, joint) {
  // thumb
  if (finger === 'thumb') {
    if (joint === 'mcp') return { proximal: 1,  vertex: 2,  distal: 3  }; // CMC→MP→IP
    if (joint === 'pip') return { proximal: 2,  vertex: 3,  distal: 4  }; // MP→IP→Tip
    if (joint === 'dip') return { proximal: 2,  vertex: 3,  distal: 4  }; // same as pip (matches Swift)
    return null;
  }
  const base = { index: 5, middle: 9, ring: 13, little: 17 }[finger];
  if (base === undefined) return null;
  if (joint === 'mcp') return { proximal: 0,      vertex: base,     distal: base + 1 };
  if (joint === 'pip') return { proximal: base,    vertex: base + 1, distal: base + 2 };
  if (joint === 'dip') return { proximal: base + 1, vertex: base + 2, distal: base + 3 };
  return null;
}

// ─── computeFeedback (PoseProcessorActor.computeFeedback) ────────────────────
function computeFeedback(landmarks, targets) {
  const feedback = [];
  for (const jt of targets) {
    const triplet = getTriplet(jt.finger, jt.joint);
    if (!triplet) continue;

    const proximal = landmarks[triplet.proximal];
    const vertex   = landmarks[triplet.vertex];
    const distal   = landmarks[triplet.distal];

    // Skip if any landmark is missing
    if (!proximal || !vertex || !distal) continue;

    const angle = bendAngle(proximal, vertex, distal);

    let status;
    if (angle >= jt.minAngle && angle <= jt.maxAngle) {
      status = 'correct';
    } else if (angle >= jt.minAngle - jt.tolerance && angle <= jt.maxAngle + jt.tolerance) {
      status = 'close';
    } else {
      status = 'incorrect';
    }

    const score = jointScore(angle, jt.minAngle, jt.maxAngle);

    feedback.push({
      finger:        jt.finger,
      joint:         jt.joint,
      measuredAngle: angle,
      targetMin:     jt.minAngle,
      targetMax:     jt.maxAngle,
      hint:          jt.hint,         // JS MudraLibrary uses 'hint' (not correctionHint)
      status,
      score,
      // which landmark index is the "vertex" so ARPracticeView can colour it
      vertexIndex:   triplet.vertex,
    });
  }
  return feedback;
}

// ─── buildResult (PoseProcessorActor.buildResult) ────────────────────────────
function buildResult(feedback) {
  if (feedback.length === 0) {
    return { feedback: [], overallScore: 0, passed: false, primaryHint: null, secondaryHints: [], fingerStatuses: {} };
  }

  // Average of per-joint scores (divide by number of joints actually evaluated)
  const overallScore = feedback.reduce((s, f) => s + f.score, 0) / feedback.length;

  // Hints: incorrect joints first (sorted worst first), then close joints
  const incorrectHints = feedback
    .filter(f => f.status === 'incorrect')
    .sort((a, b) => a.score - b.score)
    .map(f => f.hint);

  const closeHints = feedback
    .filter(f => f.status === 'close')
    .map(f => f.hint);

  const allHints = [...incorrectHints, ...closeHints];

  // iOS parity: fingerStatuses keyed by finger name.
  // For each finger, use the status of the FIRST feedback item for that finger
  // (matches HandSkeletonOverlay.jointColor: feedback.first { belongs(j, to: $0.finger) })
  const fingerStatuses = {};
  for (const f of feedback) {
    if (!(f.finger in fingerStatuses)) {
      fingerStatuses[f.finger] = f.status;
    }
  }

  return {
    feedback,
    overallScore,
    passed:         overallScore >= PASS_THRESHOLD,
    primaryHint:    allHints[0]  ?? null,
    secondaryHints: allHints.slice(1, 3),
    fingerStatuses,
  };
}

// ─── processAsamyukta (single-hand) ──────────────────────────────────────────
function processAsamyukta(handsLandmarks, poseTarget) {
  let bestResult    = null;
  let bestHandIndex = 0;

  for (let i = 0; i < handsLandmarks.length; i++) {
    const feedback = computeFeedback(handsLandmarks[i], poseTarget.jointTargets);
    const result   = buildResult(feedback);
    if (!bestResult || result.overallScore > bestResult.overallScore) {
      bestResult    = result;
      bestHandIndex = i;
    }
  }

  if (!bestResult) {
    return { feedback: [], overallScore: 0, passed: false, primaryHint: null, secondaryHints: [], fingerStatusesArray: [] };
  }

  // Per-hand fingerStatuses arrays for skeleton colouring
  const fingerStatusesArray = handsLandmarks.map((_, i) =>
    i === bestHandIndex ? bestResult.fingerStatuses : {}
  );

  return {
    feedback:           bestResult.feedback,
    overallScore:       bestResult.overallScore,
    passed:             bestResult.passed,
    primaryHint:        bestResult.primaryHint,
    secondaryHints:     bestResult.secondaryHints,
    fingerStatusesArray,
  };
}

// ─── processSamyukta (double-hand) ───────────────────────────────────────────
function processSamyukta(handsLandmarks, handednesses, poseTarget) {
  let leftResult  = buildResult([]);
  let rightResult = buildResult([]);
  const fingerStatusesArray = handsLandmarks.map(() => ({}));

  for (let i = 0; i < handsLandmarks.length; i++) {
    const lm = handsLandmarks[i];

    // MediaPipe handedness: categoryName is 'Left' or 'Right' from *camera* perspective.
    // Video is mirrored (scaleX -1), so "Left" in MediaPipe = user's right hand.
    // We flip here to match Vision chirality convention (user's actual hand).
    let rawSide = (handednesses?.[i]?.[0]?.categoryName ?? 'Left').toLowerCase();
    let handSide = rawSide === 'left' ? 'right' : 'left'; // mirror correction

    const targets  = handSide === 'left'
      ? (poseTarget.leftHandTargets  ?? poseTarget.jointTargets)
      : (poseTarget.rightHandTargets ?? poseTarget.jointTargets);

    const feedback = computeFeedback(lm, targets);
    const result   = buildResult(feedback);

    fingerStatusesArray[i] = result.fingerStatuses;

    if (handSide === 'left') {
      if (leftResult.feedback.length === 0) leftResult = result;
    } else {
      if (rightResult.feedback.length === 0) rightResult = result;
    }
  }

  // Merge hints (uniqued)
  const seen     = new Set();
  const allHints = [];
  for (const h of [
    leftResult.primaryHint,
    rightResult.primaryHint,
    ...leftResult.secondaryHints,
    ...rightResult.secondaryHints,
  ]) {
    if (h && !seen.has(h)) { seen.add(h); allHints.push(h); }
  }

  const bothPresent = leftResult.feedback.length > 0 && rightResult.feedback.length > 0;
  const avgScore    = bothPresent
    ? (leftResult.overallScore + rightResult.overallScore) / 2.0
    : Math.max(leftResult.overallScore, rightResult.overallScore);
  let bothPassed = leftResult.passed && rightResult.passed;

  // ── Swastika: wrists must be crossed (xDist < 0.22) ──────────────────────
  if (poseTarget.requiresWristCrossing && handsLandmarks.length >= 2) {
    const w0 = handsLandmarks[0][0];
    const w1 = handsLandmarks[1][0];
    if (w0 && w1) {
      const xDist = Math.abs(w0.x - w1.x);
      if (xDist >= 0.22) {
        bothPassed = false;
        allHints.unshift('Cross your wrists in front of you');
      }
    }
  }

  // ── Kapotha/Anjali: wrists must be close together (dist < 0.30) ──────────
  if (poseTarget.requiresHandProximity && handsLandmarks.length >= 2) {
    const w0 = handsLandmarks[0][0];
    const w1 = handsLandmarks[1][0];
    if (w0 && w1) {
      const dist = Math.hypot(w0.x - w1.x, w0.y - w1.y);
      if (dist >= 0.30) {
        bothPassed = false;
        allHints.unshift('Bring your hands close together');
      }
    }
  }

  // ── Karkata: MCPs close (< 0.35) AND wrists apart (> 0.28) ──────────────
  if (poseTarget.requiresFingerInterlocking && handsLandmarks.length >= 2) {
    const mcp0   = handsLandmarks[0][5];   // indexMCP
    const mcp1   = handsLandmarks[1][5];
    const wrist0 = handsLandmarks[0][0];
    const wrist1 = handsLandmarks[1][0];
    if (mcp0 && mcp1 && wrist0 && wrist1) {
      const mcpDist   = Math.hypot(mcp0.x - mcp1.x, mcp0.y - mcp1.y);
      const wristDist = Math.hypot(wrist0.x - wrist1.x, wrist0.y - wrist1.y);
      if (mcpDist >= 0.35) {
        bothPassed = false;
        allHints.unshift('Bring fingers together from opposite sides');
      } else if (wristDist <= 0.28) {
        bothPassed = false;
        allHints.unshift('Spread your wrists apart — hold hands sideways');
      }
    }
  }

  return {
    feedback:       [...leftResult.feedback, ...rightResult.feedback],
    overallScore:   avgScore,
    passed:         bothPassed,
    primaryHint:    bothPresent ? (allHints[0] ?? null) : 'Show both hands to the camera',
    secondaryHints: bothPresent ? allHints.slice(1, 3) : [],
    fingerStatusesArray,
  };
}

// ─── Main export ─────────────────────────────────────────────────────────────
/**
 * @param {Array}  handsLandmarks  – results.landmarks from MediaPipe
 * @param {Object} poseTarget      – mudra.poseTarget from MudraLibrary
 * @param {Array}  handednesses    – results.handednesses from MediaPipe (optional)
 * @returns evaluation result object
 */
export function evaluateHandPose(handsLandmarks, poseTarget, handednesses = []) {
  if (!handsLandmarks || handsLandmarks.length === 0) {
    return {
      feedback: [], overallScore: 0, passed: false,
      primaryHint: 'Show your hand to the camera',
      secondaryHints: [], fingerStatusesArray: [],
    };
  }

  if (poseTarget.dominantHand === 'both') {
    return processSamyukta(handsLandmarks, handednesses, poseTarget);
  } else {
    return processAsamyukta(handsLandmarks, poseTarget);
  }
}
