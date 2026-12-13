using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;

namespace Kolobok.UI
{
    /// <summary>
    /// Полностью кодовой UI: полоски потребностей («Голод: 0.75/1»), чат,
    /// кнопки уходa и сохранения. Создаёт Canvas сам — никаких ручных настроек в сцене.
    /// </summary>
    public class NeedsHUD : MonoBehaviour
    {
        public Kolobok.Pet.KolobokController controller;
        public Core.NeedsSystem needs;
        public Learning.PetChat chat;
        public World.RoomBuilder room;
        public Persistence.BrainPersistence persistence;

        readonly List<(string label, System.Func<float> get)> _bars =
            new List<(string, System.Func<float>)>();
        readonly List<(Text text, Image fill)> _widgets = new List<(Text, Image)>();
        Text _chatLog;
        InputField _chatInput;
        Text _status;
        Image _warningOverlay;

        Canvas CanvasRef { get; set; }

        void Start() => BuildUI();

        void BuildUI()
        {
            var canvasGo = new GameObject("Canvas");
            canvasGo.transform.SetParent(transform, false);
            CanvasRef = canvasGo.AddComponent<Canvas>();
            CanvasRef.renderMode = RenderMode.ScreenSpaceOverlay;
            canvasGo.AddComponent<CanvasScaler>().uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            canvasGo.AddComponent<GraphicRaycaster>();
            if (Object.FindObjectOfType<UnityEngine.EventSystems.EventSystem>() == null)
            {
                var es = new GameObject("EventSystem");
                es.AddComponent<UnityEngine.EventSystems.EventSystem>();
                es.AddComponent<UnityEngine.EventSystems.StandaloneInputModule>();
            }

            _bars.Add(("Голод", () => needs.hunger));
            _bars.Add(("Жажда", () => needs.thirst));
            _bars.Add(("Сон", () => needs.energy));
            _bars.Add(("Чистота", () => needs.cleanliness));
            _bars.Add(("Здоровье", () => needs.health));
            _bars.Add(("Настроение", () => needs.mood));
            _bars.Add(("Игра", () => needs.fun));
            _bars.Add(("Ласка", () => needs.affection));

            float y = -30f;
            foreach (var (label, get) in _bars)
            {
                var row = Panel(canvasGo.transform, new Vector2(190f, 22f), new Vector2(110f, y));
                var bg = Image(row, new Color(0f, 0f, 0f, 0.35f));
                bg.type = Image.Type.Filled; bg.fillMethod = Image.FillMethod.Horizontal;
                var txt = Text(row, label, TextAnchor.MiddleLeft, new Vector2(8f, -1f));
                txt.fontSize = 13;
                bg.GetComponent<RectTransform>().sizeDelta -= new Vector2(60f, 0f);
                var value = Text(row, "0.75/1", TextAnchor.MiddleRight, new Vector2(130f, -1f));
                value.fontSize = 13;
                _widgets.Add((value, bg));
                y -= 26f;
            }

            y -= 10f;
            var logBox = Panel(canvasGo.transform, new Vector2(360f, 130f), new Vector2(240f, y - 65f));
            _chatLog = Text(logBox, "", TextAnchor.UpperLeft, Vector2.zero);
            _chatLog.fontSize = 13;
            _chatLog.rectTransform.sizeDelta = new Vector2(340f, 120f);

            y -= 150f;
            _chatInput = MakeInput(canvasGo.transform, new Vector2(240f, y - 15f));
            Button(canvasGo.transform, "Сказать", new Vector2(420f, y - 15f), Say);
            y -= 44f;

            Button(canvasGo.transform, "Готовить (C1)", new Vector2(110f, y), () => room.Cooker?.Cook());
            Button(canvasGo.transform, "Семена", new Vector2(240f, y), PlantSeed);
            Button(canvasGo.transform, "Полить", new Vector2(340f, y), WaterPlots);
            Button(canvasGo.transform, "Собрать", new Vector2(430f, y), HarvestPlots);
            y -= 40f;
            Button(canvasGo.transform, "Погладить", new Vector2(110f, y), Pet);
            Button(canvasGo.transform, "Играть", new Vector2(220f, y), () => controller.Play());
            Button(canvasGo.transform, "Лекарство", new Vector2(330f, y), Heal);
            y -= 40f;
            Button(canvasGo.transform, "Сохранить", new Vector2(110f, y), () => persistence.Save());
            Button(canvasGo.transform, "Загрузить", new Vector2(220f, y), () => persistence.Load());

            _status = Text(canvasGo.transform, "", TextAnchor.LowerLeft, new Vector2(200f, -160f));
            _status.rectTransform.anchorMin = new Vector2(0f, 1f);
            _status.rectTransform.anchorMax = new Vector2(0f, 1f);
            _status.fontSize = 12;
            _status.color = new Color(1f, 1f, 1f, 0.9f);

            var warnGo = new GameObject("WarningOverlay", typeof(Image));
            warnGo.transform.SetParent(canvasGo.transform, false);
            _warningOverlay = warnGo.GetComponent<Image>();
            _warningOverlay.raycastTarget = false;
            _warningOverlay.rectTransform.anchorMin = Vector2.zero;
            _warningOverlay.rectTransform.anchorMax = Vector2.one;
            _warningOverlay.color = new Color(1f, 0.8f, 0f, 0f);

            if (chat != null) chat.OnPetSpoke += msg => AppendChat("Колобок: " + msg);
            if (persistence != null) persistence.OnStatus += msg => { if (_status != null) _status.text = msg; };
            if (needs != null) needs.OnCritical += need => AppendChat("⚠ Нужна помощь: " + need);
        }

