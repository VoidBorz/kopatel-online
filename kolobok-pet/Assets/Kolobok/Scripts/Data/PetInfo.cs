using UnityEngine;

namespace Kolobok.Data
{
    /// <summary>Статичные параметры питомца. Создаётся как .asset через ПКМ > Create > Kolobok > Pet Info.</summary>
    [CreateAssetMenu(fileName = "PetInfo", menuName = "Kolobok/Pet Info")]
    public class PetInfo : ScriptableObject
    {
        [Header("Внешний вид (прототип: жёлтый колобок)")]
        public string petName = "Колобок";
        public Color bodyColor = new Color(1f, 0.85f, 0.2f);
        public float bodyRadius = 0.35f;

        [Header("Движение")]
        public float moveSpeed = 1.6f;
        public float turnSpeed = 360f;
        public float arriveDistance = 0.15f;

        [Header("ИИ")]
        [Tooltip("Как часто (в секундах) Utility AI пересчитывает решение.")]
        public float decisionInterval = 0.5f;
        [Tooltip("Насколько сильно питомец предпочитает действия, названные в чате.")]
        public float commandBias = 10f;
    }
}
