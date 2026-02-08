export default function ProgressRing({ completedCount, totalCount, totalPoints }) {
    const radius = 80;
    const stroke = 12;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;

    const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    // Design Rules:
    // 1. Arc starts at 12 o'clock (-90deg rotation)
    // 2. Background visible at low opacity (10-15%)
    // 3. Round caps
    // 4. Smooth easing (ease-out)

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>

            {/* Ring Container with Centered Percentage */}
            <div style={{ position: 'relative', width: radius * 2, height: radius * 2 }}>
                <svg
                    height={radius * 2}
                    width={radius * 2}
                    style={{ transform: 'rotate(-90deg)', overflow: 'visible' }}
                >
                    {/* Glow Filter */}
                    <defs>
                        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Background Track (15% Opacity) */}
                    <circle
                        stroke="var(--primary-color)"
                        strokeWidth={stroke}
                        strokeOpacity="0.15"
                        fill="transparent"
                        r={normalizedRadius}
                        cx={radius}
                        cy={radius}
                    />

                    {/* Progress Arc */}
                    <circle
                        stroke="var(--primary-color)"
                        strokeWidth={stroke}
                        strokeDasharray={circumference + ' ' + circumference}
                        style={{
                            strokeDashoffset,
                            transition: 'stroke-dashoffset 400ms ease-out'
                        }}
                        strokeLinecap="round"
                        fill="transparent"
                        r={normalizedRadius}
                        cx={radius}
                        cy={radius}
                        filter="url(#glow)"
                    />
                </svg>

                {/* Percentage Inside Ring */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: '2.5rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    textShadow: '0 2px 10px rgba(0,0,0,0.3)'
                }}>
                    {Math.round(progress)}%
                </div>
            </div>

            {/* Points Display Below Ring */}
            <div style={{ marginTop: '20px', textAlign: 'center', opacity: 0.8 }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {totalPoints}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    pts
                </div>
            </div>

        </div>
    );
}
