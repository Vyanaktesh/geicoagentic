// XOR gateway diamond used inside the SVG process diagram.
export default function GatewayNode({ x, y, id, label, onClick }) {
  return (
    <g style={{ cursor: "pointer" }} onClick={onClick}>
      <path
        d={`M${x} ${y - 26} L${x + 30} ${y} L${x} ${y + 26} L${x - 30} ${y} Z`}
        fill="#0F172A"
        stroke="#F59E0B"
        strokeWidth="2"
      />
      <text x={x} y={y + 4} textAnchor="middle" fill="#F59E0B" fontSize="13" fontWeight="800">×</text>
      <text x={x} y={y + 40} textAnchor="middle" fill="#64748B" fontSize="8">
        {label || `G${id}`}
      </text>
    </g>
  );
}
