using UnityEngine;

namespace Kolobok.Pet
{
    /// <summary>
    /// Utility AI: каждый тик решения оценивает действия по потребностям и окружению,
    /// выбирает действие с максимальной полезностью (подход The Sims).
    /// Внешние события (команда игрока в чате) добавляют смещение к оценке.
    /// </summary>
    public class KolobokBrain : MonoBehaviour
    {
        public Data.PetInfo info;
        public KolobokController controller;
        public Core.NeedsSystem needs;
        public Learning.Vocabulary vocabulary;
        public World.RoomBuilder room;

        [Tooltip("Насколько ночной цикл повышает желание спать.")]
        public float nightSleepBias = 0.3f;

        float _nextDecision;
        string _commandHint;       // слово, названное игроком («спать», «играть»…)
        float _commandHintExpiry;

        /// <summary>Игрок назвал команду — питомец с высокой вероятностью выполнит её, если знает слово.</summary>
        public void HintCommand(string knownWord)
        {
            _commandHint = knownWord;
            _commandHintExpiry = Time.time + 10f;
        }

        void Update()
        {
            if (controller == null || needs == null) return;
            if (controller.Busy) return;
            if (Time.time < _nextDecision) return;
            _nextDecision = Time.time + (info != null ? info.decisionInterval : 0.5f);
            Decide();
        }

        void Decide()
        {
            float hintBias = 0f;
            string hint = null;
            if (Time.time < _commandHintExpiry && _commandHint != null)
            {
                hint = _commandHint;
                hintBias = info != null ? info.commandBias : 10f;
            }

            float eat = UtilityEat() + (hint == "голод" || hint == "есть" ? hintBias : 0f);
            float drink = UtilityDrink() + (hint == "жажда" || hint == "пить" ? hintBias : 0f);
            float sleep = UtilitySleep() + (hint == "сон" || hint == "спать" ? hintBias : 0f);
            float wash = UtilityWash() + (hint == "мыться" || hint == "мыть" ? hintBias : 0f);
            float play = UtilityPlay() + (hint == "играть" || hint == "игра" ? hintBias : 0f);
            float medic = UtilityMedicine() + (hint == "лекарство" ? hintBias : 0f);

            float best = Mathf.Max(eat, drink, sleep, wash, play, medic);
            if (best < 1.5f) return; // всё в порядке — сидим/бродим

            if (best == medic) { needs.TakeMedicine(); return; }
            if (best == eat) controller.GoEat();
            else if (best == drink) controller.GoDrink();
            else if (best == sleep) controller.GoSleep();
            else if (best == wash) controller.GoWash();
            else if (best == play) controller.Play();
        }

        bool BowlHasFood() => room != null && room.Bowl != null && room.Bowl.HasFood;

        float UtilityEat()
        {
            float u = CurvedNeed(needs.hunger);
            if (!BowlHasFood()) u *= 0.2f;
            if (needs.IsSick) u += 0.4f;
            return u;
        }

        float UtilityDrink()
        {
            float u = CurvedNeed(needs.thirst);
            if (room != null && room.Water != null && !room.Water.HasWater) u *= 0.2f;
            return u;
        }

        float UtilitySleep()
        {
            float u = CurvedNeed(needs.energy);
            if (room != null)
            {
                var cycle = FindObjectOfType<Core.DayNightCycle>();
                if (cycle != null && cycle.IsNight()) u += nightSleepBias;
            }
            return u;
        }

        float UtilityWash()
        {
            return CurvedNeed(needs.cleanliness) * (needs.cleanliness < 0.5f ? 1.2f : 0.6f);
        }

        float UtilityPlay()
        {
            return CurvedNeed(needs.fun);
        }

        float UtilityMedicine()
        {
            return needs.IsSick && needs.health < 0.4f ? 1.8f : 0f;
        }

        /// <summary>Чем ниже показатель, тем выше полезность действия (кривая в квадрате усиливает критичность).</summary>
        static float CurvedNeed(float value)
        {
            float deficit = 1f - value;
            return deficit * deficit * 4f;
        }
    }
}
