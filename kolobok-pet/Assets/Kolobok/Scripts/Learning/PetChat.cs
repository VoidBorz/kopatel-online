using UnityEngine;

namespace Kolobok.Learning
{
    /// <summary>
    /// Чат с питомцем: игрок вводит фразу, Vocabulary учит слова,
    /// мозг выполняет известные команды, OnlineTeacher (если включён) даёт подсказку.
    /// </summary>
    public class PetChat : MonoBehaviour
    {
        public Vocabulary vocabulary;
        public Kolobok.Pet.KolobokBrain brain;
        public Kolobok.Pet.KolobokController controller;
        public Core.NeedsSystem needs;
        public OnlineTeacher teacher;

        public string LastPetReply { get; private set; }
        public event System.Action<string> OnPetSpoke;

        /// <summary>Игрок нажал «Сказать».</summary>
        public void PlayerSaid(string phrase)
        {
            if (string.IsNullOrWhiteSpace(phrase)) return;

            string topNeed = needs != null ? needs.MostUrgentNeed() : "игра";
            string command = vocabulary != null ? vocabulary.Hear(phrase, topNeed) : null;

            if (command != null)
            {
                ExecuteCommand(command);
                Say("Так! " + command + "!");
            }
            else
            {
                // Слово ещё не выучено — питомец «прислушивается», иногда подсказывает онлайн-учитель.
                if (teacher != null)
                {
                    teacher.RequestHint(topNeed, vocabulary != null ? vocabulary.KnownCount : 0,
                        hint => { if (hint != null) Say(hint); });
                }
                Say("…? (питомец слушает)");
            }
        }

        void ExecuteCommand(string concept)
        {
            if (brain != null) brain.HintCommand(concept);
            switch (concept)
            {
                case "голод": controller?.GoEat(); break;
                case "жажда": controller?.GoDrink(); break;
                case "сон": controller?.GoSleep(); break;
                case "чистота": controller?.GoWash(); break;
                case "игра": controller?.Play(); break;
                case "ласка": controller?.EnjoyPetting(); break;
                case "лекарство": needs?.TakeMedicine(); break;
            }
        }

        public void Say(string text)
        {
            LastPetReply = text;
            OnPetSpoke?.Invoke(text);
        }
    }
}