        void Update()
        {
            if (needs == null) return;
            for (int i = 0; i < _bars.Count && i < _widgets.Count; i++)
            {
                float v = Mathf.Clamp01(_bars[i].get());
                var (text, fill) = _widgets[i];
                if (text != null) text.text = $"{_bars[i].label}: {v:0.00}/1";
                if (fill != null)
                {
                    fill.fillAmount = v;
                    fill.color = v < 0.2f ? new Color(0.9f, 0.15f, 0.1f, 0.5f)
                        : v < 0.35f ? new Color(1f, 0.75f, 0f, 0.45f)
                        : new Color(0f, 0f, 0f, 0.3f);
                }
            }

            bool danger = needs.health < 0.35f || (needs.IsSick && needs.health < 0.5f);
            _warningOverlay.color = Color.Lerp(_warningOverlay.color,
                danger ? new Color(1f, 0.5f, 0f, 0.25f) : new Color(1f, 0.8f, 0f, 0f),
                Time.deltaTime * 2f);

            if (Input.GetKeyDown(KeyCode.Alpha1)) room.Cooker?.Cook(); // горячая клавиша «1» — готовить
        }

        // ===== Действия игрока =====

        void Say()
        {
            if (chat == null || string.IsNullOrEmpty(_chatInput.text)) return;
            AppendChat("Игрок: " + _chatInput.text);
            chat.PlayerSaid(_chatInput.text);
            _chatInput.text = "";
        }

        void Pet()
        {
            if (controller != null) controller.EnjoyPetting();
            else if (needs != null) needs.Pet_(0.25f);
            if (chat != null) chat.Say("Мур-мур!");
        }

        void Heal()
        {
            if (room?.Inventory != null && room.Inventory.medicine > 0)
            {
                room.Inventory.medicine--;
                needs.TakeMedicine();
                if (chat != null) chat.Say("Спасибо, лучше!");
            }
            else AppendChat("Лекарств нет — соберите урожай трав.");
        }

        void PlantSeed()
        {
            if (room?.Plots == null) return;
            foreach (var plot in room.Plots)
                if (plot.PlantSeed()) { AppendChat("Посажено семя."); return; }
            AppendChat("Нет свободных грядок или семян.");
        }

        void WaterPlots()
        {
            if (room?.Plots == null) return;
            int n = 0;
            foreach (var plot in room.Plots) if (plot.Water()) n++;
            AppendChat("Полито грядок: " + n);
        }

