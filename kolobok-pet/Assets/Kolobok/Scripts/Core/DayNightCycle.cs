using UnityEngine;

namespace Kolobok.Core
{
    /// <summary>Суточный цикл: солнце крутится, освещение и цвет меняются, влияет на сон и настроение.</summary>
    public class DayNightCycle : MonoBehaviour
    {
        [Tooltip("Длительность полных суток в минутах реального времени.")]
        public float dayLengthMinutes = 12f;

        public Light sun;
        public float DayFraction { get; private set; } // 0..1, 0 = полночь

        float NightFactor => DayFraction < 0.25f || DayFraction > 0.75f ? 1f : 0f;

        void Update()
        {
            DayFraction = Mathf.Repeat(Time.time / (dayLengthMinutes * 60f), 1f);
            if (sun == null) return;

            float angle = DayFraction * 360f - 90f;
            sun.transform.rotation = Quaternion.Euler(angle, 30f, 0f);

            bool day = DayFraction > 0.2f && DayFraction < 0.8f;
            sun.intensity = day ? 1.1f : 0.25f;
            RenderSettings.ambientLight = day
                ? new Color(0.85f, 0.85f, 0.9f)
                : new Color(0.25f, 0.25f, 0.4f);
        }

        public bool IsNight() => NightFactor > 0.5f;
    }
}
