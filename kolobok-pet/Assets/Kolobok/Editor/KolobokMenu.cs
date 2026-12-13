#if UNITY_EDITOR
using UnityEditor;
using UnityEngine;

namespace Kolobok.EditorTools
{
    /// <summary>Меню для быстрой настройки проекта: ассеты данных и настройки Windows-сборки.</summary>
    public static class KolobokMenu
    {
        [MenuItem("Kolobok/Создать дефолтные ассеты данных")]
        public static void CreateDefaultAssets()
        {
            const string folder = "Assets/Kolobok/Settings";
            if (!AssetDatabase.IsValidFolder(folder)) AssetDatabase.CreateFolder("Assets/Kolobok", "Settings");

            CreateAsset<Data.PetInfo>(folder + "/PetInfo.asset", info =>
            {
                info.petName = "Колобок";
                info.bodyColor = new Color(1f, 0.85f, 0.2f);
            });

            CreateAsset<Data.FoodInfo>(folder + "/Food_Kasha.asset", f =>
            {
                f.displayName = "Каша";
                f.hungerRestore = 0.4f;
                f.cookSeconds = 6f;
            });
            CreateAsset<Data.FoodInfo>(folder + "/Food_Soup.asset", f =>
            {
                f.displayName = "Суп";
                f.hungerRestore = 0.3f;
                f.thirstRestore = 0.25f;
                f.cookSeconds = 8f;
            });
            CreateAsset<Data.PlantInfo>(folder + "/Plant_Greens.asset", p =>
            {
                p.displayName = "Зелень";
                p.growHours = 4f;
            });
            CreateAsset<Data.PlantInfo>(folder + "/Plant_Herbs.asset", p =>
            {
                p.displayName = "Лечебные травы";
                p.growHours = 6f;
                p.yieldAmount = 2;
            });

            AssetDatabase.SaveAssets();
            Debug.Log("Kolobok: ассеты данных созданы в " + folder);
        }

        static void CreateAsset<T>(string path, System.Action<T> setup) where T : ScriptableObject
        {
            if (AssetDatabase.LoadAssetAtPath<T>(path) != null) return;
            var asset = ScriptableObject.CreateInstance<T>();
            setup?.Invoke(asset);
            AssetDatabase.CreateAsset(asset, path);
        }

        [MenuItem("Kolobok/Настроить Windows-сборку (.exe)")]
        public static void ConfigureWindowsBuild()
        {
            PlayerSettings.companyName = "Kolobok";
            PlayerSettings.productName = "Kolobok Pet";
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.Landscape;
            // Единственное окно, без консоли: Unity-плеер — GUI-приложение и сам не открывает консоль.
            EditorUserBuildSettings.SwitchActiveBuildTarget(BuildTarget.StandaloneWindows64);
            PlayerSettings.fullScreenMode = FullScreenMode.Windowed;
            PlayerSettings.resizableWindow = false;
            PlayerSettings.usePlayerLog = true;
            AssetDatabase.SaveAssets();
            Debug.Log("Kolobok: цель Windows x64, оконный режим, одно окно. Иконку задайте в Project Settings > Player > Icon.");
        }
    }
}
#endif