        void HarvestPlots()
        {
            if (room?.Plots == null) return;
            int total = 0;
            foreach (var plot in room.Plots) total += plot.Harvest();
            AppendChat(total > 0 ? "Урожай: " + total + " ед." : "Нечего собирать.");
        }

        void AppendChat(string msg)
        {
            if (_chatLog == null) return;
            _chatLog.text += msg + "\n";
            if (_chatLog.text.Length > 4000) _chatLog.text = _chatLog.text.Substring(2000);
        }

        // ===== Помощники создания UI =====

        static GameObject Panel(Transform parent, Vector2 size, Vector2 pos)
        {
            var go = new GameObject("Panel", typeof(RectTransform));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.sizeDelta = size;
            rt.anchoredPosition = pos;
            rt.anchorMin = new Vector2(0f, 1f);
            rt.anchorMax = new Vector2(0f, 1f);
            rt.pivot = new Vector2(0.5f, 0.5f);
            return go;
        }

        static Image Image(GameObject go, Color color)
        {
            var img = go.AddComponent<Image>();
            img.color = color;
            img.type = Image.Type.Filled;
            img.fillMethod = Image.FillMethod.Horizontal;
            return img;
        }

        static Text Text(GameObject parent, string value, TextAnchor anchor, Vector2 offset)
        {
            var go = new GameObject("Text", typeof(RectTransform));
            go.transform.SetParent(parent.transform, false);
            var rt = go.GetComponent<RectTransform>();
            rt.sizeDelta = new Vector2(180f, 22f);
            rt.anchoredPosition = offset;
            var t = go.AddComponent<Text>();
            t.text = value;
            t.font = UiFont();
            t.fontSize = 14;
            t.alignment = anchor;
            t.color = Color.white;
            return t;
        }

        static Font _font;
        static Font UiFont()
        {
            if (_font != null) return _font;
            _font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            if (_font == null) _font = Resources.GetBuiltinResource<Font>("Arial.ttf");
            return _font;
        }

        static void Button(Transform parent, string label, Vector2 pos, System.Action onClick)
        {
            var go = new GameObject("Btn_" + label, typeof(RectTransform));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.sizeDelta = new Vector2(100f, 32f);
            rt.anchoredPosition = pos;
            rt.anchorMin = new Vector2(0f, 1f);
            rt.anchorMax = new Vector2(0f, 1f);
            var img = go.AddComponent<Image>();
            img.color = new Color(0.25f, 0.55f, 0.9f);
            var btn = go.AddComponent<UnityEngine.UI.Button>();
            btn.onClick.AddListener(() => onClick());
            var t = Text(go, label, TextAnchor.MiddleCenter, Vector2.zero);
            t.fontSize = 13;
        }

        static InputField MakeInput(Transform parent, Vector2 pos)
        {
            var go = new GameObject("ChatInput", typeof(RectTransform));
            go.transform.SetParent(parent, false);
            var rt = go.GetComponent<RectTransform>();
            rt.sizeDelta = new Vector2(170f, 30f);
            rt.anchoredPosition = pos;
            rt.anchorMin = new Vector2(0f, 1f);
            rt.anchorMax = new Vector2(0f, 1f);
            var img = go.AddComponent<Image>();
            img.color = new Color(0f, 0f, 0f, 0.5f);
            var field = go.AddComponent<UnityEngine.UI.InputField>();
            field.targetGraphic = img;
            var t = Text(go, "", TextAnchor.MiddleLeft, new Vector2(6f, 0f));
            t.rectTransform.sizeDelta = new Vector2(158f, 26f);
            t.color = Color.white;
            field.textComponent = t;
            var placeholder = Text(go, "Скажите питомцу…", TextAnchor.MiddleLeft, new Vector2(6f, 0f));
            placeholder.rectTransform.sizeDelta = new Vector2(158f, 26f);
            placeholder.color = new Color(1f, 1f, 1f, 0.5f);
            field.placeholder = placeholder;
            return field;
        }
    }
}
