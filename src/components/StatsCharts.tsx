/**
 * Stats Charts Component
 * 
 * Displays player statistics as visual charts
 */

import React from 'react';
import { PlayerProfile } from '../types/player';

interface StatsChartsProps {
    profile: PlayerProfile;
    isOpen: boolean;
    onClose: () => void;
}

const StatsCharts: React.FC<StatsChartsProps> = ({ profile, isOpen, onClose }) => {
    if (!isOpen) return null;

    const totalGames = profile.games_played || 1; // Avoid division by zero
    const winRate = Math.round((profile.wins / totalGames) * 100);
    const lossRate = Math.round((profile.losses / totalGames) * 100);
    const drawRate = Math.round((profile.draws / totalGames) * 100);

    // Data for pie chart
    const pieData = [
        { label: 'انتصارات', value: profile.wins, color: 'hsl(142, 76%, 36%)', emoji: '🏆' },
        { label: 'خسائر', value: profile.losses, color: 'hsl(0, 84%, 60%)', emoji: '😢' },
        { label: 'تعادلات', value: profile.draws, color: 'hsl(280, 100%, 70%)', emoji: '🤝' },
    ];

    // Calculate pie chart segments
    let currentAngle = 0;
    const pieSegments = pieData.map(item => {
        const percentage = (item.value / totalGames) * 100;
        const angle = (percentage / 100) * 360;
        const segment = {
            ...item,
            percentage,
            startAngle: currentAngle,
            endAngle: currentAngle + angle,
        };
        currentAngle += angle;
        return segment;
    });

    // SVG path for pie segment
    const createPieSegment = (startAngle: number, endAngle: number, color: string) => {
        const radius = 80;
        const cx = 100;
        const cy = 100;

        const startRad = (startAngle - 90) * (Math.PI / 180);
        const endRad = (endAngle - 90) * (Math.PI / 180);

        const x1 = cx + radius * Math.cos(startRad);
        const y1 = cy + radius * Math.sin(startRad);
        const x2 = cx + radius * Math.cos(endRad);
        const y2 = cy + radius * Math.sin(endRad);

        const largeArc = endAngle - startAngle > 180 ? 1 : 0;

        return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    };

    // Bar chart data
    const maxValue = Math.max(profile.wins, profile.losses, profile.draws, 1);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 safe-area-inset">
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto bg-card rounded-3xl shadow-cartoon-lg animate-slide-up">
                {/* Header */}
                <div className="p-4 border-b-4 border-border flex items-center justify-between sticky top-0 bg-card z-10">
                    <h2 className="text-xl font-bold text-gradient flex items-center gap-2">
                        <span>📊</span> الإحصائيات
                    </h2>
                    <button
                        onClick={onClose}
                        className="btn-icon w-10 h-10 text-lg"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-4 space-y-6">
                    {/* Pie Chart */}
                    <div className="card-cartoon p-4">
                        <h3 className="font-bold text-lg mb-4 text-center">توزيع النتائج</h3>

                        <div className="flex items-center justify-center gap-8">
                            {/* Pie */}
                            <svg width="200" height="200" viewBox="0 0 200 200" className="drop-shadow-lg">
                                {profile.games_played > 0 ? (
                                    <>
                                        {pieSegments.map((segment, index) => (
                                            segment.percentage > 0 && (
                                                <path
                                                    key={index}
                                                    d={createPieSegment(segment.startAngle, segment.endAngle, segment.color)}
                                                    fill={segment.color}
                                                    className="transition-all duration-500 hover:opacity-80"
                                                    style={{
                                                        transformOrigin: 'center',
                                                        animation: `pop-in 0.5s ease-out ${index * 0.1}s both`
                                                    }}
                                                />
                                            )
                                        ))}
                                        {/* Center circle */}
                                        <circle cx="100" cy="100" r="50" fill="hsl(var(--card))" />
                                        <text x="100" y="95" textAnchor="middle" className="fill-foreground font-bold text-2xl">
                                            {profile.games_played}
                                        </text>
                                        <text x="100" y="115" textAnchor="middle" className="fill-muted-foreground text-sm">
                                            مباراة
                                        </text>
                                    </>
                                ) : (
                                    <>
                                        <circle cx="100" cy="100" r="80" fill="hsl(var(--muted))" />
                                        <circle cx="100" cy="100" r="50" fill="hsl(var(--card))" />
                                        <text x="100" y="105" textAnchor="middle" className="fill-muted-foreground text-sm">
                                            لا توجد بيانات
                                        </text>
                                    </>
                                )}
                            </svg>

                            {/* Legend */}
                            <div className="space-y-3">
                                {pieData.map((item, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <div
                                            className="w-4 h-4 rounded-full"
                                            style={{ backgroundColor: item.color }}
                                        />
                                        <span className="text-sm">{item.emoji}</span>
                                        <span className="text-sm font-medium">{item.value}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Bar Chart */}
                    <div className="card-cartoon p-4">
                        <h3 className="font-bold text-lg mb-4 text-center">مقارنة النتائج</h3>

                        <div className="space-y-4">
                            {/* Wins bar */}
                            <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span>🏆 انتصارات</span>
                                    <span className="font-bold text-success">{profile.wins}</span>
                                </div>
                                <div className="h-6 bg-muted rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-success rounded-full transition-all duration-1000 flex items-center justify-end pr-2"
                                        style={{ width: `${Math.max(5, (profile.wins / maxValue) * 100)}%` }}
                                    >
                                        {profile.wins > 0 && (
                                            <span className="text-xs text-white font-bold">{winRate}%</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Losses bar */}
                            <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span>😢 خسائر</span>
                                    <span className="font-bold text-destructive">{profile.losses}</span>
                                </div>
                                <div className="h-6 bg-muted rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-destructive rounded-full transition-all duration-1000 flex items-center justify-end pr-2"
                                        style={{ width: `${Math.max(5, (profile.losses / maxValue) * 100)}%` }}
                                    >
                                        {profile.losses > 0 && (
                                            <span className="text-xs text-white font-bold">{lossRate}%</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Draws bar */}
                            <div className="space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span>🤝 تعادلات</span>
                                    <span className="font-bold text-accent">{profile.draws}</span>
                                </div>
                                <div className="h-6 bg-muted rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-accent rounded-full transition-all duration-1000 flex items-center justify-end pr-2"
                                        style={{ width: `${Math.max(5, (profile.draws / maxValue) * 100)}%` }}
                                    >
                                        {profile.draws > 0 && (
                                            <span className="text-xs text-white font-bold">{drawRate}%</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="card-cartoon p-4 text-center">
                            <p className="text-3xl font-black text-foreground">{profile.games_played}</p>
                            <p className="text-sm text-muted-foreground">إجمالي المباريات</p>
                        </div>

                        <div className="card-cartoon p-4 text-center">
                            <p className="text-3xl font-black text-success">{winRate}%</p>
                            <p className="text-sm text-muted-foreground">نسبة الفوز</p>
                        </div>

                        <div className="card-cartoon p-4 text-center">
                            <p className="text-3xl font-black text-orange-500">{profile.best_streak}</p>
                            <p className="text-sm text-muted-foreground">أفضل سلسلة 🔥</p>
                        </div>

                        <div className="card-cartoon p-4 text-center">
                            <p className="text-3xl font-black text-primary">{profile.current_streak}</p>
                            <p className="text-sm text-muted-foreground">السلسلة الحالية</p>
                        </div>
                    </div>

                    {/* Performance indicator */}
                    <div className="card-cartoon p-4 text-center">
                        <p className="text-sm text-muted-foreground mb-2">مستوى الأداء</p>
                        <div className="flex items-center justify-center gap-2">
                            <span className="text-4xl">
                                {winRate >= 70 ? '🌟' : winRate >= 50 ? '⭐' : winRate >= 30 ? '✨' : '💫'}
                            </span>
                            <span className="text-2xl font-bold">
                                {winRate >= 70 ? 'ممتاز!' : winRate >= 50 ? 'جيد جداً' : winRate >= 30 ? 'جيد' : 'مبتدئ'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StatsCharts;
