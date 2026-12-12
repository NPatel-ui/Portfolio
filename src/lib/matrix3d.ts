export interface Point2D {
  x: number;
  y: number;
}

/**
 * Computes a CSS matrix3d() string mapping a (0,0)-(w,h) rectangle
 * to an arbitrary 2D quadrilateral [TL, TR, BR, BL] using Gaussian elimination.
 */
export function computeMatrix3d(w: number, h: number, dst: [Point2D, Point2D, Point2D, Point2D]): string {
  const src: Point2D[] = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];

  // Build 8x8 linear system Ah = b
  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const sx = src[i].x;
    const sy = src[i].y;
    const dx = dst[i].x;
    const dy = dst[i].y;
    A.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy]);
    b.push(dx);
    A.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy]);
    b.push(dy);
  }

  // Solve via partial pivoting
  const n = 8;
  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[maxRow][col])) maxRow = row;
    }
    [A[col], A[maxRow]] = [A[maxRow], A[col]];
    [b[col], b[maxRow]] = [b[maxRow], b[col]];

    const pivot = A[col][col];
    for (let row = col + 1; row < n; row++) {
      const factor = A[row][col] / pivot;
      for (let k = col; k < n; k++) A[row][k] -= factor * A[col][k];
      b[row] -= factor * b[col];
    }
  }

  const hVec = new Array<number>(n);
  for (let i = n - 1; i >= 0; i--) {
    let sum = b[i];
    for (let j = i + 1; j < n; j++) sum -= A[i][j] * hVec[j];
    hVec[i] = sum / A[i][i];
  }

  const [a, c, tx, d, e, ty, g, f] = hVec;
  // CSS matrix3d is column-major
  const m = [
    a, d, 0, g,
    c, e, 0, f,
    0, 0, 1, 0,
    tx, ty, 0, 1,
  ];
  return `matrix3d(${m.map((v) => v.toFixed(8)).join(',')})`;
}
