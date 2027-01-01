export const INTERACT_POSES = {
  deskSit: {
    hipsY: -0.40,
    bones: {
      leftUpperLeg: [1.48, 0.04, 0.08], rightUpperLeg: [1.48, -0.04, -0.08],
      leftLowerLeg: [-1.52, 0, 0], rightLowerLeg: [-1.52, 0, 0],
      leftFoot: [0.18, 0, 0], rightFoot: [0.18, 0, 0],
      spine: [0.08, 0, 0], chest: [0.05, 0, 0],
      leftUpperArm: [0.42, -0.12, 0.62], rightUpperArm: [0.42, 0.12, -0.62],
      leftLowerArm: [0, -1.22, 0.12], rightLowerArm: [0, 1.22, -0.12],
      leftHand: [0.1, 0, 0.05], rightHand: [0.1, 0, -0.05],
      head: [0.08, 0, 0]
    },
    hands: { left: 'flat', right: 'flat' },
    expr: { relaxed: 0.35 }
  },
  sofaSit: {
    hipsY: -0.39,
    bones: {
      leftUpperLeg: [1.42, 0.08, 0.12], rightUpperLeg: [1.42, -0.08, -0.12],
      leftLowerLeg: [-1.46, 0, 0], rightLowerLeg: [-1.46, 0, 0],
      leftFoot: [0.16, 0, 0], rightFoot: [0.16, 0, 0],
      spine: [-0.06, 0, 0], chest: [-0.04, 0, 0],
      leftUpperArm: [0.18, 0, 0.88], rightUpperArm: [0.18, 0, -0.88],
      leftLowerArm: [0, -0.7, 0.08], rightLowerArm: [0, 0.7, -0.08],
      head: [-0.04, 0, 0.04]
    },
    hands: { left: 'relaxed', right: 'relaxed' },
    expr: { relaxed: 0.7, happy: 0.25 }
  },
  sofaLie: {
    hipsY: -0.40,
    bones: {
      leftUpperLeg: [1.38, 0.06, 0.14], rightUpperLeg: [1.30, -0.06, -0.10],
      leftLowerLeg: [-0.42, 0, 0], rightLowerLeg: [-0.58, 0, 0],
      leftFoot: [0.3, 0, 0], rightFoot: [0.24, 0, 0],
      spine: [0.22, 0, 0.05], chest: [0.16, 0, 0.04], upperChest: [0.1, 0, 0.03],
      neck: [0.06, 0, -0.04], head: [0.02, 0.08, -0.1],
      leftUpperArm: [0.3, -0.5, 0.35], leftLowerArm: [0, -2.15, -0.3],
      rightUpperArm: [0.18, 0, -0.92], rightLowerArm: [0, 0.55, -0.06]
    },
    hands: { left: 'relaxed', right: 'relaxed' },
    expr: { relaxed: 0.85, happy: 0.2, blink: 0.35 }
  },
  readSit: {
    hipsY: -0.39,
    bones: {
      leftUpperLeg: [1.42, 0.05, 0.1], rightUpperLeg: [1.42, -0.05, -0.1],
      leftLowerLeg: [-1.48, 0, 0], rightLowerLeg: [-1.48, 0, 0],
      leftFoot: [0.16, 0, 0], rightFoot: [0.16, 0, 0],
      spine: [-0.1, 0, 0], chest: [-0.07, 0, 0],
      neck: [-0.14, 0, 0], head: [-0.3, 0.04, 0.02],
      leftUpperArm: [0.4, -0.22, 0.5], rightUpperArm: [0.4, 0.22, -0.5],
      leftLowerArm: [0, -1.5, 0.32], rightLowerArm: [0, 1.5, -0.32],
      leftHand: [0.15, 0, 0.1], rightHand: [0.15, 0, -0.1]
    },
    hands: { left: 'flat', right: 'flat' },
    expr: { relaxed: 0.6, happy: 0.15 }
  },
  floorSit: {
    hipsY: -0.56,
    bones: {
      leftUpperLeg: [1.28, 0.34, 0.52], rightUpperLeg: [1.28, -0.34, -0.52],
      leftLowerLeg: [-2.05, 0, 0], rightLowerLeg: [-2.05, 0, 0],
      leftFoot: [0.35, 0.2, 0], rightFoot: [0.35, -0.2, 0],
      spine: [-0.06, 0, 0], chest: [-0.04, 0, 0],
      head: [-0.04, 0, 0.06],
      leftUpperArm: [0.3, -0.1, 0.78], rightUpperArm: [0.3, 0.1, -0.78],
      leftLowerArm: [0, -0.85, 0.3], rightLowerArm: [0, 0.85, -0.3]
    },
    hands: { left: 'flat', right: 'flat' },
    expr: { relaxed: 0.75, happy: 0.3 }
  },
  gameSit: {
    hipsY: -0.46,
    bones: {
      leftUpperLeg: [1.35, 0.1, 0.16], rightUpperLeg: [1.35, -0.1, -0.16],
      leftLowerLeg: [-1.7, 0, 0], rightLowerLeg: [-1.7, 0, 0],
      leftFoot: [0.22, 0, 0], rightFoot: [0.22, 0, 0],
      spine: [0.1, 0, 0], chest: [0.06, 0, 0],
      leftUpperArm: [0.38, -0.2, 0.55], rightUpperArm: [0.38, 0.2, -0.55],
      leftLowerArm: [0, -1.35, 0.2], rightLowerArm: [0, 1.35, -0.2],
      head: [0.12, 0, 0]
    },
    hands: { left: 'looseFist', right: 'looseFist' },
    expr: { happy: 0.55 }
  },
  lampReach: {
    hipsY: 0,
    bones: {
      rightUpperArm: [0.22, 0.35, -0.55], rightLowerArm: [0, 1.15, 0.15],
      leftUpperArm: [0.05, 0, 1.12],
      head: [0.12, 0.18, 0], chest: [0.04, 0.08, 0]
    },
    hands: { right: 'open', left: 'relaxed' },
    expr: { happy: 0.4 }
  },
  petCat: {
    hipsY: -0.30,
    bones: {
      leftUpperLeg: [0.82, 0.05, 0.08], rightUpperLeg: [0.62, -0.04, -0.06],
      leftLowerLeg: [-1.35, 0, 0], rightLowerLeg: [-1.05, 0, 0],
      leftFoot: [0.16, 0, 0], rightFoot: [0.12, 0, 0],
      spine: [0.16, 0.06, 0], chest: [0.08, 0.04, 0],
      rightUpperArm: [0.38, 0.18, -0.42], rightLowerArm: [0, 0.95, 0.08],
      leftUpperArm: [0.12, 0, 1.02], leftLowerArm: [0, -0.45, 0],
      head: [0.2, 0.1, 0]
    },
    hands: { right: 'soft', left: 'relaxed' },
    expr: { happy: 0.8 }
  },
  browse: {
    hipsY: 0,
    bones: {
      head: [-0.28, 0.08, 0], neck: [-0.12, 0.04, 0],
      rightUpperArm: [0.15, 0.2, -0.85], rightLowerArm: [0, 0.7, 0],
      leftUpperArm: [0.08, 0, 1.05],
      chest: [-0.04, 0.06, 0]
    },
    hands: { right: 'open', left: 'relaxed' },
    expr: { happy: 0.35, relaxed: 0.3 }
  },
  gaze: {
    hipsY: 0,
    bones: {
      spine: [0.04, 0, 0], chest: [0.03, 0, 0],
      head: [0.06, 0, 0],
      leftUpperArm: [0.08, 0, 1.05], rightUpperArm: [0.08, 0, -1.05],
      leftLowerArm: [0, -0.4, 0], rightLowerArm: [0, 0.4, 0]
    },
    hands: { left: 'relaxed', right: 'relaxed' },
    expr: { relaxed: 0.55, happy: 0.3 }
  },
  groove: {
    hipsY: 0.01,
    bones: {
      hips: [0, 0.12, 0.06], spine: [0, -0.08, -0.04],
      leftUpperArm: [0.2, 0, 0.7], rightUpperArm: [0.2, 0, -0.7],
      leftLowerArm: [0, -0.8, 0], rightLowerArm: [0, 0.8, 0],
      head: [0.04, 0.1, 0.08],
      leftUpperLeg: [0.08, 0, 0.04], rightUpperLeg: [-0.04, 0, -0.04]
    },
    hands: { left: 'open', right: 'open' },
    expr: { happy: 0.9 }
  },
  mirror: {
    hipsY: 0,
    bones: {
      head: [-0.06, 0, 0.18], neck: [0, 0, 0.08],
      leftUpperArm: [0.22, -0.2, 0.55], leftLowerArm: [0, -1.4, -0.1],
      rightUpperArm: [0.18, 0.25, -0.35], rightLowerArm: [0, 1.2, 0.15],
      chest: [0, 0.08, 0]
    },
    hands: { left: 'soft', right: 'peace' },
    expr: { happy: 0.85 }
  },
  sip: {
    hipsY: 0,
    bones: {
      rightUpperArm: [0.32, 0.42, -0.28], rightLowerArm: [0, 2.05, 0.22],
      head: [0.1, -0.08, 0],
      leftUpperArm: [0.1, 0, 1.0]
    },
    hands: { right: 'soft', left: 'relaxed' },
    expr: { happy: 0.45, relaxed: 0.4 }
  },
  water: {
    hipsY: -0.08,
    bones: {
      spine: [0.12, 0.06, 0], chest: [0.06, 0.04, 0],
      rightUpperArm: [0.4, 0.3, -0.4], rightLowerArm: [0, 0.7, 0.1],
      leftUpperArm: [0.15, 0, 0.95],
      head: [0.16, 0.1, 0],
      leftUpperLeg: [0.18, 0, 0.04], rightUpperLeg: [0.12, 0, -0.04],
      leftLowerLeg: [-0.28, 0, 0], rightLowerLeg: [-0.18, 0, 0]
    },
    hands: { right: 'soft', left: 'relaxed' },
    expr: { happy: 0.5 }
  }
};

export function poseFromSpec(spec, P) {
  if (!spec) return P();
  return P(spec.bones || {}, spec.expr || {}, spec.hipsY || 0, spec.hands || null);
}
