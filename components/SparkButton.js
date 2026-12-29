'use client';

export default function SparkButton() {
  return (
    <button type="button" className="btn magnetic" onClick={() => window.dispatchEvent(new Event('spark'))}>
      ⚡ Fire a spark
    </button>
  );
}
