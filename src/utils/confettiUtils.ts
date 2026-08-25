import confetti from 'canvas-confetti';

/**
 * Spectacular fireworks and confetti animation triggered when reaching a 7-day streak milestone
 */
export const trigger7DayMilestoneFireworks = () => {
  const duration = 3.5 * 1000;
  const animationEnd = Date.now() + duration;
  const colors = ['#FF9933', '#138808', '#FFD700', '#FF4338', '#3B82F6', '#EC4899'];

  // Initial big burst from the center
  confetti({
    particleCount: 100,
    spread: 100,
    origin: { y: 0.6 },
    colors,
    disableForReducedMotion: true,
  });

  // Continuous firework bursts from alternate sides
  const interval: any = setInterval(() => {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = Math.floor(60 * (timeLeft / duration));

    // Left cannon
    confetti({
      startVelocity: 35,
      spread: 360,
      ticks: 75,
      origin: {
        x: Math.random() * 0.2 + 0.1,
        y: Math.random() * 0.4 + 0.2,
      },
      particleCount,
      colors,
      shapes: ['star', 'circle'],
      scalar: 1.2,
    });

    // Right cannon
    confetti({
      startVelocity: 35,
      spread: 360,
      ticks: 75,
      origin: {
        x: Math.random() * 0.2 + 0.7,
        y: Math.random() * 0.4 + 0.2,
      },
      particleCount,
      colors,
      shapes: ['star', 'circle'],
      scalar: 1.2,
    });
  }, 300);
};

export const triggerQuickConfetti = () => {
  confetti({
    particleCount: 50,
    spread: 60,
    origin: { y: 0.7 },
    colors: ['#FF9933', '#10B981', '#F59E0B'],
  });
};
