import React from 'react';

export default function RiskBadge({ level }) {
  const map = {
    green: { text: 'Safe', className: 'status-green' },
    orange: { text: 'Mild Risk', className: 'status-orange' },
    red: { text: 'Outbreak', className: 'status-red' },
  };
  const item = map[level] || map.green;
  return <span className={item.className}>{item.text}</span>;
}

