import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Flame } from "lucide-react";
import confetti from "canvas-confetti";

const YOUTUBE_URL = "https://www.youtube.com/";

interface SuccessScreenProps {
  streak: number;
}

export default function SuccessScreen({ streak }: SuccessScreenProps) {
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    // Confetti 효과
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      });
    }, 250);

    // 카운트다운 후 유튜브로 이동 (React Strict Mode에서 interval이 cleanup되면 이동이 안 될 수 있어 timeout 체인 사용)
    const t1 = window.setTimeout(() => setCountdown(2), 1000);
    const t2 = window.setTimeout(() => setCountdown(1), 2000);
    const t3 = window.setTimeout(() => {
      setCountdown(0);
      window.location.assign(YOUTUBE_URL);
    }, 3000);

    return () => {
      clearInterval(interval);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-[#121212] flex items-center justify-center z-50 p-6">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.6 }}
        className="flex w-full max-w-md flex-col items-center text-center"
      >
        {/* 유튜브 캐릭터 */}
        <motion.div
          initial={{ y: 50 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="mb-8"
        >
          <div className="w-48 h-48 mx-auto relative">
            <img
              src="/src/imports/image-16.png"
              alt="성공 유튜브 캐릭터"
              className="w-full h-full object-contain"
              style={{
                filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.3))",
              }}
            />

            {/* 반짝이는 이펙트 */}
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute"
                style={{
                  left: "50%",
                  top: "50%",
                  transform: `rotate(${i * 45}deg) translateX(80px)`,
                }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0.5, 1.5, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.1,
                }}
              >
                <Sparkles className={i % 2 === 0 ? "text-[#FF0000]" : "text-white"} size={24} />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* 성공 메시지 */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex w-full max-w-lg flex-col items-center space-y-4"
        >
          <h1 className="text-center text-4xl font-bold text-white mb-2">
            🎉 충전이 완료됐어요 🎉
          </h1>

          <div className="flex items-center justify-center gap-2 text-2xl">
            <Flame className="text-[#FF0000]" size={32} />
            <span className="text-white font-bold">
              연속 학습 {streak}일 달성!
            </span>
            <Flame className="text-[#FF0000]" size={32} />
          </div>

          <p className="text-center text-gray-400 text-lg mt-2">유튜브로 이동합니다...</p>

          <div className="mt-6 flex w-full justify-center">
            <motion.div
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[#FF0000] text-6xl font-bold text-white"
              animate={{
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
              }}
              style={{
                boxShadow: "0 0 30px rgba(255, 0, 0, 0.8), 0 0 60px rgba(255, 0, 0, 0.5)",
              }}
            >
              {countdown}
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
