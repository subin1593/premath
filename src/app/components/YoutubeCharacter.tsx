import { motion } from "motion/react";
import { Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface YoutubeCharacterProps {
  willpower: number;
  streak?: number;
}

export default function YoutubeCharacter({ willpower, streak = 0 }: YoutubeCharacterProps) {
  const getCharacterState = () => {
    if (willpower >= 100) return "active";
    if (willpower >= 50) return "awake";
    return "sleep";
  };

  const state = getCharacterState();

  const messages = {
    sleep: [
      "고양이가 깊은 잠에 빠졌어요... 💤",
      "졸려요... 공부 에너지가 필요해요!",
      "문제를 풀어 에너지를 보내주세요!",
      "Zzz... 일어나려면 문제를 풀어야 해요",
    ],
    awake: [
      "고양이가 눈을 떴어요! 👀",
      "조금만 더 하면 완전히 깰 수 있어요!",
      "에너지가 느껴져요! 계속해주세요!",
      "거의 다 왔어요! 힘내세요!",
    ],
    active: [
      "완전히 깨어났어요! 🎉",
      "성공! 이제 자유시간이에요!",
      "완벽해요! 유튜브 보러 갈까요?",
      "대단해요! 목표를 달성했어요!",
    ],
  };

  const handleCharacterClick = () => {
    const randomMessage = messages[state][Math.floor(Math.random() * messages[state].length)];
    toast(randomMessage, {
      duration: 2000,
    });
  };

  const hasSpecialCostume = streak >= 5;

  const getCatImage = () => {
    if (state === "active") return "/src/imports/image-16.png";
    if (state === "awake") return "/src/imports/image-15.png";
    return "/src/imports/image-14.png";
  };

  return (
    <motion.div
      className="relative cursor-pointer select-none"
      onClick={handleCharacterClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {/* 배경 충전 스테이션 */}
      <div className="absolute inset-0 -z-10 flex items-center justify-center">
        <motion.div
          className="w-48 h-48 rounded-full"
          style={{
            background:
              state === "active"
                ? "radial-gradient(circle, rgba(255,0,0,0.15) 0%, transparent 70%)"
                : state === "awake"
                ? "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)"
                : "radial-gradient(circle, rgba(44,44,44,0.1) 0%, transparent 70%)",
          }}
          animate={{
            scale: state === "active" ? [1, 1.2, 1] : state === "awake" ? [1, 1.1, 1] : 1,
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* 고양이 캐릭터 */}
      <motion.div
        className="relative"
        animate={{
          y: state === "active" ? [0, -10, 0] : state === "awake" ? [0, -5, 0] : 0,
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-40 h-40 flex items-center justify-center"
        >
          <img
            src={getCatImage()}
            alt="유튜브 캐릭터"
            className="w-full h-full object-contain"
            style={{
              filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.2))",
            }}
          />
        </motion.div>

        {/* Sleep 상태: Zzz 애니메이션 */}
        {state === "sleep" && (
          <motion.div
            className="absolute -right-6 -top-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="text-gray-500 text-2xl font-bold">Zzz</div>
          </motion.div>
        )}

        {/* Awake 상태: 에너지 파티클 */}
        {state === "awake" && (
          <>
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute"
                style={{
                  left: `${30 + i * 20}%`,
                  top: `${20 + i * 15}%`,
                }}
                animate={{
                  y: [-10, -30],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.3,
                }}
              >
                <Sparkles size={16} className="text-white" />
              </motion.div>
            ))}
          </>
        )}

        {/* Active 상태: 화려한 이펙트 */}
        {state === "active" && (
          <>
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute left-1/2 top-1/2"
                style={{
                  transformOrigin: "center",
                }}
                animate={{
                  rotate: [0, 360],
                  scale: [1, 1.5, 1],
                  opacity: [0.8, 0, 0.8],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: i * 0.1,
                }}
              >
                <Zap
                  size={24}
                  className={i % 2 === 0 ? "text-[#FF0000]" : "text-white"}
                  style={{
                    transform: `rotate(${i * 60}deg) translateX(50px)`,
                  }}
                />
              </motion.div>
            ))}
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
