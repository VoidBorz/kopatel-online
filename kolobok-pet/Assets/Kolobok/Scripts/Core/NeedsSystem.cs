using System;
using UnityEngine;

namespace Kolobok.Core
{
    /// <summary>
    /// Все потребности питомца в диапазоне 0..1 (1 — хорошо, 0 — критично).
    /// Голод/жажда/сон/чистота падают со временем; здоровье и настроение — производные.
    /// </summary>
    public class NeedsSystem : MonoBehaviour
    {
        [Header("Потребности 0..1")]
        [Range(0f, 1f)] public float hunger = 0.8f;      // 1 = сыт
        [Range(0f, 1f)] public float thirst = 0.8f;      // 1 = напился
        [Range(0f, 1f)] public float energy = 0.8f;      // 1 = выспался
        [Range(0f, 1f)] public float cleanliness = 1f;   // 1 = чистый
        [Range(0f, 1f)] public float health = 1f;
        [Range(0f, 1f)] public float mood = 0.7f;
        [Range(0f, 1f)] public float fun = 0.7f;         // обратная сторона скуки
        [Range(0f, 1f)] public float affection = 0.7f;   // привязанность/ласка

        [Header("Скорости снижения в час игрового времени")]
        public float hungerDecayPerHour = 0.06f;
        public float thirstDecayPerHour = 0.08f;
        public float energyDecayPerHour = 0.05f;
        public float cleanlinessDecayPerHour = 0.02f;
        public float funDecayPerHour = 0.07f;
        public float affectionDecayPerHour = 0.04f;

        [Header("Пороги")]
        [Tooltip("Ниже этого значения потребность считается критичной: питомец болеет, здоровье падает.")]
        public float criticalThreshold = 0.2f;
        [Tooltip("Предупреждение игроку (жёлтый экран/HUD).")]
        public float warningThreshold = 0.35f;

        /// <summary>Вызывается после любого изменения показателей.</summary>
        public event Action OnNeedsChanged;
        /// <summary>Вызывается, когда показатель переходит в критичную зону.</summary>
        public event Action<string> OnCritical;

        float _lastWarningTime;
        const float WarningInterval = 30f;

        public float GameHoursPerSecond
        {
            get => GameClock.GameHoursPerSecond;
            set => GameClock.GameHoursPerSecond = value;
        }

        public bool IsSick { get; private set; }
        public bool IsWeakened { get; private set; }

        public string MostUrgentNeed()
        {
            string[] names = { "голод", "жажда", "сон", "чистота", "игра", "ласка" };
            float[] vals = { hunger, thirst, energy, cleanliness, fun, affection };
            int worst = 0;
            for (int i = 1; i < vals.Length; i++) if (vals[i] < vals[worst]) worst = i;
            return names[worst];
        }

        void Update()
        {
            TickGame(Time.deltaTime);
        }

        /// <summary>Игровой тик. gameHoursPerSecond переводит реальное время в игровое.</summary>
        public void TickGame(float deltaTime)
        {
            float gameHours = deltaTime * GameHoursPerSecond;
            hunger = Mathf.Max(0f, hunger - hungerDecayPerHour * gameHours);
            thirst = Mathf.Max(0f, thirst - thirstDecayPerHour * gameHours);
            energy = Mathf.Max(0f, energy - energyDecayPerHour * gameHours);
            cleanliness = Mathf.Max(0f, cleanliness - cleanlinessDecayPerHour * gameHours);
            fun = Mathf.Max(0f, fun - funDecayPerHour * gameHours);
            affection = Mathf.Max(0f, affection - affectionDecayPerHour * gameHours);

            UpdateDerived(deltaTime * GameHoursPerSecond);
            OnNeedsChanged?.Invoke();
        }

