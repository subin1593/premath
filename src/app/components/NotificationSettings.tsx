import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { X, Zap } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { userStorageGet, userStorageSet } from "../../lib/user-scoped-storage";

export default function NotificationSettings() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [dailyReminder, setDailyReminder] = useState(false);
  const [streakAlert, setStreakAlert] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [reminderTime, setReminderTime] = useState("20:00");

  useEffect(() => {
    if (!user) return;
    const uid = user.id;
    const savedDaily = userStorageGet(uid, "notif_daily") === "true";
    const savedStreak = userStorageGet(uid, "notif_streak") === "true";
    const savedMarketing = userStorageGet(uid, "notif_marketing") === "true";
    const savedTime = userStorageGet(uid, "notif_time") || "20:00";

    setDailyReminder(savedDaily);
    setStreakAlert(savedStreak);
    setMarketing(savedMarketing);
    setReminderTime(savedTime);
  }, [user]);

  const handleToggle = (type: string, value: boolean) => {
    if (!user) return;
    userStorageSet(user.id, `notif_${type}`, value.toString());

    switch (type) {
      case "daily":
        setDailyReminder(value);
        break;
      case "streak":
        setStreakAlert(value);
        break;
      case "marketing":
        setMarketing(value);
        break;
    }
  };

  const handleTimeChange = (time: string) => {
    setReminderTime(time);
    if (user) userStorageSet(user.id, "notif_time", time);
  };

  const ToggleSwitch = ({ enabled, onToggle }: { enabled: boolean; onToggle: (value: boolean) => void }) => (
    <button
      onClick={() => onToggle(!enabled)}
      className={`relative w-14 h-8 rounded-full transition-all ${
        enabled ? "bg-[#FF0000]" : "bg-[#2C2C2C]"
      }`}
      style={enabled ? {
        boxShadow: "0 0 15px rgba(255, 0, 0, 0.6)"
      } : {}}
    >
      <div
        className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all flex items-center justify-center ${
          enabled ? "right-1" : "left-1"
        }`}
      >
        {enabled && <Zap size={14} className="text-[#FF0000]" />}
      </div>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#121212] p-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">알림 설정</h1>
          <button onClick={() => navigate("/settings")} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="bg-[#1A1A1A] rounded-2xl border-2 border-[#2C2C2C] overflow-hidden">
          <div className="p-5 border-b border-[#2C2C2C]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex-1">
                <h3 className="text-white font-semibold mb-1">일일 학습 알림</h3>
                <p className="text-gray-400 text-sm">매일 설정한 시간에 학습을 시작하도록 알려드려요</p>
              </div>
              <ToggleSwitch enabled={dailyReminder} onToggle={(value) => handleToggle("daily", value)} />
            </div>
            {dailyReminder && (
              <div className="mt-3 pt-3 border-t border-[#2C2C2C]">
                <label className="text-gray-400 text-sm mb-2 block">알림 시간</label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="bg-[#2C2C2C] text-[#FF0000] font-bold text-lg px-4 py-2 rounded-lg border-2 border-[#2C2C2C] focus:border-white focus:outline-none w-full"
                />
              </div>
            )}
          </div>

          <div className="p-5 border-b border-[#2C2C2C] flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold mb-1">연속 학습 알림</h3>
              <p className="text-gray-400 text-sm">연속 학습 기록이 끊길 위험이 있을 때 알려드려요</p>
            </div>
            <ToggleSwitch enabled={streakAlert} onToggle={(value) => handleToggle("streak", value)} />
          </div>

          <div className="p-5 flex items-center justify-between">
            <div>
              <h3 className="text-white font-semibold mb-1">이벤트 및 홍보 알림</h3>
              <p className="text-gray-400 text-sm">Premath의 새로운 소식과 이벤트를 받아보세요</p>
            </div>
            <ToggleSwitch enabled={marketing} onToggle={(value) => handleToggle("marketing", value)} />
          </div>
        </div>

        <p className="text-gray-500 text-sm text-center mt-6">
          알림은 앱 사용 경험을 향상시키기 위해 제공됩니다
        </p>
      </div>
    </div>
  );
}
