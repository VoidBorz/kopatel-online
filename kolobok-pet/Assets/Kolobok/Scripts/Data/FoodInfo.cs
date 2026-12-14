using UnityEngine;

namespace Kolobok.Data
{
    /// <summary>Вид еды: сколько восстанавливает и как долго готовится.</summary>
    [CreateAssetMenu(fileName = "FoodInfo", menuName = "Kolobok/Food Info")]
    public class FoodInfo : ScriptableObject
    {
        public string displayName = "Каша";
        [Tooltip("Насколько восстанавливает голод (0..1) за одну порцию.")]
        public float hungerRestore = 0.35f;
        [Tooltip("Насколько восстанавливает жажду (супы/фрукты — больше).")]
        public float thirstRestore = 0.05f;
        [Tooltip("Бонус к настроению.")]
        public float moodBonus = 0.05f;
        [Tooltip("Секунд приготовления на SimpleCooker.")]
        public float cookSeconds = 6f;
        [Tooltip("PlantInfo урожая, из которого готовится (пусто — универсальная еда).")]
        public PlantInfo fromCrop;
    }
}