        void UpdateDerived(float gameHours)
        {
            bool starving = hunger < criticalThreshold || thirst < criticalThreshold;
            IsSick = starving || cleanliness < criticalThreshold * 0.5f;
            IsWeakened = health < criticalThreshold;

            if (IsSick)
            {
                health = Mathf.Max(0f, health - 0.02f * gameHours);
                mood = Mathf.Max(0f, mood - 0.03f * gameHours);
            }
            else
            {
                health = Mathf.Min(1f, health + 0.01f * gameHours);
            }

            float targetMood = 1f;
            if (hunger < warningThreshold) targetMood -= 0.3f;
            if (thirst < warningThreshold) targetMood -= 0.3f;
            if (energy < warningThreshold) targetMood -= 0.2f;
            if (cleanliness < warningThreshold) targetMood -= 0.1f;
            if (fun < warningThreshold) targetMood -= 0.15f;
            if (affection < warningThreshold) targetMood -= 0.15f;
            mood = Mathf.MoveTowards(mood, targetMood, 0.02f * gameHours);

            WarnIfNeeded();
        }

        void WarnIfNeeded()
        {
            if (Time.time - _lastWarningTime < WarningInterval) return;
            if (hunger < warningThreshold) { OnCritical?.Invoke("голод"); _lastWarningTime = Time.time; }
            else if (thirst < warningThreshold) { OnCritical?.Invoke("жажда"); _lastWarningTime = Time.time; }
            else if (energy < warningThreshold) { OnCritical?.Invoke("усталость"); _lastWarningTime = Time.time; }
            else if (health < warningThreshold) { OnCritical?.Invoke("здоровье"); _lastWarningTime = Time.time; }
        }

        /// <summary>
        /// Офлайн-прогресс: realHours — сколько часов реально прошло (ограничение MaxOfflineHours).
        /// Питомец «проживает» отсутствие, но не умирает мгновенно: минимум 0.15 по витальным нуждам.
        /// </summary>
        public void TickRealtime(float realHours)
        {
            const float MaxOfflineHours = 72f;
            realHours = Mathf.Clamp(realHours, 0f, MaxOfflineHours);

            hunger = DecayOffline(hunger, hungerDecayPerHour * realHours, floor: 0.15f);
            thirst = DecayOffline(thirst, thirstDecayPerHour * realHours, floor: 0.15f);
            energy = DecayOffline(energy, energyDecayPerHour * realHours, floor: 0.1f);
            fun = DecayOffline(fun, funDecayPerHour * realHours, floor: 0.1f);
            affection = DecayOffline(affection, affectionDecayPerHour * realHours, floor: 0.1f);
            cleanliness = DecayOffline(cleanliness, cleanlinessDecayPerHour * realHours, floor: 0.2f);

            if (hunger < criticalThreshold || thirst < criticalThreshold)
                health = Mathf.Max(0.3f, health - 0.1f);
            mood = Mathf.Max(0.2f, mood - 0.05f * (realHours / 6f));

            UpdateDerived(0f);
            OnNeedsChanged?.Invoke();
        }

        static float DecayOffline(float value, float amount, float floor)
        {
            return Mathf.Max(floor, value - amount);
        }

        // ===== Действия игрока / питомца =====

        public void Feed(float amount) { hunger = Mathf.Min(1f, hunger + amount); OnNeedsChanged?.Invoke(); }
        public void Drink(float amount) { thirst = Mathf.Min(1f, thirst + amount); OnNeedsChanged?.Invoke(); }
        public void Rest(float amount) { energy = Mathf.Min(1f, energy + amount); OnNeedsChanged?.Invoke(); }
        public void Wash() { cleanliness = 1f; mood = Mathf.Min(1f, mood + 0.05f); OnNeedsChanged?.Invoke(); }
        public void Play(float amount) { fun = Mathf.Min(1f, fun + amount); mood = Mathf.Min(1f, mood + amount * 0.5f); OnNeedsChanged?.Invoke(); }
        public void Pet_(float amount) { affection = Mathf.Min(1f, affection + amount); mood = Mathf.Min(1f, mood + amount * 0.4f); OnNeedsChanged?.Invoke(); }
        public void TakeMedicine() { health = Mathf.Min(1f, health + 0.4f); IsSick = false; OnNeedsChanged?.Invoke(); }
    }
}
