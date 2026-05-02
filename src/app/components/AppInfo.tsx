import { useNavigate } from "react-router";
import { X, Zap, Target, Award } from "lucide-react";

export default function AppInfo() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#121212] p-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">앱 정보</h1>
          <button onClick={() => navigate("/settings")} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-6">
          {/* 브랜드 타이틀 */}
          <div className="text-center py-8 bg-gradient-to-b from-[#1A1A1A] to-transparent rounded-2xl">
            <h2
              className="text-3xl font-bold mb-3"
              style={{
                color: "#FFB3B3",
                textShadow: "0 0 15px rgba(255, 0, 0, 0.6), 0 0 30px rgba(255, 0, 0, 0.4)"
              }}
            >
              Premath
            </h2>
            <p className="text-white text-base font-medium leading-relaxed px-4">
              나의 즐거움을 위해,<br />
              나의 성취로 깨우는<br />
              <span className="text-[#FF0000]">가장 힙한 학습 에너지</span>
            </p>
          </div>

          {/* 서비스 정의 */}
          <div className="bg-[#1A1A1A] rounded-2xl border-2 border-[#2C2C2C] p-6">
            <h3 className="text-white font-bold text-lg mb-3">서비스 정의</h3>
            <p className="text-gray-300 leading-relaxed text-sm">
              <span className="font-bold text-white">Premath</span>는 기존 습관과의 결합과 프리맥 원리에 기반해 <span className="font-bold text-white">'자발적 수학 학습'</span>을
              이끌어내는 <span className="font-bold text-white">자기주도 습관 형성 솔루션</span>입니다.
            </p>
            <p className="text-gray-300 leading-relaxed text-sm mt-3">
              단순히 앱을 잠그는 '통제'에서 벗어나, 학생이 스스로 선택한 학습 퀘스트를 완료하고 원하는 보상(유튜브 시청 등)을 얻는
              <span className="font-bold text-white"> '성취 기반 보상 시스템'</span>을 지향합니다.
            </p>
          </div>

          {/* 핵심 철학 */}
          <div className="bg-[#1A1A1A] rounded-2xl border-2 border-[#2C2C2C] p-6">
            <h3 className="text-white font-bold text-lg mb-4">핵심 철학</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-white font-semibold mb-2 text-sm">
                  • 습관의 연쇄 고리 (Habit Stacking)
                </h4>
                <p className="text-gray-400 text-sm leading-relaxed">
                  학습에 대한 순수한 의지에만 의존하지 않고, 학생들이 매일 반복하는 기존의 모바일 습관 사이에
                  학습 단계를 자연스럽게 배치하여 거부감을 최소화합니다.
                </p>
              </div>

              <div>
                <h4 className="text-white font-semibold mb-2 text-sm">
                  • 프리맥 원리 (Premack Principle)의 실현
                </h4>
                <p className="text-gray-400 text-sm leading-relaxed">
                  '수학 문제 풀이'라는 낮은 빈도의 행동을 수행하면, '유튜브 시청'이라는 높은 빈도의 즐거운 행동을
                  보상으로 제공하여 학습 동기를 강력하게 강화합니다.
                </p>
              </div>

              <div>
                <h4 className="text-white font-semibold mb-2 text-sm">
                  • 자기 결정성 (Self-Determination)
                </h4>
                <p className="text-gray-400 text-sm leading-relaxed">
                  시스템의 강요가 아닌, 학생 본인이 직접 설정한 학습 계약서와 퀘스트를 통해
                  '결국 내 힘으로 해냈다'는 유능감을 경험하게 합니다.
                </p>
              </div>
            </div>
          </div>

          {/* 주요 기능 */}
          <div className="bg-[#1A1A1A] rounded-2xl border-2 border-[#2C2C2C] p-6">
            <h3 className="text-white font-bold text-lg mb-4">주요 기능</h3>
            <div className="space-y-4">
              <div className="flex gap-3">
                <Zap className="text-[#FF0000] flex-shrink-0 mt-1" size={20} />
                <div>
                  <h4 className="text-white font-bold mb-1 text-sm">유티(UTI) 각성 퀘스트</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    학습량에 따라 캐릭터가 점진적으로 잠에서 깨어나는 시각적 시스템을 통해,
                    공부를 지루한 노동이 아닌 캐릭터를 깨우는 게임 퀘스트로 인식하게 합니다.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Target className="text-white flex-shrink-0 mt-1" size={20} />
                <div>
                  <h4 className="text-white font-bold mb-1 text-sm">학년 및 단원 맞춤형 학습 계약서</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    중학교 1, 2, 3학년별 세부 단원을 선택하고 학습 목표를 설정하여,
                    본인 수준에 맞는 구체적인 학습 범위를 스스로 결정하게 합니다.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-5 h-5 flex-shrink-0 mt-1 bg-[#FF0000] rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">%</span>
                </div>
                <div>
                  <h4 className="text-white font-bold mb-1 text-sm">동적 목표 설정 장치</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    블랙 배경에 강렬한 레드 네온 디자인이 적용된 인터페이스를 통해 일일 학습 목표를 직관적으로 설정하고,
                    목표 달성 시 100% 충전 게이지를 시각적으로 확인합니다.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <Award className="text-white flex-shrink-0 mt-1" size={20} />
                <div>
                  <h4 className="text-white font-bold mb-1 text-sm">조건부 보상 게이트웨이</h4>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    설정된 학습 퀘스트를 완수하여 '충전율 100%'를 달성한 경우에만
                    '유튜브 보러가기' 버튼이 활성화되어, 확실한 보상 경험을 제공합니다.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 버전 정보 */}
          <div className="bg-[#1A1A1A] rounded-2xl border-2 border-[#2C2C2C] p-6">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">버전 정보</span>
              <span className="text-white font-bold">v1.2.0 (Latest)</span>
            </div>
          </div>

          {/* 저작권 */}
          <p className="text-center text-gray-500 text-sm py-4">
            © 2026 Premath. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
