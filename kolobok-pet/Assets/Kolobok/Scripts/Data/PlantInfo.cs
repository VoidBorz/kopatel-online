using UnityEngine;

namespace Kolobok.Data
{
    /// <summary>Растение на ферме: время роста, потребность в воде, урожай.</summary>
    [CreateAssetMenu(fileName = "PlantInfo", menuName = "Kolobok/Plant Info")]
    public class PlantInfo : ScriptableObject
    {
        public string displayName = "Зелень";
        public Color ripeColor = new Color(0.3f, 0.8f, 0.3f);
        [Tooltip("Часов игрового времени от посадки до урожая.")]
        public float growHours = 4f;
        [Tooltip("Сколько раз нужно полить, чтобы растение росло без задержек.")]
        public int watersNeeded = 2;
        [Tooltip("Сколько единиц урожая даёт спелое растение.")]
        public int yieldAmount = 3;
        [Tooltip("Если растение не полили — растёт в growHours * droughtMultiplier.")]
        public float droughtMultiplier = 2f;
    }
}
