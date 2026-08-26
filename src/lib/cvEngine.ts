export interface Point3D {
  x: number;
  y: number;
  z: number;
}

const getDistance = (p1: Point3D, p2: Point3D): number => {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
};

// Calculate Eye Aspect Ratio (EAR)
export const calculateEAR = (landmarks: Point3D[], leftEyeIndices: number[], rightEyeIndices: number[]): number => {
  const computeSingleEyeEAR = (indices: number[]) => {
    // Assuming indices are arranged as: [p1, p2, p3, p4, p5, p6]
    // where p1, p4 are horizontal extremes
    // p2, p6 are vertical pairs
    // p3, p5 are vertical pairs
    const v1 = getDistance(landmarks[indices[1]], landmarks[indices[5]]);
    const v2 = getDistance(landmarks[indices[2]], landmarks[indices[4]]);
    const h = getDistance(landmarks[indices[0]], landmarks[indices[3]]);
    return (v1 + v2) / (2.0 * h);
  };

  const leftEAR = computeSingleEyeEAR(leftEyeIndices);
  const rightEAR = computeSingleEyeEAR(rightEyeIndices);

  return (leftEAR + rightEAR) / 2.0;
};

// Calculate Mouth Aspect Ratio (MAR) for Yawning
export const calculateMAR = (landmarks: Point3D[], mouthIndices: number[]): number => {
  // Assuming mouthIndices: [left, top, right, bottom]
  const v = getDistance(landmarks[mouthIndices[1]], landmarks[mouthIndices[3]]);
  const h = getDistance(landmarks[mouthIndices[0]], landmarks[mouthIndices[2]]);
  return v / h;
};

// MediaPipe specific indices for 468-point face mesh
export const LEFT_EYE = [33, 160, 158, 133, 153, 144];
export const RIGHT_EYE = [362, 385, 387, 263, 373, 380];
export const MOUTH = [78, 13, 308, 14]; // Left, Top, Right, Bottom

// EAR threshold for sleep detection
export const EAR_THRESHOLD = 0.22;
export const MAR_THRESHOLD = 0.6; // Yawn threshold

// Check if head is bowed down (looking down)
export const isHeadBowed = (landmarks: Point3D[]): boolean => {
  // 10: Top of forehead, 1: Nose tip, 152: Bottom of chin
  const foreheadToNose = getDistance(landmarks[10], landmarks[1]);
  const noseToChin = getDistance(landmarks[1], landmarks[152]);
  
  // When looking down, the nose-to-chin distance compresses in 2D,
  // and forehead-to-nose expands or stays relatively larger.
  // A ratio > 1.4 typically means the head is tilted downwards.
  const pitchRatio = foreheadToNose / (noseToChin || 1);
  
  return pitchRatio > 1.5;
};
