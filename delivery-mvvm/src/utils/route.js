/**
 * Geometria de uma rota demonstrativa simples.
 *
 * O trajeto acompanha uma única avenida horizontal no mapa (viewBox 320 × 145).
 * A escolha por um segmento reto mantém o marcador rigorosamente sobre a via e
 * evita interpolações de rotação/translação nas curvas que poderiam parecer um salto.
 */
export const DELIVERY_ROUTE_POINTS = [
  [42, 116],
  [278, 116]
];

export const DELIVERY_ROUTE_PATH = `M ${DELIVERY_ROUTE_POINTS.map(([x, y]) => `${x} ${y}`).join(' L ')}`;

const [START, END] = DELIVERY_ROUTE_POINTS;

/** Retorna a posição linear do entregador, sempre na linha horizontal da rota. */
export function getRoutePosition(progress = 0) {
  const amount = Math.min(1, Math.max(0, Number(progress) || 0));
  return {
    x: Number((START[0] + (END[0] - START[0]) * amount).toFixed(2)),
    y: START[1],
    angle: 0,
    progress: amount
  };
}
