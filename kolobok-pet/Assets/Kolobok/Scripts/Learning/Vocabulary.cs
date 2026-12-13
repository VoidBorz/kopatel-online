using System;
using System.Collections.Generic;
using UnityEngine;

namespace Kolobok.Learning
{
    /// <summary>
    /// Словарь питомца: услышанные слова и их ассоциации с потребностями/действиями.
    /// Начальный словарь пуст. Обучение по событиям: слово закрепляется за тем,
    /// какая потребность была самой актуальной в момент произнесения.
    /// </summary>
    [Serializable]
    public class WordEntry
    {
        public string word;
        public string concept;      // голод | жажда | сон | чистота | игра | ласка | лекарство
        public int repetitions;     // сколько раз услышано в подходящем контексте
        public bool learned;        // закреплено после N повторений
    }

    public class Vocabulary : MonoBehaviour
    {
        [Tooltip("Сколько раз нужно услышать слово в контексте, чтобы питомец его «понял».")]
        public int repetitionsToLearn = 3;

        public List<WordEntry> words = new List<WordEntry>();

        public event Action<string, bool> OnWordLearned; // слово, закреплено ли окончательно
        public event Action<string> OnCommandExecuted;

        static readonly string[] KnownConcepts =
            { "голод", "жажда", "сон", "чистота", "игра", "ласка", "лекарство" };

        public int KnownCount => words.FindAll(w => w.learned).Count;

        /// <summary>
        /// Игрок сказал фразу. Питомец соотносит слова с текущим контекстом
        /// (самая актуальная потребность) и запоминает ассоциации.
        /// Возвращает распознанную команду или null.
        /// </summary>
        public string Hear(string phrase, string currentTopNeed)
        {
            if (string.IsNullOrWhiteSpace(phrase)) return null;
            string executed = null;

            foreach (var raw in phrase.ToLowerInvariant().Split(new[] { ' ', ',', '.', '!', '?' },
                StringSplitOptions.RemoveEmptyEntries))
            {
                string word = raw.Trim();
                if (word.Length == 0) continue;

                var entry = words.Find(w => w.word == word);
                bool isNew = entry == null;
                if (isNew) entry = new WordEntry { word = word, concept = currentTopNeed, repetitions = 1 };
                else if (entry.concept == currentTopNeed) entry.repetitions++;

                if (isNew) words.Add(entry);

                bool wasLearned = entry.learned;
                entry.learned = entry.repetitions >= repetitionsToLearn;
                if (entry.learned && !wasLearned) OnWordLearned?.Invoke(word, true);

                if (entry.learned && Array.IndexOf(KnownConcepts, entry.concept) >= 0)
                {
                    executed = entry.concept;
                }
            }

            if (executed != null) OnCommandExecuted?.Invoke(executed);
            return executed;
        }

        /// <summary>Питомец реагирует на понятие: возвращает слово-команду, если оно известно.</summary>
        public string CommandFor(string concept)
        {
            var entry = words.Find(w => w.learned && w.concept == concept);
            return entry != null ? entry.word : null;
        }
    }
}
