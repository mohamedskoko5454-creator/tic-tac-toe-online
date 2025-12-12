/**
 * Scratch Card Game (بطاقات الحظ)
 * 
 * Scratch to reveal prizes! Uses theme colors.
 */

import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { playClick, playPop, playVictory, playCoin } from '../services/soundService';
import { addCoins, getCoins } from '../services/dailyChallengesService';

interface ScratchCard {
    id: number;
    prize: number;
    emoji: string;
    revealed: boolean;
}

const CARD_PRIZES = [
    { prize: 5, emoji: '🪙', weight: 30 },
    { prize: 10, emoji: '💰', weight: 25 },
    { prize: 25, emoji: '💎', weight: 20 },
    { prize: 50, emoji: '🏆', weight: 15 },
    { prize: 100, emoji: '👑', weight: 8 },
    { prize: 500, emoji: '🌟', weight: 2 },
];

const CARD_COST = 10;

const ScratchCardGame: React.FC = () => {
    const [coins, setCoins] = useState(getCoins());
    const [cards, setCards] = useState<ScratchCard[]>([]);
    const [selectedCard, setSelectedCard] = useState<ScratchCard | null>(null);
    const [isScratching, setIsScratching] = useState(false);
    const [showResult, setShowResult] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Generate random prize based on weights
    const getRandomPrize = () => {
        const totalWeight = CARD_PRIZES.reduce((sum, p) => sum + p.weight, 0);
        let random = Math.random() * totalWeight;

        for (const prize of CARD_PRIZES) {
            random -= prize.weight;
            if (random <= 0) return prize;
        }
        return CARD_PRIZES[0];
    };

    // Generate new cards
    const generateCards = () => {
        playClick();
        const newCards: ScratchCard[] = Array.from({ length: 6 }, (_, i) => {
            const { prize, emoji } = getRandomPrize();
            return {
                id: i,
                prize,
                emoji,
                revealed: false,
            };
        });
        setCards(newCards);
        setCoins(getCoins());
    };

    useEffect(() => {
        generateCards();
    }, []);

    // Buy and select a card
    const buyCard = (card: ScratchCard) => {
        if (coins < CARD_COST || card.revealed) return;

        playClick();
        const newCoins = coins - CARD_COST;
        localStorage.setItem('total-coins', newCoins.toString());
        setCoins(newCoins);
        setSelectedCard(card);
        // Wait for canvas to mount
        setTimeout(() => initCanvas(), 100);
    };

    // Initialize scratch canvas
    const initCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Use theme-based gradient
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, 'hsl(var(--primary))');
        gradient.addColorStop(0.5, 'hsl(var(--accent))');
        gradient.addColorStop(1, 'hsl(var(--primary))');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Add scratchy texture
        for (let i = 0; i < 500; i++) {
            ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.3})`;
            ctx.fillRect(
                Math.random() * canvas.width,
                Math.random() * canvas.height,
                Math.random() * 4 + 1,
                Math.random() * 4 + 1
            );
        }

        // Add text
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = 'bold 20px Tajawal, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('👆 احك هنا! 👆', canvas.width / 2, canvas.height / 2);
    };

    // Handle scratching
    const scratch = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas || !selectedCard) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (!isScratching) playPop();
        setIsScratching(true);

        const rect = canvas.getBoundingClientRect();
        let x, y;

        if ('touches' in e) {
            x = e.touches[0].clientX - rect.left;
            y = e.touches[0].clientY - rect.top;
        } else {
            x = e.clientX - rect.left;
            y = e.clientY - rect.top;
        }

        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, 30, 0, Math.PI * 2);
        ctx.fill();

        // Check scratch percentage
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let transparent = 0;
        for (let i = 3; i < imageData.data.length; i += 4) {
            if (imageData.data[i] === 0) transparent++;
        }
        const percentage = (transparent / (imageData.data.length / 4)) * 100;

        if (percentage > 40 && !showResult) {
            revealCard();
        }
    };

    // Reveal the card
    const revealCard = () => {
        if (!selectedCard || showResult) return;

        setShowResult(true);
        playVictory();
        playCoin();

        // Add prize to coins
        addCoins(selectedCard.prize);
        setCoins(getCoins() + selectedCard.prize);

        // Mark card as revealed
        setCards(cards.map(c =>
            c.id === selectedCard.id ? { ...c, revealed: true } : c
        ));
    };

    // Close result and go back
    const closeResult = () => {
        setShowResult(false);
        setSelectedCard(null);
        setIsScratching(false);
        setCoins(getCoins());
    };

    return (
        <div className="min-h-screen bg-background pb-24">
            <header className="sticky top-0 z-40 bg-card/95 backdrop-blur border-b-4 border-border p-4">
                <div className="flex items-center justify-between max-w-md mx-auto">
                    <Link to="/" className="btn-icon" onClick={() => playClick()}>←</Link>
                    <h1 className="text-xl font-bold text-gradient">🎫 بطاقات الحظ</h1>
                    <div className="bg-gradient-to-r from-yellow-400 to-amber-500 px-3 py-1.5 rounded-full font-bold text-sm flex items-center gap-1">
                        <span>💰</span>
                        <span className="text-amber-900">{coins.toLocaleString()}</span>
                    </div>
                </div>
            </header>

            {!selectedCard ? (
                <main className="max-w-md mx-auto p-4">
                    <div className="card-cartoon p-4 mb-6 text-center">
                        <p className="text-muted-foreground">اختر بطاقة واحكها لتكشف جائزتك!</p>
                        <p className="text-primary font-bold mt-1">سعر البطاقة: {CARD_COST} 🪙</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {cards.map(card => (
                            <button
                                key={card.id}
                                onClick={() => buyCard(card)}
                                disabled={card.revealed || coins < CARD_COST}
                                className={`aspect-[3/4] rounded-2xl border-4 transition-all ${card.revealed
                                    ? 'bg-muted border-muted-foreground/30 opacity-50'
                                    : coins < CARD_COST
                                        ? 'bg-muted border-muted-foreground/30 opacity-50'
                                        : 'bg-gradient-to-br from-primary to-accent border-primary/50 hover:scale-105 cursor-pointer shadow-lg shadow-primary/20'
                                    }`}
                            >
                                {card.revealed ? (
                                    <div className="flex flex-col items-center justify-center h-full">
                                        <span className="text-4xl">{card.emoji}</span>
                                        <span className="font-bold text-foreground">{card.prize} 🪙</span>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-white">
                                        <span className="text-5xl">🎫</span>
                                        <span className="text-sm font-bold mt-2">اضغط للشراء</span>
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={generateCards}
                        className="mt-6 w-full py-3 btn-secondary"
                    >
                        🔄 بطاقات جديدة
                    </button>
                </main>
            ) : (
                <main className="max-w-md mx-auto p-4 flex flex-col items-center">
                    <p className="text-foreground mb-4 text-center font-bold">احك البطاقة لتكشف جائزتك!</p>

                    <div className="relative w-72 h-96 rounded-2xl overflow-hidden shadow-2xl border-4 border-primary/30">
                        {/* Prize underneath */}
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 flex flex-col items-center justify-center">
                            <span className="text-8xl mb-4">{selectedCard.emoji}</span>
                            <span className="text-4xl font-black text-primary">{selectedCard.prize}</span>
                            <span className="text-xl text-foreground">عملة 🪙</span>
                        </div>

                        {/* Scratch layer */}
                        <canvas
                            ref={canvasRef}
                            width={288}
                            height={384}
                            onMouseMove={isScratching ? scratch : undefined}
                            onMouseDown={(e) => { setIsScratching(true); scratch(e); }}
                            onMouseUp={() => setIsScratching(false)}
                            onMouseLeave={() => setIsScratching(false)}
                            onTouchMove={scratch}
                            onTouchStart={(e) => { setIsScratching(true); scratch(e); }}
                            onTouchEnd={() => setIsScratching(false)}
                            className="absolute inset-0 cursor-pointer"
                            style={{ touchAction: 'none' }}
                        />
                    </div>

                    <button
                        onClick={revealCard}
                        className="mt-6 btn-secondary px-8 py-3"
                    >
                        👁️ اكشف الآن
                    </button>
                </main>
            )}

            {/* Result Modal */}
            {showResult && selectedCard && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                    <div className="card-cartoon p-8 max-w-sm w-full text-center animate-pop-in bg-gradient-to-br from-primary/10 to-accent/10">
                        <div className="text-8xl mb-4 animate-bounce">{selectedCard.emoji}</div>
                        <h2 className="text-3xl font-black text-primary mb-2">🎉 مبروك!</h2>
                        <p className="text-muted-foreground mb-4">لقد ربحت</p>
                        <div className="text-6xl font-black text-gradient mb-6">
                            {selectedCard.prize} 🪙
                        </div>
                        <button
                            onClick={closeResult}
                            className="w-full py-4 btn-primary text-xl"
                        >
                            ✓ رائع!
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ScratchCardGame;
