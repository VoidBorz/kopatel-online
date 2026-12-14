using System;
using System.Collections;
using UnityEngine;
using UnityEngine.Networking;

namespace Kolobok.Learning
{
    /// <summary>
    /// Онлайн-учитель (опционально): обращается к внешнему ИИ только за короткой подсказкой
    /// по текущей ситуации. Никакой истории чата и личных данных не передаётся.
    /// Работает только если родитель включил функцию (PIN). Без интернета — локальное обучение.
    /// </summary>
    public class OnlineTeacher : MonoBehaviour
    {
        [Tooltip("URL совместимого с OpenAI API endpoint. Пусто — модуль выключен.")]
        public string apiUrl = "";
        [Tooltip("Ключ храните в системной переменной окружения KOlOBOK_AI_KEY или в поле ниже (только для прототипа).")]
        public string apiKey = "";
        public float timeoutSeconds = 8f;

        public bool ParentApproved { get; set; }
        public string LastHint { get; private set; }

        const string PinPrefKey = "kolobok_parent_pin";

        /// <summary>Проверка PIN родителя (храним только хеш). При первом вводе PIN устанавливается.</summary>
        public bool CheckParentPin(string pin)
        {
            string stored = PlayerPrefs.GetString(PinPrefKey, "");
            string hash = Hash(pin);
            if (string.IsNullOrEmpty(stored))
            {
                PlayerPrefs.SetString(PinPrefKey, hash);
                PlayerPrefs.Save();
                return true;
            }
            return stored == hash;
        }

        static string Hash(string s)
        {
            using (var sha = new System.Security.Cryptography.SHA256Managed())
            {
                var bytes = sha.ComputeHash(System.Text.Encoding.UTF8.GetBytes("kolobok:" + s));
                return BitConverter.ToString(bytes).Replace("-", "").ToLowerInvariant();
            }
        }

        /// <summary>
        /// Запросить одну короткую подсказку. Передаётся ТОЛЬКО ситуация:
        /// самая актуальная потребность и словарный размер. Без истории и личных данных.
        /// </summary>
        public void RequestHint(string topNeed, int vocabularySize, Action<string> onResult)
        {
            if (!ParentApproved || string.IsNullOrEmpty(apiUrl))
            {
                onResult?.Invoke(null);
                return;
            }
            StartCoroutine(RequestRoutine(topNeed, vocabularySize, onResult));
        }

        IEnumerator RequestRoutine(string topNeed, int vocabularySize, Action<string> onResult)
        {
            var payload = JsonUtility.ToJson(new HintRequest
            {
                situation = "pet needs: " + topNeed,
                vocab = vocabularySize
            });

            using (var request = new UnityWebRequest(apiUrl, "POST"))
            {
                byte[] body = System.Text.Encoding.UTF8.GetBytes(payload);
                request.uploadHandler = new UploadHandlerRaw(body);
                request.downloadHandler = new DownloadHandlerBuffer();
                request.SetRequestHeader("Content-Type", "application/json");
                string key = string.IsNullOrEmpty(apiKey) ? Environment.GetEnvironmentVariable("KOLOBOK_AI_KEY") : apiKey;
                if (!string.IsNullOrEmpty(key)) request.SetRequestHeader("Authorization", "Bearer " + key);
                request.timeout = (int)(timeoutSeconds * 1000);

                yield return request.SendWebRequest();

                if (request.result == UnityWebRequest.Result.Success && !string.IsNullOrEmpty(request.downloadHandler.text))
                {
                    LastHint = ExtractShortHint(request.downloadHandler.text);
                    onResult?.Invoke(LastHint);
                }
                else
                {
                    // Нет сети/ошибка — тихо переходим на локальное обучение.
                    onResult?.Invoke(null);
                }
            }
        }

        static string ExtractShortHint(string json)
        {
            // Минимальный разбор ответа вида {"choices":[{"text":"..."}]}.
            int i = json.IndexOf("\"text\"");
            if (i < 0) return null;
            int start = json.IndexOf('"', i + 6) + 1;
            int end = json.IndexOf('"', start);
            if (start <= 6 || end <= start) return null;
            string text = json.Substring(start, end - start);
            return text.Length > 24 ? text.Substring(0, 24) : text; // только короткая фраза
        }

        [Serializable]
        class HintRequest
        {
            public string situation;
            public int vocab;
        }
    }
}
