using System;
using System.IO;
using UnityEngine;

namespace Kolobok.Persistence
{
    [Serializable]
    public class NeedData
    {
        public float hunger, thirst, energy, cleanliness, health, mood, fun, affection;
    }

    [Serializable]
    public class WordData
    {
        public string word;
        public string concept;
        public int repetitions;
        public int learned;
    }

    [Serializable]
    public class SaveData
    {
        public int version = 1;
        public string savedAtUtc;          // для офлайн-прогресса
        public NeedData needs = new NeedData();
        public WordData[] words = new WordData[0];
        public int seeds;
        public int medicine;
        public float bowlPortions;
        public int plotCount;
        public int[] plotState;            // 0 пусто, 1 растёт, 2 спело
        public float[] plotGrowth;
        public int gameDay;
    }

    /// <summary>
    /// Сохранение/загрузка «мозга» питомца в JSON в Application.persistentDataPath.
    /// Автосохранение при выходе и сворачивании; при загрузке — офлайн-прогресс (до 72 часов).
    /// </summary>
    public class BrainPersistence : MonoBehaviour
    {
        public Kolobok.Pet.KolobokController controller;
        public Core.NeedsSystem needs;
        public Learning.Vocabulary vocabulary;
        public Learning.PetChat chat;
        public World.RoomBuilder room;
        public Core.DayNightCycle dayNight;

        public string SavePath => Path.Combine(Application.persistentDataPath, "kolobok_save.json");
        public bool Loaded { get; private set; }
        public event Action<string> OnStatus;

        void Start()
        {
            Load();
        }

        void OnApplicationQuit() => Save();

        void OnApplicationPause(bool paused)
        {
            if (paused) Save();
        }

        public void Save()
        {
            try
            {
                var data = new SaveData();
                data.savedAtUtc = DateTime.UtcNow.ToString("o");

                var n = new NeedData();
                if (needs != null)
                {
                    n.hunger = needs.hunger; n.thirst = needs.thirst; n.energy = needs.energy;
                    n.cleanliness = needs.cleanliness; n.health = needs.health; n.mood = needs.mood;
                    n.fun = needs.fun; n.affection = needs.affection;
                }
                data.needs = n;

                if (vocabulary != null)
                {
                    data.words = new WordData[vocabulary.words.Count];
                    for (int i = 0; i < vocabulary.words.Count; i++)
                    {
                        var w = vocabulary.words[i];
                        data.words[i] = new WordData
                        {
                            word = w.word, concept = w.concept,
                            repetitions = w.repetitions, learned = w.learned ? 1 : 0
                        };
                    }
                }

                if (room != null)
                {
                    if (room.Inventory != null) { data.seeds = room.Inventory.seeds; data.medicine = room.Inventory.medicine; }
                    if (room.Bowl != null) data.bowlPortions = room.Bowl.portions;
                    data.plotCount = room.Plots != null ? room.Plots.Length : 0;
                    data.plotState = new int[data.plotCount];
                    data.plotGrowth = new float[data.plotCount];
                    for (int i = 0; i < data.plotCount; i++)
                    {
                        var plot = room.Plots[i];
                        if (plot.IsEmpty) data.plotState[i] = 0;
                        else { data.plotState[i] = plot.Current.IsRipe ? 2 : 1; data.plotGrowth[i] = plot.Current.Growth; }
                    }
                }

                File.WriteAllText(SavePath, JsonUtility.ToJson(data, prettyPrint: true));
                OnStatus?.Invoke("Сохранено: " + SavePath);
            }
            catch (Exception e)
            {
                OnStatus?.Invoke("Ошибка сохранения: " + e.Message);
            }
        }

        public void Load()
        {
            try
            {
                if (!File.Exists(SavePath)) { ApplyOfflineProgress(null); return; }

                var data = JsonUtility.FromJson<SaveData>(File.ReadAllText(SavePath));
                if (data == null) { ApplyOfflineProgress(null); return; }

                if (needs != null)
                {
                    needs.hunger = data.needs.hunger; needs.thirst = data.needs.thirst;
                    needs.energy = data.needs.energy; needs.cleanliness = data.needs.cleanliness;
                    needs.health = data.needs.health; needs.mood = data.needs.mood;
                    needs.fun = data.needs.fun; needs.affection = data.needs.affection;
                }

                if (vocabulary != null)
                {
                    vocabulary.words.Clear();
                    foreach (var w in data.words)
                        vocabulary.words.Add(new Learning.WordEntry
                        {
                            word = w.word, concept = w.concept,
                            repetitions = w.repetitions, learned = w.learned == 1
                        });
                }

                if (room != null)
                {
                    if (room.Inventory != null) { room.Inventory.seeds = data.seeds; room.Inventory.medicine = data.medicine; }
                    if (room.Bowl != null) room.Bowl.AddPortions(data.bowlPortions, null);
                    for (int i = 0; i < data.plotCount && room.Plots != null && i < room.Plots.Length; i++)
                    {
                        if (data.plotState[i] != 0 && data.plotGrowth[i] < 1f)
                            room.Plots[i].RestoreGrowing(data.plotGrowth[i]);
                    }
                }

                Loaded = true;
                ApplyOfflineProgress(data);
                OnStatus?.Invoke("Загружено: " + SavePath);
            }
            catch (Exception e)
            {
                OnStatus?.Invoke("Ошибка загрузки: " + e.Message);
            }
        }

        /// <summary>Офлайн-прогресс: реальное время с прошлого запуска, максимум 72 часа.</summary>
        void ApplyOfflineProgress(SaveData data)
        {
            if (data == null || string.IsNullOrEmpty(data.savedAtUtc) || needs == null) return;
            if (DateTime.TryParse(data.savedAtUtc, null, System.Globalization.DateTimeStyles.RoundtripKind, out var savedUtc))
            {
                float realHours = (float)(DateTime.UtcNow - savedUtc).TotalHours;
                needs.TickRealtime(realHours);
                OnStatus?.Invoke(string.Format("Питомца не было {0:F1} ч (учтено до 72 ч).", Mathf.Min(realHours, 72f)));
            }
        }
    }
}
